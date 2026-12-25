"""Kokoro am_michael voice for Cinematic Skill's tts_say.py --cmd hook.

Usage (from tts_say.py):  --cmd '"<pipeline>/.venv/Scripts/python.exe" "<pipeline>/cinematic/kokoro_say.py" {txt} {out}'
Reads the text file, writes a WAV with the channel voice.
"""
import sys
from pathlib import Path

import soundfile as sf
from kokoro_onnx import Kokoro

models = Path(__file__).resolve().parents[1] / "models"
text = Path(sys.argv[1]).read_text(encoding="utf-8").strip()
out = sys.argv[2]
k = Kokoro(str(models / "kokoro-v1.0.onnx"), str(models / "voices-v1.0.bin"))
samples, rate = k.create(text, voice="am_michael", speed=1.0, lang="en-us")
sf.write(out, samples, rate)
