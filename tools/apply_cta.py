"""Swap a film's last spoken paragraph for the channel's fixed closing line (engine/cta). usage: apply_cta.py <video dir> [cta-george]
Keeps the first versions in audio/v1. Rewrites audio/voice.wav, web/words.json, web/beats.json. Always starts from audio/v1, so it can be run again."""
import json, os, shutil, subprocess, sys
import numpy as np
from pauses import bad_pauses
D = sys.argv[1]; SR = 48000; R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); B = f'{D}/audio/v1'; sys.stdout.reconfigure(encoding='utf-8')
PAUSE, TAIL = 0.35, 1.0; CTA = sys.argv[2] if len(sys.argv) > 2 else 'cta'
if not os.path.exists(B):
    os.makedirs(B)
    for f in ('audio/voice.wav', 'audio/cues.json', 'web/words.json', 'web/beats.json', 'web/story.js'): os.path.exists(f'{D}/{f}') and shutil.copy2(f'{D}/{f}', B)
dec = lambda f: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).astype(np.float64)
W = json.load(open(f'{B}/words.json', encoding='utf-8')); b = json.load(open(f'{B}/beats.json')); last = max(w['p'] for w in W); keep = [w for w in W if w['p'] < last]; e = keep[-1]['e']; nxt = next(w['s'] for w in W if w['p'] == last)
v = dec(f'{B}/voice.wav'); c = dec(f'{R}/engine/{CTA}/cta.mp3'); C = json.load(open(f'{R}/engine/{CTA}/words.json', encoding='utf-8'))
def level(x): s = np.array([np.sqrt(np.mean(x[i:i + 2400] ** 2)) for i in range(0, len(x) - 2400, 2400)]); return np.sqrt(np.mean(s[s > s.max() * .15] ** 2))
cut = int((e + nxt) / 2 * SR)
# The marked word times can be 0.2 s late, so the first bit of the old closing line stayed in (films 011 to 024). Cut inside the last real silence instead.
h = SR // 100; i0 = max(0, cut - 2 * SR); q = [np.sqrt(np.mean(v[k:k + h] ** 2)) < 10 ** (-55 / 20) for k in range(i0, cut - h, h)]; end = len(q)
while end and not all(q[max(0, end - 8):end]): end -= 1
if end < 8: sys.exit(f'{D}: no silence found before the closing line, look at the voice')
st = end
while st and q[st - 1]: st -= 1
cut = min(cut, i0 + st * h + min((end - st) * h, int(.15 * SR))); a = v[:cut].copy(); f = int(.02 * SR); a[-f:] *= np.linspace(1, 0, f); at = e + PAUSE # the closing line starts here
c = c * level(a[-40 * SR:]) / level(c); END = round(at + C[-1]['e'] + TAIL, 2); out = np.zeros(int(END * SR)); out[:len(a)] = a; i = int(at * SR); n = min(len(c), len(out) - i); out[i:i + n] += c[:n]
if bad_pauses(out): sys.exit(f'{D}: a pause cuts speech at {bad_pauses(out)}, nothing written. Films 002 to 023 were repaired in audio/voice.wav, not in audio/v1 (tools/fix_pauses.py)')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '-', '-c:a', 'pcm_s16le', f'{D}/audio/voice.wav'], input=np.clip(out, -1, 1).astype(np.float32).tobytes(), check=True)
json.dump(keep + [{**w, 's': round(w['s'] + at, 3), 'e': round(w['e'] + at, 3), 'p': last} for w in C], open(f'{D}/web/words.json', 'w', encoding='utf-8'), ensure_ascii=False)
json.dump({'END': END, 'P': b['P'][:-1] + [round(at, 3)]}, open(f'{D}/web/beats.json', 'w')); print(D, 'closing line at', round(at, 2), 'END', b['END'], '->', END)
