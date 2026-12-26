"""Sound cues tied to spoken words. In videos/<dir>/audio/cues.py:
  import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'tools'))
  from cuekit import *; K = Cues(__file__); a, w = K.a, K.w; a('pop', w(1, 'enda')); K.done()
w(paragraph, word start, which) gives the time of a word, a(name, time, dB, length, fade in, fade out) adds a sound."""
import json, os
class Cues:
    def __init__(s, f):
        s.d = os.path.dirname(os.path.abspath(f)); s.C = []; s.W = json.load(open(os.path.join(s.d, '..', 'web', 'words.json'), encoding='utf-8'))
    def w(s, p, r, n=0): return [q['s'] for q in s.W if q['p'] == p and q['r'].lower().startswith(r)][n]
    def P(s, p): return [q['s'] for q in s.W if q['p'] == p][0]
    def a(s, name, t, db=0, ln=0, fi=0, fo=.1): s.C.append([name, round(max(0, t), 3), db, ln, fi, fo])
    def done(s):
        last = lambda r: [q['s'] for q in s.W if q['r'].lower().startswith(r)][-1]; sfx = os.path.join(s.d, '..', '..', '..', 'engine', 'sfx')
        s.a('pop', last('comment'), -4); s.a('pop', last('like'), -4); s.a('pop', last('share'), -4); s.a('ding', last('subscribe'), -6)
        miss = {c[0] for c in s.C if not any(x.startswith(c[0] + '.') for x in os.listdir(sfx))}; assert not miss, miss
        json.dump({'cues': sorted(s.C, key=lambda c: c[1])}, open(os.path.join(s.d, 'cues.json'), 'w')); print(len(s.C), 'cues')
