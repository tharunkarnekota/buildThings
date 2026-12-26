"""Record the channel's fixed closing line once (Maddy: engine/cta, older line; VOICE=george: engine/cta-george, line for 005 on) -> cta.mp3 + words.json. Reused by every video. Never overwrites a recording."""
import base64, json, os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D); from el import call, voice
sys.stdout.reconfigure(encoding='utf-8')
G = os.environ.get('VOICE') == 'george'
TEXT = 'ఇలా నెక్స్ట్ ఏం జరుగుతుందో తెలుసుకోవాలి అనుకుంటే, లైక్, షేర్, సబ్‌స్క్రైబ్ చేయండి!' if G else 'మీకు ఈ ఇన్ఫర్మేషన్ నచ్చినట్టయితే, లైక్, షేర్, సబ్‌స్క్రైబ్ చేయండి!'
ROMAN = ('Ila next em jaruguthundo telusukovali anukunte, like, share, subscribe cheyandi!' if G else 'Meeku ee information nachinattayithe, like, share, subscribe cheyandi!').split()
O = f'{D}/../engine/cta' + ('-george' if G else ''); os.makedirs(O, exist_ok=True)
if os.path.exists(f'{O}/cta.mp3'): raise SystemExit('already recorded')
s, b = call(f'/v1/text-to-speech/{voice()[0]}/with-timestamps?output_format=mp3_44100_128', {'text': TEXT, **voice()[1]}, timeout=90)
if s != 200: raise SystemExit(f'FAILED {s} {b[:300]!r}')
j = json.loads(b); a = j['alignment']; W, cur = [], None
for c, x, y in zip(a['characters'], a['character_start_times_seconds'], a['character_end_times_seconds']):
    if c.isspace(): W += [cur] if cur else []; cur = None; continue
    if cur is None: cur = {'w': '', 's': x, 'e': y}
    cur['w'] += c; cur['e'] = y
W += [cur] if cur else []; assert len(W) == len(ROMAN)
for w, r in zip(W, ROMAN): w['r'] = r
open(f'{O}/cta.mp3', 'wb').write(base64.b64decode(j['audio_base64'])); json.dump(W, open(f'{O}/words.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print([(w['r'], round(w['s'], 2), round(w['e'], 2)) for w in W])
