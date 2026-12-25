"""Join the rendered picture and audio/mix.wav into final/final.mp4, then check the result.
usage: python tools/finish.py <videoDir> <rendered.mp4>
An existing final.mp4 is kept as final/final.old.mp4."""
import json, os, re, subprocess, sys


def probe(f):
    d = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', f]))
    return {s['codec_type']: s for s in d['streams']}, float(d['format']['duration'])


def main(video, picture):
    mix, out = os.path.join(video, 'audio', 'mix.wav'), os.path.join(video, 'final', 'final.mp4')
    if os.path.abspath(picture) == os.path.abspath(out):
        raise SystemExit('the rendered file and the output are the same file. Render to another name, e.g. <videoDir>/render.mp4')
    _, vlen = probe(picture)
    _, alen = probe(mix)
    if abs(vlen - alen) > 1:
        raise SystemExit(f'picture is {vlen:.2f}s but sound is {alen:.2f}s. One of them is old or only part of the film: render or mix again.')
    os.makedirs(os.path.dirname(out), exist_ok=True)
    new = out[:-4] + '.new.mp4'
    subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', picture, '-i', mix, '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
                           '-c:a', 'aac', '-b:a', '192k', '-af', 'apad', '-t', f'{vlen:.3f}', '-movflags', '+faststart', new])

    st, dur = probe(new)
    v = st['video']
    log = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', new, '-map', '0:a', '-af', 'ebur128=peak=true:framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True).stderr
    tail = log[log.rindex('Summary:'):]
    loud, peak = float(re.search(r'I:\s+(-?[\d.]+) LUFS', tail)[1]), float(re.search(r'Peak:\s+(-?[\d.]+) dBFS', tail)[1])
    problems = []
    if (v['width'], v['height']) != (1080, 1920): problems.append(f"size is {v['width']}x{v['height']}, not 1080x1920")
    if dur > 180: problems.append(f'{dur:.0f}s is over the 3 minute Shorts limit')
    if not -15.5 <= loud <= -12.5: problems.append(f'loudness {loud} LUFS, expected about -14')
    if peak > -0.5: problems.append(f'peak {peak} dBFS may distort')
    if os.path.exists(out):
        os.replace(out, out[:-4] + '.old.mp4')
    os.replace(new, out)
    print(f"{out}: {dur:.1f}s, {v['width']}x{v['height']}, {loud} LUFS, peak {peak} dBFS")
    print('\n'.join('CHECK: ' + p for p in problems) or 'all checks passed')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
