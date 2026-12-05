import argparse
import hashlib
import os
from pathlib import Path
import tempfile


ADAPTER = "5d912090c78cc43010980daa7310c586461bc43187248240a3f8984f08946d5e"
BASES = {"3793e1e6e2266919d6e015287221b41100175a98eddaba92e111aed3b05c93c4", "41e51fb0be5f472d323055f2734d986d5a2429570973508fa6322f3f07f6d7f3"}


def main():
    parser = argparse.ArgumentParser(description="Start the trained Kreationale runner on loopback")
    parser.add_argument("base", type=Path)
    parser.add_argument("--server", default="llama-server")
    parser.add_argument("--port", type=int, default=8080)
    args = parser.parse_args()
    with args.base.open("rb") as handle:
        if hashlib.file_digest(handle, "sha256").hexdigest() not in BASES:
            parser.error("Base weights do not match a pinned Q4_K_M or Q5_K_M export")
    folder = Path(__file__).resolve().parents[1] / "public/models/kreationale-5d912090"
    payload = b"".join((folder / f"adapter-{i}.bin").read_bytes() for i in (1, 2))
    if hashlib.sha256(payload).hexdigest() != ADAPTER:
        parser.error("Trained adapter digest mismatch")
    cache = folder.parents[2] / "training/out/serve"
    cache.mkdir(parents=True, exist_ok=True)
    output = cache / "kreationale-5d912090.gguf"
    with tempfile.NamedTemporaryFile(dir=cache, delete=False) as handle:
        handle.write(payload)
        temporary = handle.name
    os.replace(temporary, output)
    os.execvp(args.server, [args.server, "--model", str(args.base.resolve()), "--lora", str(output), "--alias", "kreationale-lfm3-1.7b", "--host", "127.0.0.1", "--port", str(args.port), "--ctx-size", "1536", "--parallel", "1", "--jinja", "--no-warmup"])


if __name__ == "__main__":
    main()
