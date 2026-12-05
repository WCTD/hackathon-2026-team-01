#!/usr/bin/env python3
"""Copies the trained adapter into training/adapter at half precision.

Half precision halves the file. The evaluation loads this copy, so the
published numbers describe the published weights.

    python training/export_adapter.py
"""
from __future__ import annotations

import argparse
import shutil
from pathlib import Path

import torch
from safetensors.torch import load_file, save_file

ROOT = Path(__file__).resolve().parent.parent


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--source", type=Path, default=ROOT / "training/out/adapter")
    parser.add_argument("--target", type=Path, default=ROOT / "training/adapter")
    args = parser.parse_args()

    args.target.mkdir(parents=True, exist_ok=True)
    weights = load_file(str(args.source / "adapter_model.safetensors"))
    save_file({name: tensor.to(torch.float16) for name, tensor in weights.items()}, str(args.target / "adapter_model.safetensors"), metadata={"format": "pt"})
    shutil.copyfile(args.source / "adapter_config.json", args.target / "adapter_config.json")
    size = (args.target / "adapter_model.safetensors").stat().st_size
    print(f"tensors={len(weights)} bytes={size}")


if __name__ == "__main__":
    main()
