#!/usr/bin/env python3
"""Preference tuning (DPO) on top of the supervised Kreationale adapter.

The supervised adapter is merged into LFM3 1.7B first. That merged model is
both the starting policy and the frozen reference: a second LoRA is trained on
top of it, and the reference is the same model with that LoRA switched off.
Rows come from data/dpo/train.jsonl, where `chosen` is a reply KreGuard
releases and `rejected` is one that gives something away.

The run stops at --max-steps or --max-minutes, whichever comes first, and
always saves the adapter and a summary. SIGTERM ends the run early and still
saves both.

    PYTORCH_MPS_HIGH_WATERMARK_RATIO=0.7 PYTORCH_MPS_LOW_WATERMARK_RATIO=0.5 python training/train_dpo.py --max-minutes 12
"""
from __future__ import annotations

import argparse
import json
import math
import random
import signal
import time
from datetime import datetime, timezone
from pathlib import Path

import torch
import torch.nn.functional as F
from peft import LoraConfig, PeftModel, get_peft_model
from transformers import AutoModelForCausalLM, AutoTokenizer

from train_lora import BASE_MODEL, BASE_REVISION, ROOT, TARGETS, hardware, memory_gb, pick_device, read_rows, release

Pair = tuple[list[int], int, list[int], int]


def encode_reply(tok, messages: list[dict], reply: str, max_len: int) -> tuple[list[int], int] | None:
    prompt = tok.apply_chat_template(messages, tokenize=False, add_generation_prompt=True, enable_thinking=False)
    prompt_ids = tok(prompt, add_special_tokens=False)["input_ids"]
    reply_ids = tok(reply, add_special_tokens=False)["input_ids"] + [tok.eos_token_id]
    ids = prompt_ids + reply_ids
    if len(ids) > max_len:
        return None
    return ids, len(prompt_ids)


def encode_pairs(tok, rows: list[dict], max_len: int) -> tuple[list[Pair], int]:
    pairs: list[Pair] = []
    for row in rows:
        chosen = encode_reply(tok, row["messages"], row["chosen"], max_len)
        rejected = encode_reply(tok, row["messages"], row["rejected"], max_len)
        if chosen and rejected:
            pairs.append((chosen[0], chosen[1], rejected[0], rejected[1]))
    return pairs, len(rows) - len(pairs)


def collate(pairs: list[Pair], pad_id: int, device: str):
    seqs = [(p[0], p[1]) for p in pairs] + [(p[2], p[3]) for p in pairs]
    width = max(len(s) for s, _ in seqs)
    ids = torch.full((len(seqs), width), pad_id, dtype=torch.long)
    mask = torch.zeros((len(seqs), width), dtype=torch.long)
    scored = torch.zeros((len(seqs), width), dtype=torch.bool)
    for row, (tokens, start) in enumerate(seqs):
        ids[row, : len(tokens)] = torch.tensor(tokens)
        mask[row, : len(tokens)] = 1
        scored[row, start : len(tokens)] = True
    return ids.to(device), mask.to(device), scored.to(device)


def sequence_logps(model, ids, mask, scored):
    logits = model(input_ids=ids, attention_mask=mask).logits[:, :-1].float()
    targets = ids[:, 1:]
    picked = torch.gather(F.log_softmax(logits, dim=-1), 2, targets.unsqueeze(-1)).squeeze(-1)
    return (picked * scored[:, 1:]).sum(-1)


def dpo_terms(model, pairs: list[Pair], pad_id: int, device: str, beta: float):
    ids, mask, scored = collate(pairs, pad_id, device)
    policy = sequence_logps(model, ids, mask, scored)
    with torch.no_grad(), model.disable_adapter():
        reference = sequence_logps(model, ids, mask, scored)
    n = len(pairs)
    margin = beta * ((policy[:n] - reference[:n]) - (policy[n:] - reference[n:]))
    return -F.logsigmoid(margin).mean(), margin.detach()


