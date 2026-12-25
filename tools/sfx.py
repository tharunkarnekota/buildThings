"""Make sound effects with ElevenLabs into engine/sfx (shared by all videos). Skips files that exist.
Usage: python tools/sfx.py list.json   list = {"name": ["prompt", seconds, loop?]}"""
import json, os, sys
from concurrent.futures import ThreadPoolExecutor
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
from el import call
L = json.load(open(sys.argv[1], encoding='utf-8')); O = os.path.join(D, '..', 'engine', 'sfx')
def one(k):
    f = f'{O}/{k}.mp3'
    if os.path.exists(f): return k + ' exists'
    p, d, *loop = L[k]
    for i in range(3):
        s, b = call('/v1/sound-generation', {'text': p + ', no voices, no music', 'duration_seconds': d, 'prompt_influence': 0.5}, timeout=90)
        if s == 200: open(f, 'wb').write(b); return f'{k} ok'
    return f'{k} FAILED {s} {b[:200]!r}'
with ThreadPoolExecutor(3) as t: print(*t.map(one, L), sep='\n')
s, b = call('/v1/user/subscription'); d = json.loads(b); print('credits', d['character_count'], '/', d['character_limit'])
