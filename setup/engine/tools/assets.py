"""Get the 3D people a video needs. Reads loadPeople(...) in <videoDir>/web/main.js, then downloads only the
missing avatars and animations from Microsoft Rocketbox (MIT licence) into assets/rocketbox/web.
usage: python tools/assets.py <videoDir> [--redo Avatar_Name ...]"""
import io, json, os, re, sys, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'rocketbox', 'web')
REPO = 'microsoft/Microsoft-Rocketbox'
REV = '0943055db6ec570bcef9f2c8b41c9e5467c808f9'  # pinned, so everyone gets the same files


def get(url):
    for i in range(4):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'rocketbox-fetch/1.0'})
            return urllib.request.urlopen(req, timeout=120).read()
        except OSError:
            if i == 3:
                raise


def raw(path):
    return get(f'https://raw.githubusercontent.com/{REPO}/{REV}/{urllib.parse.quote(path)}')


def listing():
    f = os.path.join(ROOT, 'assets', 'rocketbox', f'tree-{REV[:8]}.json')
    if not os.path.exists(f):
        tree = json.loads(get(f'https://api.github.com/repos/{REPO}/git/trees/{REV}?recursive=1'))['tree']
        os.makedirs(os.path.dirname(f), exist_ok=True)
        save(f, json.dumps([x['path'] for x in tree if x['path'].startswith('Assets/')]).encode())
    return json.load(open(f, encoding='utf-8'))


def save(path, data):
    with open(path + '.part', 'wb') as f:
        f.write(data)
    os.replace(path + '.part', path)  # a cut download never looks finished


def needed(video):
    src = open(os.path.join(video, 'web', 'main.js'), encoding='utf-8').read()
    m = re.search(r'loadPeople\(\s*(\[\[.*?\]\])\s*,\s*(\[.*?\])\s*\)', src, re.S)
    if not m:
        return [], []
    return re.findall(r"\['(\w+)',\s*'\w+'\]", m[1]), re.findall(r"'(\w+)'", m[2])


def main():
    from rb_prep import convert
    video, redo = sys.argv[1], sys.argv[3:] if '--redo' in sys.argv else []
    avatars, clips = needed(video)
    todo_av = [a for a in avatars if a in redo or not os.path.exists(os.path.join(OUT, a, '.done'))]
    todo_cl = [c for c in clips if not os.path.exists(os.path.join(OUT, 'anim', c + '.fbx'))]
    print(f'{len(avatars)} avatars ({len(todo_av)} to get), {len(clips)} animations ({len(todo_cl)} to get)')
    if not todo_av and not todo_cl:
        return
    paths = listing()
    os.makedirs(os.path.join(OUT, 'anim'), exist_ok=True)
    # recoloured copies made with rb_variant.py (e.g. Forest_Officer_01) exist only where they were made
    custom = [a for a in todo_av if not any(p.endswith(f'/{a}.fbx') for p in paths)]
    todo_av = [a for a in todo_av if a not in custom]

    def clip(c):
        hit = next((p for p in paths if p.endswith(f'/{c}.max.fbx')), None)
        if not hit:
            raise SystemExit(f'animation not in Rocketbox: {c}')
        save(os.path.join(OUT, 'anim', c + '.fbx'), raw(hit))

    def avatar(a):
        files = [p for p in paths if f'/{a}/' in p]
        fbx = [p for p in files if p.endswith(f'/{a}.fbx')]
        d = os.path.join(OUT, a)
        os.makedirs(d, exist_ok=True)
        save(os.path.join(d, a + '.fbx'), raw(fbx[0]))
        for p in files:
            n = os.path.basename(p)[:-4]
            if p.endswith('.tga') and (n.endswith(('_color', '_color_acu')) or (n.endswith('_normal') and 'opacity' not in n)):
                convert(a, n.replace('_color_acu', '_color'), io.BytesIO(raw(p)), d)
        open(os.path.join(d, '.done'), 'w').close()
        print('ok', a, flush=True)

    with ThreadPoolExecutor(4) as ex:
        list(ex.map(clip, todo_cl))
        list(ex.map(avatar, todo_av))
    if custom:
        raise SystemExit('not in Rocketbox, copy these folders from the computer that made them into assets/rocketbox/web: ' + ', '.join(custom))


if __name__ == '__main__':
    main()
