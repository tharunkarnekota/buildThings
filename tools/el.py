"""Small ElevenLabs helper. Reads the key from ../.env and never prints it."""
import json, os, urllib.request, urllib.error
HERE = os.path.dirname(os.path.abspath(__file__))
def key():
    for line in open(os.path.join(HERE, '..', '.env'), encoding='utf-8'):
        if line.startswith('ELEVENLABS_API_KEY='):
            return line.split('=', 1)[1].strip()
    raise SystemExit('ELEVENLABS_API_KEY missing in .env')
def call(path, body=None, timeout=50):
    data = json.dumps(body).encode() if body is not None else None
    r = urllib.request.Request('https://api.elevenlabs.io' + path, data=data,
        headers={'xi-api-key': key(), 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(r, timeout=timeout) as x:
            return x.status, x.read()
    except urllib.error.HTTPError as e:
        return e.code, e.read()
def voice():
    """(voice id, request settings) for the VOICE environment variable: maddy (default) or george."""
    import os
    if os.environ.get('VOICE', 'maddy') == 'george': return 'JBFqnCBsd6RMkjVDRZzb', {'model_id': 'eleven_v4', 'language_code': 'te', 'voice_settings': {'stability': 0.5, 'similarity_boost': 0.75, 'style': 0.0, 'use_speaker_boost': True}}
    return 'byBvnAtc0165IHbm4c7a', {'model_id': 'eleven_v4'}
