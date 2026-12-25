// The liver with its illness stages: fat 0..1, swell 0..1, scar 0..1 (lumpy), heal 0..1 (soft green glow).
import { THREE, lerp } from './lib.js';
import { V } from './look.js';
import { organ, flesh, centre } from './organs.js';
const WOR = `vec3 h3(vec3 p){ p = vec3(dot(p, vec3(127.1,311.7,74.7)), dot(p, vec3(269.5,183.3,246.1)), dot(p, vec3(113.5,271.9,124.6))); return fract(sin(p) * 43758.5453); }
vec2 wor(vec3 p){ vec3 i = floor(p), f = fract(p); float a = 9.0, b = 9.0; for (int x=-1;x<=1;x++) for (int y=-1;y<=1;y++) for (int z=-1;z<=1;z++){ vec3 g = vec3(x,y,z), r = g + 0.15 + 0.7 * h3(i+g) - f; float d = dot(r,r); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return vec2(sqrt(a), sqrt(b)); }`;
export function liverMat() {
  const U = { lF: { value: 0 }, lS: { value: 0 }, lC: { value: 0 }, lH: { value: 0 }, lT: { value: 0 } }, m = flesh(0xffffff, { roughness: 0.34, clearcoat: 0.9 }); m.side = THREE.FrontSide;
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U); sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vLP; uniform float lC, lS;\n${WOR}`).replace('#include <begin_vertex>', '#include <begin_vertex>\n vLP = position; { vec2 w = wor(position * 78.0); float n = clamp(1.0 - 1.7 * w.x * w.x, 0.0, 1.0); transformed += normal * lC * (0.0040 * n - 0.0026); }');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vLP; uniform float lF, lS, lC, lH, lT;\n${WOR}`).replace('#include <color_fragment>', `#include <color_fragment>
      vec2 lw = wor(vLP * 78.0), lg = wor(vLP * 210.0); float nod = smoothstep(0.02, 0.17, lw.y - lw.x), dome = clamp(1.0 - 1.7 * lw.x * lw.x, 0.0, 1.0), grain = lg.x;
      vec3 well = vec3(0.36, 0.052, 0.035) * (0.86 + 0.3 * grain), fatty = mix(vec3(0.78, 0.46, 0.12), vec3(0.95, 0.72, 0.3), smoothstep(0.45, 0.15, grain)), sore = mix(vec3(0.62, 0.03, 0.02), vec3(0.85, 0.16, 0.08), smoothstep(0.4, 0.1, grain)), scar = mix(vec3(0.60, 0.42, 0.30), mix(vec3(0.24, 0.07, 0.03), vec3(0.44, 0.17, 0.06), dome), nod);
      diffuseColor.rgb = mix(mix(mix(well, fatty, lF), sore, lS), scar, lC);`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { float hh = -lC * (0.9 * dome + 0.35 * nod); vec3 dx = dFdx(vViewPosition), dy = dFdy(vViewPosition); float hx = dFdx(hh), hy = dFdy(hh); vec3 r1 = cross(dy, normal), r2 = cross(normal, dx); float dt = dot(dx, r1); normal = normalize(abs(dt) * normal - sign(dt) * 0.0032 * length(dx) / max(1e-9, length(fwidth(vLP))) * (hx * r1 + hy * r2)); }`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3(0.9, 0.08, 0.02) * lS * 0.16 * (0.7 + 0.3 * sin(lT * 5.0)) + vec3(0.1, 0.9, 0.3) * lH * 0.12 * (0.7 + 0.3 * sin(lT * 3.0));'); };
  m.stage = (t, { fat = 0, swell = 0, scar = 0, heal = 0 } = {}) => { U.lF.value = fat; U.lS.value = swell; U.lC.value = scar; U.lH.value = heal; U.lT.value = t; }; return m;
}
export const LIVER_PARTS = /segment|lobe_of_liver/i;
// a liver around its own middle, longest side = size
export function liver(size = 1) { const mat = liverMat(), g = organ('liver-male', { mat, pick: LIVER_PARTS }), c = centre(g), b = new THREE.Box3().setFromObject(g).getSize(V(0, 0, 0)), P = new THREE.Group(), k = size / Math.max(b.x, b.y, b.z); g.position.copy(c).negate(); const q = new THREE.Group(); q.add(g); q.scale.setScalar(k); P.add(q); return { g: P, mat, c, set(t, o = {}) { mat.stage(t, o); const s = 1 + 0.14 * (o.swell || 0) + 0.05 * (o.fat || 0) - 0.13 * (o.scar || 0) + 0.012 * Math.sin(t * 2.2); P.scale.setScalar(s); } }; }
