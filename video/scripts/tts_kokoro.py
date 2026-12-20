"""Narration with Kokoro 82M, local. Fast enough to regenerate every line in minutes.

Usage: .venv/bin/python scripts/tts_kokoro.py
Env: TTS_SCRIPT, TTS_TIMELINE, KOKORO_VOICE. Writes public/audio/<id>.wav and the timeline JSON.
"""
import hashlib
import json
import os
import pathlib

import numpy as np
import soundfile as sf

ROOT = pathlib.Path(__file__).resolve().parents[1]
SCRIPT = ROOT / os.environ.get("TTS_SCRIPT", "src/data/script.json")
TIMELINE = ROOT / os.environ.get("TTS_TIMELINE", "src/data/timeline.json")
OUT = ROOT / "public/audio"
VOICE = os.environ.get("KOKORO_VOICE", "af_heart")
SPEED = float(os.environ.get("KOKORO_SPEED", "0.96"))
SR = 24000
TARGET_RMS = 0.085
PEAK = 0.89


def trim(wav: np.ndarray) -> np.ndarray:
    frame = int(0.02 * SR)
    energy = np.array([np.sqrt(np.mean(np.square(wav[i : i + frame]))) for i in range(0, len(wav) - frame, frame)])
    loud = np.flatnonzero(energy > max(0.006, energy.max() * 0.03))
    if loud.size == 0:
        return wav
    head = max(0, loud[0] * frame - int(0.04 * SR))
    tail = min(len(wav), (loud[-1] + 1) * frame + int(0.12 * SR))
    out = wav[head:tail].copy()
    fade = int(0.03 * SR)
    out[-fade:] *= np.linspace(1, 0, fade)
    return out


def level(wav: np.ndarray) -> np.ndarray:
    rms = float(np.sqrt(np.mean(np.square(wav)))) or 1.0
    wav = wav * (TARGET_RMS / rms)
    peak = float(np.max(np.abs(wav))) or 1.0
    return wav * min(1.0, PEAK / peak)


def main() -> None:
    from kokoro import KPipeline

    script = json.loads(SCRIPT.read_text())
    previous = json.loads(TIMELINE.read_text()) if TIMELINE.exists() else {}
    OUT.mkdir(parents=True, exist_ok=True)
    pipe = KPipeline(lang_code="a", repo_id="hexgrad/Kokoro-82M")
    timeline = {}
    for scene in script["scenes"]:
        for line in scene["lines"]:
            lid = line["id"]
            spoken = line.get("say") or line["text"]
            digest = hashlib.sha256(json.dumps([spoken, VOICE, SPEED, "kokoro"]).encode()).hexdigest()[:16]
            path = OUT / f"{lid}.wav"
            old = previous.get(lid)
            if old and old.get("digest") == digest and path.exists():
                timeline[lid] = old
                continue
            parts = [np.asarray(audio, dtype=np.float32) for _, _, audio in pipe(spoken, voice=VOICE, speed=SPEED)]
            gap = np.zeros(int(0.18 * SR), dtype=np.float32)
            joined = np.concatenate([x for p in parts for x in (p, gap)][:-1]) if parts else gap
            wav = level(trim(joined))
            sf.write(path, wav, SR, subtype="PCM_16")
            timeline[lid] = {"seconds": round(len(wav) / SR, 3), "digest": digest, "engine": f"kokoro {VOICE}"}
            print(f"{lid} {timeline[lid]['seconds']:6.2f}s", flush=True)
    TIMELINE.write_text(json.dumps(timeline, indent=1, ensure_ascii=False) + "\n")
    print(f"lines {len(timeline)}  speech {sum(v['seconds'] for v in timeline.values()):.1f}s")


if __name__ == "__main__":
    main()
