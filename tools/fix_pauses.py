"""One-time repair for films 002 to 023: pauses that voice_timing.py cut into the middle of speech. usage: fix_pauses.py <video dir> [output voice.wav]
Rebuilds the take with the old wrong cuts (must equal audio/v1/voice.wav), then with the right cuts, and swaps only the part before the closing line. Length, captions and picture stay."""
import json, subprocess, sys
import numpy as np
from pauses import bad_pauses, clean_leftovers, load, quiet_cut
D = sys.argv[1]; SR = 48000; sys.stdout.reconfigure(encoding='utf-8'); J = lambda f: json.load(open(f'{D}/{f}', encoding='utf-8'))
dec = lambda *a: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', *a, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.int16).astype(int)
W = J('audio/voice_take1.words.json'); V = J('audio/v1/words.json'); assert len(W) == len(V)
take = f'{D}/audio/voice_take1.mp3'; src = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', take], capture_output=True, text=True).stdout)
old = dec('-i', f'{D}/audio/v1/voice.wav'); cur = dec('-i', f'{D}/audio/voice.wav'); cuts = []; add = 0
for i in range(1, len(W)):
    g = round(V[i]['s'] - W[i]['s'] - add, 3)
    if abs(g) > .002: cuts.append(((W[i - 1]['e'] + W[i]['s']) / 2, add, g, V[i]['r'], V[i]['s'])); add = round(add + g, 3); assert W[i]['p'] != W[i - 1]['p'] and g > 0
T = load(take); pad = J('audio/v1/beats.json')['END'] - src - add
def build(bug):
    parts = []; pos = 0
    for c, a, g, *_ in cuts: c = c + a / 2 if bug else quiet_cut(T, c, D); parts.append((pos, c, g)); pos = c
    parts.append((pos, src, max(0, round(pad, 2)))); f = ''.join(f'[0]atrim={a:.4f}:{b:.4f},asetpts=PTS-STARTPTS,afade=t=in:d=0.004,afade=t=out:st={max(0, b - a - 0.006):.4f}:d=0.006,apad=pad_dur={g}[a{i}];' for i, (a, b, g) in enumerate(parts)) + ''.join(f'[a{i}]' for i in range(len(parts))) + f'concat=n={len(parts)}:v=0:a=1[o]'
    return dec('-i', take, '-filter_complex', f, '-map', '[o]')
bad, good = build(1), build(0); n = min(len(bad), len(old)); d1 = np.abs(bad[:n] - old[:n]).max()
last = max(w['p'] for w in V); e = [w for w in V if w['p'] < last][-1]['e']; k0 = int(e * SR)
# Swap up to the place after the last body word where new and current sound are the same, so the closing line is not touched
h = int(.02 * SR); k = next((k for k in range(k0 - int(.6 * SR), k0 + int(.5 * SR), h) if np.abs(good[k:k + h] - cur[k:k + h]).max() <= 2 and np.abs(good[k:k + h]).max() < 200), None)
print(D, 'old rebuilt, biggest difference', d1, '| lengths', len(bad), len(good), len(old), '| pauses', len(cuts), '| joined at', k and round(k / SR, 2), 'last word ends', e)
lv = lambda x, t, w=.03: 20 * np.log10(np.sqrt(np.mean((x[max(0, int((t - w) * SR)):int((t + w) * SR)] / 32768.) ** 2)) + 1e-9)
raw = dec('-i', take); print('  loudness of the take at each cut, dB   old:', *[round(lv(raw, c + a / 2)) for c, a, *_ in cuts], '  new:', *[round(lv(raw, quiet_cut(T, c))) for c, *_ in cuts])
if d1 > 2 or k is None or len(good) != len(bad): sys.exit(f'{D} FAILED, nothing written')
out = cur.copy(); out[:k] = good[:k]; out = np.round(clean_leftovers(out / 32768.) * 32768).astype(int); b0, b1 = bad_pauses(cur / 32768.), bad_pauses(out / 32768.); print('  broken places before', len(b0), 'after', len(b1), b1)
if b1: sys.exit(f'{D} FAILED, nothing written')
if len(sys.argv) > 2: subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 's16le', '-ac', '1', '-ar', str(SR), '-i', '-', '-c:a', 'pcm_s16le', sys.argv[2]], input=out.astype(np.int16).tobytes(), check=True); print('  written', sys.argv[2])
