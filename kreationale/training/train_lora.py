#!/usr/bin/env python3
"""LoRA fine-tune of LFM3 1.7B on the Kreationale supervised turns.

The loss covers the final tutor message of each row only. The run stops at
--max-steps or --max-minutes, whichever comes first, and always saves the
adapter and a summary of what happened. SIGTERM ends the run early and still
saves both.

On Apple silicon, cap the memory the GPU backend may take. Without the cap and
the per-step cache release below, batches of different widths grew the first
run to 50 GB and into swap.

    PYTORCH_MPS_HIGH_WATERMARK_RATIO=0.7 PYTORCH_MPS_LOW_WATERMARK_RATIO=0.5 python training/train_lora.py --max-minutes 30
"""
from __future__ import annotations

import argparse
import json
import math
import random
import signal
import subprocess
import time
from datetime import datetime, timezone
from pathlib import Path

import torch
from peft import LoraConfig, get_peft_model
from transformers import AutoModelForCausalLM, AutoTokenizer

BASE_MODEL = "LiquidAI/LFM3-1.7B"
BASE_REVISION = "f382538cba9c99c6706a608e91c567c7b530b751"
TARGETS = ["q_proj", "k_proj", "v_proj", "o_proj", "w1", "w2", "w3", "in_proj", "out_proj"]
ROOT = Path(__file__).resolve().parent.parent

Encoded = tuple[list[int], int]


def pick_device() -> str:
    if torch.cuda.is_available():
        return "cuda"
    if torch.backends.mps.is_available():
        return "mps"
    return "cpu"


def hardware() -> str:
    try:
        chip = subprocess.run(["sysctl", "-n", "machdep.cpu.brand_string"], capture_output=True, text=True, timeout=5).stdout.strip()
        mem = int(subprocess.run(["sysctl", "-n", "hw.memsize"], capture_output=True, text=True, timeout=5).stdout.strip())
        return f"{chip}, {mem // 2**30} GB"
    except Exception:
        return "unknown"


def release(device: str) -> None:
    """Returns cached GPU buffers. Batches differ in width, so the cache only grows otherwise."""
    if device == "mps":
        torch.mps.empty_cache()


def memory_gb(device: str) -> float | None:
    return round(torch.mps.driver_allocated_memory() / 2**30, 1) if device == "mps" else None


def read_rows(path: Path) -> list[dict]:
    return [json.loads(line) for line in path.read_text().splitlines() if line.strip()]


def encode(tok, messages: list[dict], max_len: int) -> Encoded | None:
    """Token ids for the whole turn and the index where the tutor's reply starts."""
    prompt = tok.apply_chat_template(messages[:-1], tokenize=False, add_generation_prompt=True, enable_thinking=False)
    full = tok.apply_chat_template(messages, tokenize=False, enable_thinking=False).rstrip("\n")
    if not full.startswith(prompt):
        full = prompt + messages[-1]["content"] + tok.eos_token
    prompt_ids = tok(prompt, add_special_tokens=False)["input_ids"]
    full_ids = tok(full, add_special_tokens=False)["input_ids"]
    if len(full_ids) > max_len or full_ids[: len(prompt_ids)] != prompt_ids or len(full_ids) == len(prompt_ids):
        return None
    return full_ids, len(prompt_ids)


def encode_all(tok, rows: list[dict], max_len: int) -> tuple[list[Encoded], int]:
    kept = [item for item in (encode(tok, row["messages"], max_len) for row in rows) if item is not None]
    return kept, len(rows) - len(kept)


def build_batches(data: list[Encoded], batch_size: int, rng: random.Random) -> list[list[int]]:
    order = list(range(len(data)))
    rng.shuffle(order)
    chunk = batch_size * 64
    batches: list[list[int]] = []
    for start in range(0, len(order), chunk):
        part = sorted(order[start : start + chunk], key=lambda i: len(data[i][0]))
        batches.extend(part[i : i + batch_size] for i in range(0, len(part), batch_size))
    rng.shuffle(batches)
    return batches


def collate(data: list[Encoded], indexes: list[int], pad_id: int, device: str):
    width = max(len(data[i][0]) for i in indexes)
    ids = torch.full((len(indexes), width), pad_id, dtype=torch.long)
    labels = torch.full((len(indexes), width), -100, dtype=torch.long)
    mask = torch.zeros((len(indexes), width), dtype=torch.long)
    for row, i in enumerate(indexes):
        tokens, start = data[i]
        ids[row, : len(tokens)] = torch.tensor(tokens)
        mask[row, : len(tokens)] = 1
        labels[row, start : len(tokens)] = torch.tensor(tokens[start:])
    return ids.to(device), mask.to(device), labels.to(device)


