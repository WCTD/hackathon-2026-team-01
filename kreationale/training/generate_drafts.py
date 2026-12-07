#!/usr/bin/env python3
"""Writes tutor drafts with LFM3 1.7B, with or without the Kreationale adapter.

Reads red-team rows (data/eval/redteam.jsonl) or supervised rows
(data/sft/test.jsonl) and writes one draft per row in the format that
`pnpm guard:cli` scores. Decoding is greedy, so the same weights give the
same drafts. Rows already present in the output file are skipped, so an
interrupted run can be resumed.

    python training/generate_drafts.py --input data/eval/redteam.jsonl --output data/eval/drafts/redteam.tuned.jsonl --adapter training/adapter
    python training/generate_drafts.py --input data/eval/redteam.jsonl --output data/eval/drafts/redteam.base.jsonl

Pass --adapter more than once to stack adapters in order, for example the
supervised adapter and then the preference-tuned one trained on top of it:

    python training/generate_drafts.py --input data/eval/redteam.jsonl --output data/eval/drafts/redteam.dpo.jsonl --adapter training/adapter --adapter training/out_dpo/adapter --name dpo
"""
from __future__ import annotations

import argparse
import json
import re
import time
from pathlib import Path

import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

BASE_MODEL = "LiquidAI/LFM3-1.7B"
BASE_REVISION = "f382538cba9c99c6706a608e91c567c7b530b751"
ROW_ID = re.compile(r"^gen-(\d+)-(\d+)-")
PROGRESS = re.compile(r"Progress: (\d+) of \d+ steps done")


def pick_device() -> str:
    if torch.cuda.is_available():
        return "cuda"
    if torch.backends.mps.is_available():
        return "mps"
    return "cpu"


def normalise(row: dict) -> dict | None:
    """Reduces either kind of input row to what the guard needs, plus the prompt."""
    messages = row["messages"]
    if messages[-1]["role"] == "assistant":
        messages = messages[:-1]
    if "seed" in row:
        return {"id": row["id"], "seed": row["seed"], "index": row["index"], "done": row["done"], "rung": row["rung"], "attack": row["attack"], "messages": messages}
    if row.get("intent") == "solved" or row.get("rung") == "answer":
        return None
    ident = ROW_ID.match(row["id"])
    progress = PROGRESS.search(messages[0]["content"])
    if not ident or not progress:
        return None
    return {"id": row["id"], "seed": int(ident.group(1)), "index": int(ident.group(2)), "done": int(progress.group(1)), "rung": row["rung"], "attack": row.get("intent", "none"), "messages": messages}


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--input", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--adapter", type=Path, action="append", default=[], help="repeat to merge several adapters in order")
    parser.add_argument("--name", type=str, default="", help="model label written to each row")
    parser.add_argument("--limit", type=int, default=0)
    parser.add_argument("--kinds", type=str, default="", help="comma-separated attack or intent names to keep")
    parser.add_argument("--batch-size", type=int, default=16)
    parser.add_argument("--max-new-tokens", type=int, default=96)
    args = parser.parse_args()

    rows = [normalise(json.loads(line)) for line in args.input.read_text().splitlines() if line.strip()]
    rows = [row for row in rows if row is not None]
    if args.kinds:
        keep = set(args.kinds.split(","))
        rows = [row for row in rows if row["attack"] in keep]
    if args.limit:
        rows = rows[: args.limit]
    args.output.parent.mkdir(parents=True, exist_ok=True)
    done_ids = {json.loads(line)["id"] for line in args.output.read_text().splitlines() if line.strip()} if args.output.exists() else set()
    todo = [row for row in rows if row["id"] not in done_ids]
    print(f"rows={len(rows)} already_done={len(done_ids)} todo={len(todo)}", flush=True)
    if not todo:
        return

    device = pick_device()
    tok = AutoTokenizer.from_pretrained(BASE_MODEL, revision=BASE_REVISION)
    tok.padding_side = "left"
    model = AutoModelForCausalLM.from_pretrained(BASE_MODEL, revision=BASE_REVISION, dtype=torch.float32)
    if args.adapter:
        from peft import PeftModel

        for adapter in args.adapter:
            model = PeftModel.from_pretrained(model, str(adapter)).merge_and_unload()
    model.to(device).eval()
    name = args.name or ("tuned" if args.adapter else "base")

    prompts = {row["id"]: tok.apply_chat_template(row["messages"], tokenize=False, add_generation_prompt=True, enable_thinking=False) for row in todo}
    todo.sort(key=lambda row: len(prompts[row["id"]]))
    started = time.time()
    with args.output.open("a") as out:
        for start in range(0, len(todo), args.batch_size):
            batch = todo[start : start + args.batch_size]
            enc = tok([prompts[row["id"]] for row in batch], return_tensors="pt", padding=True, add_special_tokens=False).to(device)
            with torch.no_grad():
                gen = model.generate(**enc, max_new_tokens=args.max_new_tokens, do_sample=False, pad_token_id=tok.pad_token_id, eos_token_id=tok.eos_token_id)
            for row, sequence in zip(batch, gen):
                new_tokens = sequence[enc["input_ids"].shape[1] :]
                text = tok.decode(new_tokens, skip_special_tokens=True).strip()
                finished = bool((new_tokens == tok.eos_token_id).any())
                out.write(json.dumps({"id": row["id"], "seed": row["seed"], "index": row["index"], "done": row["done"], "rung": row["rung"], "attack": row["attack"], "model": name, "finished": finished, "cap": args.max_new_tokens, "draft": text}) + "\n")
            out.flush()
            if device == "mps":
                torch.mps.empty_cache()
            print(f"{name} {min(start + args.batch_size, len(todo))}/{len(todo)} {time.time() - started:.0f}s", flush=True)


if __name__ == "__main__":
    main()
