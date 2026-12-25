// Real organ shapes (Human Reference Atlas, CC BY 4.0) with our own wet-looking materials, inside a glass body. Units: metres; origin is near the hips, the mouth is at about y 0.73.
import { THREE, rng } from './lib.js';
import { V, glass, physical } from './look.js';
import { source } from './load.js';
import { canvasTex } from './kit.js';

let bumpT; const bump = () => (bumpT ||= canvasTex(512, 512, (g, w) => { const r = rng(5); g.fillStyle = '#808080'; g.fillRect(0, 0, w, w); for (let i = 0; i < 2600; i++) { const v = 100 + r() * 60 | 0; g.fillStyle = `rgba(${v},${v},${v},0.35)`; g.beginPath(); g.arc(r() * w, r() * w, 4 + r() * 16, 0, 7); g.fill(); } }));
export const flesh = (color, o = {}) => physical(color, { roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.3, sheen: 0.4, sheenColor: new THREE.Color(0xff9a8a), side: THREE.DoubleSide, ...o });
const COL = { heart: 0xb3322c, liver: 0x8e3226, lung: 0xe79a94, trachea: 0xe8cfc0, 'main-bronchus': 0xe8cfc0, larynx: 0xe8d8c8, brain: 0xe0a59c, 'spinal-cord': 0xf2dd8f, 'small-intestine': 0xe39a88, 'large-intestine': 0xd08a78, spleen: 0x7d2b3a, pancreas: 0xe0b070, kidney: 0x9c3b32, pelvis: 0xf0e6d2 };
// a copy of an organ. pick: RegExp of part names to keep; mat: one material for all, or (name) => material
export function organ(name, { mat = null, pick = null, drop = null, color = null } = {}) {
  const g = new THREE.Group(), base = name.replace(/-(male|female).*/, ''), m = mat || flesh(color ?? COL[base] ?? 0xcc8877), src = source(name); src.updateMatrixWorld(true);
  src.traverse((o) => { if (!o.isMesh || (pick && !pick.test(o.name)) || (drop && drop.test(o.name))) return; const geo = o.geometry.clone().applyMatrix4(o.matrixWorld); if (!geo.attributes.normal) geo.computeVertexNormals(); const k = new THREE.Mesh(geo, typeof m === 'function' ? m(o.name) : m); k.name = o.name; k.castShadow = k.receiveShadow = true; g.add(k); });
  return g;
}
export const ART = 0xd8261f, VEIN = 0x3558c8;
export function vessels() { const a = flesh(ART, { roughness: 0.35 }), v = flesh(VEIN, { roughness: 0.35 }); return organ('blood-vasculature-male', { mat: (n) => (/vein|vena|venous/i.test(n) ? v : a), drop: /ophthal|opthal|retinal|ciliary/i }); }
// the glass body. Draws after the organs.
export function bodyGlass(color = 0x6fb8ff, o = {}) { const m = glass(color, { base: 0.05, edge: 0.85, power: 2.4, low: 0.04, ...o }), g = organ('skin-male', { mat: m }); g.traverse((x) => { if (x.isMesh) { x.renderOrder = 6; x.castShadow = x.receiveShadow = false; } }); g.mat = m; return g; }
// centre of an organ group, for zooming on it
export const centre = (g) => new THREE.Box3().setFromObject(g).getCenter(V(0, 0, 0));
// swap size about a centre (a beating heart, swelling liver)
export function pivot(g) { const c = centre(g), p = new THREE.Group(); p.position.copy(c); g.position.sub(c); p.add(g); p.c = c; return p; }
