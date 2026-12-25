"""Render only some seconds of a finished film again and put them into render.mp4, then join the sound and check.
usage: python tools/patch_film.py <videoDir> <from-to> [<from-to> ...]      e.g. 12.8-19.2 49.7-52.1
Run the sound mix first if the sound changed (python tools/mix.py <videoDir>)."""
import json, os, subprocess, sys
FPS = 30


def frames(f): return int(json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v', '-count_packets', '-show_entries', 'stream=nb_read_packets', '-of', 'json', f]))['streams'][0]['nb_read_packets'])


def damaged(d, inputs, chain, out, n, total):
    """Compare every joined frame with its source: a read error in ffmpeg can break frames and still exit with 0."""
    log = os.path.join(d, 'psnr.txt').replace(os.sep, '/'); even = f'settb=1/{FPS},setpts=N'
    subprocess.check_call(['ffmpeg', '-v', 'error', *inputs, '-threads', '1', '-i', out, '-filter_complex', f'{chain},{even}[a];[{n}:v]{even}[b];[a][b]psnr=stats_file={log}', '-an', '-f', 'null', '-'])
    with open(log) as f: q = [float(l.split('psnr_y:')[1].split()[0]) for l in f if 'psnr_y:' in l]
    os.remove(log)
    if len(q) != total: raise SystemExit(f'{len(q)} frames compared, expected {total}')
    print(f'joined frames compared with their source: {len(q)}, lowest match {min(q):.1f} dB')
    return [(i, v) for i, v in enumerate(q) if v < 32]


def main(d, *parts):
    src = os.path.join(d, 'render.mp4'); total = frames(src); R = sorted((int(float(a) * FPS), min(total, int(float(b) * FPS + 0.999))) for a, b in (p.split('-') for p in parts))
    files, graph, at, k = [src], [], 0, 0
    for i, (a, b) in enumerate(R):
        if a < at: raise SystemExit('the parts overlap')
        f = os.path.join(d, f'patch_{i}.mp4'); subprocess.check_call(['node', 'tools/render.mjs', d, f, str(FPS), f'{a / FPS:.6f}', f'{b / FPS:.6f}'], stdout=subprocess.DEVNULL)
        n = frames(f)
        if n != b - a: raise SystemExit(f'part {i}: {n} frames, expected {b - a}')
        if a > at: graph.append(f'[0:v]trim=start_frame={at}:end_frame={a},setpts=PTS-STARTPTS[v{k}]'); k += 1
        files.append(f); graph.append(f'[{len(files) - 1}:v]setpts=PTS-STARTPTS[v{k}]'); k += 1; at = b
    if at < total: graph.append(f'[0:v]trim=start_frame={at},setpts=PTS-STARTPTS[v{k}]'); k += 1
    out = os.path.join(d, 'render.new.mp4')
    inputs = [x for f in files for x in ('-threads', '1', '-i', f)]; chain = ';'.join(graph) + ';' + ''.join(f'[v{i}]' for i in range(k)) + f'concat=n={k}:v=1:a=0'
    for n in range(3):
        subprocess.check_call(['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex', chain + '[o]', '-map', '[o]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '15', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-r', str(FPS), '-movflags', '+faststart', out])
        bad = damaged(d, inputs, chain, out, len(files), total)
        if not bad: break
        print('damaged frames after joining, trying again:', bad[:10])
    else: raise SystemExit('the joined film is still damaged; render.mp4 is unchanged')
    os.replace(out, src)
    for f in files[1:]: os.remove(f)
    subprocess.check_call([sys.executable, 'tools/finish.py', d, src]); print('PATCHED', d)


if __name__ == '__main__':
    main(*sys.argv[1:])
