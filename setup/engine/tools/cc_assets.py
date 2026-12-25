"""Get free models, light maps, materials and organs into assets/cc (not committed). Every item allows commercial use.
  Poly Haven (CC0): models, HDR light maps, materials.   Human Reference Atlas (CC BY 4.0, needs a credit): organs.
usage: python tools/cc_assets.py            gets everything listed in lib3d/studio/assets.json that is missing"""
import json, os, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'cc')


def get(url):
    for i in range(4):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'film-assets/1.0'}), timeout=180).read()
        except OSError as e:
            if i == 3: raise SystemExit(f'cannot get {url}: {e}')


def save(path, url):
    if os.path.exists(path): return
    os.makedirs(os.path.dirname(path), exist_ok=True)
    data = get(url)
    with open(path + '.part', 'wb') as f: f.write(data)
    os.replace(path + '.part', path)


def files(name): return json.loads(get('https://api.polyhaven.com/files/' + name))


def model(name):
    d = os.path.join(OUT, 'models', name); out = os.path.join(d, name + '.gltf')
    if os.path.exists(out): return
    g = files(name)['gltf']['1k']['gltf']
    for rel, f in g['include'].items():
        p = os.path.normpath(os.path.join(d, rel))
        if not p.startswith(d): raise SystemExit('bad path ' + rel)
        save(p, f['url'])
    save(out, g['url']); print('model', name, flush=True)


def hdri(item):
    name, res = item.split('@'); f = files(name)
    save(os.path.join(OUT, 'hdri', name + '.hdr'), f['hdri']['1k']['hdr']['url'])
    if res == 'sky': save(os.path.join(OUT, 'hdri', name + '.jpg'), f['tonemapped']['url'])
    print('light', item, flush=True)


def texture(name):
    f = None
    for key, out in (('Diffuse', 'col'), ('nor_gl', 'nor'), ('Rough', 'rgh')):
        p = os.path.join(OUT, 'tex', f'{name}_{out}.jpg')
        if os.path.exists(p): continue
        f = f or files(name); save(p, f[key]['2k' if out == 'col' else '1k']['jpg']['url'])
    print('material', name, flush=True)


def organ(name):  # e.g. heart-male, or name@file when the file has another name
    if '@' in name:
        name, file = name.split('@'); save(os.path.join(OUT, 'organs', name + '.glb'), f'https://cdn.humanatlas.io/digital-objects/ref-organ/{name}/latest/assets/{file}.glb'); print('organ', name, flush=True); return
    base, sex = name.rsplit('-', 1) if not name.endswith(('-left', '-right')) else (name, None)
    if sex: url = f'https://cdn.humanatlas.io/digital-objects/ref-organ/{name}/latest/assets/3d-vh-{sex[0]}-{base}.glb'
    else: b, s, side = name.rsplit('-', 2); url = f'https://cdn.humanatlas.io/digital-objects/ref-organ/{name}/latest/assets/3d-vh-{s[0]}-{b}-{side[0]}.glb'
    save(os.path.join(OUT, 'organs', name + '.glb'), url); print('organ', name, flush=True)


def main():
    want = json.load(open(os.path.join(ROOT, 'lib3d', 'studio', 'assets.json')))
    bad = []
    def run(job):
        try: job[0](job[1])
        except (SystemExit, KeyError) as e: bad.append(f'{job[1]}: {e}')
    with ThreadPoolExecutor(8) as ex: list(ex.map(run, [(fn, n) for key, fn in (('models', model), ('hdri', hdri), ('tex', texture), ('organs', organ)) for n in want[key]]))
    print('\n'.join('PROBLEM ' + b for b in bad) or 'all assets ready')


if __name__ == '__main__':
    main()
