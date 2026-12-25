"""Show the ElevenLabs plan, credits used, voices (with their IDs) and models."""
import sys
sys.stdout.reconfigure(encoding='utf-8')
from elcommon import call
s = call('/v1/user/subscription')
print('tier', s.get('tier'), 'used', s.get('character_count'), 'limit', s.get('character_limit'), 'reset', s.get('next_character_count_reset_unix'))
for x in call('/v2/voices?page_size=100').get('voices', []):
    print('VOICE', x['voice_id'], '|', x['name'], '|', x.get('category'))
for x in call('/v1/models'):
    print('MODEL', x['model_id'], '|', x.get('name'), '| tts' if x.get('can_do_text_to_speech') else '')
