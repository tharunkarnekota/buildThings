"""Download Rocketbox (MIT) avatars with their original textures. usage: fetch.py Avatar ..."""
import io, json, os, sys, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
REPO='microsoft/Microsoft-Rocketbox'; REV='0943055db6ec570bcef9f2c8b41c9e5467c808f9'
P=json.load(open('D:/NextEmJarguthundi3D/3d-channel/assets/rocketbox/tree-0943055d.json',encoding='utf-8'))
def raw(p):
    for i in range(4):
        try: return urllib.request.urlopen(urllib.request.Request(f'https://raw.githubusercontent.com/{REPO}/{REV}/{urllib.parse.quote(p)}',headers={'User-Agent':'rocketbox-fetch/1.0'}),timeout=90).read()
        except OSError:
            if i==3: raise
def av(a):
    d=f'raw/{a}'
    if os.path.exists(d+'/.done'): return a+' have'
    os.makedirs(d,exist_ok=True); fs=[p for p in P if f'/{a}/' in p]
    open(f'{d}/{a}.fbx','wb').write(raw(next(p for p in fs if p.endswith(f'/{a}.fbx'))))
    for p in fs:
        n=os.path.basename(p)[:-4]
        if p.endswith('.tga') and (n.endswith(('_color','_color_acu')) or (n.endswith('_normal') and 'opacity' not in n)):
            im=Image.open(io.BytesIO(raw(p))); n=n.replace('_color_acu','_color')
            if 'opacity' in n: im.convert('RGBA').save(f'{d}/{n}.png')
            else: im.convert('RGB').save(f'{d}/{n}.jpg',quality=95)
    open(d+'/.done','w').close(); return a+' ok'
if __name__=='__main__':
    if len(sys.argv)<2:
        av_=sorted({p.split('/')[-1][:-4] for p in P if p.endswith('.fbx') and p.split('/')[-1][:-4]==p.split('/')[-3]} | {p.split('/')[-1][:-4] for p in P if p.endswith('.fbx') and '/Avatars/' in p and '.max' not in p})
        print(len(av_),av_); an=sorted(p.split('/')[-1][:-8] for p in P if p.endswith('.max.fbx')); print(len(an),[a for a in an if a.startswith('m_')])
    else:
        with ThreadPoolExecutor(5) as t:
            for r in t.map(av,sys.argv[1:]): print(r,flush=True)
