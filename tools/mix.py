"""Mix a film: Maddy's voice first, peaceful music (tools/music.py) and soft sound effects under it, then exact -14 LUFS with peaks under -1.5 dBTP.
usage: mix.py <video dir> <final.mp4, or - for sound only> [music level under the voice, dB, default -20.5 = measured 20 dB; film 004 used -17]     needs audio/voice.wav, audio/music.wav, audio/cues.json, render.mp4
No constant outdoor loop: the user found it noisy. Its files were nearly silent and boosting them made hiss, so a sound is never raised by more than BOOST dB.
cues.json: {"cues": [[name, start s, dB, length s or 0 = whole file, fade in, fade out], ...]}  name = engine/sfx/<name>.mp3. 0 dB = loudest part at -24 dBFS RMS."""
import json, os, re, subprocess, sys
import numpy as np
from scipy.ndimage import maximum_filter1d, uniform_filter1d
D, out = sys.argv[1], sys.argv[2]; SR = 48000; MUSIC, FX, BOOST, SKIP = float(sys.argv[3]) if len(sys.argv) > 3 else -20.5, -6, 14, {'day', 'night', 'crickets'}; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
def dec(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).astype(np.float64)
def rms(x, n): return np.sqrt(np.maximum(uniform_filter1d(x * x, n), 0))
END = json.load(open(f'{D}/web/beats.json'))['END']; N = int(END * SR); v = dec(f'{D}/audio/voice.wav')[:N]; v = np.pad(v, (0, N - len(v)))
sp = np.abs(v) > 0.02; v *= 10 ** (-19 / 20) / np.sqrt(np.mean(v[maximum_filter1d(sp, SR // 10)] ** 2)) # speaking level
cache, bed, late = {}, np.zeros(N), {}
for name, at, db, ln, fi, fo in json.load(open(f'{D}/audio/cues.json', encoding='utf-8'))['cues']:
    if name in SKIP or at >= N / SR: continue
    if name not in cache:
        x = dec(f'{ROOT}/engine/sfx/{name}.mp3'); r = rms(x, SR // 10); k = np.argmax(r > r.max() * 0.12); cache[name] = x[max(0, k - SR // 200 - SR // 20):] * min(10 ** (-24 / 20) / max(1e-6, r.max()), 10 ** (BOOST / 20))
    x = cache[name]; n = int((ln or len(x) / SR) * SR)
    if n > len(x): # loop with a crossfade
        c = min(SR // 2, len(x) // 4); f = np.linspace(0, 1, c); y = x.copy()
        while len(y) < n: y = np.concatenate([y[:-c], y[-c:] * np.sqrt(1 - f) + x[:c] * np.sqrt(f), x[c:]])
        x = y
    x = x[:n].copy(); a, b = int(max(fi, .004) * SR), int(max(fo, .02) * SR); a, b = min(a, n), min(b, n); x[:a] *= np.linspace(0, 1, a); x[n - b:] *= np.linspace(1, 0, b); s = int(at * SR); e = min(N, s + n)
    if s < N: bed[s:e] += x[:e - s] * 10 ** ((db + FX) / 20)
env = maximum_filter1d(rms(v, SR // 25), SR // 5); talk = uniform_filter1d(np.clip(env / 10 ** (-30 / 20), 0, 1), SR // 8); duck = 1 - 0.45 * np.clip(talk, 0, 1)
mu = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{D}/audio/music.wav', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).astype(np.float64).reshape(-1, 2)[:N]; mu = np.pad(mu, ((0, N - len(mu)), (0, 0)))
mu *= 10 ** ((-19 + MUSIC) / 20) / np.sqrt(np.mean(mu ** 2)); mu *= (1 + 0.35 * (1 - np.clip(uniform_filter1d(talk, SR), 0, 1)))[:, None] # MUSIC dB under the voice, a touch louder where nobody speaks
f = int(0.03 * SR); st = (v + bed * duck)[:, None] + mu; st[:f] *= np.linspace(0, 1, f)[:, None]; st[-f:] *= np.linspace(1, 0, f)[:, None]; st = st.astype(np.float32)
pre = f'{D}/audio/pre.wav'; subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', '-c:a', 'pcm_f32le', pre], input=st.tobytes(), check=True)
def meter(p):
    e = subprocess.run(['ffmpeg', '-hide_banner', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True, encoding='utf-8', errors='replace').stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1]), float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', e)[-1])
g = -14 - meter(pre)[0]
for _ in range(3): # the limiter takes a little loudness away, so correct for it
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', pre, '-af', f'volume={g:.2f}dB,aresample=192000,alimiter=limit=0.8:level=disabled:attack=2:release=60,aresample={SR}', '-ar', str(SR), f'{D}/audio/mix.wav'], check=True); l, p = meter(f'{D}/audio/mix.wav'); print('LUFS', l, 'peak', p)
    if abs(l + 14) < 0.15: break
    g += -14 - l
print('voice over music:', round(20 * np.log10(np.sqrt(np.mean(v[env > .02] ** 2)) / np.sqrt(np.mean(mu[env > .02] ** 2))), 1), 'dB'); print('voice over effects:', round(20 * np.log10(np.sqrt(np.mean(v[env > .02] ** 2)) / max(1e-9, np.sqrt(np.mean((bed * duck)[env > .02] ** 2)))), 1), 'dB')
if out != '-' and os.path.exists(f'{D}/render.mp4'): subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'{D}/render.mp4', '-i', f'{D}/audio/mix.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', out + '.part.mp4'], check=True); os.replace(out + '.part.mp4', out); print('written', out, meter(out))
