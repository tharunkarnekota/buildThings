"""Small sound toolkit for a video's make_audio.py: original synthesized music parts and sound effects (no samples, no licences).
usage in <videoDir>/make_audio.py:  sys.path.insert(0, '../../tools'); from sound import *; S = Sound()
Times come from web/beats.json and web/words.json, so a new voice moves the sounds with it."""
import json, wave
import numpy as np

SR = 48000


def noise(n, lo, hi, seed=0):
    n = int(n); X = np.fft.rfft(np.random.default_rng(seed).standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR)
    X[(f < lo) | (f > hi)] = 0; y = np.fft.irfft(X, n)
    return y / (np.max(np.abs(y)) + 1e-9)


def tt(dur): return np.arange(int(SR * dur)) / SR
def edge(t, dur, a=0.05, b=0.2): return np.minimum(1, t / a) * np.minimum(1, np.maximum(0, dur - t) / b)


# ---------- instruments ----------
def pluck(f, dur=0.9, bright=1.0):
    t = tt(dur); y = sum(a * np.exp(-t * (5 + 3 * k)) * np.sin(2 * np.pi * f * k * t) for k, a in [(1, 1), (2, .35 * bright), (3, .18 * bright), (4, .08 * bright)])
    return y * (1 - np.exp(-t * 300)) * np.minimum(1, (dur - t) / 0.05)


def bell(f, dur=1.4):
    t = tt(dur); return sum(a * np.exp(-t * d) * np.sin(2 * np.pi * f * k * t) for k, a, d in [(1, 1, 4), (2.76, .4, 7), (5.4, .18, 12)]) * np.minimum(1, (dur - t) / 0.1)


def pad(freqs, dur):
    t = tt(dur); y = sum(np.sin(2 * np.pi * f * d * t + i) for i, f in enumerate(freqs) for d in (1, 1.004, 0.996))
    return y / (3 * len(freqs)) * edge(t, dur, min(0.8, dur / 3), min(0.8, dur / 3))


def bass(f, dur=0.5):
    t = tt(dur); return np.tanh(1.6 * np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 4) * edge(t, dur, 0.005, 0.06)


def kick():
    t = tt(0.25); return np.sin(2 * np.pi * (48 * t + 5 * (1 - np.exp(-t * 30)))) * np.exp(-t * 14)


def hat(seed=0, dur=0.06): return noise(SR * dur, 5000, 11000, seed) * np.exp(-tt(dur) * 60)
def clap(seed=0): t = tt(0.16); return noise(len(t), 900, 5000, seed) * (np.exp(-t * 30) + 0.5 * np.exp(-np.abs(t - 0.018) * 200))


# ---------- effects ----------
def click(lo=1200, hi=8000, body=180, seed=3):
    t = tt(0.12); return noise(len(t), lo, hi, seed) * np.exp(-t * 110) + 0.6 * np.sin(2 * np.pi * body * t) * np.exp(-t * 60)


def whoosh(dur=0.45, seed=0, lo=300, hi=3500): t = tt(dur); return noise(len(t), lo, hi, seed) * np.sin(np.pi * t / dur) ** 2


def chime(notes, gap=0.09):
    y = np.zeros(int(SR * (1.0 + gap * len(notes))))
    for k, f in enumerate(notes):
        p = pluck(f, 0.9); j = int(k * gap * SR); y[j:j + len(p)] += p[:len(y) - j]
    return y


def beep(f, dur=0.09): t = tt(dur); return np.sin(2 * np.pi * f * t) * edge(t, dur, 0.005, 0.03)
def buzz(f=150, dur=0.35): t = tt(dur); return np.tanh(3 * np.sin(2 * np.pi * f * t)) * 0.5 * edge(t, dur, 0.01, 0.08) + beep(f * 2, dur) * 0.2
def wrong(): y = np.zeros(int(SR * 0.5)); a, b = buzz(196, 0.17), buzz(147, 0.28); y[:len(a)] += a; j = int(0.2 * SR); y[j:j + len(b)] += b; return y
def sweep(dur, f0, f1): t = tt(dur); return np.sin(2 * np.pi * np.cumsum(np.geomspace(f0, f1, len(t))) / SR) * edge(t, dur, 0.02, 0.08)
def thump(f=80): t = tt(0.4); return np.sin(2 * np.pi * (f - 50 * t) * t) * np.exp(-t * 14) + 0.35 * noise(len(t), 150, 1200, 8) * np.exp(-t * 25)
def tap(seed=5): t = tt(0.09); return noise(len(t), 700, 5000, seed) * np.exp(-t * 160) + 0.9 * np.sin(2 * np.pi * 240 * t) * np.exp(-t * 75)
def hum(dur, f=100, seed=1): t = tt(dur); return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(4 * np.pi * f * t + 1) + 0.25 * np.sin(6 * np.pi * f * t)) * (0.85 + 0.15 * np.sin(2 * np.pi * 3 * t)) * edge(t, dur, 0.2, 0.3)


