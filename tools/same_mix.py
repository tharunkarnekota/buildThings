"""After fix_pauses: old and new film must sound the same everywhere except at the moved words. usage: same_mix.py <old.mp4> <new.mp4> <video dir>"""
import sys
import numpy as np
from pauses import SR, load
o, n = load(sys.argv[1]), load(sys.argv[2]); a, b = load(f'{sys.argv[3]}/audio/voice_before_pause_fix.wav'), load(f'{sys.argv[3]}/audio/voice.wav'); W = SR // 2; m = min(len(o), len(n), len(a), len(b)) // W
print('  film length', round(len(o) / SR, 3), round(len(n) / SR, 3)); R = lambda x: np.sqrt(np.mean(x ** 2)); D = []
ch = np.array([np.abs(a[i * W:i * W + W] - b[i * W:i * W + W]).max() > .001 for i in range(m)]); near = np.array([ch[max(0, i - 3):i + 4].any() for i in range(m)])
g = R(np.concatenate([n[i * W:i * W + W] for i in range(m) if not near[i]])) / R(np.concatenate([o[i * W:i * W + W] for i in range(m) if not near[i]]))
D = [20 * np.log10((R(n[i * W:i * W + W] / g - o[i * W:i * W + W]) + 1e-9) / (R(o[i * W:i * W + W]) + 1e-6)) for i in range(m) if not near[i]]
print(f'  changed half seconds {ch.sum()} of {m}; elsewhere: level change {20 * np.log10(g):+.2f} dB, difference median {np.median(D):.0f} dB, worst {np.max(D):.0f} dB'); sys.exit(int(len(o) != len(n) or np.percentile(D, 95) > -15))
