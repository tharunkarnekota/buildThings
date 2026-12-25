"""Sarvam Bulbul v3 voice test: Telugu + Hindi samples, plus free Kokoro Hindi for comparison.

Run (PowerShell, after setting $env:SARVAM_API_KEY):
  & "d:\Youtube channel\pipeline\.venv\Scripts\python.exe" "d:\Youtube channel\pipeline\tools\sarvam_test.py"
Output: d:\Youtube channel\voice-test\sarvam\*.wav  (+ report.txt)
Uses about 2,500 characters of Sarvam credit (a few rupees).
"""
import base64, json, os, sys, time, urllib.error, urllib.request
from pathlib import Path

OUT = Path(__file__).resolve().parents[2] / "voice-test" / "sarvam"
OUT.mkdir(parents=True, exist_ok=True)
KEY = os.environ.get("SARVAM_API_KEY")
if not KEY:
    sys.exit("SARVAM_API_KEY is not set in this window. Run:  $env:SARVAM_API_KEY=\"<your key>\"")

TEXTS = {
    "te": "నమస్కారం! ఈ రోజు మనం ఒక్క prompt తో ఒక Money Tracker app ని ఎలా తయారు చేయాలో చూద్దాం. "
          "మీ ఖర్చులను type చేయండి లేదా మాట్లాడండి, మిగతా పని app చూసుకుంటుంది. Leftover AI tokens వృథా చేయకండి!",
    "hi": "नमस्ते! आज हम सिर्फ़ एक prompt से एक Money Tracker app बनाना सीखेंगे। "
          "अपना खर्च type करें या बोलें, बाकी काम app खुद कर देगा। Leftover AI tokens बर्बाद मत कीजिए!",
}
VOICES = {
    "te": ["shubh", "rahul", "vijay", "kavitha", "shruti"],
    "hi": ["shubh", "aditya", "priya"],
}

def sarvam(text, lang, speaker):
    body = {"text": text, "language_code": lang, "speaker": speaker, "model": "bulbul:v3", "speech_sample_rate": 24000}
    for attempt in range(2):
        req = urllib.request.Request("https://api.sarvam.ai/text-to-speech", data=json.dumps(body).encode("utf-8"),
                                     headers={"api-subscription-key": KEY, "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                return base64.b64decode("".join(json.loads(r.read())["audios"]))
        except urllib.error.HTTPError as e:
            msg = e.read().decode("utf-8", "ignore")
            if attempt == 0 and e.code in (400, 422) and "language_code" in msg:   # older API field name
                body["target_language_code"] = body.pop("language_code"); continue
            raise RuntimeError(f"HTTP {e.code}: {msg[:300]}")

report = []
for lang, speakers in VOICES.items():
    for sp in speakers:
        t0 = time.time()
        try:
            wav = sarvam(TEXTS[lang], f"{lang}-IN", sp)
            f = OUT / f"sarvam-{lang}-{sp}.wav"; f.write_bytes(wav)
            line = f"OK   sarvam {lang}-IN {sp:<8} {time.time() - t0:4.1f}s -> {f.name}"
        except Exception as e:
            line = f"FAIL sarvam {lang}-IN {sp:<8} {e}"
        print(line); report.append(line)

# Free comparison: Kokoro's Hindi voices (Kokoro has no Telugu)
try:
    import soundfile as sf
    from kokoro_onnx import Kokoro
    m = Path(__file__).resolve().parents[1] / "models"
    k = Kokoro(str(m / "kokoro-v1.0.onnx"), str(m / "voices-v1.0.bin"))
    for v in ("hm_omega", "hf_alpha"):
        s, rate = k.create(TEXTS["hi"], voice=v, speed=1.0, lang="hi")
        f = OUT / f"kokoro-hi-{v}.wav"; sf.write(f, s, rate)
        line = f"OK   kokoro hi {v} -> {f.name}"; print(line); report.append(line)
except Exception as e:
    line = f"SKIP kokoro hindi: {e}"; print(line); report.append(line)

(OUT / "report.txt").write_text("\n".join(report) + "\n", encoding="utf-8")
print(f"\nDone. Listen to the files in: {OUT}")
