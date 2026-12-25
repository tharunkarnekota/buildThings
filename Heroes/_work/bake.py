"""Paint the hero textures. Input: raw/<Avatar> (original Rocketbox, MIT). Output: ../<Hero>/model. usage: bake.py [Hero ...]"""
import os, shutil, sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter as G
N = 2048; Y, X = np.mgrid[0:N, 0:N] / N
def box(a, b, c, d, soft=0): m = ((X > a) & (X < b) & (Y > c) & (Y < d)).astype(np.float32); return G(m, soft) if soft else m
def ell(x, y, rx, ry, soft=8): return G(((((X - x) / rx) ** 2 + ((Y - y) / ry) ** 2) < 1).astype(np.float32), soft)
def lum(a): return a @ np.array([.299, .587, .114], np.float32)
def mix(a, b, m): return a * (1 - m[..., None]) + b * m[..., None]
def rgb(h): return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], np.float32) / 255
def cloth(a, m, colour, contrast=1.0):
    """new colour, same folds and seams"""
    L = lum(a); w = m > .5; med = np.median(L[w]); f = np.clip(L / med, .25, 1.9) ** contrast
    return mix(a, np.clip(rgb(colour) * f[..., None], 0, 1), m)
def skin(a, m, target, ref):
    s = a[ref > .5].mean(0); L = lum(a)[..., None]; t = rgb(target)
    grey = L / (s @ np.array([.299, .587, .114])) * t; own = a / s * t
    return mix(a, np.clip(.62 * own + .38 * grey, 0, 1), m)
