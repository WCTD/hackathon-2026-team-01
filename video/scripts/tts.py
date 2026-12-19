"""Narration for the judges video. Chatterbox, local, with an emotion dial per scene.

Every line is generated several times. Whisper listens to each take, and the take that
matches the script best, at a natural speaking rate, without dead air, is kept.

Usage: .venv-cb/bin/python scripts/tts.py [line ids to force]
Writes public/audio/<id>.wav, public/audio/takes/, and src/data/timeline.json.
"""
import difflib
import hashlib
import json
import os
import pathlib
import re
import shutil
import subprocess
import sys

import numpy as np
import soundfile as sf
import torch

ROOT = pathlib.Path(__file__).resolve().parents[1]
SCRIPT = ROOT / os.environ.get("TTS_SCRIPT", "src/data/script.json")
TIMELINE = ROOT / os.environ.get("TTS_TIMELINE", "src/data/timeline.json")
OUT = ROOT / "public/audio"
TAKES = OUT / "takes"
TARGET_RMS = 0.085
PEAK = 0.89
DEVICE = "mps" if torch.backends.mps.is_available() else "cpu"

_load = torch.load


def _load_on_device(*args, **kwargs):
    kwargs.setdefault("map_location", torch.device(DEVICE))
    return _load(*args, **kwargs)


torch.load = _load_on_device


def trim(wav: np.ndarray, sr: int) -> np.ndarray:
    frame = int(0.02 * sr)
    energy = np.array([np.sqrt(np.mean(np.square(wav[i : i + frame]))) for i in range(0, len(wav) - frame, frame)])
    loud = np.flatnonzero(energy > max(0.006, energy.max() * 0.03))
    if loud.size == 0:
        return wav
    head = max(0, loud[0] * frame - int(0.04 * sr))
    tail = min(len(wav), (loud[-1] + 1) * frame + int(0.12 * sr))
    out = wav[head:tail].copy()
    fade = int(0.03 * sr)
    out[-fade:] *= np.linspace(1, 0, fade)
    return out


def level(wav: np.ndarray) -> np.ndarray:
    rms = float(np.sqrt(np.mean(np.square(wav)))) or 1.0
    wav = wav * (TARGET_RMS / rms)
    peak = float(np.max(np.abs(wav))) or 1.0
    return wav * min(1.0, PEAK / peak)


def stretch(wav: np.ndarray, sr: int, tempo: float) -> np.ndarray:
    if abs(tempo - 1) < 1e-3:
        return wav
    run = subprocess.run(
        ["ffmpeg", "-hide_banner", "-loglevel", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "pipe:0", "-af", f"atempo={tempo}", "-f", "f32le", "pipe:1"],
        input=wav.astype(np.float32).tobytes(),
        capture_output=True,
        check=True,
    )
    return np.frombuffer(run.stdout, dtype=np.float32).copy()


def longest_gap(wav: np.ndarray, sr: int) -> float:
    frame = int(0.02 * sr)
    energy = np.array([np.sqrt(np.mean(np.square(wav[i : i + frame]))) for i in range(0, len(wav) - frame, frame)])
    quiet = energy < max(0.004, energy.max() * 0.02)
    best = run = 0
    for q in quiet:
        run = run + 1 if q else 0
        best = max(best, run)
    return best * 0.02


def words(text: str) -> list[str]:
    from num2words import num2words

    text = re.sub(r"(\d+(?:\.\d+)?)%", lambda m: f"{m.group(1)} percent", text.lower().replace(",", ""))
    text = re.sub(r"\d+(?:\.\d+)?", lambda m: f" {num2words(float(m.group()) if '.' in m.group() else int(m.group()))} ", text)
    return re.findall(r"[a-z]+", text.replace("-", " "))


def main() -> None:
    script = json.loads(SCRIPT.read_text())
    engine = script["engine"]
    previous = json.loads(TIMELINE.read_text()) if TIMELINE.exists() else {}
    force = set(sys.argv[1:])
    OUT.mkdir(parents=True, exist_ok=True)
    TAKES.mkdir(parents=True, exist_ok=True)
    model = None
    timeline = {}
    import mlx_whisper

    for scene in script["scenes"]:
        mood = {**engine, **scene.get("mood", {})}
        for line in scene["lines"]:
            lid = line["id"]
            spoken = line.get("say") or line["text"]
            settings = {**mood, **line.get("mood", {})}
            digest = hashlib.sha256(json.dumps([spoken, settings], sort_keys=True).encode()).hexdigest()[:16]
            path = OUT / f"{lid}.wav"
            old = previous.get(lid)
            if old and old.get("digest") == digest and path.exists() and lid not in force:
                timeline[lid] = old
                continue
            if model is None:
                from chatterbox.tts import ChatterboxTTS

                model = ChatterboxTTS.from_pretrained(device=DEVICE)
            target = words(spoken)
            best = None
            for take in range(settings["takes"]):
                seed = settings["seed"] + take * 101
                torch.manual_seed(seed)
                wav = model.generate(spoken, exaggeration=settings["exaggeration"], cfg_weight=settings["cfg"], temperature=settings["temperature"])
                wav = level(trim(stretch(wav.squeeze(0).cpu().numpy().astype(np.float32), model.sr, settings["tempo"]), model.sr))
                take_path = TAKES / f"{lid}-{take}.wav"
                sf.write(take_path, wav, model.sr, subtype="PCM_16")
                heard = mlx_whisper.transcribe(str(take_path), path_or_hf_repo="mlx-community/whisper-small.en-mlx")["text"]
                match = difflib.SequenceMatcher(a=target, b=words(heard), autojunk=False).ratio()
                seconds = len(wav) / model.sr
                rate = len(target) / seconds * 60
                gap = longest_gap(wav, model.sr)
                score = match - max(0.0, abs(rate - 195) - 35) / 200 - max(0.0, gap - 0.75)
                print(f"  {lid} take {take} seed {seed}: match {match:.3f} {rate:5.1f} wpm gap {gap:.2f}s score {score:.3f} | {heard.strip()}", flush=True)
                if best is None or score > best[0]:
                    best = (score, take, seed, seconds, match, heard.strip())
                if match >= 0.97 and score >= match - 1e-6:
                    break
            score, take, seed, seconds, match, heard = best
            shutil.copyfile(TAKES / f"{lid}-{take}.wav", path)
            timeline[lid] = {"seconds": round(seconds, 3), "digest": digest, "take": take, "seed": seed, "match": round(match, 3), "heard": heard}
            print(f"{lid} {seconds:6.2f}s take {take} match {match:.3f}", flush=True)
            TIMELINE.write_text(json.dumps({**previous, **timeline}, indent=1, ensure_ascii=False) + "\n")
    TIMELINE.write_text(json.dumps(timeline, indent=1, ensure_ascii=False) + "\n")
    total = sum(item["seconds"] for item in timeline.values())
    print(f"lines {len(timeline)}  speech {total:.1f}s")


if __name__ == "__main__":
    main()