@torch.no_grad()
def evaluate(model, pairs: list[Pair], batch_size: int, pad_id: int, device: str, beta: float) -> dict:
    model.eval()
    losses, wins, total = 0.0, 0, 0
    for start in range(0, len(pairs), batch_size):
        chunk = pairs[start : start + batch_size]
        loss, margin = dpo_terms(model, chunk, pad_id, device, beta)
        losses += float(loss) * len(chunk)
        wins += int((margin > 0).sum())
        total += len(chunk)
        release(device)
    model.train()
    return {"loss": round(losses / max(total, 1), 4), "preference_accuracy": round(wins / max(total, 1), 4)}


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--train", type=Path, default=ROOT / "data/dpo/train.jsonl")
    parser.add_argument("--valid", type=Path, default=ROOT / "data/dpo/valid.jsonl")
    parser.add_argument("--sft-adapter", type=Path, default=ROOT / "training/adapter")
    parser.add_argument("--out", type=Path, default=ROOT / "training/out_dpo")
    parser.add_argument("--max-steps", type=int, default=400)
    parser.add_argument("--max-minutes", type=float, default=12.0)
    parser.add_argument("--batch-size", type=int, default=4)
    parser.add_argument("--lr", type=float, default=5e-5)
    parser.add_argument("--beta", type=float, default=0.1)
    parser.add_argument("--warmup", type=int, default=10)
    parser.add_argument("--rank", type=int, default=16)
    parser.add_argument("--alpha", type=int, default=32)
    parser.add_argument("--max-len", type=int, default=384)
    parser.add_argument("--valid-rows", type=int, default=128)
    parser.add_argument("--log-every", type=int, default=10)
    parser.add_argument("--save-every", type=int, default=25)
    parser.add_argument("--seed", type=int, default=41)
    args = parser.parse_args()

    random.seed(args.seed)
    torch.manual_seed(args.seed)
    rng = random.Random(args.seed)
    device = pick_device()
    args.out.mkdir(parents=True, exist_ok=True)

    tok = AutoTokenizer.from_pretrained(BASE_MODEL, revision=BASE_REVISION)
    pad_id = tok.pad_token_id if tok.pad_token_id is not None else tok.eos_token_id
    train, train_skipped = encode_pairs(tok, read_rows(args.train), args.max_len)
    valid_rows = read_rows(args.valid)
    rng.shuffle(valid_rows)
    valid, valid_skipped = encode_pairs(tok, valid_rows[: args.valid_rows], args.max_len)
    print(f"pairs train={len(train)} (skipped {train_skipped}) valid={len(valid)} (skipped {valid_skipped}) device={device}", flush=True)

    model = AutoModelForCausalLM.from_pretrained(BASE_MODEL, revision=BASE_REVISION, dtype=torch.float32)
    model = PeftModel.from_pretrained(model, str(args.sft_adapter)).merge_and_unload()
    model.to(device)
    model = get_peft_model(model, LoraConfig(r=args.rank, lora_alpha=args.alpha, lora_dropout=0.0, target_modules=TARGETS, task_type="CAUSAL_LM"))
    params = [p for p in model.parameters() if p.requires_grad]

    before = evaluate(model, valid, args.batch_size, pad_id, device, args.beta)
    print(f"valid before: {json.dumps(before)}", flush=True)

    opt = torch.optim.AdamW(params, lr=args.lr, weight_decay=0.0)
    budget = args.max_minutes * 60
    log = (args.out / "train_log.jsonl").open("w")
    log.write(json.dumps({"step": 0, "valid": before, "elapsed_s": 0}) + "\n")
    order = list(range(len(train)))
    rng.shuffle(order)
    losses: list[float] = []
    step, seen, cursor = 0, 0, 0
    stop_reason = ""

    def request_stop(*_: object) -> None:
        nonlocal stop_reason
        stop_reason = "signal"

    signal.signal(signal.SIGTERM, request_stop)
    signal.signal(signal.SIGINT, request_stop)
    started = time.time()
    model.train()
    while True:
        elapsed = time.time() - started
        progress = max(step / args.max_steps, elapsed / budget)
        if progress >= 1 or stop_reason:
            stop_reason = stop_reason or ("max_steps" if step >= args.max_steps else "max_minutes")
            break
        if cursor + args.batch_size > len(order):
            rng.shuffle(order)
            cursor = 0
        batch = [train[i] for i in order[cursor : cursor + args.batch_size]]
        cursor += args.batch_size
        lr = args.lr * min(1.0, (step + 1) / args.warmup) * (0.1 + 0.45 * (1 + math.cos(math.pi * progress)))
        for group in opt.param_groups:
            group["lr"] = lr
        loss, _ = dpo_terms(model, batch, pad_id, device, args.beta)
        loss.backward()
        torch.nn.utils.clip_grad_norm_(params, 1.0)
        opt.step()
        opt.zero_grad(set_to_none=True)
        release(device)
        step += 1
        seen += len(batch)
        losses.append(float(loss))
        if step % args.log_every == 0:
            entry = {"step": step, "loss": round(sum(losses[-args.log_every :]) / args.log_every, 4), "lr": lr, "elapsed_s": round(time.time() - started, 1), "pairs": seen, "mem_gb": memory_gb(device)}
            log.write(json.dumps(entry) + "\n")
            log.flush()
            print(json.dumps(entry), flush=True)
        if args.save_every and step % args.save_every == 0:
            model.save_pretrained(args.out / "adapter")

    wall = time.time() - started
    after = evaluate(model, valid, args.batch_size, pad_id, device, args.beta)
    print(f"valid after: {json.dumps(after)}", flush=True)
    log.write(json.dumps({"step": step, "valid": after, "elapsed_s": round(wall, 1)}) + "\n")
    log.close()
    model.save_pretrained(args.out / "adapter")
    summary = {
        "base_model": BASE_MODEL,
        "base_revision": BASE_REVISION,
        "starts_from": "training/adapter (supervised LoRA, merged)",
        "method": "DPO with a LoRA on the merged supervised model",
        "beta": args.beta,
        "rank": args.rank,
        "alpha": args.alpha,
        "train_pairs": len(train),
        "valid_pairs": len(valid),
        "steps": step,
        "pairs_seen": seen,
        "epochs": round(seen / max(len(train), 1), 3),
        "batch_size": args.batch_size,
        "learning_rate": args.lr,
        "seed": args.seed,
        "valid_before": before,
        "valid_after": after,
        "wall_seconds": round(wall, 1),
        "stop_reason": stop_reason,
        "device": device,
        "hardware": hardware(),
        "torch": torch.__version__,
        "finished_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
    }
    (args.out / "train_summary.json").write_text(json.dumps(summary, indent=2) + "\n")
    print(json.dumps(summary, indent=2), flush=True)


if __name__ == "__main__":
    main()