def hairs(shape, n, seed, ang, length, width=1.6):
    """thousands of short strokes whose roots lie inside shape(x, y) -> 0..1; returns a soft mask"""
    r = np.random.default_rng(seed); S = 2; im = Image.new('L', (N * S // 2, N * S // 2), 0); d = ImageDraw.Draw(im); k = 0; x0, y0 = .25, .15  # window .25-.75 , .15-.65
    while k < n:
        x, y = r.uniform(.31, .69), r.uniform(.28, .52)
        if r.random() > shape(x, y): k += .02; continue
        k += 1; t = ang(x, y) + r.normal(0, .22); l = length * r.uniform(.6, 1.2); p = [(((x + np.cos(t) * l * q - x0) * N * S), ((y + np.sin(t) * l * q + .0015 * q * q - y0) * N * S)) for q in (0, .5, 1)]
        d.line(p, fill=int(r.uniform(150, 255)), width=max(1, round(width * S * r.uniform(.6, 1.1))))
    im = im.resize((N // 2, N // 2), Image.LANCZOS); o = np.zeros((N, N), np.float32); o[int(y0 * N):int(y0 * N) + N // 2, int(x0 * N):int(x0 * N) + N // 2] = np.asarray(im, np.float32) / 255; return o
def tache(half, top, thick, droop, curl=0.0):
    def s(x, y):
        u = abs(x - .5) / half
        if u > 1: return 0
        c = top + droop * u ** 2 - curl * max(0, u - .72) * .12; h = thick * (1 - u ** 2.4) ** .6 * (.9 if u < .04 else 1); return float(abs(y - c) < h / 2)
    return s
def beard(x, y):  # sideburns, jaw line, chin; soft edges
    u = abs(x - .5); up = np.interp(u, [0, .018, .03, .06, .085, .12, .15, .172], [.436, .438, .447, .437, .408, .375, .335, .29]); lo = np.interp(u, [0, .06, .11, .15, .175], [.492, .486, .462, .42, .36])
    if u < .012: up = .425
    e = min(y - up, lo - y) / .016; return float(np.clip(e, 0, 1) * np.clip((.178 - u) / .02, 0, 1))
OUT = lambda t: 0.0 if t > 0 else np.pi
H = {
 'Hero_Seenu': dict(src='Male_Adult_11', code='m001', skin='9a6849', hair=(.30, '1c1512'), brow=.62, tache=(tache(.066, .380, .017, .011), 2600, .012, '17100d'), stubble=.10,
    body=lambda a: cloth(cloth(a, np.maximum(box(.322, .678, 0, .855), np.maximum(box(0, .312, .432, .598), box(.69, 1, .432, .598)) * (lum(a) < .36)), 'bf882b', .5), np.maximum(box(0, .305, 0, .432), box(.695, 1, 0, .432)), '35503f', .8), arms=True),
 'Hero_Arjun': dict(src='Male_Adult_07', code='m013', skin='a8744f', hair=(.62, '1a1411'), brow=.75, tache=(tache(.058, .379, .012, .012), 1500, .010, '1a1210'), beard=(15000, .0055, '17110e'), stubble=.42, cut=.40,
    body=lambda a: arjun(a), arms=False),
 'Hero_Arun': dict(src='Male_Adult_07', code='m013', skin='ad7a55', hair=(.62, '1a1411'), brow=.62, browc='1a1210', tache=None, shave=True, stubble=0, cut=.40,
    body=lambda a: arjun(a), arms=False),
 'Hero_SubbuMama': dict(src='Male_Adult_14', code='m012', skin='8f5f43', hair=(None, '6b6764'), brow=.55, tache=(tache(.083, .381, .025, .013, .55), 5200, .015, '3b3633', 'aaa49d'), stubble=.12, cut=.42,
    body=lambda a: subbu(a), arms=False),
}
def arjun(a):
    hi, lo = a.max(2), a.min(2); red = G((((hi - lo) / np.maximum(hi, .01) > .3) & (a[..., 0] > a[..., 2] * 1.25)).astype(np.float32), 2)
    col = np.maximum(box(.27, .73, 0, .93), np.maximum(box(0, .275, .432, .825), box(.725, 1, .432, .825))); shoe = np.maximum(box(.2, .34, .84, 1), box(.66, .8, .84, 1)); sole = np.maximum(box(.2, .38, .69, 1), box(.62, .8, .69, 1)) * (G(lum(a), 1) < .17) * (G(a[..., 0], 1) > G(a[..., 2], 1) * 1.12); shoe = np.maximum.reduce([shoe, G(sole.astype(np.float32), 1.5) > .35, box(.335, .38, .9, 1), box(.62, .665, .9, 1)]); col = col * (1 - shoe)
    a2 = cloth(a, col * (red < .5), '11696c', .6); a2 = mix(a2, cloth(a, np.ones_like(red), 'f3e6cc', .5), col * np.clip(red * 1.6 - .3, 0, 1))
    return cloth(a2, np.maximum(box(0, .275, .03, .432), box(.725, 1, .03, .432)), '3a3f52', .8)
def subbu(a):
    m = np.maximum(box(.27, .73, .14, .90), np.maximum(box(0, .37, .43, .838), box(.63, 1, .43, .838))); m = m * (1 - np.maximum(box(.262, .335, .715, 1), box(.665, .738, .715, 1))); o = cloth(a, m, 'f1e4cd', .55)
    # woven checks: two maroon stripes each way
    g = lambda q, p, w: G(((q * N) % p < w).astype(np.float32), .8); s = .55 * g(X, 74, 13) + .28 * g(X + .017, 74, 4); t = .55 * g(Y, 74, 13) + .28 * g(Y + .017, 74, 4); k = np.clip(s + t, 0, 1) * m
    o = mix(o, np.clip(rgb('8e2230') * (lum(a) / np.median(lum(a)[m > .5]))[..., None] ** .6, 0, 1), k * .82)
    return cloth(o, np.maximum(box(0, .275, .034, .432), box(.725, 1, .034, .432)), '5a4636', .9)
def iris(o, L0): ir = np.hypot(X - .263, Y - .932); q = L0[..., None] * np.array([.78, .5, .33]) * 1.15; return mix(o, np.clip(q, 0, 1), G(((ir < .0185) & (ir > .0068)).astype(np.float32), 1.2))
def shave(o, L0, h):
    """clean-shaven: evens out the stubble under the jaw and lip, and darkens the light side hair to match the top"""
    area = np.clip(ell(.5, .50, .235, .092, 26) - ell(.5, .402, .062, .034, 9), 0, 1); low = np.stack([G(o[..., k], 22) for k in range(3)], 2); fine = o - np.stack([G(o[..., k], 3) for k in range(3)], 2)
    cheek = o[ell(.40, .40, .025, .02, 0) > .5].mean(0); want = low * .45 + cheek * .55 * np.clip(G(L0, 60) / G(L0, 60)[int(.40 * N), int(.40 * N)], .86, 1.02)[..., None]; o = mix(o, np.clip(want + fine * .35, 0, 1), area * .9)
    u = np.abs(X - .5); inner = np.interp(Y, [.17, .21, .26, .30, .345, .385], [.135, .150, .168, .180, .192, .205]); side = G(((u > inner) & (u < .222) & (Y > .17) & (Y < .385)).astype(np.float32), 7) * np.clip((.392 - Y) / .05, 0, 1); k = np.clip((G(L0, 14) - L0) * 7 + .62, .25, .93)
    return mix(o, rgb(h['hair'][1]) * (.75 + 1.1 * L0[..., None]), side * k)
def head(a, h):
    face = ell(.5, .35, .145, .2, 14); ears = np.maximum(ell(.247, .36, .045, .066, 5), ell(.753, .36, .045, .066, 5)); area = (Y < .81) & (X + 0 > 0) & ~((Y > .59) & (X < .36) & ~((X > .2) & (Y < .72))); L0 = lum(a)
    lowface = np.clip(face + ears + box(0, 1, .425, .81, 10), 0, 1); dark = G(L0, 5); sat_dark = 1 / (1 + np.exp((dark - h.get('cut', .56)) * 30)); hm = sat_dark * (1 - lowface) * (Y < .5) * np.clip(np.maximum((np.abs(X - .5) - .15) / .02, (.2 - Y) / .02), 0, 1)
    if h['src'] == 'Male_Adult_11': hm = np.maximum(hm, 0) ; hm = np.clip(hm * 1.25, 0, 1)
    sk = area * (1 - hm); ref = ell(.42, .36, .035, .035, 0); o = skin(a, sk.astype(np.float32), h['skin'], ref)
    k, c = h['hair']; Lh = np.clip(L0 / max(.05, np.median(L0[hm > .7])), 0, 1.7 if k else 1.15); tone = np.clip(rgb(c) * (Lh[..., None] ** (.9 if k else .75)), 0, 1); o = mix(o, tone, hm)
    d = np.clip((G(L0, 26) - L0) * 9, 0, 1) * np.maximum(ell(.425, .245, .058, .026, 5), ell(.575, .245, .058, .026, 5)); o = mix(o, rgb(h.get('browc') or h['tache'][3])[None, None] * np.ones_like(o), d * h['brow'])
    jaw = np.vectorize(beard)(X[::8, ::8], Y[::8, ::8]).astype(np.float32); jaw = G(np.asarray(Image.fromarray(jaw).resize((N, N), Image.BILINEAR)), 16); r = np.random.default_rng(4); o = o * (1 - (h['stubble'] * jaw * (.75 + .5 * G(r.random((N, N)), .8)))[..., None] * np.array([.8, 1, 1.05]))
    if 'beard' in h: n, l, c2 = h['beard']; m = hairs(beard, n, 3, lambda x, y: np.pi / 2 + (x - .5) * -2.2, l, 1.0); o = mix(o, rgb(c2)[None, None] * np.ones_like(o), np.clip(G(m, .5) * .8, 0, .85))
    if h.get('shave'): o = shave(o, L0, h)
    if not h['tache']: return np.clip(iris(o, L0), 0, 1), np.zeros((N, N), np.float32)
    f, n, l, c1 = h['tache'][:4]; m = hairs(f, n, 7, lambda x, y: (.55 if x > .5 else np.pi - .55), l, 1.7); base = G(m, 5); g = (.8 + .5 * r.random((N, N)))[..., None]; o = mix(o, np.clip(rgb(c1) * g, 0, 1), np.clip(base * .55 + m * .75, 0, .97))
    if len(h['tache']) > 4: m2 = hairs(f, n // 2, 21, lambda x, y: (.5 if x > .5 else np.pi - .5), l, 1.1); o = mix(o, rgb(h['tache'][4])[None, None] * np.ones_like(o), np.clip(m2 * .6, 0, .75))
    mask = np.clip(G(m, 7) * 1.5, 0, 1)
    return np.clip(iris(o, L0), 0, 1), mask
def bake(n):
    h = H[n]; s = f"raw/{h['src']}"; c = h['code']; d = f'../{n}/model'; os.makedirs(d, exist_ok=True); L = lambda k: np.asarray(Image.open(f'{s}/{c}_{k}_color.jpg').convert('RGB'), np.float32) / 255
    o, mask = head(L('head'), h); b = L('body'); ref = np.maximum(box(.05, .2, .88, .94), 0); hand = np.maximum(box(0, .26, .575 if h['arms'] else .835, 1), box(.74, 1, .575 if h['arms'] else .835, 1))
    hi, lo = b.max(2), b.min(2); sk = G(((b[..., 0] > .42) & (b[..., 0] > b[..., 2] * 1.15)).astype(np.float32), 2) * hand; hand = np.maximum(hand, np.maximum(box(0, .33, .585, .73), box(.67, 1, .585, .73)) if h['arms'] else 0); sk = np.maximum(sk, G(((b[..., 0] > .42) & (b[..., 0] > b[..., 2] * 1.15)).astype(np.float32), 2) * hand); nb = h['body'](b); nb = mix(nb, skin(b, np.ones((N, N), np.float32), h['skin'], ref), np.clip(sk * 1.3, 0, 1))
    Image.fromarray(np.uint8(o * 255)).save(f'{d}/{c}_head_color.jpg', quality=93); Image.fromarray(np.uint8(np.clip(nb, 0, 1) * 255)).save(f'{d}/{c}_body_color.jpg', quality=93); Image.fromarray(np.uint8(mask * 255)).resize((512, 512)).save(f'{d}/moustache_mask.png')
    for k in ('head', 'body'): shutil.copy(f'{s}/{c}_{k}_normal.jpg', d)
    if os.path.exists(f'{s}/{c}_opacity_color.png'):
        im = np.asarray(Image.open(f'{s}/{c}_opacity_color.png').convert('RGBA'), np.float32); g = lum(im[..., :3])[..., None] / 255; im = np.concatenate([np.clip(rgb(h['hair'][1]) * (g / max(.05, np.median(g[im[..., 3] > 120])) if (im[..., 3] > 120).any() else 1), 0, 1) * 255, im[..., 3:]], 2); Image.fromarray(np.uint8(im)).save(f'{d}/{c}_opacity_color.png')
    shutil.copy(f"{s}/{h['src']}_facial.fbx", f'{d}/{n}.fbx'); print('baked', n)
    return Image.fromarray(np.uint8(o * 255)).crop((500, 300, 1548, 1100)), Image.fromarray(np.uint8(np.clip(nb, 0, 1) * 255)).resize((640, 640))
if __name__ == '__main__':
    n = sys.argv[1]; a, b = bake(n); W = Image.new('RGB', (1480, 640)); W.paste(a.resize((838, 640)), (0, 0)); W.paste(b, (840, 0)); W.save(f'_out/tex_{n}.jpg', quality=88)
