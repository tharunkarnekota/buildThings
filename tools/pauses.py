"""Where a pause may go, and the check that none is inside speech. See mistakesAndFixes.md.
usage as a check: pauses.py <video dir> [...]   exit code 1 when a pause in audio/voice.wav cuts speech"""
import subprocess, sys
import numpy as np
SR = 48000; H = 240
def load(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).astype(np.float64)
def levels(v): m = len(v) // H; return 20 * np.log10(np.sqrt((v[:m * H].reshape(m, H) ** 2).mean(1)) + 1e-9)
def runs(q): e = np.diff(np.concatenate([[0], q.astype(int), [0]])); return list(zip(np.where(e == 1)[0], np.where(e == -1)[0]))
def quiet_cut(v, c, name=''):
    """Middle of the real silence at a paragraph end. c = where the word times of the take put it (up to 0.3 s wrong)."""
    S = [(a * H / SR, b * H / SR) for a, b in runs(levels(v) < -42)]; pick = lambda lo, hi: max((s for s in S if c + lo < s[1] < c + hi), key=lambda s: s[1] - s[0], default=(0, 0))
    a, b = pick(-.35, .4)
    if b - a < .2: # once a word time was 0.8 s wrong (film 010): look wider, but only for a long silence
        a, b = pick(-1, 1)
        if b - a < .4: a = b
    if b - a < .2: sys.exit(f'no real silence at {c:.2f} s {name}: listen there and choose the place by hand')
    return (a + b) / 2
def quiet_end(v, e, cut):
    """Where to end a recording that is joined to a second one: inside the silence after its last word, so no breath or bit of a word is left (films 002 to 006)."""
    r = [(a * H / SR, b * H / SR) for a, b in runs(levels(v) < -42) if (b - a) * H / SR >= .1 and b * H / SR > e - .4 and a * H / SR < cut]
    return min(cut, max(r, key=lambda s: s[1] - s[0])[1] - .02) if r else cut
def clean_leftovers(v):
    """Silences a bit of sound under 0.12 s that stands alone between a real silence and a pause: the end of a cut recording, not a word."""
    v = v.copy()
    for t, g in bad_pauses(v):
        a = round(t * SR); a += int(np.argmax(v[a - 960:a + 960] == 0)) - 960; L = levels(v[a - SR // 2:a]) < -42; r = [s for s in runs(L) if s[1] - s[0] >= 20]
        if r and .5 - r[-1][1] * H / SR < .12: s = a - SR // 2 + r[-1][1] * H - 480; print(f'  leftover sound removed at {s / SR:.2f} s, {(a - s) / SR:.2f} s long'); v[s:a] = 0
    return v
def bad_pauses(v):
    """Pauses (digital zero, 40 ms or more) with sound right before them (a pause after the end of a word is always quiet there)."""
    q = v == 0; L = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
    return [(round(float(a) / SR, 2), round(float(b - a) / SR, 2)) for a, b in runs(q) if b - a >= .04 * SR and a > 0 and b < len(v) and L(v[max(0, a - 2400):a]) > -42]
if __name__ == '__main__':
    n = 0
    for d in sys.argv[1:]: r = bad_pauses(load(f'{d}/audio/voice.wav')); n += len(r); print(d, 'BROKEN SPEECH at ' + ', '.join(f'{t} s' for t, _ in r) if r else 'ok, no pause inside speech')
    sys.exit(n > 0)
