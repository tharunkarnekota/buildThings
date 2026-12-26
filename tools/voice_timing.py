"""Puts short pauses into an approved voice take and writes the film's words.json and beats.json.
usage: voice_timing.py <video dir> <take> <end pad seconds> [p<paragraph>=<pause after it> ...]   roman.txt = captions, same words in English letters, one paragraph per line."""
import json, os, subprocess, sys
from pauses import bad_pauses, load, quiet_cut
D, take, pad = sys.argv[1], sys.argv[2], float(sys.argv[3]); gaps = {int(a[1:].split('=')[0]): float(a.split('=')[1]) for a in sys.argv[4:]}
sys.stdout.reconfigure(encoding='utf-8')
W = json.load(open(f'{D}/audio/voice_take{take}.words.json', encoding='utf-8')); R = [l.split() for l in open(f'{D}/roman.txt', encoding='utf-8').read().strip().split('\n') if l.strip()]
ps = sorted({w['p'] for w in W}); ok = True
for p in ps:
    n = [w for w in W if w['p'] == p]
    if len(n) != len(R[p - 1]): ok = False; print('COUNT', p, len(n), len(R[p - 1])); print('  ', ' '.join(w['w'] for w in n)); print('  ', ' '.join(R[p - 1]))
if not ok or len(ps) != len(R): sys.exit('captions do not match the voice')
last = max(w['e'] for w in W); cuts = []; add = 0; raw = [(w['s'], w['e']) for w in W]; P = []; it = {p: iter(R[p - 1]) for p in ps}
src = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{D}/audio/voice_take{take}.mp3'], capture_output=True, text=True).stdout)
parts = []; pos = 0; T = load(f'{D}/audio/voice_take{take}.mp3')
# Pauses go into the middle of a real silence, found from the raw times. W[i - 1]['e'] is already shifted by the earlier pauses: using it put pauses inside words (films 002 to 024, see mistakesAndFixes.md).
for i, w in enumerate(W):
    if i and W[i - 1]['p'] != w['p'] and gaps.get(W[i - 1]['p']): c = quiet_cut(T, (raw[i - 1][1] + raw[i][0]) / 2, 'before ' + w['w']); g = gaps[W[i - 1]['p']]; parts.append((pos, c, g)); pos = c; add += g
    if not i or W[i - 1]['p'] != w['p']: P.append(round(w['s'] + add, 3))
    w['r'] = next(it[w['p']]); w['s'] = round(w['s'] + add, 3); w['e'] = round(w['e'] + add, 3)
parts.append((pos, src, pad)); f = ''.join(f'[0]atrim={a:.4f}:{b:.4f},asetpts=PTS-STARTPTS,afade=t=in:d=0.004,afade=t=out:st={max(0, b - a - 0.006):.4f}:d=0.006,apad=pad_dur={g}[a{i}];' for i, (a, b, g) in enumerate(parts)) + ''.join(f'[a{i}]' for i in range(len(parts))) + f'concat=n={len(parts)}:v=0:a=1[o]'
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'{D}/audio/voice_take{take}.mp3', '-filter_complex', f, '-map', '[o]', '-ar', '48000', f'{D}/audio/voice.wav'], check=True)
if bad_pauses(load(f'{D}/audio/voice.wav')): sys.exit(f"a pause cuts speech at {bad_pauses(load(f'{D}/audio/voice.wav'))}")
END = round(src + add + pad, 2); os.makedirs(f'{D}/web', exist_ok=True)
json.dump(W, open(f'{D}/web/words.json', 'w', encoding='utf-8'), ensure_ascii=False); json.dump({'END': END, 'P': P}, open(f'{D}/web/beats.json', 'w')); print('END', END, 'P', P)
