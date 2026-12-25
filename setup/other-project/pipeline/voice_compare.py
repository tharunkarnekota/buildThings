"""Kokoro vs ElevenLabs: render the same 2-minute script and time it.

Run:  pipeline\\.venv\\Scripts\\python pipeline\\voice_compare.py [kokoro] [eleven]
- kokoro: local, free. Voices below.
- eleven: needs env var ELEVENLABS_API_KEY (free account is enough for this test;
  free-plan audio is NOT licensed for commercial use, so it is for comparison only).
Output: voice-test\\compare\\<engine>-<voice>.mp3 and a report (report.txt).
"""
import json, os, shutil, subprocess, sys, time, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TEXT = (ROOT / "voice-test" / "script-2min.txt").read_text(encoding="utf-8").strip()
OUT = ROOT / "voice-test" / "compare"
OUT.mkdir(parents=True, exist_ok=True)
FFMPEG = shutil.which("ffmpeg")
report = []

def to_mp3(wav):
    if FFMPEG:
        subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-i", str(wav), "-b:a", "128k",
                        str(wav.with_suffix(".mp3"))], check=False)
        wav.unlink()

def audio_seconds(path):
    probe = shutil.which("ffprobe")
    if not probe:
        return None
    r = subprocess.run([probe, "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                       capture_output=True, text=True)
    try:
        return float(r.stdout.strip())
    except ValueError:
        return None

def log(engine, voice, dur, took, note=""):
    line = f"{engine:<11}{voice:<14}audio {dur:6.1f}s  render {took:6.1f}s  speed {dur / took:5.2f}x realtime  {note}"
    print(line)
    report.append(line)

def run_kokoro():
    import soundfile as sf
    from kokoro_onnx import Kokoro
    m = ROOT / "pipeline" / "models"
    k = Kokoro(str(m / "kokoro-v1.0.onnx"), str(m / "voices-v1.0.bin"))
    for voice, lang in (("am_michael", "en-us"), ("af_heart", "en-us"), ("bm_george", "en-gb")):
        t0 = time.perf_counter()
        samples, rate = k.create(TEXT, voice=voice, speed=1.0, lang=lang)
        took = time.perf_counter() - t0
        wav = OUT / f"kokoro-{voice}.wav"
        sf.write(wav, samples, rate)
        log("kokoro", voice, len(samples) / rate, took, f"{rate} Hz")
        to_mp3(wav)

def run_eleven():
    key = os.environ.get("ELEVENLABS_API_KEY")
    if not key:
        print("eleven: set ELEVENLABS_API_KEY first (skipped)")
        return
    # Premade voices: George (warm narrator) and Brian (deep narrator). IDs are ElevenLabs' public premade voices.
    voices = {"george": "JBFqnCBsd6RMkjVDRZzb", "brian": "nPczCjzI2devNBz1zQrb"}
    model = os.environ.get("ELEVENLABS_MODEL", "eleven_multilingual_v2")
    for name, vid in voices.items():
        req = urllib.request.Request(
            f"https://api.elevenlabs.io/v1/text-to-speech/{vid}?output_format=mp3_44100_128",
            data=json.dumps({"text": TEXT, "model_id": model}).encode(),
            headers={"xi-api-key": key, "Content-Type": "application/json", "Accept": "audio/mpeg"})
        t0 = time.perf_counter()
        try:
            audio = urllib.request.urlopen(req, timeout=180).read()
        except Exception as e:  # report and continue; never crash the comparison
            print(f"eleven {name}: failed: {e}")
            continue
        took = time.perf_counter() - t0
        mp3 = OUT / f"eleven-{name}.mp3"
        mp3.write_bytes(audio)
        dur = audio_seconds(mp3) or 0.0
        log("elevenlabs", name, dur, took, f"model {model}")

if __name__ == "__main__":
    which = sys.argv[1:] or ["kokoro", "eleven"]
    print(f"script: {len(TEXT.split())} words, {len(TEXT)} characters\n")
    report.append(f"script: {len(TEXT.split())} words, {len(TEXT)} characters")
    if "kokoro" in which:
        run_kokoro()
    if "eleven" in which:
        run_eleven()
    (OUT / "report.txt").write_text("\n".join(report) + "\n", encoding="utf-8")
    print(f"\nFiles and report: {OUT}")
