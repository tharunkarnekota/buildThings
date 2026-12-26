"""Write brief.md, plan.md, script.md and upload.md of a film from <video dir>/docs.json, script.txt and web/beats.json, so every film gets the same four files.
usage: make_docs.py <video dir>"""
import json, os, sys
D = sys.argv[1]; d = json.load(open(f'{D}/docs.json', encoding='utf-8')); b = json.load(open(f'{D}/web/beats.json')); P, END = b['P'], b['END']; T = P + [END]
S = [p.strip() for p in open(f'{D}/script.txt', encoding='utf-8').read().split('\n\n') if p.strip()]; B = d['beats']; assert len(S) == len(P) == len(B) + 2, (len(S), len(P), len(B))
B = B + [['Question', d.get('ask', 'Arun turns to the viewer, comment button pops'), '', ''], ['Closing line', 'Arun holds the subscribe board; LIKE and SHARE buttons pop on the words', '', '']]
r = lambda i: f'{T[i]:.0f}-{T[i + 1]:.0f}'; mm = f'{int(END) // 60}:{int(END) % 60:02d}'
def w(f, s): open(f'{D}/{f}', 'w', encoding='utf-8', newline='\n').write(s.strip() + '\n')
w('brief.md', f"# Brief: {d['name']} (step 1, research, {d['date']})\n\nText of the pages is in `sources/`. Only facts in this brief go into the script.\n\n| # | Fact | Source |\n|---|---|---|\n" + '\n'.join(f'| {i + 1} | {a} | {s} |' for i, (a, s) in enumerate(d['facts'])) + '\n\n## Careful list\n' + '\n'.join('- ' + c for c in d['careful']))
w('plan.md', f"# Step 2: time plan. {d['name']}\n\n{END:.0f} seconds, times measured from the recorded voice. Voice: {d.get('voice', 'George')}. Hero: Arun. Captions: Telugu in English letters.\n\n**Title:** {d['title_te']}\n**Hook:** {d['hook']}\n\n| Time | Beat | On screen | New part (stays on) |\n|---|---|---|---|\n" + '\n'.join(f'| {r(i)} | {x[0]} | {x[1]} | {x[2]} |' for i, x in enumerate(B)))
w('script.md', "# Step 3: Telugu script\n\nTimes come from the recorded voice. Clean text: `script.txt`. Sources: rows in `brief.md`.\n\n| # | Time | Beat | Telugu | Source |\n|---|---|---|---|---|\n" + '\n'.join(f'| {i + 1} | {r(i)} | {x[0]} | {S[i]} | {x[3]} |' for i, x in enumerate(B)))
person = 'the world is a 3D cartoon-style animation, but it names a real person. Answer YouTube\'s question honestly in Studio; "Yes" is the safe choice.'
best = f"Paste this one:\n{d['title_best']}\n\nOther choices:\n\n" if d.get('title_best') else ''; assert len(d.get('title_best', '')) <= 100
w('upload.md', f"""# Upload text: {d['name']}

Video file: `{d['file']}` ({mm}, vertical). Cover: `cover.jpg` (words: {d['cover']}). If the app only lets you pick a frame, take {d['frame']}.

## Title

{best}English:
{d['title_en']}

Telugu:
{d['title_te']}

## Description

{d['desc_te']}
{d['desc_rom']}

ఈ వీడియోలో:
""" + '\n'.join('• ' + x for x in d['bullets']) + f"""

గమనిక: {d['note']} వీడియోలోని పాత్ర, యంత్రం మేము 3Dలో తయారు చేసినవి. స్వరం AI తో చేసినది.

ఆధారాలు:
{d['sources']}

{d['hashtags']}

## Tags

{d['tags']}

## Settings

- Not made for kids. Category: Education (or Science & Technology). Language: Telugu.
- Altered or synthetic content: {person}
- Pinned comment: {S[-2]}""")
t = len(d['title_en']); print('docs ok', mm, 'title en', t, 'te', len(d['title_te']), 'tags', len(d['tags'])); assert t <= 100 and len(d['title_te']) <= 100 and len(d['tags']) <= 500
