"""Checks every w(paragraph, 'word', n) in a film's story.js and cues.py against words.json before rendering. usage: wordcheck.py <video dir>"""
import json, re, sys, os
D = sys.argv[1]; W = json.load(open(f'{D}/web/words.json', encoding='utf-8')); bad = 0
for f in ('web/story.js', 'audio/cues.py'):
    if not os.path.exists(f'{D}/{f}'): continue
    for p, s, n in re.findall(r"\bw\((\d+), ?'([^']+)'(?:, ?(\d+))?\)", open(f'{D}/{f}', encoding='utf-8').read()):
        q = [k for k in W if k['p'] == int(p) and k['r'].lower().startswith(s)]
        if len(q) <= int(n or 0): bad += 1; print('MISSING', f, p, s, n, '| words:', ' '.join(k['r'] for k in W if k['p'] == int(p)))
print('words ok' if not bad else f'{bad} missing')
