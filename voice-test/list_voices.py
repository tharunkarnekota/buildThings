import json, sys
from concurrent.futures import ThreadPoolExecutor
from el import call
sys.stdout.reconfigure(encoding='utf-8')
paths = {'sub': '/v1/user/subscription', 'models': '/v1/models', 'mine': '/v2/voices?page_size=100',
         'te0': '/v1/shared-voices?page_size=100&language=te', 'te1': '/v1/shared-voices?page_size=100&language=te&page=1'}
with ThreadPoolExecutor(3) as t: res = dict(zip(paths, t.map(call, paths.values())))
for k, (s, b) in res.items():
    if s != 200: print(k, s, b[:300].decode('utf-8', 'replace'))
j = {k: json.loads(b) for k, (s, b) in res.items() if s == 200}
if 'sub' in j: print({k: j['sub'].get(k) for k in ('tier', 'character_count', 'character_limit', 'voice_slots_used', 'voice_limit')})
if 'models' in j:
    for m in j['models']:
        if any(l['language_id'] == 'te' for l in m.get('languages') or []): print('MODEL', m['model_id'], m.get('model_rates'))
if 'mine' in j: print('MINE', [(v['name'], v['voice_id']) for v in j['mine']['voices']])
vs = {}
for k in ('te0', 'te1'):
    for v in j.get(k, {}).get('voices', []): vs[v['voice_id']] = v
vs = sorted(vs.values(), key=lambda v: -(v.get('usage_character_count_1y') or 0))
json.dump(vs, open('telugu_voices.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('telugu voices', len(vs))
for i, v in enumerate(vs, 1):
    print(i, v['voice_id'], v['name'][:50], '|', v.get('gender'), v.get('age'), v.get('use_case'), v.get('descriptive'), '| 1y', v.get('usage_character_count_1y'), '| rate', v.get('rate'), '| free', v.get('free_users_allowed'))
