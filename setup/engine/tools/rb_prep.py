"""Rocketbox textures: TGA -> jpg/png, with skin and clothes recoloured for an Indian setting.
Used by tools/assets.py. To change how an avatar looks, edit its RECIPE line and run
  python tools/assets.py <videoDir> --redo <avatar>
Or convert a local Rocketbox copy: python tools/rb_prep.py <avatars_dir> <out_dir> [Avatar_Name ...]"""
import glob, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

SKIN = (0.74, 0.60, 0.48)
RECIPE = {  # avatar dir: (clothes colour or None, skin multiplier)
    'Male_Adult_04': ((0.95, 0.92, 0.85), (0.86, 0.78, 0.70)),
    'Male_Adult_02': ((0.96, 0.94, 0.88), (0.70, 0.56, 0.44)),
    'Female_Adult_11': ((0.72, 0.10, 0.36), (0.80, 0.68, 0.56)),
    'Female_Adult_07': ((0.88, 0.45, 0.10), (0.72, 0.58, 0.46)),
    'Gardener_Male_01': (None, (0.72, 0.58, 0.46)),
    'Male_Adult_06': (None, (0.74, 0.60, 0.48)),
    'Male_Adult_03': (None, (0.74, 0.60, 0.48)),
    'Male_Adult_09': (None, (0.72, 0.58, 0.46)),
    'Male_Adult_15': (None, (0.70, 0.56, 0.44)),
    'Female_Adult_05': (None, (0.76, 0.62, 0.50)),
    'Female_Adult_08': (None, (0.74, 0.60, 0.48)),
    'Female_Adult_13': (None, (0.76, 0.62, 0.50)),
    'Male_Child_01': (None, (0.74, 0.60, 0.48)),
    'Female_Child_01': (None, (0.76, 0.62, 0.50)),
    'Security_Male_01': (None, (0.72, 0.58, 0.46)),
}  # any avatar not listed keeps its clothes and gets SKIN


def rgb2hsv(a):
    mx, mn = a.max(-1), a.min(-1)
    d = mx - mn
    safe = np.where(d == 0, 1, d)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    h = np.where(mx == r, (g - b) / safe, np.where(mx == g, 2 + (b - r) / safe, 4 + (r - g) / safe))
    h = np.where(d == 0, 0, (h / 6) % 1)
    s = np.where(mx == 0, 0, d / np.where(mx == 0, 1, mx))
    return np.stack([h, s, mx], -1)


def skin_mask(a):
    h = rgb2hsv(a)
    return (((h[..., 0] < 0.11) | (h[..., 0] > 0.96)) & (h[..., 1] > 0.18) & (h[..., 1] < 0.75) & (h[..., 2] > 0.3)
            & (a[..., 0] > a[..., 2] + 0.06)).astype(np.float32)


def convert(avatar, name, src, out_dir):
    """name = texture name without extension, src = path or file object of the TGA"""
    cloth, skin = RECIPE.get(avatar, (None, SKIN))
    im = Image.open(src)
    if 'opacity' in name:
        im.convert('RGBA').save(os.path.join(out_dir, name + '.png'))
        return
    if 'normal' in name:
        im.convert('RGB').resize((1024, 1024), Image.LANCZOS).save(os.path.join(out_dir, name + '.jpg'), quality=90)
        return
    a = np.asarray(im.convert('RGB'), np.float32) / 255
    m = skin_mask(a)
    if 'helmet' in name or 'tools' in name:
        m[:] = 0
    if avatar.startswith('Male') and 'body' in name:
        m[: int(m.shape[0] * 0.74)] = 0  # male body atlas: skin only in the hand strip at the bottom
    m = ndimage.gaussian_filter(m, 2)
    out = a * (1 - m[..., None]) + a * np.array(skin) * m[..., None]
    if cloth is not None and 'body' in name:
        L = a.mean(2)
        cm = (1 - m) * (a.max(2) > 0.03)  # clothes = non-skin, non-empty
        Ln = np.clip(0.82 + (L - ndimage.gaussian_filter(L, 12)) * 1.6, 0.45, 1.05)
        out = out * (1 - cm[..., None]) + np.array(cloth)[None, None] * Ln[..., None] * cm[..., None]
    Image.fromarray(np.uint8(np.clip(out, 0, 1) * 255)).save(os.path.join(out_dir, name + '.jpg'), quality=92)


if __name__ == '__main__':
    src, dst = sys.argv[1], sys.argv[2]
    for d in sys.argv[3:] or RECIPE:
        os.makedirs(os.path.join(dst, d), exist_ok=True)
        for f in glob.glob(os.path.join(src, d, '*.tga')):
            convert(d, os.path.basename(f)[:-4], f, os.path.join(dst, d))
        print('ok', d)
