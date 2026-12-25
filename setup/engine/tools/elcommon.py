import json, os, urllib.request, urllib.error
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def key():
    path = os.path.join(ROOT, '.env')
    if not os.path.exists(path):
        raise SystemExit(f'no {path}. Create it with one line: ELEVENLABS_API_KEY=<your key>')
    for l in open(path, encoding='utf-8-sig'):
        if 'elevenlabs' in l.lower() and '=' in l:
            return l.split('=', 1)[1].strip().strip('"\'')
    raise SystemExit(f'no ELEVENLABS_API_KEY line in {path}')
def call(path, body=None):
    h = {'xi-api-key': key(), 'Content-Type': 'application/json'}
    data = json.dumps(body).encode() if body is not None else None
    r = urllib.request.urlopen(urllib.request.Request('https://api.elevenlabs.io' + path, data=data, headers=h), timeout=300)
    return json.load(r)