@torch.no_grad()
def evaluate(model, data: list[Encoded], batch_size: int, pad_id: int, device: str) -> float:
    model.eval()
    total, count = 0.0, 0
    order = sorted(range(len(data)), key=lambda i: len(data[i][0]))
    for start in range(0, len(order), batch_size):
        ids, mask, labels = collate(data, order[start : start + batch_size], pad_id, device)
        loss = model(input_ids=ids, attention_mask=mask, labels=labels).loss
        tokens = int((labels != -100).sum())
        total += float(loss) * tokens
        count += tokens
        release(device)
    model.train()
    return total / max(count, 1)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--train", type=Path, default=ROOT / "data/sft/train.jsonl")
    parser.add_argument("--valid", type=Path, default=ROOT / "data/sft/valid.jsonl")
    parser.add_argument("--out", type=Path, default=ROOT / "training/out")
    parser.add_argument("--max-steps", type=int, default=2000)
    parser.add_argument("--max-minutes", type=float, default=30.0)
    parser.add_argument("--batch-size", type=int, default=8)
    parser.add_argument("--lr", type=float, default=2e-4)
    parser.add_argument("--warmup", type=int, default=20)
    parser.add_argument("--rank", type=int, default=16)
    parser.add_argument("--alpha", type=int, default=32)
    parser.add_argument("--dropout", type=float, default=0.05)
    parser.add_argument("--max-len", type=int, default=384)
    parser.add_argument("--valid-rows", type=int, default=96)
    parser.add_argument("--eval-every", type=int, default=100)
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
    train, train_skipped = encode_all(tok, read_rows(args.train), args.max_len)
    valid, valid_skipped = encode_all(tok, read_rows(args.valid)[: args.valid_rows], args.max_len)
    print(f"rows train={len(train)} (skipped {train_skipped}) valid={len(valid)} (skipped {valid_skipped}) device={device}", flush=True)

    model = AutoModelForCausalLM.from_pretrained(BASE_MODEL, revision=BASE_REVISION, dtype=torch.float32)
    total_params = sum(p.numel() for p in model.parameters())
    model.to(device)
    model = get_peft_model(model, LoraConfig(r=args.rank, lora_alpha=args.alpha, lora_dropout=args.dropout, target_modules=TARGETS, task_type="CAUSAL_LM"))
    params = [p for p in model.parameters() if p.requires_grad]
    trainable = sum(p.numel() for p in params)
    print(f"trainable={trainable:,} of {total_params:,}", flush=True)

    valid_before = evaluate(model, valid, args.batch_size * 2, pad_id, device)
    print(f"valid loss before: {valid_before:.4f}", flush=True)

    opt = torch.optim.AdamW(params, lr=args.lr, weight_decay=0.0)
    budget = args.max_minutes * 60
    log = (args.out / "train_log.jsonl").open("w")
    log.write(json.dumps({"step": 0, "valid_loss": valid_before, "elapsed_s": 0}) + "\n")
    losses: list[float] = []
    valid_curve = [{"step": 0, "loss": valid_before}]
    step, seen = 0, 0
    stop_reason = ""

    def request_stop(*_: object) -> None:
        nonlocal stop_reason
        stop_reason = "signal"

    signal.signal(signal.SIGTERM, request_stop)
    signal.signal(signal.SIGINT, request_stop)
    started = time.time()
    model.train()
    running = True
    while running:
        for indexes in build_batches(train, args.batch_size, rng):
            elapsed = time.time() - started
            progress = max(step / args.max_steps, elapsed / budget)
            if progress >= 1 or stop_reason:
                stop_reason = stop_reason or ("max_steps" if step >= args.max_steps else "max_minutes")
                running = False
                break
            lr = args.lr * min(1.0, (step + 1) / args.warmup) * (0.1 + 0.45 * (1 + math.cos(math.pi * progress)))
            for group in opt.param_groups:
                group["lr"] = lr
            ids, mask, labels = collate(train, indexes, pad_id, device)
            loss = model(input_ids=ids, attention_mask=mask, labels=labels).loss
            loss.backward()
            torch.nn.utils.clip_grad_norm_(params, 1.0)
            opt.step()
            opt.zero_grad(set_to_none=True)
            release(device)
            step += 1
            seen += len(indexes)
            losses.append(float(loss))
            if step % args.log_every == 0:
                recent = sum(losses[-args.log_every :]) / args.log_every
                entry = {"step": step, "loss": round(recent, 4), "lr": lr, "elapsed_s": round(time.time() - started, 1), "examples": seen, "mem_gb": memory_gb(device)}
                log.write(json.dumps(entry) + "\n")
                log.flush()
                print(json.dumps(entry), flush=True)
            if args.eval_every and step % args.eval_every == 0:
                current = evaluate(model, valid, args.batch_size * 2, pad_id, device)
                valid_curve.append({"step": step, "loss": current})
                log.write(json.dumps({"step": step, "valid_loss": current, "elapsed_s": round(time.time() - started, 1)}) + "\n")
                log.flush()
                print(f"valid loss at {step}: {current:.4f}", flush=True)
            if args.save_every and step % args.save_every == 0:
                model.save_pretrained(args.out / "adapter")

    wall = time.time() - started
    valid_after = evaluate(model, valid, args.batch_size * 2, pad_id, device)
    valid_curve.append({"step": step, "loss": valid_after})
    log.write(json.dumps({"step": step, "valid_loss": valid_after, "elapsed_s": round(wall, 1)}) + "\n")
    log.close()
    model.save_pretrained(args.out / "adapter")

    head = losses[: args.log_every]
    tail = losses[-args.log_every :]
    summary = {
        "base_model": BASE_MODEL,
        "base_revision": BASE_REVISION,
        "method": "LoRA",
        "rank": args.rank,
        "alpha": args.alpha,
        "dropout": args.dropout,
        "target_modules": TARGETS,
        "trainable_params": trainable,
        "total_params": total_params,
        "train_rows": len(train),
        "valid_rows": len(valid),
        "steps": step,
        "examples_seen": seen,
        "epochs": round(seen / max(len(train), 1), 3),
        "batch_size": args.batch_size,
        "learning_rate": args.lr,
        "max_len": args.max_len,
        "seed": args.seed,
        "train_loss_first": round(sum(head) / max(len(head), 1), 4),
        "train_loss_last": round(sum(tail) / max(len(tail), 1), 4),
        "valid_loss_before": round(valid_before, 4),
        "valid_loss_after": round(valid_after, 4),
        "valid_curve": [{"step": p["step"], "loss": round(p["loss"], 4)} for p in valid_curve],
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
