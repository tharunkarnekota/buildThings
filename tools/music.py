"""Peaceful background music for a film: harp melody, soft piano chords, a warm pad. No drums. Same calm chord walk as the channel's older videos (home chord, IV, V, pentatonic tune), mostly major so it stays happy.
Notes come from earshot (engine/music/notes, free to use). usage: music.py <video dir> <key as MIDI note, 48 to 53> [seed] [harp | guitar]  -> audio/music.wav (stereo, 48 kHz)
harp = harp tune, piano chords, pad. guitar = slow soft guitar picking, pad, a rare far vibraphone note: fewer notes and darker, stays out of the voice's way (key 48).
The chords are timed so that the last one, the home chord, starts with the closing line and rings out at the end."""
import glob, json, os, re, subprocess, sys
import numpy as np
D, KEY, SEED = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]) if len(sys.argv) > 3 else 1; STYLE = sys.argv[4] if len(sys.argv) > 4 else 'harp'; SR = 48000; R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
b = json.load(open(f'{D}/web/beats.json')); END, P = b['END'], b['P']; N = int((END + 0.05) * SR); r = np.random.default_rng(SEED)
def dec(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).astype(np.float64)
bank = {}
for f in glob.glob(f'{R}/engine/music/notes/*.wav'):
    v, m = re.match(r'(.+)_(\d+)\.wav', os.path.basename(f)).groups(); x = dec(f); on = max(0, np.argmax(np.abs(x) > np.abs(x).max() * .05) - 48); x = x[on:].copy(); t = np.arange(len(x)) / SR
    x *= np.minimum(1, t / .004) * np.clip((t[-1] - t) / 1.2, 0, 1); bank.setdefault(v, {})[int(m)] = x / np.sqrt(np.mean(x[:SR] ** 2)) * .1
def note(v, m): # nearest recorded note, moved by at most one semitone
    k = min(bank[v], key=lambda q: abs(q - m)); assert abs(k - m) <= 1, (v, m); s = 2 ** ((m - k) / 12); x = bank[v][k]; return x if k == m else np.interp(np.arange(0, len(x) - 1, s), np.arange(len(x)), x)
bus = np.zeros((N + 8 * SR, 2)); wet = np.zeros_like(bus)
def add(at, y, g, pan, rev):
    i = max(0, int(at * SR)); y = y[:len(bus) - i]; s = np.stack([y * np.cos(pan * np.pi / 2), y * np.sin(pan * np.pi / 2)], 1) * g * 1.414; bus[i:i + len(y)] += s; wet[i:i + len(y)] += s * rev
def pad(ms, d): # soft sines, three per note a little apart, slow in and out
    t = np.arange(int(d * SR)) / SR; e = np.sin(np.pi / 2 * np.minimum(1, t / 1.6)) ** 2 * np.sin(np.pi / 2 * np.clip((d - t) / 1.8, 0, 1)) ** 2
    return sum((np.sin(2 * np.pi * 440 * 2 ** ((m - 69) / 12) * k * t + i) + .25 * np.sin(4 * np.pi * 440 * 2 ** ((m - 69) / 12) * k * t)) for i, m in enumerate(ms) for k in (1, 1.0025, .9975)) * e / (3 * len(ms))
CH = [[0, 4, 7], [5, 9, 12], [0, 4, 7], [7, 11, 14]]; SC = [0, 2, 4, 7, 9, 12, 14, 16]; PAT = [0, 4, 2, 5, 3, 6, 4, 2, 0, 5, 3, 4, 7, 5, 4, 1]
n = 2 * round(P[-1] / 6.5 / 2); OFF = (4 - n) % 4 # every film gets the slow pace of the pot fridge film (about 6.5 s a chord); OFF makes the last chord the home chord
bar = P[-1] / n; step = bar / 16; print('chords', n + 1, 'each', round(bar, 2), 's, tempo', round(30 / step, 1))
GT = [[0, 7, 12, 16], [5, 12, 17, 21], [0, 7, 12, 16], [7, 11, 14, 19]]; PICK = [0, 2, 3, 2, 1, 2] # one string at a time, six slow plucks a chord
for i in range(n + 1 if STYLE == 'guitar' else 0):
    t0 = i * bar; g = [KEY + k for k in GT[(i + OFF) % 4]]; last = i == n
    add(t0 - .25 if i else 0, pad(g[:3], bar + 1.8), .07, .5, .5)
    for s in range(4 if last else 6):
        m = g[s] if last else g[PICK[s]]; add(t0 + (s * .22 if last else s * bar / 6 + r.normal(0, .008)) + .01, note('nylon_guitar', m), (.24 if s == 0 else .17) * r.uniform(.88, 1.08), .4 + .05 * s, .5)
    if i % 4 == 3 or last: add(t0 + bar * .5, note('vibraphone', KEY + (28 if last else 26)), .05, .65, 1)
for i in range(n + 1 if STYLE == 'harp' else 0):
    t0 = i * bar; ch = CH[(i + OFF) % 4]; last = i == n; busy = ((i + OFF) // 4) % 2 # every second round of chords has a fuller tune
    add(t0 - .25 if i else 0, pad([KEY + 12 + k if k < 0 else KEY + k for k in ch] + [KEY + 12], bar + 1.8), .05, .5, .5)
    low = KEY + ch[0]; low = low if low >= 48 else low + 12
    for j, m in enumerate([low, KEY + ch[1] if KEY + ch[1] >= 48 else KEY + ch[1] + 12, KEY + ch[2]]): add(t0 + .02 + .05 * j + (step * 8 if j and not last and busy else 0), note('felt_piano', m + (12 if j else 0)), .24 - .04 * j, .42, .5)
    if last:
        for j, k in enumerate([0, 4, 7, 12, 16, 19]): add(t0 + .1 + j * step * 1.5, note('harp', KEY + 12 + k), .2, .3 + .07 * j, .7)
        continue
    for s in range(16):
        on = s % 2 == 0 if busy else s % 4 == 0 or s in (6, 14)
        if on and r.random() > .1: add(t0 + s * step + r.normal(0, .006) + .01, note('harp', KEY + 12 + SC[PAT[(s + 4 * (i // 8)) % 16]]), (.24 if s % 8 == 0 else .18) * r.uniform(.85, 1.1), .35 + .3 * r.random(), .6)
L = int(2.6 * SR); t = np.arange(L) / SR; from scipy.signal import fftconvolve, butter, sosfilt
ir = np.stack([np.random.default_rng(q).standard_normal(L) for q in (5, 6)], 1) * (np.exp(-t * 2.6) * np.minimum(1, t / .02))[:, None]; ir = sosfilt(butter(2, [250, 3500], 'bandpass', fs=SR, output='sos'), ir, axis=0); ir /= np.sqrt((ir ** 2).sum(0))
y = bus + .55 * np.stack([fftconvolve(wet[:, q], ir[:, q])[:len(bus)] for q in (0, 1)], 1); y = sosfilt(butter(*((2, 2200) if STYLE == 'guitar' else (1, 6500)), fs=SR, output='sos'), y, axis=0); y = sosfilt(butter(2, 60, 'highpass', fs=SR, output='sos'), y, axis=0)[:N]
T = np.arange(N) / SR; y *= (np.minimum(1, T / .6) * np.sin(np.pi / 2 * np.clip((N / SR - T) / 1.3, 0, 1)))[:, None]; y *= .5 / np.abs(y).max()
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', '-c:a', 'pcm_s16le', f'{D}/audio/music.wav'], input=y.astype(np.float32).tobytes(), check=True)
