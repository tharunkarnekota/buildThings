"""Step 4: Maddy reads script.txt in one take, with word times. Usage: make_voice.py <take>. Never overwrites a take."""
import base64, json, os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(D, '..', '..', 'tools'))
from el import call
sys.stdout.reconfigure(encoding='utf-8')
take = sys.argv[1] if len(sys.argv) > 1 else '1'; f = f'{D}/audio/voice_take{take}'
TEXT = open(f'{D}/script.txt', encoding='utf-8').read().strip()
if not os.path.exists(f + '.mp3'):
    s, b = call('/v1/text-to-speech/byBvnAtc0165IHbm4c7a/with-timestamps?output_format=mp3_44100_128', {'text': TEXT, 'model_id': 'eleven_v4'}, timeout=280)
    if s != 200: raise SystemExit(f'FAILED {s} {b[:300]!r}')
    j = json.loads(b); open(f + '.mp3', 'wb').write(base64.b64decode(j['audio_base64']))
    json.dump(j['alignment'], open(f + '.align.json', 'w', encoding='utf-8'), ensure_ascii=False)
a = json.load(open(f + '.align.json', encoding='utf-8')); C, S, E = a['characters'], a['character_start_times_seconds'], a['character_end_times_seconds']
print('text kept whole:', ''.join(C) == TEXT, len(C), len(TEXT))
words, cur, para, nl = [], None, 1, 0
for c, x, y in zip(C, S, E):
    if c == '\n': nl += 1
    if c.isspace():
        if cur: words.append(cur); cur = None
        continue
    if nl >= 2: para += 1
    nl = 0
    if cur is None: cur = {'w': '', 's': x, 'e': y, 'p': para}
    cur['w'] += c; cur['e'] = y
if cur: words.append(cur)
json.dump(words, open(f + '.words.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
for p in range(1, para + 1):
    w = [q for q in words if q['p'] == p]; n = sum(len(q['w']) + 1 for q in w); d = w[-1]['e'] - w[0]['s']
    print(f"{p:2} {w[0]['s']:6.2f}-{w[-1]['e']:6.2f}  {d:5.1f}s {n/d:4.1f} c/s  {w[0]['w']} ... {w[-1]['w']}")
print('long gaps:', [(round(u['e'], 2), round(v['s'] - u['e'], 2)) for u, v in zip(words, words[1:]) if v['s'] - u['e'] > .6])
print('slow words:', [(q['w'], round(q['e'] - q['s'], 2)) for q in words if q['e'] - q['s'] > 1.2])
