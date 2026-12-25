"""Same Telugu story with Sarvam Bulbul v3 and ElevenLabs v3, for a side-by-side listen.

Set in the same PowerShell window (either or both):
  $env:SARVAM_API_KEY="<key>"      $env:ELEVENLABS_API_KEY="<key>"
Run:
  & "d:\Youtube channel\pipeline\.venv\Scripts\python.exe" "d:\Youtube channel\pipeline\tools\telugu_voice_compare.py"
Text: voice-test\telugu-story.txt   Output: voice-test\telugu-compare\
An engine whose key is not set is skipped.
"""
import base64, json, os, sys, time, urllib.error, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
TEXT = (ROOT / "voice-test" / "telugu-story.txt").read_text(encoding="utf-8").strip()
OUT = ROOT / "voice-test" / "telugu-compare"; OUT.mkdir(parents=True, exist_ok=True)
sys.stdout.reconfigure(encoding="utf-8")

SARVAM_VOICES = ["shubh", "vijay", "kavitha"]
# ElevenLabs default (premade) voices, usable on the free plan; eleven_v3 is the model that supports Telugu.
ELEVEN_VOICES = {"george": "JBFqnCBsd6RMkjVDRZzb", "brian": "nPczCjzI2devNBz1zQrb"}

def post(url, body, headers):
    req = urllib.request.Request(url, data=json.dumps(body).encode("utf-8"), headers={**headers, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            return r.read()
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"HTTP {e.code}: {e.read().decode('utf-8', 'ignore')[:300]}")

def run(label, fn):
    t0 = time.time()
    try:
        name = fn()
        line = f"OK   {label:<22} {time.time() - t0:5.1f}s -> {name}"
    except Exception as e:
        line = f"FAIL {label:<22} {e}"
    print(line, flush=True); return line

report = [f"text: {len(TEXT)} characters"]
print(report[0])

if os.environ.get("SARVAM_API_KEY"):
    key = os.environ["SARVAM_API_KEY"]
    for sp in SARVAM_VOICES:
        def go(sp=sp):
            raw = post("https://api.sarvam.ai/text-to-speech",
                       {"text": TEXT, "language_code": "te-IN", "speaker": sp, "model": "bulbul:v3", "speech_sample_rate": 24000},
                       {"api-subscription-key": key})
            f = OUT / f"sarvam-{sp}.wav"; f.write_bytes(base64.b64decode("".join(json.loads(raw)["audios"]))); return f.name
        report.append(run(f"sarvam {sp}", go))
else:
    report.append("SKIP sarvam (SARVAM_API_KEY not set)"); print(report[-1])

if os.environ.get("ELEVENLABS_API_KEY"):
    key = os.environ["ELEVENLABS_API_KEY"]
    for name, vid in ELEVEN_VOICES.items():
        def go(name=name, vid=vid):
            audio = post(f"https://api.elevenlabs.io/v1/text-to-speech/{vid}?output_format=mp3_44100_128",
                         {"text": TEXT, "model_id": "eleven_v3"}, {"xi-api-key": key, "Accept": "audio/mpeg"})
            f = OUT / f"elevenlabs-{name}.mp3"; f.write_bytes(audio); return f.name
        report.append(run(f"elevenlabs {name}", go))
else:
    report.append("SKIP elevenlabs (ELEVENLABS_API_KEY not set)"); print(report[-1])

(OUT / "report.txt").write_text("\n".join(report) + "\n", encoding="utf-8")
print(f"\nDone. Listen in: {OUT}")
