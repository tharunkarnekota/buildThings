import glob, html, json, os
vs = json.load(open('telugu_voices.json', encoding='utf-8')); e = html.escape
from gen import PICK, text
by = {v['voice_id']: v for v in vs}
def row(t, sub, src): return f'<div class=r><div><b>{e(t)}</b><br><small>{e(sub)}</small></div><audio controls preload=none src="{e(src)}"></audio></div>'
def sub(v): return ' · '.join(str(v.get(k) or '-').replace('_', ' ') for k in ('gender', 'age', 'use_case', 'descriptive'))
a = ''.join(row(f'{i}. {by[vid]["name"]}', sub(by[vid]), f'audio/{i:02d}-{n}.mp3') for i, (n, vid) in enumerate(PICK, 1) if os.path.exists(f'audio/{i:02d}-{n}.mp3'))
b = ''.join(row(f'{i}. {v["name"]}', sub(v), v['preview_url']) for i, v in enumerate(vs, 1) if v.get('preview_url'))
open('listen.html', 'w', encoding='utf-8').write(f'''<!DOCTYPE html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width"><title>Telugu voice test</title>
<style>body{{font:16px system-ui;max-width:820px;margin:24px auto;padding:0 16px;background:#fff;color:#111}}.r{{display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid #ddd}}small{{color:#555}}p{{background:#f3f3f3;padding:14px;line-height:1.7}}</style>
<h1>Telugu voice test</h1><p lang=te>{e(text)}</p><h2>Our script</h2>{a}<h2>All Telugu voices (official samples, different text)</h2>{b}
<script>document.addEventListener('play',ev=>document.querySelectorAll('audio').forEach(x=>x!==ev.target&&x.pause()),true)</script></html>''')
print('page: ours', a.count('<audio'), 'samples', b.count('<audio'))
