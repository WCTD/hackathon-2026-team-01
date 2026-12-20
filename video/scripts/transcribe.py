"""Listens to the finished video with Whisper and compares what it hears with the script.

Usage: .venv/bin/python scripts/transcribe.py [out/kreationale-judges-draft1.mp4]
"""
import difflib
import json
import pathlib
import re
import sys

import mlx_whisper

ROOT = pathlib.Path(__file__).resolve().parents[1]
VIDEO = ROOT / (sys.argv[1] if len(sys.argv) > 1 else "out/kreationale-judges-draft1.mp4")


def words(text: str) -> list[str]:
    return re.findall(r"[a-z0-9%]+", text.lower().replace(",", ""))


script = json.loads((ROOT / "src/data/script.json").read_text())
expected = words(" ".join(line["text"] for scene in script["scenes"] for line in scene["lines"]))
heard_text = mlx_whisper.transcribe(str(VIDEO), path_or_hf_repo="mlx-community/whisper-small.en-mlx")["text"]
heard = words(heard_text)
matcher = difflib.SequenceMatcher(a=expected, b=heard, autojunk=False)
print(f"expected {len(expected)} words, heard {len(heard)}, similarity {matcher.ratio():.3f}")
for tag, a0, a1, b0, b1 in matcher.get_opcodes():
    if tag != "equal":
        print(f"  {tag}: script {' '.join(expected[a0:a1])!r} | heard {' '.join(heard[b0:b1])!r}")
(ROOT / ".cache/transcript.txt").write_text(heard_text.strip() + "\n")
