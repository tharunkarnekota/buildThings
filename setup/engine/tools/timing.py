"""Voice timing: join the ElevenLabs voice parts and write the cue times the film and the sounds follow.
usage: python tools/timing.py <videoDir>
Reads  audio/part1.mp3, part2.mp3, ... (or audio/voice.mp3), each with the .align.json that tts.py writes next to it.
Writes audio/voice_full.wav, audio/voice_full.align.json,
       web/beats.json  {"s": [[start of each sentence] for each paragraph], "end": film length in seconds},
       web/words.json  {"word": [every time it is spoken]}."""
import glob, json, os, re, subprocess, sys
GAP = 0.35   # silence between parts
TAIL = 1.6   # time after the last word (follow card, fade out)
PUNCT = '.,?!:;"\'“”‘’()[]…–—-'


def length(f):
    """real decoded length; the length in an MP3 header is a little too long and would shift every later part"""
    pcm = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', '48000', '-f', 's16le', '-'])
    return len(pcm) / 2 / 48000


def cues(text, starts):
    """sentence starts per paragraph, and the start of every word"""
    beats, i = [], 0
    for para in re.split(r'\n\s*\n', text):
        j = text.index(para, i)
        sent, new = [], True
        for q in range(j, j + len(para)):
            if new and not text[q].isspace() and text[q] not in PUNCT:
                sent.append(round(starts[q], 2))
                new = False
            # a dot inside a number (7.83) does not end a sentence
            if text[q] in '.?!' and (q + 1 == len(text) or text[q + 1].isspace() or text[q + 1] in PUNCT):
                new = True
        beats.append(sent)
        i = j + len(para)
    words = {}
    for m in re.finditer(r'\S+', text):
        w = m.group().strip(PUNCT)
        if w:
            words.setdefault(w, []).append(round(starts[m.start() + m.group().index(w)], 2))
    return beats, words


def main(video):
    sys.stdout.reconfigure(encoding='utf-8')
    audio, web = os.path.join(video, 'audio'), os.path.join(video, 'web')
    parts = sorted(glob.glob(os.path.join(audio, 'part*.mp3')), key=lambda f: int(re.search(r'(\d+)\.mp3$', f)[1]))
    if not parts and os.path.exists(os.path.join(audio, 'voice.mp3')):
        parts = [os.path.join(audio, 'voice.mp3')]
    if not parts:
        raise SystemExit(f'no part1.mp3 or voice.mp3 in {audio}. Make it with tools/tts.py first.')
    chars, starts, off = [], [], 0.0
    for k, p in enumerate(parts):
        al = json.load(open(p[:-4] + '.align.json', encoding='utf-8'))
        if k:
            chars += ['\n', '\n']
            starts += [off - GAP] * 2
        chars += al['characters']
        starts += [off + x for x in al['character_start_times_seconds']]
        off += length(p) + GAP
    total = off - GAP

    text = ''.join(chars)
    script = open(os.path.join(video, 'script_tts.txt'), encoding='utf-8').read().strip()
    if text != script:
        raise SystemExit('the voice does not match script_tts.txt. The script changed after the voice was made, or the parts are not split at a blank line. Make the voice again.')

    cmd = ['ffmpeg', '-v', 'error', '-y']
    for p in parts:
        cmd += ['-i', p]
    n = len(parts)
    graph = ''.join(f'[{k}:a]aresample=48000,aformat=channel_layouts=mono{f",apad=pad_dur={GAP}" if k < n - 1 else ""}[a{k}];' for k in range(n))
    graph += ''.join(f'[a{k}]' for k in range(n)) + f'concat=n={n}:v=0:a=1[o]'
    subprocess.check_call(cmd + ['-filter_complex', graph, '-map', '[o]', os.path.join(audio, 'voice_full.wav')])

    beats, words = cues(text, starts)
    wfile = os.path.join(web, 'words.json')
    if os.path.exists(wfile):  # phrases chosen by hand ("word word": time) are kept, with their new time
        for k in json.load(open(wfile, encoding='utf-8')):
            if ' ' in k and k in text:
                words[k] = round(starts[text.index(k)], 2)
                if text.count(k) > 1:
                    print(f'note: "{k}" is spoken {text.count(k)} times, using the first')
    end = round(total + TAIL, 2)
    os.makedirs(web, exist_ok=True)
    json.dump({'characters': chars, 'character_start_times_seconds': starts}, open(os.path.join(audio, 'voice_full.align.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    json.dump({'s': beats, 'end': end}, open(os.path.join(web, 'beats.json'), 'w'))
    json.dump(words, open(wfile, 'w', encoding='utf-8'), ensure_ascii=False)
    print(f'voice {total:.2f}s, film {end}s, sentences per paragraph {[len(x) for x in beats]}, {len(words)} different words')


if __name__ == '__main__':
    main(sys.argv[1])
