"""Kokoro voice test: render the same narration with several voices and time it.

Run:  pipeline\\.venv\\Scripts\\python pipeline\\voice_test.py
Output: voice-test\\<voice>.wav (+ .mp3 if ffmpeg is on PATH) and a speed report.
"""
import shutil, subprocess, time
from pathlib import Path

import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parent.parent
MODELS = ROOT / "pipeline" / "models"
OUT = ROOT / "voice-test"
OUT.mkdir(exist_ok=True)

TEXT = (
    "Every week, my AI coding tool gives me a usage limit. And every week, some of it is left over "
    "when the limit resets. Unused. Gone. "
    "So on this channel, I do something different. Before my usage resets, I take whatever is left "
    "and build one useful thing with it. A real project. Built with Claude Code. Recorded from start to finish. "
    "You will see the prompts I use, the mistakes I make, and the real usage numbers at the end. "
    "No fake demos. No guessed statistics. Just real builds, explained in simple English. "
    "This is Y 2 Waste Leftover AI Tokens. Don't let them expire. Build something useful."
)

VOICES = ["af_heart", "am_michael", "bm_george", "bf_emma"]

kokoro = Kokoro(str(MODELS / "kokoro-v1.0.onnx"), str(MODELS / "voices-v1.0.bin"))
ffmpeg = shutil.which("ffmpeg")

print(f"{'voice':<12}{'audio s':>9}{'render s':>10}{'x realtime':>12}")
for voice in VOICES:
    t0 = time.perf_counter()
    samples, rate = kokoro.create(TEXT, voice=voice, speed=1.0, lang="en-us" if voice[0] == "a" else "en-gb")
    took = time.perf_counter() - t0
    wav = OUT / f"{voice}.wav"
    sf.write(wav, samples, rate)
    dur = len(samples) / rate
    print(f"{voice:<12}{dur:>9.1f}{took:>10.1f}{dur / took:>12.2f}")
    if ffmpeg:
        subprocess.run([ffmpeg, "-y", "-loglevel", "error", "-i", str(wav), "-b:a", "128k", str(wav.with_suffix(".mp3"))], check=False)

print(f"\nFiles in {OUT}")
