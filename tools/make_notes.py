"""Render single instrument notes with earshot (free to use, no licence) -> engine/music/notes/<instrument>_<midi>.wav. usage: make_notes.py <instrument> <low midi> <high midi>"""
import os, sys, time
from earshot.make import make
N = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']; v, a, b = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); O = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'engine', 'music', 'notes'); t = time.time()
for m in range(a, b + 1, 2):
    f = f'{O}/{v}_{m}.wav'
    if os.path.exists(f): continue
    r = make(f'a soft {v.replace("_", " ")} note', f, sound=f'note/{v}', pitch=f'{N[m % 12]}{m // 12 - 1}', bright=-0.4, hard=-0.5)
    print(m, r['summary'].split('\n')[0][:150], f'{time.time() - t:.0f}s', flush=True)
