"""Longer background sounds and effects shared by the make_audio.py files from 033 on. Everything is computed, no samples.
usage:  from sound import *; from fxkit import kit; S = Sound(); globals().update(kit(S))"""
from sound import *


def kit(S):
    f = S.f; K = {}
    def add(fn): K[fn.__name__] = fn; return fn
    ease = lambda t, d, a=0.4, b=0.4: np.minimum(1, t / a) * np.minimum(1, (d - t) / b).clip(0, 1)
    unit = lambda y: y / (np.max(np.abs(y)) + 1e-9)

    @add
    def hiss(dur, lo, hi, seed=0): t = tt(dur); return noise(len(t), lo, hi, seed) * np.sin(np.pi * t / dur) ** 2

    @add
    def bed(a, b, lo, hi, g, seed=0, fade=0.4, swell=0.25, rate=0.23):  # a long background sound from a to b
        d = b - a; t = tt(d); f(a, noise(len(t), lo, hi, seed) * ease(t, d, fade, fade) * (1 - swell + swell * np.sin(2 * np.pi * rate * t + seed)), g)

    @add
    def wind(a, b, g=0.2, seed=0, howl=0.0):
        bed(a, b, 120, 900, g, seed, 0.5, 0.45, 0.19); bed(a, b, 900, 3600, g * 0.4, seed + 1, 0.5, 0.5, 0.31)
        if howl: d = b - a; t = tt(d); w = 520 + 130 * np.sin(2 * np.pi * 0.21 * t + seed); f(a, np.sin(2 * np.pi * np.cumsum(w) / SR) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.27 * t + 1)) ** 2 * ease(t, d, 0.6, 0.6), howl)

    @add
    def impact(t0, g=1.0, low=44): f(t0, thump(low), 1.6 * g); f(t0, hiss(1.5, 40, 900, 6), 0.45 * g)

    @add
    def crack(when, g=0.5, seed=0):  # rock or ice giving way: sharp snaps, then a deep groan
        for k in range(6): f(when + [0, 0.05, 0.16, 0.22, 0.41, 0.6][k], click(900, 9000, 90 + 40 * k, 400 + seed + k), g * [1, 0.6, 0.8, 0.4, 0.5, 0.35][k], 0.3 + 0.08 * k)
        t = tt(1.5); f(when, unit(np.tanh(3 * np.sin(2 * np.pi * np.cumsum(72 - 22 * t) / SR)) * noise(len(t), 60, 900, 420 + seed) * np.exp(-t * 2.2)), g * 0.8)

    @add
    def breath(when, g=0.12, seed=0): f(when, hiss(0.9, 900, 4200, 440 + seed), g * 0.6); f(when + 1.1, hiss(1.3, 350, 2200, 450 + seed), g)

    @add
    def steps(a, b, gap=0.55, g=0.22, seed=0, lo=140, hi=2400):  # feet on soil or sand
        t, k = a, 0
        while t < b: n = tt(0.2); f(t, unit(noise(len(n), lo, hi, 460 + seed + k) * np.exp(-n * 26) * (1 - np.exp(-n * 220))), g, 0.35 + 0.3 * (k % 2)); t += gap * (1 + 0.06 * np.sin(k * 2.3)); k += 1

    @add
    def clang(when, hz=310, g=0.3, dur=1.3, pan=0.5):  # a hit on steel
        t = tt(dur); y = sum(np.sin(2 * np.pi * hz * r * t) * np.exp(-t * (4 + 2.2 * i)) / (1 + 0.4 * i) for i, r in enumerate([1, 1.51, 2.32, 2.97, 4.18, 5.43])); f(when, y / 3 + 0.5 * noise(len(t), 800, 6000, int(hz)) * np.exp(-t * 60), g, pan)

    @add
    def engine(a, b, g0, g1, hz=24.0, seed=0, whine=0.0):  # an engine: firing pulses and a rattle
        d = b - a; t = tt(d); env = (g0 + (g1 - g0) * t / d) * ease(t, d, 0.2, 0.25); p = np.cumsum(hz * (1 + 0.02 * np.sin(2 * np.pi * 0.7 * t + seed))) / SR
        y = np.tanh(2.2 * (np.sin(2 * np.pi * p) + 0.7 * np.sin(4 * np.pi * p + 1) + 0.5 * np.sin(8 * np.pi * p + 2))) * 0.5; r = noise(len(t), 200, 2400, 860 + seed) * (0.5 + 0.5 * np.sin(2 * np.pi * p)) ** 3 * 0.7; f(a, (y + r + whine * np.sin(2 * np.pi * 9.3 * p)) * env, 1.0)

    @add
    def motor(a, b, g=0.12, h0=60, h1=60, seed=0):  # an electric machine speeding up from h0 to h1
        d = b - a; t = tt(d); p = 2 * np.pi * np.cumsum(h0 + (h1 - h0) * np.minimum(1, t / (d * 0.7))) / SR; f(a, (np.sin(p) + 0.5 * np.sin(2 * p) + 0.35 * np.sin(5 * p) + 0.2 * np.sin(11 * p) + 0.3 * noise(len(t), 300, 2600, 870 + seed)) / 1.8 * ease(t, d, 0.25, 0.25), g)

    @add
    def horn(when, dur=2.0, g=0.3, hz=92.0, second=1.335, pan=0.55):  # a ship's or train's horn
        t = tt(dur); y = sum(np.sin(2 * np.pi * hz * k * t) / k for k in (1, 2, 3, 4, 5)) + 0.6 * sum(np.sin(2 * np.pi * hz * second * k * t) / k for k in (1, 2, 3)); f(when, y / 3 * ease(t, dur, 0.15, 0.4), g, pan)

    @add
    def train(a, b, g=0.2, gap=0.62, seed=0):  # wheels over rail joints: ta-tam, ta-tam, on a low roll
        bed(a, b, 40, 420, g, 700 + seed, 0.2, 0.15, 1.6); bed(a, b, 420, 2600, g * 0.35, 710 + seed, 0.2, 0.2, 2.1); t, k = a + 0.05, 0
        while t < b - 0.15:
            for j, q in enumerate((0, 0.085, 0.24, 0.325)): f(t + q, click(250, 2600, 85 + 12 * j, 720 + seed + j), g * (1.5 if j % 2 else 1.1), 0.4 + 0.2 * (k % 2))
            t += gap; k += 1

    @add
    def waves(a, b, g=0.2, seed=0, rate=0.35): bed(a, b, 60, 900, g, 600 + seed, 0.4, 0.5, rate); bed(a, b, 700, 5200, g * 0.4, 610 + seed, 0.4, 0.6, rate * 1.3)

    @add
    def shimmer(a, b, g=0.05, base=440):
        d = b - a; t = tt(d); y = sum(np.sin(2 * np.pi * base * h * t + 2.5 * np.sin(2 * np.pi * (0.11 + 0.03 * i) * t)) * (0.5 + 0.5 * np.sin(2 * np.pi * (0.16 + 0.05 * i) * t + i * 1.7)) for i, h in enumerate((1, 1.4985, 2, 2.997))); f(a, y / 3 * ease(t, d, 0.8, 0.8), g)

    @add
    def rocks(a, b, g=0.35, seed=0, gap=0.16):  # stones that fall and roll
        t, k = a, 0
        while t < b: f(t, click(180 + 60 * (k % 4), 2200 + 500 * (k % 3), 70 + 25 * (k % 5), 800 + seed + k), g * (0.4 + 0.6 * ((k * 7) % 5) / 4), 0.2 + 0.6 * ((k * 5) % 7) / 6); t += gap * (0.5 + ((k * 11) % 6) / 5); k += 1

    @add
    def bubbles(a, b, g=0.2, seed=0, f0=260):
        t, k = a, 0
        while t < b: f(t, drop(seed + k, f0 + 60 * ((k * 5) % 7)), g * (0.5 + 0.5 * ((k * 3) % 4) / 3), 0.25 + 0.5 * ((k * 7) % 9) / 8); t += 0.06 + 0.1 * ((k * 11) % 5) / 4; k += 1

    @add
    def pour(a, b, g=0.2, seed=0, f0=340):  # liquid falling into a bowl that fills: the tone climbs
        d = b - a; t = tt(d); f(a, noise(len(t), 500, 4200, 640 + seed) * (0.7 + 0.3 * np.sin(2 * np.pi * 7.3 * t)) * ease(t, d, 0.15, 0.3), g * 0.6); q, k = a, 0
        while q < b: f(q, drop(650 + seed + k, f0 * (1 + 0.8 * (q - a) / d)), g * 0.9, 0.35 + 0.3 * ((k * 3) % 5) / 4); q += 0.045 + 0.04 * ((k * 7) % 4) / 3; k += 1

    @add
    def birds(a, b, g=0.1, seed=0, rate=1.5):
        r = np.random.default_rng(seed)
        for _ in range(int((b - a) * rate)):
            w = r.uniform(a, b - 0.5); h = r.uniform(2300, 4200); n = r.integers(2, 5); pan = r.uniform(0.1, 0.9); lv = r.uniform(0.3, 1)
            for k in range(n): d = r.uniform(0.06, 0.13); t = tt(d); f(w + k * 0.15, np.sin(2 * np.pi * np.cumsum(h * (1 + r.uniform(-0.2, 0.25) * t / d + 0.04 * np.sin(2 * np.pi * 30 * t))) / SR) * np.sin(np.pi * t / d), g * lv, pan)

    @add
    def crickets(a, b, g=0.06, seed=0):
        d = b - a; t = tt(d); r = np.random.default_rng(seed); y = np.zeros(len(t))
        for _ in range(4): y += np.sin(2 * np.pi * r.uniform(3900, 5100) * t) * np.clip(np.sin(2 * np.pi * r.uniform(12, 18) * t), 0, 1) * (np.sin(2 * np.pi * r.uniform(0.3, 0.7) * t + r.uniform(0, 6)) > -0.1) * r.uniform(0.3, 1)
        f(a, y / 2.5 * ease(t, d), g)

    @add
    def cowbell(when, g=0.12, hz=540, pan=0.4): t = tt(1.0); f(when, sum(a * np.sin(2 * np.pi * hz * h * t) * np.exp(-t * 5) for h, a in [(1, 1), (1.565, 0.5), (2.39, 0.3)]) / 1.6, g, pan)

    @add
    def moo(when, g=0.16, pan=0.35, seed=0):  # a buffalo, not far away
        d = 1.25; t = tt(d); p = 2 * np.pi * np.cumsum(118 + 34 * np.sin(np.pi * t / d) + 2 * np.sin(2 * np.pi * 5.5 * t)) / SR; y = sum(np.sin(k * p) * a for k, a in [(1, 1), (2, 0.8), (3, 0.55), (4, 0.4), (5, 0.2), (6, 0.1)]); f(when, unit(y * (1 + 0.25 * noise(len(t), 30, 400, 880 + seed)) * np.sin(np.pi * t / d) ** 0.8), g, pan)

    @add
    def ticks(a, b, gap=0.1, g=0.18, hz=900, seed=0):  # a counter that runs
        t, k = a, 0
        while t < b: f(t, click(2400, 8000, hz, 20 + seed + k % 9), g); t += gap; k += 1

    @add
    def heart(a, b, gap=0.95, g=0.5):
        t = a
        while t < b: f(t, thump(54), g); f(t + 0.22, thump(46), g * 0.7); t += gap

    @add
    def cuts(g=0.1):  # a soft swish on every change of line
        n = 0
        for i, p in enumerate(S.s):
            for j, c in enumerate(p):
                if (i, j) != (0, 0): f(c - 0.2, whoosh(0.45, 60 + n, 200, 2400), g, 0.35 + 0.3 * (n % 2)); n += 1

    @add
    def ending():  # like, share, subscribe
        e = S.s[-1][0]; f(S.at('కామెంట్', 0), chime([392, 523, 659], 0.1), 0.26); f(e, chime([660, 880, 1100, 1320], 0.06), 0.28)
        for c, h in (('లైక్', 660), ('షేర్', 830), ('సబ్\u200cస్క్రైబ్', 990)): f(S.at(c, e), chime([h, h * 1.5], 0.05), 0.3)
    return K
