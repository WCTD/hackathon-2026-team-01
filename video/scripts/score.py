"""Fits the score to the cut. The score is an original instrumental generated locally with ACE-Step 1.5 (MIT).

Usage: .venv-cb/bin/python scripts/score.py path/to/ace-output.wav
Trims leading and trailing silence, aligns the track's own ending with the end of the video,
levels it to -20 LUFS, and writes public/audio/score.m4a and src/data/music.json.
"""
import json
import pathlib
import subprocess
import sys

import numpy as np
import pyloudnorm
import soundfile as sf

ROOT = pathlib.Path(__file__).resolve().parents[1]
FPS = 30


def video_seconds() -> float:
    script = json.loads((ROOT / "src/data/script.json").read_text())
    clips = json.loads((ROOT / "src/data/timeline.json").read_text())
    pacing = json.loads((ROOT / "src/data/pacing.json").read_text())
    frames = 0
    for scene in script["scenes"]:
        clock = pacing["lead"]
        for line in scene["lines"]:
            clock += clips[line["id"]]["seconds"] + pacing["gap"]
        frames += round((clock - pacing["gap"] + pacing["tail"] + pacing["hold"].get(scene["id"], 0)) * FPS)
    return frames / FPS


def main() -> None:
    source = pathlib.Path(sys.argv[1])
    audio, sr = sf.read(source, always_2d=True)
    loud = np.flatnonzero(np.abs(audio).max(axis=1) > 10 ** (-50 / 20))
    audio = audio[loud[0] : loud[-1] + 1]
    need = video_seconds() + 0.5
    have = len(audio) / sr
    offset = max(0.0, have - need)
    audio = audio[int(offset * sr) :]
    if len(audio) / sr < need:
        audio = np.concatenate([audio, np.zeros((int(need * sr) - len(audio), audio.shape[1]))])
    fade = int(1.2 * sr)
    if offset > 0:
        audio[:fade] *= np.linspace(0, 1, fade)[:, None]
    meter = pyloudnorm.Meter(sr)
    gain = -20 - meter.integrated_loudness(audio)
    audio = audio * 10 ** (gain / 20)
    peak = np.abs(audio).max()
    if peak > 0.89:
        audio *= 0.89 / peak
    wav = ROOT / ".cache/score.wav"
    wav.parent.mkdir(exist_ok=True)
    sf.write(wav, audio, sr, subtype="PCM_24")
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(wav), "-ar", "48000", "-c:a", "aac", "-b:a", "256k", str(ROOT / "public/audio/score.m4a")], check=True)
    meta = {"source": source.name, "generator": "ACE-Step 1.5, local, MIT", "seconds": round(len(audio) / sr, 3), "offset": round(offset, 3), "gainDb": round(gain, 2)}
    (ROOT / "src/data/music.json").write_text(json.dumps(meta, indent=1) + "\n")
    print(json.dumps(meta))


if __name__ == "__main__":
    main()
