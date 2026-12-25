// 5.6 s test: 1 Arun pedals, 2 the belt and rod drive the pump, 3 water comes. Joined with 3-frame dissolves.
import { THREE, W, H, newCam, clamp, lerp, sstep, rng } from '/lib3d/studio/lib.js';
import { V, stage, put, ground, rbox } from '/lib3d/studio/look.js';
import { pbr, model } from '/lib3d/studio/load.js';
import { trees, palms, tufts, thatchHut, villageHouse, haystack } from '/lib3d/studio/village.js';
import { makeMachine } from './machine.js';
import { makeRider } from './rider.js';
export const END = 5.6, CUTS = [0, 2.18, 3.24], ON = 3.02; // shot starts; water arrives
const RATE = 0.92 * Math.PI * 2, TH = (t) => 0.9 - RATE * t; // 55 turns a minute
export function build() {
  const sc = stage({ sky: 'kloofendal_48d_partly_cloudy_puresky', turn: 1.2, env: 0.95, sun: 3.0, col: 0xffe6c4, from: [0.2, 7.2, 9], to: [-0.7, 0.8, 0.2], size: 3.4, far: 40, fill: 0.9, rim: 0.9, ao: 0.3, aoK: 0.7, exposure: 1.08 }); sc.fog = new THREE.Fog(0xcfdce4, 26, 120);
  const so = pbr('brown_mud_dry', [34, 34]); so.color.set(0xfff0dc); so.normalScale.set(0.5, 0.5); so.roughnessMap = null; so.envMapIntensity = 0.45; ground(sc, so, { r: 60, fade: 0.55 });
  sc.add(put(villageHouse({ w: 6.4, wall: 0xe9dcc0, door: 0x2f6f9a }), -5.6, 0, -6.6, 0.42), put(thatchHut({ wall: 0xf0d2a8 }), 4.2, 0, -8.6, -0.25), put(villageHouse({ w: 5.4, wall: 0xb9d6cf, door: 0x7a3a20 }), -11.5, 0, 1.0, 1.35));
  sc.add(trees([[-1.0, 0, -9.5, 6.6], [6.2, 0, -7.0, 6], [-9.2, 0, -5.2, 6.8], [9.5, 0, -11, 8], [-14, 0, -7, 8], [-10.4, 0, 5.4, 6.4], ...Array.from({ length: 26 }, (_, i) => [-30 + i * 2.5, 0, -19 - 4 * ((i * 7) % 5) / 5, 5.5 + ((i * 5) % 7) * 0.5]), ...Array.from({ length: 12 }, (_, i) => [17 + 3 * ((i * 3) % 4), 0, -16 + i * 2.6, 6 + (i % 3)])]), palms([[-3.4, 0, -11.5, 10.5], [4.6, 0, -12.5, 11.5], [-8.2, 0, -11, 10], [-15, 0, -1, 11], [11, 0, -7, 9.5], [-13.5, 0, 6.5, 10]]));
  sc.add(tufts(5200, (q) => { const x = -20 + q() * 40, z = -19 + q() * 30; if (x > -4.2 && x < 3.2 && z > -3.6 && z < 5) return null; if (x > -9.5 && x < 6 && z > -11 && z < -3.8 && q() < 0.75) return null; return [x, 0, z, 0.16 + 0.22 * q()]; }, { color: 0x6f9a34, tip: 0xc8c868 }));
  for (const [n, x, z, h, r] of [['wooden_crate_01', -2.5, -2.3, 0.36, 0.3], ['old_tyre', -1.0, -2.1, 0.2, 0]]) sc.add(put(model(n, n === 'combination_wrench' ? { len: 0.24 } : { height: h }), x, 0, z, r));
  const M = makeMachine(), A = makeRider(); sc.add(M.g, A.group);
  const flow = (t) => { if (t < ON) return 0; const k = sstep(ON, ON + 0.25, t), l = clamp(M.lift(TH(t - 0.12)) * 9 + 0.55); return k * (0.5 + 0.5 * l); };
  const key = new THREE.PointLight(0xffe2c0, 0, 6, 1.6); sc.add(key); // soft light that follows the face
  const cam = newCam(34), K = [
    [[2.95, 1.5, 3.7], [0.12, 0.70, 0.0], 40, [2.55, 1.42, 3.45], [0.10, 0.71, 0.0], 40],
    [[-0.35, 1.0, 3.0], [-0.92, 0.55, 0.1], 41, [-1.0, 1.05, 2.85], [-1.42, 0.58, 0.15], 41],
    [[-4.25, 1.55, 3.25], [-0.94, 0.56, 0.12], 44.5, [-3.9, 1.48, 3.05], [-0.92, 0.60, 0.12], 43.5]];
  const shotAt = (t) => { let k = 0; while (k < CUTS.length - 1 && t >= CUTS[k + 1]) k++; return k; };
  function state(t, k = shotAt(t)) {
    const [p0, l0, f0, p1, l1, f1] = K[k], a = CUTS[k], b = CUTS[k + 1] ?? END, u = clamp((t - a) / (b - a)), e = u * u * (3 - 2 * u) * 0.35 + u * 0.65, v = [0, 1, 2]; cam.position.set(...v.map((i) => lerp(p0[i], p1[i], e))); cam.lookAt(...v.map((i) => lerp(l0[i], l1[i], e))); cam.fov = lerp(f0, f1, e); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const th = TH(t), fill = clamp((t - ON) / 3.4) * 0.8; M.set(th, RATE, t, flow, fill); const bl = (c) => Math.max(0, 1 - Math.abs(t - c) / 0.07);
    if (k < 2) A.ride({ th, t, look: [-0.12 + 0.2 * sstep(0.8, 1.3, t) * -1, -0.05 + 0.04 * Math.sin(t * 2)], face: ['happy', 0.72 + 0.06 * Math.sin(th * 2)], blink: Math.max(bl(0.75), bl(2.5)) });
    else { const s = sstep(3.2, 3.85, t), j = sstep(3.75, 4.15, t); A.ride({ th, t, lean: 0.3, twist: -0.5 * s, fist: sstep(3.8, 4.2, t), shake: Math.sin(t * 13) * sstep(4.1, 4.3, t), look: [-1.35 * s, -0.12 * s + 0.05 * Math.sin(t * 9) * j], face: [j > 0.02 ? 'laugh' : 'surprised', j > 0.02 ? j : 0.9 * s], blink: bl(3.6) }); }
    const hd = A.bones.Bip01_Head.getWorldPosition(V(0, 0, 0)); key.position.copy(cam.position).sub(hd).setLength(1.3).add(hd); key.position.y += 0.15; key.intensity = [1.6, 0, 4.5][k];
    return { scene: sc, cam };
  }
  return { END, state, shotAt, M, A, flow, thumb: () => state(1) };
}
const CAP = [['cycle', 0, 0.53], ['thokkithe', 0.56, 1.6], ['boru', 1.68, 1.92], ['nunchi', 1.96, 2.16], ['neellu', 2.24, 2.44], ['vasthaya?', 2.46, 3.1], ['Arun', 3.36, 3.76], ['chesi', 3.92, 4.24], ['choopinchadu!', 4.27, 5.35]], LINES = [[0, 2], [2, 4], [4, 6], [6, 7], [7, 9]];
export function captions(c, t) { const L = LINES.find(([a, b]) => t >= CAP[a][1] - 0.04 && t < (CAP[b] ? Math.min(CAP[b][1] - 0.04, CAP[b - 1][2] + 0.3) : CAP[b - 1][2])); if (!L) return; const ws = CAP.slice(...L); c.save(); c.font = '800 74px "Poppins","Segoe UI",Arial'; c.textBaseline = 'middle'; c.lineJoin = 'round'; const sp = 22, w = ws.map(([x]) => c.measureText(x).width); let x = (W - w.reduce((a, b) => a + b, 0) - sp * (ws.length - 1)) / 2; const y = H * 0.775; ws.forEach(([s, a], i) => { const nx = ws[i + 1]?.[1] ?? 99, on = t >= a - 0.02 && t < nx - 0.02; c.shadowColor = 'rgba(0,0,0,0.45)'; c.shadowBlur = 12; c.lineWidth = 15; c.strokeStyle = '#101418'; c.strokeText(s, x, y); c.shadowBlur = 0; c.fillStyle = on ? '#35E0C8' : '#ffffff'; c.fillText(s, x, y); x += w[i] + sp; }); c.restore(); }
