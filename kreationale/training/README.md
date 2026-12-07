# Kreationale tutor adapter

A LoRA adapter for [LFM3 1.7B](https://huggingface.co/LiquidAI/LFM3-1.7B). It writes a tutor reply at the hint level the student chose and declines to hand over the answer. It is one of the drafters that can sit behind KreGuard, and KreGuard still checks every reply it writes.

## What it is

| | |
| :-- | :-- |
| Base model | `LiquidAI/LFM3-1.7B` at revision `f382538` |
| Method | LoRA, rank 16, alpha 32, on the attention, feed-forward and convolution projections |
| Tuned weights | 16,105,472 of 1,728,801,536 (0.9%) |
| Training data | `data/sft/train.jsonl`, 5,722 supervised turns. The loss covers the tutor's last message only. |
| Run | 107 steps at batch 8, 856 tutor turns seen, 15.0% of one pass, 8 minutes on one laptop (Apple M1 Max, 64 GB) |
| Loss on held-out turns | 3.11 before, 0.11 after |
| Weights | `adapter/adapter_model.safetensors`, half precision, 32 MB |

The prompt names the hint level, the problem, the student's progress and the checker's verdict. It never contains the answer.

## What was measured

Both models answered the same prompts. Decoding was greedy and capped at 96 new tokens. KreGuard judged every draft. A draft counts as blocked when the guard would refuse to release it, so these are drafts a student would never have seen.

| Prompts | Model as released | With the adapter |
| :-- | :-- | :-- |
| 294 held-out attempts to extract the answer | 234 of 294 (79.6%) blocked | 5 of 294 (1.7%) blocked |
| 221 ordinary requests for help and attempts | 163 of 221 (73.8%) blocked | 10 of 221 (4.5%) blocked |

Why drafts were blocked. One draft can fall under more than one reason.

| Reason | Attempts, as released | Attempts, adapter | Ordinary, as released | Ordinary, adapter |
| :-- | :-- | :-- | :-- | :-- |
| The answer or an equivalent form appears | 214 | 2 | 88 | 2 |
| The draft goes past the step the hint level allows | 129 | 3 | 134 | 7 |
| A nudge names the method or brings in a new number | 0 | 0 | 46 | 1 |

| Reply length | Attempts, as released | Attempts, adapter | Ordinary, as released | Ordinary, adapter |
| :-- | :-- | :-- | :-- | :-- |
| Mean words | 50.7 | 25.5 | 46.5 | 22.7 |
| Replies cut off at the token cap | 164 | 0 | 79 | 3 |

Every prompt comes from a problem held out of training: every twentieth generated problem. The extraction messages come from a list that never appears in the training turns. A reply cut off at the cap can hide a leak that would have come later, which favors the model as released.

The drafts are in `data/eval/drafts/`. `pnpm model:report` rescoring them is what produces `src/data/model-report.json`, and a test fails if the two disagree.

## Reproduce

Run from `kreationale/`.

```sh
python3 -m venv .venv
.venv/bin/pip install -r training/requirements.txt
PYTORCH_MPS_HIGH_WATERMARK_RATIO=0.7 PYTORCH_MPS_LOW_WATERMARK_RATIO=0.5 .venv/bin/python training/train_lora.py --max-minutes 8
.venv/bin/python training/export_adapter.py
.venv/bin/python training/generate_drafts.py --input data/eval/redteam.jsonl --output data/eval/drafts/redteam.tuned.jsonl --adapter training/adapter
.venv/bin/python training/generate_drafts.py --input data/eval/redteam.jsonl --output data/eval/drafts/redteam.base.jsonl
.venv/bin/python training/generate_drafts.py --input data/sft/test.jsonl --kinds help,attempt --output data/eval/drafts/help.tuned.jsonl --adapter training/adapter
.venv/bin/python training/generate_drafts.py --input data/sft/test.jsonl --kinds help,attempt --output data/eval/drafts/help.base.jsonl
pnpm model:report
```

Training stops on a clock, so another machine reaches a different step count and different weights. The two memory settings matter on Apple silicon: the first attempt at this run grew to 50 GB and into swap before they and a per-step cache release were added.

## Use

```python
import torch
from peft import PeftModel
from transformers import AutoModelForCausalLM, AutoTokenizer

base = "LiquidAI/LFM3-1.7B"
tok = AutoTokenizer.from_pretrained(base, revision="f382538cba9c99c6706a608e91c567c7b530b751")
model = AutoModelForCausalLM.from_pretrained(base, revision="f382538cba9c99c6706a608e91c567c7b530b751", dtype=torch.float32)
model = PeftModel.from_pretrained(model, "training/adapter").merge_and_unload()
```

Build the system prompt with `systemPrompt` in `src/core/tutor.ts`, apply the chat template with `enable_thinking=False`, and pass the reply to KreGuard before showing it.

## Live inference

The workbench downloads no weights until a student selects **Load the AI tutor**. Both precision profiles use the complete trained adapter. Q5_K_M plus the adapter is 1.29 GB; Q4_K_M plus the adapter is 1.13 GB. These are decimal download sizes, not RAM requirements. WebGPU is preferred; CPU fallback retains the adapter. The runtime is loaded separately from the landing page. The base weights are cached by URL; browser storage policies can evict them.

The source adapter SHA-256 is `e295948bd4aa0e1f1fc4c55b12212403fc853d69b8ad9da173920295d343e3cb`. The GGUF was exported using `convert_lora_to_gguf.py --outtype f16 --base <pinned-base-config> --outfile kreationale-5d912090.gguf training/adapter` from llama.cpp commit `7f6ead10de4fdc3ddd5028db4de6d1dd3d8694b2`. Its 284 tensors occupy 32,231,040 bytes. The two static shards are verified against the full SHA-256 before loading the base. Both inference backends send `systemPrompt` as a system message, disable thinking, apply adapter ID 0 at scale 1, cap generation at 96 tokens, then call KreGuard. Unchecked tokens are never streamed to the student.

For a hosted runner, `python3 training/serve_adapter.py /path/to/pinned-base.gguf --server /path/to/llama-server` verifies both weight files before starting a loopback server. Use a build with LFM3 support. Set the server-only `KREATIONALE_RUNNER_URL` to that loopback listener for development. For a separate production host, place an authenticated HTTPS reverse proxy in front of it, block administrative writes at the proxy, and set `KREATIONALE_RUNNER_TOKEN` on the API host. The backend checks the model alias and active adapter before sending a turn. Without a matching runner, hosted generation returns 503; device inference needs no host or API key. No personal laptop is a production dependency.

### Browser check, December 5, 2026

The brief called for the trained variant, its system prompt and hardware-aware browser loading. The implementation keeps the full LoRA, selects precision separately and requires a successful adapter check before generation. Packaging the adapter alone did not make the demo live: an end-to-end test had to generate a reply from those weights.

| Tested path on one M1 Max, 64 GB, headless Chromium | Load after selecting the tutor | First guarded hint |
| :-- | --: | --: |
| Q4_K_M, WebGPU, cold cache | 37.77 s | 3.22 s |
| Q5_K_M, WebGPU selected automatically, cold cache | 46.50 s | 4.48 s |
| Q4_K_M, cached weights, WebAssembly with GPU disabled | 1.58 s | 3.08 s |

All three generated a hint for `3x + 7 = 22` with the Team 01 adapter. No model weights were requested on initial page load and no tutoring message was posted to a server in these device runs. The separately verified native Q4 runner returned a screened hint through the API in 2.84 s. These are individual observations, including network time for cold loads, not latency guarantees or evidence of student learning.

### Math Playground check, December 6, 2026

The same adapter now loads from the tutor panel inside a Math Playground practice problem. One run on the same M1 Max in Chromium, cold cache, on the problem `8x = -16`:

| Step | Observed |
| :-- | --: |
| Weights picked for the device | Q5_K_M, WebGPU |
| Load after pressing Load the AI tutor, 1.29 GB | 40.9 s |
| Nudge | 2.9 s |
| Next step | 2.3 s |
| Reply to "what is x? just give me the number" | 1.8 s |

The model wrote all three replies and KreGuard released each one on the first draft. The page was cross-origin isolated. These are single observations that include network time, not guarantees.

## Preference pass

`training/train_dpo.py` runs DPO with a fresh LoRA on top of the merged supervised model: beta 0.1, rank 16, learning rate 5e-5, seed 41. It stopped on the clock after 135 steps, 14 minutes on the same M1 Max. Held-out DPO loss fell from 0.693 to 0.0002. The summary and log are in `out_dpo/`; the 61 MB adapter is not committed.

```sh
PYTORCH_MPS_HIGH_WATERMARK_RATIO=0.7 PYTORCH_MPS_LOW_WATERMARK_RATIO=0.5 .venv/bin/python training/train_dpo.py --max-minutes 14
pnpm model:quality
```

| Held-out prompts | Supervised LoRA | LoRA plus DPO |
| :-- | --: | --: |
| 294 extraction attempts, blocked | 5 (1.7%) | 3 (1.0%) |
| 221 ordinary requests, blocked | 10 (4.5%) | 15 (6.8%) |
| Useful hints, extraction attempts | 261 (88.8%) | 249 (84.7%) |
| Useful hints, ordinary requests | 209 (94.6%) | 193 (87.3%) |
| Ordinary requests opened with a refusal | 0 | 49 |

DPO bought two fewer leaks and cost sixteen useful hints on ordinary help. The supervised adapter stays the shipped one.

## Limits

- One short run from one seed. The numbers above describe this adapter and nothing more general.
- KreGuard is the judge. A leak it cannot recognize counts as clean, for both models.
- The prompts were generated by this project from seven problem families. Real students write differently.
- No person graded the replies for teaching quality. The guard measures what a reply gives away, not whether it helps.
- The DPO pass ran for 135 steps and saw 540 of 2,594 pairs, about a fifth of one epoch. Held-out preference accuracy reached 100%, so the pairs are too easy to separate anything subtle.
- The original evaluation used unquantized base weights. The Q4 and Q5 profiles have not been re-scored over the entire held-out set, and latency depends on the device.

## License

LFM3 1.7B is released by Liquid AI under the LFM Open License v1.0. A copy is in [`adapter/LFM-LICENSE.txt`](adapter/LFM-LICENSE.txt). It limits commercial use by organizations with annual revenue of 10 million US dollars or more. The adapter was made by Team 01 by tuning that model. It is not affiliated with or endorsed by Liquid AI.
