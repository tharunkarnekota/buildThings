"""Narration + caption timing with Kokoro (voice am_michael).

Usage:  pipeline\\.venv\\Scripts\\python pipeline\\narrate.py <lines.json> <out_dir>
lines.json: {"voice": "am_michael", "pause": 0.35, "lines": [{"id": "s1", "text": "..."}]}
Writes <out_dir>/narration.wav and <out_dir>/timing.json:
  {"duration": s, "lines": [{"id","text","start","end","captions":[{"text","start","end"}]}]}
Each line is rendered separately, so its start/end are exact. Captions split a line into
short chunks (<= 6 words) timed by character share inside that line.
"""
import json, re, sys
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parent
MAX_WORDS = 6

def chunks(text):
    """Split into sentences, then each sentence into evenly sized chunks of <= MAX_WORDS."""
    out = []
    for sent in re.split(r"(?<=[.?!])\s+", text.strip()):
        words = sent.split()
        if not words:
            continue
        n = -(-len(words) // MAX_WORDS)  # ceil
        size = -(-len(words) // n)
        out += [" ".join(words[i:i + size]) for i in range(0, len(words), size)]
    return out

def main(spec_path, out_dir):
    spec = json.loads(Path(spec_path).read_text(encoding="utf-8"))
    voice = spec.get("voice", "am_michael")
    pause = float(spec.get("pause", 0.35))
    out = Path(out_dir); out.mkdir(parents=True, exist_ok=True)
    k = Kokoro(str(ROOT / "models" / "kokoro-v1.0.onnx"), str(ROOT / "models" / "voices-v1.0.bin"))

    audio, t, lines, rate = [], 0.0, [], 24000
    for ln in spec["lines"]:
        samples, rate = k.create(ln["text"], voice=voice, speed=float(spec.get("speed", 1.0)), lang="en-us")
        dur = len(samples) / rate
        parts = chunks(ln["text"])
        total_chars = sum(len(p) for p in parts) or 1
        caps, c = [], t
        for p in parts:
            d = dur * len(p) / total_chars
            caps.append({"text": p, "start": round(c, 3), "end": round(c + d, 3)})
            c += d
        lines.append({"id": ln["id"], "text": ln["text"], "start": round(t, 3), "end": round(t + dur, 3), "captions": caps})
        audio.append(samples)
        audio.append(np.zeros(int(pause * rate), dtype=samples.dtype))
        t += dur + pause
        print(f"{ln['id']:<6}{dur:6.2f}s  {ln['text'][:60]}")

    sf.write(out / "narration.wav", np.concatenate(audio), rate)
    (out / "timing.json").write_text(json.dumps({"duration": round(t, 3), "voice": voice, "lines": lines}, indent=1), encoding="utf-8")
    print(f"total {t:.2f}s -> {out}")

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
