// Recolour a person: brown skin, optional clothes colour. Changes copies of the textures, never the files.
import * as THREE from 'three';

async function pixels(url) {
  const im = new Image(); im.src = url; await im.decode();
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
  return { c, g, d: g.getImageData(0, 0, c.width, c.height) };
}
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// hair: below 1 makes the (dark) hair darker; eyes: [r,g,b] multipliers for green or blue irises. tone: how much to darken red, green, blue of the skin. paint(x, y, hsv) may return [r,g,b] multipliers for clothes (x, y 0..1).
// own(kind, x, y, [hue, sat, val], [r, g, b]) may return a finished [r, g, b] (0..255) and skips every other rule.
export async function recolour(act, dir, code, { tone = [0.78, 0.8, 0.8], paint = null, hair = 1, eyes = null, own = null } = {}) {
  const out = {};
  for (const kind of ['head', 'body']) {
    const { c, g, d } = await pixels(`/assets/rocketbox/web/${dir}/${code}_${kind}_color.jpg`), p = d.data, w = c.width, h = c.height;
    for (let i = 0; i < p.length; i += 4) {
      const r = p[i], gr = p[i + 1], b = p[i + 2], hi = Math.max(r, gr, b), lo = Math.min(r, gr, b), s = hi ? (hi - lo) / hi : 0;
      const hue = hi === lo ? 0 : hi === r ? ((gr - b) / (hi - lo)) * 60 : hi === gr ? 120 + ((b - r) / (hi - lo)) * 60 : 240 + ((r - gr) / (hi - lo)) * 60;
      if (own) { const q = i / 4, m = own(kind, (q % w) / w, Math.floor(q / w) / h, [hue, s, hi / 255], [r, gr, b]); if (m) { p[i] = m[0]; p[i + 1] = m[1]; p[i + 2] = m[2]; continue; } }
      const k = ss(-12, 2, hue) * (1 - ss(40, 52, hue)) * ss(0.1, 0.2, s) * (1 - ss(0.78, 0.9, s)) * ss(60, 110, hi);
      if (k > 0.01) { p[i] = r * (1 + (tone[0] - 1) * k); p[i + 1] = gr * (1 + (tone[1] - 1) * k); p[i + 2] = b * (1 + (tone[2] - 1) * k); }
      else if (kind === 'head') { const h = 1 - (1 - hair) * (1 - ss(95, 150, hi)); p[i] = p[i] * h; p[i + 1] *= h; p[i + 2] *= h; }
      if (eyes && kind === 'head' && hue > 45 && hue < 250 && s > 0.1) { const q = (r + gr + b) / 3; p[i] = q * eyes[0]; p[i + 1] = q * eyes[1]; p[i + 2] = q * eyes[2]; }
      if (paint && kind === 'body' && k < 0.5) { const q = i / 4, m = paint((q % w) / w, Math.floor(q / w) / h, [hue, s, hi / 255]); if (m) { p[i] = Math.min(255, r * m[0]); p[i + 1] = Math.min(255, gr * m[1]); p[i + 2] = Math.min(255, b * m[2]); } }
    }
    g.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; out[kind] = t;
  }
  act.obj.traverse((o) => { if (!o.isMesh) return; const fix = (m) => { if (m.roughness === 0.75 || m.name === 'helmet' || m.name === 'tools' || m.name === 'equipment') return m; const n = m.clone(); n.map = m.roughness === 0.6 ? out.head : out.body; return n; }; o.material = Array.isArray(o.material) ? o.material.map(fix) : fix(o.material); });
}
