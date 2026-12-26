"""Maddy (or George with VOICE=george) reads script.txt, with word times. Usage: make_voice.py <video dir> <take> [split paragraph]
One request is cut at about 125 s of speech, so long scripts need a split: paragraphs from there on are read in a second request and joined.
Saved parts are never overwritten (audio/voice_take<N>a, ...b). Result: voice_take<N>.mp3 + .words.json for voice_timing.py."""
import base64, json, os, re, shutil, subprocess, sys
D = sys.argv[1]; take = sys.argv[2]; split = int(sys.argv[3]) if len(sys.argv) > 3 else 0
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from el import call, voice; from pauses import load, quiet_end
sys.stdout.reconfigure(encoding='utf-8')
P = open(f'{D}/script.txt', encoding='utf-8').read().strip().split('\n\n'); base = f'{D}/audio/voice_take{take}'
def record(f, text):
    if not os.path.exists(f + '.mp3'):
        s, b = call(f'/v1/text-to-speech/{voice()[0]}/with-timestamps?output_format=mp3_44100_128', {'text': text, **voice()[1]}, timeout=280)
        if s != 200: raise SystemExit(f'FAILED {s} {b[:300]!r}')
        j = json.loads(b); open(f + '.mp3', 'wb').write(base64.b64decode(j['audio_base64'])); json.dump(j['alignment'], open(f + '.align.json', 'w', encoding='utf-8'), ensure_ascii=False)
    a = json.load(open(f + '.align.json', encoding='utf-8')); words, cur, para, nl = [], None, 1, 0
    for c, x, y in zip(a['characters'], a['character_start_times_seconds'], a['character_end_times_seconds']):
        if c == '\n': nl += 1
        if c.isspace():
            if cur: words.append(cur); cur = None
            continue
        if nl >= 2: para += 1
        nl = 0
        if cur is None: cur = {'w': '', 's': x, 'e': y, 'p': para}
        cur['w'] += c; cur['e'] = y
    if cur: words.append(cur)
    return words
def lufs(f):
    e = subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True, encoding='utf-8', errors='replace').stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1])
if split:
    A0 = record(base + 'a', '\n\n'.join(P[:split - 1])); A = [w for w in A0 if w['p'] < split]; B = record(base + 'b', '\n\n'.join(P[split - 1:]))
    cut = min(A[-1]['e'] + .12, min([w['s'] for w in A0 if w['p'] >= split] + [1e9])); cut = quiet_end(load(base + 'a.mp3'), A[-1]['e'], cut); g = lufs(base + 'a.mp3') - lufs(base + 'b.mp3'); lead = max(0, B[0]['s'] - .1)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', base + 'a.mp3', '-i', base + 'b.mp3', '-filter_complex',
        f'[0]atrim=0:{cut:.3f},afade=t=out:st={cut-.05:.3f}:d=0.05,apad=pad_dur=0.12[a];[1]atrim={lead:.3f},asetpts=PTS-STARTPTS,volume={g:.2f}dB,afade=t=in:d=0.02[b];[a][b]concat=n=2:v=0:a=1[o]',
        '-map', '[o]', '-c:a', 'libmp3lame', '-b:a', '192k', base + '.mp3'], check=True)
    for w in B: w['s'] += cut + .12 - lead; w['e'] += cut + .12 - lead; w['p'] += split - 1
    W = A + B; print('joined, level change', round(g, 2), 'dB')
else: W = record(base, '\n\n'.join(P))
json.dump(W, open(base + '.words.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('words kept:', [w['w'] for w in W] == '\n\n'.join(P).split())
for p in range(1, len(P) + 1):
    w = [q for q in W if q['p'] == p]; n = sum(len(q['w']) + 1 for q in w); d = w[-1]['e'] - w[0]['s']
    print(f"{p:2} {w[0]['s']:6.2f}-{w[-1]['e']:6.2f} {d:5.1f}s {n/max(d,.01):5.1f} c/s", '<-- TOO FAST, audio cut?' if n / max(d, .01) > 22 else '')
print('long gaps:', [(round(u['e'], 2), round(v['s'] - u['e'], 2)) for u, v in zip(W, W[1:]) if v['s'] - u['e'] > .6])
