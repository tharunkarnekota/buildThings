"""Voice (Maddy) with word times, and three real sound effects. Skips files that exist."""
import base64, json, os, sys
from concurrent.futures import ThreadPoolExecutor
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(D, '..', '..', 'tools'))
from el import call
sys.stdout.reconfigure(encoding='utf-8')
TEXT = 'సైకిల్ తొక్కితే... బోరు నుంచి నీళ్ళు వస్తాయా? అర్జున్ చేసి చూపించాడు!'
def voice():
    f = f'{D}/audio/voice.mp3'
    if os.path.exists(f): return 'voice exists'
    s, b = call('/v1/text-to-speech/byBvnAtc0165IHbm4c7a/with-timestamps?output_format=mp3_44100_128', {'text': TEXT, 'model_id': 'eleven_v4'})
    if s != 200: return f'voice FAILED {s} {b[:250]!r}'
    j = json.loads(b); open(f, 'wb').write(base64.b64decode(j['audio_base64'])); a = j['alignment']
    json.dump(a, open(f'{D}/audio/voice.align.json', 'w', encoding='utf-8'), ensure_ascii=False)
    words, cur, t0 = [], '', 0
    for c, x, y in zip(a['characters'], a['character_start_times_seconds'], a['character_end_times_seconds']):
        if c.isspace():
            if cur: words.append((cur, t0, t1)); cur = ''
        else:
            if not cur: t0 = x
            cur += c; t1 = y
    if cur: words.append((cur, t0, t1))
    return '\n'.join(f'{x:.2f}-{y:.2f} {w}' for w, x, y in words)
SFX = {'pedal': ('close recording of an old bicycle on a stand being pedalled steadily, chain rattling over the sprocket, freewheel and spokes whirring, no voices, no music', 5),
       'pump': ('old cast iron village hand pump working, rhythmic metal lever squeak and clunk, one stroke about every second and a half, no voices, no music', 5),
       'water': ('strong stream of water pouring from a hand pump spout into a steel bucket, splashing, close, outdoors, no voices, no music', 4)}
def sfx(k):
    f = f'{D}/audio/sfx_{k}.mp3'
    if os.path.exists(f): return k + ' exists'
    s, b = call('/v1/sound-generation', {'text': SFX[k][0], 'duration_seconds': SFX[k][1], 'prompt_influence': 0.5})
    if s != 200: return f'{k} FAILED {s} {b[:250]!r}'
    open(f, 'wb').write(b); return f'{k} ok {len(b)}'
with ThreadPoolExecutor(3) as t:
    v = t.submit(voice); print(*t.map(sfx, SFX), sep='\n'); print(v.result())
s, b = call('/v1/user/subscription'); d = json.loads(b); print('credits', d['character_count'], '/', d['character_limit'])