def drop(seed=0, f=700):
    t = tt(0.16); r = np.random.default_rng(seed).uniform(0.85, 1.25); return np.sin(2 * np.pi * np.cumsum(f * r * (1 + 1.6 * t / 0.16)) / SR) * np.exp(-t * 26) * (1 - np.exp(-t * 600))


def sparkle(dur, seed=0, lo=1400, hi=4200, rate=18):
    t = tt(dur); y = np.zeros(len(t)); r = np.random.default_rng(seed)
    for _ in range(int(dur * rate)):
        j = int(r.uniform(0, max(0.01, dur - 0.2)) * SR); d = tt(0.18); c = np.sin(2 * np.pi * r.uniform(lo, hi) * d) * np.exp(-d * 34) * r.uniform(.2, 1); y[j:j + len(c)] += c[:len(y) - j]
    return y * 0.4


def ring(n=1, f=2300, gap=0.13):  # small electronic tag / phone ring
    y = np.zeros(int(SR * (n * gap * 2 + 0.2)))
    for k in range(n * 2):
        b = beep(f * (1 if k % 2 else 1.19), 0.1) + 0.3 * beep(f * 2, 0.1); j = int(k * gap * SR); y[j:j + len(b)] += b
    return y


class Sound:
    def __init__(self):
        b = json.load(open('web/beats.json', encoding='utf-8')); self.words = json.load(open('web/words.json', encoding='utf-8'))
        self.s, self.END = b['s'], b['end']; self.DUR = self.END + 0.4; self.N = int(SR * self.DUR); self.T = np.arange(self.N) / SR
        self.mus, self.fx = np.zeros((self.N, 2)), np.zeros((self.N, 2))

    def at(self, word, after): return next(v for v in self.words[word] if v >= after - 0.05)

    def _add(self, bus, when, y, g, pan):
        i = max(0, int(when * SR)); e = min(self.N, i + len(y))
        if e > i: bus[i:e, 0] += y[:e - i] * g * np.sqrt(1 - pan) * 1.414; bus[i:e, 1] += y[:e - i] * g * np.sqrt(pan) * 1.414

    def m(self, when, y, g=0.2, pan=0.5): self._add(self.mus, when, y, g, pan)
    def f(self, when, y, g=0.3, pan=0.5): self._add(self.fx, when, y, g, pan)

    def groove(self, parts, bpm=104, root=196.0, seed=1):
        """parts: [(start, mood)] with mood 'bright' (major, full), 'calm' (major, light), 'curious' (minor), 'tense' (minor, sparse), 'night' (very soft)."""
        scales = {'major': [0, 2, 4, 7, 9, 12, 14, 16], 'minor': [0, 3, 5, 7, 10, 12, 15, 17]}
        chords = {'major': [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [7, 11, 14]], 'minor': [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]]}
        r = np.random.default_rng(seed); pat = [0, 4, 2, 5, 3, 6, 4, 2, 0, 5, 3, 4, 7, 5, 4, 1]; step = 60 / bpm / 2; when, i = 0.08, 0; hz = lambda k: root * 2 ** (k / 12)
        while when < self.END - 1.0:
            mood = [m for t0, m in parts if t0 <= when + 0.02][-1]; kind = 'major' if mood in ('bright', 'calm', 'night') else 'minor'; ch = chords[kind][(i // 16) % 4]; sc = scales[kind]
            note = {'bright': True, 'curious': True, 'calm': i % 2 == 0, 'tense': i % 4 == 0, 'night': i % 4 == 0}[mood]
            if note: self.m(when, (bell if mood in ('night', 'calm') else pluck)(hz(sc[pat[i % 16]] + (12 if mood != 'tense' else 0)), 1.1), 0.11 if mood != 'night' else 0.08, 0.3 + 0.4 * r.random())
            if i % 16 == 0: self.m(when, pad([hz(k) for k in ch], step * 16.5), 0.17 if mood != 'bright' else 0.13)
            if i % 4 == 0 and mood != 'night': self.m(when, bass(hz(ch[0]) / 2, 0.5), 0.17); self.m(when, kick(), {'bright': 0.24, 'curious': 0.17, 'calm': 0.1, 'tense': 0.2}[mood])
            if i % 8 == 4 and mood in ('bright', 'curious'): self.m(when, clap(i), 0.05 if mood == 'bright' else 0.03, 0.45)
            if i % 2 == 1 and mood in ('bright', 'curious'): self.m(when, hat(i), 0.025, 0.6)
            when += step; i += 1

    def save(self, quiet=()):
        """quiet: [(time, width)] places where the music steps back for a big sound."""
        def write(path, x):
            x = x / (np.max(np.abs(x)) * 1.05)
            with wave.open(path, 'wb') as w:
                w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
        env = np.minimum(1, self.T / 0.2) * np.clip((self.DUR - self.T) / 1.5, 0, 1)
        for c, w in quiet: env *= 1 - 0.75 * np.exp(-((self.T - c) / w) ** 2)
        write('audio/music.wav', self.mus * env[:, None])
        write('audio/sfx.wav', np.tanh(self.fx * np.clip((self.DUR - self.T) / 0.5, 0, 1)[:, None] * 1.1)); print('ok')
