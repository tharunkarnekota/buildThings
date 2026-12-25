// A phone that calls a help number. lines: [[text, y, size, colour, font?], ...] on a 640 x 1340 screen.
import { THREE, mesh } from './lib.js';
import { stage, rbox, physical } from './look.js';
import { canvasTex } from './kit.js';
const FONT = '"Nirmala UI","Gautami",sans-serif';
export function buildCall({ lines, bg = ['#1c7a4a', '#05201a', 0.42], ring = 0x3aff8a, btn = '#22c25e', y = 960 }) {
  const sc = stage({ bg, env: 0.9, sun: 2.2, from: [-2, 3, 5], to: [0, 0, 0], size: 4, ao: 0.2, rim: 2 }), g = new THREE.Group(); sc.add(g);
  const tx = canvasTex(640, 1340, (c, w, h) => { const l = c.createLinearGradient(0, 0, 0, h); l.addColorStop(0, bg[0]); l.addColorStop(0.35, bg[1]); l.addColorStop(1, '#020605'); c.fillStyle = l; c.fillRect(0, 0, w, h); c.textAlign = 'center'; for (const [t, ty, sz, col, f] of lines) { c.fillStyle = col; c.font = `bold ${sz}px ${f || FONT}`; c.fillText(t, w / 2, ty); } c.fillStyle = btn; c.beginPath(); c.arc(w / 2, y, 130, 0, 7); c.fill(); c.save(); c.translate(w / 2, y); c.rotate(-0.6); c.strokeStyle = c.fillStyle = '#fff'; c.lineWidth = 34; c.beginPath(); c.arc(0, -44, 74, 0.35, Math.PI - 0.35); c.stroke(); for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 68, -14, 24, 32, s * 0.3, 0, 7); c.fill(); } c.restore(); });
  g.add(rbox(2.3, 4.7, 0.2, 0.18, physical(0x1a1d22, { roughness: 0.25 }))); const s = mesh(new THREE.PlaneGeometry(2.1, 4.4), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false }), { cast: false }); s.position.z = 0.102; g.add(s); const rings = [0, 1, 2].map(() => { const m = mesh(new THREE.RingGeometry(0.46, 0.5, 64), new THREE.MeshBasicMaterial({ color: ring, transparent: true, depthWrite: false, toneMapped: false }), { cast: false, recv: false }); m.position.set(0, 2.2 - y / 1340 * 4.4, 0.11); g.add(m); return m; });
  return { scene: sc, set(t) { g.rotation.set(0.04 * Math.sin(t), 0.16 * Math.sin(t * 0.9), 0.02 * Math.sin(t * 11) * (Math.sin(t * 2.2) > 0.4 ? 1 : 0)); rings.forEach((m, i) => { const u = (t * 0.8 + i / 3) % 1; m.scale.setScalar(1 + u * 0.75); m.material.opacity = 0.8 * (1 - u); }); } };
}
