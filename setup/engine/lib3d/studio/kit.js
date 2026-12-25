// Small shared pieces: textures, tubes, running current and electric arcs.
import { THREE, rng, mesh, softTexture } from './lib.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const SOFT = softTexture();
export const LIVE = 0xffc21a, EARTH = 0x35d06a, DANGER = 0xff3b22;
export const lathe = (pts, seg = 64) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);

export function canvasTex(w, h, paint, rep = [1, 1]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t;
}
export const tile = (base, grout, rep, seed, vary = 0.06) => canvasTex(512, 512, (g, w) => {
  const r = rng(seed), s = w / 2; g.fillStyle = grout; g.fillRect(0, 0, w, w);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    const c = new THREE.Color(base).multiplyScalar(1 - vary * r()); g.fillStyle = `#${c.getHexString()}`; g.fillRect(i * s + 4, j * s + 4, s - 8, s - 8);
    const gr = g.createLinearGradient(i * s, j * s, i * s + s, j * s + s); gr.addColorStop(0, 'rgba(255,255,255,0.16)'); gr.addColorStop(1, 'rgba(0,0,0,0.05)');
    g.fillStyle = gr; g.fillRect(i * s + 4, j * s + 4, s - 8, s - 8);
  }
}, rep);
export const soilTex = () => canvasTex(1024, 1024, (g, w) => {
  const gr = g.createLinearGradient(0, 0, 0, w); gr.addColorStop(0, '#8a5a35'); gr.addColorStop(0.35, '#77492a'); gr.addColorStop(1, '#4f2f1c');
  g.fillStyle = gr; g.fillRect(0, 0, w, w); const r = rng(4);
  for (let i = 0; i < 9000; i++) { const v = r(); g.fillStyle = v < 0.5 ? `rgba(40,22,12,${0.35 * r()})` : `rgba(190,140,95,${0.3 * r()})`; const s = 1 + r() * 5; g.fillRect(r() * w, r() * w, s, s); }
  for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(${150 + r() * 50 | 0},${130 + r() * 40 | 0},${110 + r() * 30 | 0},0.8)`; g.beginPath(); g.ellipse(r() * w, 60 + r() * w, 6 + r() * 20, 5 + r() * 12, r() * 3, 0, 7); g.fill(); }
});
export const tubeAlong = (pts, r, mat, seg = 80, tension = 0.25) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', tension), seg, r, 12), mat);
export const glowSprite = (color, o = {}) => new THREE.Sprite(new THREE.SpriteMaterial({ map: SOFT, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false, ...o }));

// Glowing dots running along a path. set(t, amount, reach): reach 0..1 is how far along the path the current has got.
export function flow(points, { n = 26, color = LIVE, r = 0.012, speed = 0.5, tension = 0.4, add = null } = {}) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => p.clone()), false, 'catmullrom', tension);
  const g = new THREE.Group(), dots = [], segs = 160, p = V(0, 0, 0);
  const tubeM = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false, depthTest: false, toneMapped: false });
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, segs, r * 0.42, 8), tubeM); tube.renderOrder = 6; tube.frustumCulled = false; g.add(tube);
  for (let i = 0; i < n; i++) {
    const s = glowSprite(color, { depthTest: false }); s.renderOrder = 7; g.add(s); dots.push(s);
    const c = new THREE.Sprite(new THREE.SpriteMaterial({ map: SOFT, color: 0xffffff, transparent: true, depthWrite: false, depthTest: false, toneMapped: false })); c.renderOrder = 8; g.add(c); s.userData.core = c;
  }
  if (add) add.add(g);
  return {
    g, curve,
    path(pts) { curve.points = pts; curve.updateArcLengths(); tube.geometry.dispose(); tube.geometry = new THREE.TubeGeometry(curve, segs, r * 0.42, 8); },
    set(t, k, reach = 1) {
      g.visible = k > 0.01; if (!g.visible) return;
      tube.geometry.setDrawRange(0, Math.floor(segs * reach) * 8 * 6); tubeM.opacity = 0.6 * k;
      for (let i = 0; i < n; i++) {
        const u = (i / n + t * speed) % 1, on = u <= reach, s = dots[i], c = s.userData.core; s.visible = c.visible = on; if (!on) continue;
        curve.getPointAt(u, p); s.position.copy(p); c.position.copy(p);
        const b = r * 6 * (1 + 0.2 * Math.sin(t * 17 + i * 2)); s.scale.setScalar(b); c.scale.setScalar(b * 0.38); s.material.opacity = 0.85 * k; c.material.opacity = k;
      }
    },
  };
}

// small electric arcs jumping out of a point
export function arcs(n, size, color = 0xfff0a0) {
  const K = 7, pos = new Float32Array(n * (K - 1) * 6), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color, transparent: true, depthTest: false, toneMapped: false })); m.frustumCulled = false; m.renderOrder = 9;
  const gl = glowSprite(color, { depthTest: false }); gl.renderOrder = 8; const g = new THREE.Group(); g.add(m, gl);
  return {
    g,
    set(t, k, at) {
      g.visible = k > 0.01; if (!g.visible) return; if (at) g.position.copy(at);
      const r = rng(Math.floor(t * 18) * 7919 + 3); let q = 0;
      for (let i = 0; i < n; i++) {
        const d = V(r() - 0.5, r() - 0.5, r() - 0.5).normalize(), L = size * (0.5 + 0.6 * r()); let a = V(0, 0, 0);
        for (let j = 1; j < K; j++) { const b = d.clone().multiplyScalar(L * j / (K - 1)).add(V(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(size * 0.3)); pos.set([a.x, a.y, a.z, b.x, b.y, b.z], q); q += 6; a = b; }
      }
      geo.attributes.position.needsUpdate = true; m.material.opacity = k; gl.scale.setScalar(size * (1.6 + 0.5 * r())); gl.material.opacity = 0.75 * k;
    },
  };
}
