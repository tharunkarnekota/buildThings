// Ready clothes for people: doctor's white coat, plain shirts without printed logos, yellow eyes.
import { THREE, clamp } from './lib.js';
import { V, metal, physical } from './look.js';
import { tube, disc } from './shape.js';
import { dresser, INDIAN } from './human.js';
const inBox = (x, y, a, b, c, d) => x > a && x < b && y > c && y < d;
// Female_Adult_05: the checked blazer becomes a white coat
export const doctorF = () => dresser('Female_Adult_05', 'f005', { ...INDIAN, own: (kind, x, y, [h, s, v]) => { if (kind !== 'body') return null; const skin = y < 0.285 && (x < 0.31 || x > 0.69), red = h < 34 || h > 335, coat = (inBox(x, y, 0.28, 0.72, 0, 0.79) || inBox(x, y, 0, 1, 0.268, 0.53)) && !skin && red && s > 0.12; if (!coat) return null; const w = clamp(0.62 + 0.42 * v, 0, 0.97) * 255; return [w * 0.98, w * 0.995, w]; } });
// Male_Adult_09: plain T-shirt in any colour, tattoo covered. yellow: eyes and skin of a person with jaundice
export const plainTee = (rgb = [0.5, 0.2, 0.12], { yellow = false } = {}) => dresser('Male_Adult_09', 'm017', { ...INDIAN, ...(yellow ? { tone: [0.84, 0.78, 0.5] } : {}), own: (kind, x, y, [h, s, v], [r, g, b]) => {
  if (kind === 'head') { if (yellow && inBox(x, y, 0.2, 0.36, 0.84, 1) && v > 0.3 && s < 0.62 && Math.hypot(x - 0.263, y - 0.932) > 0.019) { const w = Math.min(255, (r + g + b) / 3 * 1.12); return [w, w * 0.8, w * 0.22]; } return null; }
  const shirt = inBox(x, y, 0.32, 0.68, 0, 0.89) || (y > 0.43 && y < 0.585 && (x < 0.31 || x > 0.69)); if (shirt && (v < 0.5 || inBox(x, y, 0.38, 0.64, 0.52, 0.72))) return rgb.map((c) => 255 * c);
  if (inBox(x, y, 0.085, 0.13, 0.742, 0.835)) return [98, 58, 37]; if ((x < 0.31 || x > 0.69) && y > 0.57 && y < 0.7415 && v > 0.25) return yellow ? [r * 0.52, g * 0.4, b * 0.22] : [r * 0.5, g * 0.4, b * 0.335]; return null; } });
// stethoscope around the neck of a person
export function stethoscope(M) { const g = new THREE.Group(), n = M.bw('Neck'), d = (x, y, z) => n.clone().add(M.dir(x, y, z)), k = physical(0x1c2a3a, { roughness: 0.4 }), t = tube([d(-0.085, -0.17, 0.125), d(-0.085, -0.06, 0.1), d(-0.06, 0.03, 0.0), d(0, 0.045, -0.055), d(0.06, 0.03, 0.0), d(0.085, -0.06, 0.1), d(0.075, -0.2, 0.14), d(0.03, -0.27, 0.15)], 0.0055, k, { seg: 90 }), c = disc(0.021, 0.012, metal(0xd5dade, 0.2)); c.position.copy(d(0.03, -0.285, 0.152)); g.add(t, c); return g; }
