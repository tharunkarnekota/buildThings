"""Look at every shot of a film: renders stills and puts them on sheets, 8 frames each, in time order.
usage: python tools/shots.py <videoDir> [from] [to] [stills per shot]      or: python tools/shots.py <videoDir> t1,t2,t3"""
import os, re, subprocess, sys


def main(d, *a, tag=os.environ.get('TAG', '')):
    exact = a and ',' in a[0]
    args = ['--stills', a[0]] if exact else ['--shots', a[2] if len(a) > 2 else '1', *(a[:2] if len(a) > 1 else ())]
    r = subprocess.run(['node', 'tools/render.mjs', d, *args], capture_output=True, text=True, encoding='utf-8')
    print(re.sub(r'TIMES.*', '', r.stdout)[-2500:], r.stderr[-2500:])
    if r.returncode: raise SystemExit(1)
    T = [float(t) for t in (a[0] if exact else re.search(r'TIMES (.*)', r.stdout)[1]).split(',') if t]
    files = [os.path.join(d, 'stills', f't{t:06.2f}.jpg') for t in T]
    for p in range(0, len(files), 8):
        part = files[p:p + 8]
        cmd = ['ffmpeg', '-v', 'error', '-y', *[x for f in part for x in ('-i', f)]]
        g = ''.join(f'[{i}]scale=360:640[a{i}];' for i in range(len(part)))
        pos = '|'.join(f'{(i % 4) * 360}_{(i // 4) * 640}' for i in range(len(part)))
        join = ''.join(f'[a{i}]' for i in range(len(part))) + (f'xstack=inputs={len(part)}:layout={pos}:fill=black' if len(part) > 1 else 'copy')
        out = os.path.join(d, f'sheet_{tag or p // 8 + 1}.jpg')
        subprocess.check_call([*cmd, '-filter_complex', g + join, '-frames:v', '1', '-q:v', '3', out])
        print(out, *[f'{t:.2f}' for t in T[p:p + 8]])


if __name__ == '__main__':
    main(*sys.argv[1:])
