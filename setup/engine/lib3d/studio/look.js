// Scenes with good light: stage() makes a scene lit by a real light map, a sun with soft shadows, a cool fill and a rim light.
import { THREE, std, mesh, box, rng, softTexture } from './lib.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { env, sky, pbr } from './load.js';
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const rbox = (w, h, d, r, m) => mesh(new RoundedBoxGeometry(w, h, d, 4, r), m);
export const put = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; return o; };
export function stage({ light = 'studio_small_09', env: k = 0.6, sky: sk = null, turn = 0, bg = null, fog = null, sun = 2.0, from = [3, 5, 4], to = [0, 0.9, 0], size = 3, col = 0xfff1de, fill = 0.5, rim = 1.0, ao, aoK, bloom, exposure, blur = 0, map = 4096, far = 40 } = {}) {
  const sc = new THREE.Scene(); sc.environment = env(sk || light); sc.environmentIntensity = k; sc.environmentRotation.y = turn;
  if (sk) { sc.background = sky(sk); sc.backgroundRotation.y = turn; sc.backgroundBlurriness = blur; } else if (bg !== null) sc.background = Array.isArray(bg) ? backdrop(...bg) : new THREE.Color(bg);
  if (fog) sc.fog = new THREE.Fog(...fog);
  const d = new THREE.DirectionalLight(col, sun); d.position.set(to[0] + from[0], to[1] + from[1], to[2] + from[2]); d.target.position.set(...to); sc.add(d, d.target);
  d.castShadow = true; d.shadow.mapSize.set(map, map); const c = d.shadow.camera; c.left = c.bottom = -size; c.right = c.top = size; c.near = 0.1; c.far = far; d.shadow.bias = -0.0003; d.shadow.normalBias = size * 0.004; d.shadow.radius = 4;
  const f = new THREE.DirectionalLight(0xa9ccff, fill); f.position.set(to[0] - from[0], to[1] + from[1] * 0.4, to[2] + from[2] * 0.6); f.target.position.set(...to); sc.add(f, f.target);
  const r = new THREE.DirectionalLight(0xffffff, rim); r.position.set(to[0] - from[0] * 0.6, to[1] + from[1] * 0.7, to[2] - from[2]); r.target.position.set(...to); sc.add(r, r.target);
  Object.assign(sc.userData, { ao, aoK, bloom, exposure, L: { d, f, r } }); return sc;
}
// soft studio backdrop: colour in the middle, darker edges
export function backdrop(mid = '#2b4a78', edge = '#0a1428', y = 0.45) {
  const c = document.createElement('canvas'); c.width = 270; c.height = 480; const g = c.getContext('2d'), r = g.createRadialGradient(135, 480 * y, 10, 135, 480 * y, 330); r.addColorStop(0, mid); r.addColorStop(1, edge); g.fillStyle = r; g.fillRect(0, 0, 270, 480);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// round ground that melts into the photographed background
export function ground(sc, mat, { r = 14, fade = 0.55, y = 0 } = {}) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'), q = g.createRadialGradient(256, 256, 256 * fade, 256, 256, 255); q.addColorStop(0, '#fff'); q.addColorStop(1, '#000'); g.fillStyle = q; g.fillRect(0, 0, 512, 512);
  const geo = new THREE.CircleGeometry(r, 96); geo.setAttribute('uv1', geo.attributes.uv.clone()); const a = new THREE.CanvasTexture(c); a.channel = 1; mat.alphaMap = a; mat.transparent = true; const m = mesh(geo, mat, { cast: false }); m.rotation.x = -Math.PI / 2; m.position.y = y; sc.add(m); return m;
}
export const plane = (w, h, m, o) => mesh(new THREE.PlaneGeometry(w, h), m, { cast: false, ...o });
// many soft dots that move by a rule: set(i, t) -> [x, y, z, size, alpha]
const SOFT = softTexture();
export function dots(n, { color = 0xffffff, add = true, depth = true, order = 5 } = {}) {
  const geo = new THREE.BufferGeometry(), P = new Float32Array(n * 3), D = new Float32Array(n * 2), C = new Float32Array(n * 3); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('aD', new THREE.BufferAttribute(D, 2)); geo.setAttribute('aC', new THREE.BufferAttribute(C, 3));
  const c0 = new THREE.Color(color); for (let i = 0; i < n; i++) C.set([c0.r, c0.g, c0.b], i * 3);
  const m = new THREE.ShaderMaterial({ uniforms: { map: { value: SOFT }, k: { value: 1 } }, transparent: true, depthWrite: false, depthTest: depth, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending,
    vertexShader: 'attribute vec2 aD; attribute vec3 aC; varying float a; varying vec3 c; void main(){ a = aD.y; c = aC; vec4 q = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * q; gl_PointSize = aD.x * projectionMatrix[1][1] * 960.0 / max(0.01, -q.z); }',
    fragmentShader: 'uniform sampler2D map; uniform float k; varying float a; varying vec3 c; void main(){ float m = texture2D(map, gl_PointCoord).a; gl_FragColor = vec4(c, m * a * k); }' });
  const o = new THREE.Points(geo, m); o.frustumCulled = false; o.renderOrder = order; const col = new THREE.Color();
  return { o, set(fn, k = 1) { o.visible = k > 0.005; if (!o.visible) return; m.uniforms.k.value = k; for (let i = 0; i < n; i++) { const r = fn(i); P[i * 3] = r[0]; P[i * 3 + 1] = r[1]; P[i * 3 + 2] = r[2]; D[i * 2] = r[3]; D[i * 2 + 1] = r[4]; if (r[5] !== undefined) { col.set(r[5]); C.set([col.r, col.g, col.b], i * 3); } } geo.attributes.position.needsUpdate = geo.attributes.aD.needsUpdate = geo.attributes.aC.needsUpdate = true; } };
}
// glass: see-through body with bright edges
export function glass(color = 0x7fc4ff, { base = 0.1, edge = 0.9, power = 2.2, side = THREE.FrontSide, add = false, low = -1e3 } = {}) { // low: below this height the glass fades away
  return new THREE.ShaderMaterial({ uniforms: { lo: { value: low }, c: { value: new THREE.Color(color) }, b: { value: base }, e: { value: edge }, k: { value: 1 } }, transparent: true, depthWrite: false, side, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending,
    vertexShader: 'varying vec3 n, v; varying float hy; void main(){ hy = position.y; vec4 q = modelViewMatrix * vec4(position, 1.0); n = normalMatrix * normal; v = -q.xyz; gl_Position = projectionMatrix * q; }',
    fragmentShader: `uniform vec3 c; uniform float b, e, k, lo; varying vec3 n, v; varying float hy; void main(){ float f = pow(1.0 - abs(dot(normalize(n), normalize(v))), ${power.toFixed(2)}); gl_FragColor = vec4(c * (0.55 + 1.3 * f), (b + e * f) * k * smoothstep(lo, lo + 0.14, hy)); }` });
}
export const physical = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.25, ...o });
export const metal = (color = 0xc9ced4, rough = 0.28, o = {}) => new THREE.MeshStandardMaterial({ color, metalness: 1, roughness: rough, ...o });
export const glowing = (color, k = 2) => new THREE.MeshStandardMaterial({ color: 0x000000, emissive: color, emissiveIntensity: k });
export const seeded = rng;
