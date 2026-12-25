"""Mix voice + music + sound effects into audio/mix.wav.
usage: python tools/mix.py <videoDir>
Runs the video's make_audio.py (or make_music.py) first, so music and effects always match the current beats.json."""
import json, os, subprocess, sys
VOICE, MUSIC, SFX, FINAL = -15, -31, -29, -14  # loudness in LUFS


def main(video):
    audio = os.path.join(video, 'audio')
    voice = os.path.join(audio, 'voice_full.wav')
    if not os.path.exists(voice):
        raise SystemExit(f'no {voice}. Run tools/timing.py first.')
    maker = next((f for f in ('make_audio.py', 'make_music.py') if os.path.exists(os.path.join(video, f))), None)
    if maker:
        subprocess.check_call([sys.executable, maker], cwd=video)
    tracks = [(voice, f'aresample=48000,aformat=channel_layouts=mono,pan=stereo|c0=c0|c1=c0,loudnorm=I={VOICE}:TP=-2:LRA=11')]
    for name, f in (('music.wav', f'loudnorm=I={MUSIC}:TP=-8'), ('sfx.wav', f'loudnorm=I={SFX}:TP=-6')):
        p = os.path.join(audio, name)
        if os.path.exists(p):
            tracks.append((p, f))
        else:
            print('note: no', name)
    end = json.load(open(os.path.join(video, 'web', 'beats.json')))['end'] + 0.4
    cmd = ['ffmpeg', '-v', 'error', '-y']
    for p, _ in tracks:
        cmd += ['-i', p]
    n = len(tracks)
    # every track gets exactly the film's length: ffmpeg can crash ("best_input >= 0" assertion) when one track ends before the others
    same = f'apad,atrim=end={end:.2f}'
    graph = ''.join(f'[{k}:a]{f},aresample=48000,{same}[t{k}];' for k, (_, f) in enumerate(tracks)) + ''.join(f'[t{k}]' for k in range(n))
    graph += f'amix=inputs={n}:duration=longest:normalize=0,loudnorm=I={FINAL}:TP=-1.5:LRA=11,aresample=48000,{same}[o]'
    out = os.path.join(audio, 'mix.wav')
    subprocess.check_call(cmd + ['-filter_complex', graph, '-map', '[o]', '-t', f'{end:.2f}', '-c:a', 'pcm_s16le', out])
    print('ok', out, f'{end:.2f}s', '+'.join(os.path.basename(p) for p, _ in tracks))


if __name__ == '__main__':
    main(sys.argv[1])
