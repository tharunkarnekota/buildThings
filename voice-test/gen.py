"""Usage: python gen.py <count>. Generates script.txt with the first <count> shortlisted voices; skips finished files."""
import base64, json, os, sys
from concurrent.futures import ThreadPoolExecutor
from el import call
sys.stdout.reconfigure(encoding='utf-8')
PICK = [('bharadwaj','RoLT1qx7XJRXxWSIG5hS'),('srinu-energetic','ge94MQm6fYaUCnxz1us6'),('saidatta-dramatic','f4UZfBDD7d4QR1DcXAMf'),
 ('srirama-professor','EohubqvAiTiSkWCp1vu7'),('maddy-narrative','byBvnAtc0165IHbm4c7a'),('vagmin-immersive','ZoV3Y9cqdke2p8nzz7XP'),
 ('dhruva-podcast','RmsECPYd2k7yLIMTl1cR'),('ramesh-documentary','OAuTp5xTXfv5rUXOVbiY'),('saidatta-social','zKyFQsLU8dHOrkAPfMav'),
 ('vagmin-energetic','grKNBjgpv2Ieen77CQvy'),('vijaya-explainer-F','GGBhcpAgpjSrBIr5MQwR'),('chaitra-lively-F','oyjIr5XAhIyRjfNq6spl')]
text = open('script.txt', encoding='utf-8').read().strip()
os.makedirs('audio', exist_ok=True)
def one(iv):
    i, (n, vid) = iv
    f = f'audio/{i:02d}-{n}.mp3'
    if os.path.exists(f): return f'{f} exists'
    s, b = call(f'/v1/text-to-speech/{vid}/with-timestamps?output_format=mp3_44100_128', {'text': text, 'model_id': 'eleven_v4'})
    if s != 200: return f'{f} FAILED {s} {b[:250].decode("utf-8","replace")}'
    j = json.loads(b); open(f, 'wb').write(base64.b64decode(j['audio_base64']))
    a = j.get('alignment') or {}
    json.dump(a, open(f[:-4] + '.json', 'w', encoding='utf-8'), ensure_ascii=False)
    e = a.get('character_end_times_seconds') or [0]
    return f'{f} ok {e[-1]:.1f}s'
if __name__ == '__main__':
    print('chars', len(text))
    with ThreadPoolExecutor(3) as t:
        for r in t.map(one, list(enumerate(PICK, 1))[:int(sys.argv[1])]): print(r)
    s, b = call('/v1/user/subscription')
    if s == 200: d = json.loads(b); print('credits used', d['character_count'], 'of', d['character_limit'])
