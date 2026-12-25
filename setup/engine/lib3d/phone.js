// A plain smartphone (no real brand) whose screen is a canvas you paint. Metres. Screen looks to +Z, top of the phone is +Y.
import * as THREE from 'three';

export const PW = 0.0745, PH = 0.158, PD = 0.0082, SW = 540, SH = 1168;
const F = '"Nirmala UI","Gautami","Noto Sans Telugu",sans-serif';
export function roundRect(w, h, r) { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
export function flatRound(w, h, r) { const g = new THREE.ShapeGeometry(roundRect(w, h, r), 24), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5); return g; }

export function buildPhone({ color = 0x23262c, scale = 1 } = {}) {
  const g = new THREE.Group(), bev = 0.0016;
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(roundRect(PW - bev * 2, PH - bev * 2, 0.0095), { depth: PD - bev * 2, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 5, curveSegments: 20 }), new THREE.MeshStandardMaterial({ color, metalness: 0.75, roughness: 0.32 }));
  body.position.z = -(PD - bev); body.castShadow = body.receiveShadow = true; g.add(body);
  const black = new THREE.Mesh(flatRound(PW - 0.0022, PH - 0.0022, 0.0095), new THREE.MeshStandardMaterial({ color: 0x050607, roughness: 0.15 })); black.position.z = bev * 0 + 0.0002 + 0.0; g.add(black);
  const canvas = document.createElement('canvas'); canvas.width = SW; canvas.height = SH; const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.generateMipmaps = true;
  const scr = new THREE.Mesh(flatRound(PW - 0.0058, PH - 0.0058, 0.0075), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); scr.position.z = 0.0004; g.add(scr);
  const gloss = new THREE.Mesh(flatRound(PW - 0.0022, PH - 0.0022, 0.0095), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.07, roughness: 0.06, metalness: 0, depthWrite: false })); gloss.position.z = 0.0007; g.add(gloss);
  const cam = new THREE.Mesh(new THREE.ExtrudeGeometry(roundRect(0.026, 0.032, 0.007), { depth: 0.0012, bevelEnabled: true, bevelSize: 0.0006, bevelThickness: 0.0006, bevelSegments: 3 }), body.material); cam.position.set(PW / 2 - 0.019, PH / 2 - 0.022, -PD - 0.0018); g.add(cam);
  for (const [x, y] of [[0.006, 0.008], [0.006, -0.008], [-0.006, 0]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.002, 28), new THREE.MeshStandardMaterial({ color: 0x0a0d14, roughness: 0.08, metalness: 0.4 })); l.rotation.x = Math.PI / 2; l.position.set(cam.position.x + x, cam.position.y + y, -PD - 0.0028); g.add(l); }
  const key = new THREE.Mesh(new THREE.BoxGeometry(0.001, 0.014, 0.003), body.material); key.position.set(PW / 2 + 0.0002, 0.022, -PD / 2); g.add(key);
  g.scale.setScalar(scale);
  return { g, body, scr, gloss, canvas, ctx, tex, paint(fn) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; fn(ctx); ctx.restore(); tex.needsUpdate = true; },
    // a spot on the screen in canvas pixels -> point in the world
    at(x, y, up = 0) { g.updateMatrixWorld(true); return g.localToWorld(new THREE.Vector3((x / SW - 0.5) * (PW - 0.0058), (0.5 - y / SH) * (PH - 0.0058), 0.0005 + up)); },
    normal() { return new THREE.Vector3(0, 0, 1).applyQuaternion(g.getWorldQuaternion(new THREE.Quaternion())); } };
}

// ---------- screen pictures ----------
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
export const ICONS = [
  ['#2fb457', 'call'], ['#2f7de1', 'msg'], ['#8e44d6', 'music'], ['#e8554e', 'cam'],
  ['#f2a516', 'photo'], ['#1aa6a6', 'map'], ['#51606f', 'gear'], ['#e0428b', 'heart'],
  ['#3757d8', 'mail'], ['#1f9d55', 'game'], ['#d9772b', 'book'], ['#2c3440', 'clock'],
  ['#0f9ad6', 'sun'], ['#c0392b', 'play'], ['#7b5cd6', 'mic'], ['#16a085', 'card'],
];
export const iconPos = (i) => [84 + (i % 4) * 124, 372 + Math.floor(i / 4) * 158];
export function glyph(c, k) {
  c.fillStyle = c.strokeStyle = '#fff'; c.lineWidth = 7; c.lineCap = c.lineJoin = 'round'; const P = (...a) => { c.beginPath(); a.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); };
  if (k === 'call') { c.lineWidth = 12; c.beginPath(); c.arc(14, -14, 34, Math.PI * 0.52, Math.PI * 0.98); c.stroke(); c.lineWidth = 17; P([-20, -15], [-19, -13]); c.stroke(); P([14, 20], [12, 19]); c.stroke(); }
  else if (k === 'msg') { rr(c, -28, -22, 56, 38, 11); c.fill(); P([-12, 12], [-16, 28], [6, 14]); c.fill(); }
  else if (k === 'music') { P([-10, 18], [-10, -20], [20, -26], [20, 12]); c.stroke(); c.beginPath(); c.arc(-18, 18, 9, 0, 7); c.arc(12, 12, 9, 0, 7); c.fill(); }
  else if (k === 'cam') { rr(c, -30, -16, 60, 40, 9); c.fill(); rr(c, -11, -25, 22, 14, 4); c.fill(); c.fillStyle = '#e8554e'; c.beginPath(); c.arc(0, 4, 13, 0, 7); c.fill(); }
  else if (k === 'photo') { rr(c, -28, -24, 56, 48, 8); c.stroke(); P([-24, 18], [-8, -4], [4, 10], [12, 2], [24, 18]); c.fill(); c.beginPath(); c.arc(12, -10, 6, 0, 7); c.fill(); }
  else if (k === 'map') { c.beginPath(); c.arc(0, -8, 20, Math.PI * 0.9, Math.PI * 2.1); c.lineTo(0, 30); c.closePath(); c.fill(); c.fillStyle = '#1aa6a6'; c.beginPath(); c.arc(0, -8, 8, 0, 7); c.fill(); }
  else if (k === 'gear') { for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * Math.PI / 4); c.fillRect(-5, -30, 10, 14); c.restore(); } c.lineWidth = 11; c.beginPath(); c.arc(0, 0, 16, 0, 7); c.stroke(); }
  else if (k === 'heart') { c.beginPath(); c.moveTo(0, 24); c.bezierCurveTo(-46, -8, -22, -36, 0, -14); c.bezierCurveTo(22, -36, 46, -8, 0, 24); c.fill(); }
  else if (k === 'mail') { rr(c, -29, -20, 58, 40, 6); c.stroke(); P([-27, -16], [0, 6], [27, -16]); c.stroke(); }
  else if (k === 'game') { rr(c, -32, -16, 64, 34, 17); c.fill(); c.strokeStyle = '#1f9d55'; c.lineWidth = 5; P([-18, 1], [-6, 1]); c.stroke(); P([-12, -5], [-12, 7]); c.stroke(); c.fillStyle = '#1f9d55'; c.beginPath(); c.arc(14, 1, 5, 0, 7); c.fill(); }
  else if (k === 'book') { P([0, -16], [-26, -22], [-26, 18], [0, 24], [26, 18], [26, -22], [0, -16], [0, 24]); c.stroke(); }
  else if (k === 'clock') { c.beginPath(); c.arc(0, 0, 25, 0, 7); c.stroke(); P([0, -14], [0, 0], [11, 7]); c.stroke(); }
  else if (k === 'sun') { c.beginPath(); c.arc(0, 0, 13, 0, 7); c.fill(); for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * Math.PI / 4); P([0, -21], [0, -29]); c.stroke(); c.restore(); } }
  else if (k === 'play') { P([-14, -22], [24, 0], [-14, 22]); c.closePath(); c.fill(); }
  else if (k === 'mic') { rr(c, -10, -28, 20, 34, 10); c.fill(); c.beginPath(); c.arc(0, -4, 20, 0.15, Math.PI - 0.15); c.stroke(); P([0, 17], [0, 28]); c.stroke(); }
  else { rr(c, -28, -19, 56, 38, 6); c.stroke(); c.fillRect(-28, -10, 56, 9); }
}
export function wallpaper(c, a = '#163a78', b = '#b2447c', m = '#5a2f8f') { const g = c.createLinearGradient(0, 0, SW * 0.5, SH); g.addColorStop(0, a); g.addColorStop(0.55, m); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, SW, SH); c.fillStyle = 'rgba(255,255,255,0.06)'; for (const [x, y, r] of [[90, 980, 300], [470, 700, 240], [420, 160, 180]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }
export function status(c, col = '#fff', time = '9:41') { c.fillStyle = c.strokeStyle = col; c.font = `bold 27px ${F}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(time, 40, 40); for (let i = 0; i < 4; i++) c.fillRect(392 + i * 9, 49 - i * 6 - 5, 6, i * 6 + 5); c.lineWidth = 3; c.strokeRect(446, 29, 42, 21); c.fillRect(450, 33, 30, 13); c.fillRect(490, 35, 4, 9); c.fillStyle = '#000'; c.beginPath(); c.arc(SW / 2, 38, 12, 0, 7); c.fill(); }
// the home screen; press = icon number being pressed (k 0..1), jitter moves icons, dim darkens
export function homeScreen(c, { press = -1, k = 0, jitter = null } = {}) {
  wallpaper(c); status(c); c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = `bold 112px ${F}`; c.textBaseline = 'middle'; c.fillText('9:41', SW / 2, 168); c.font = `32px ${F}`; c.fillText('గురువారం', SW / 2, 252);
  ICONS.forEach(([col, name], i) => {
    const [x, y] = iconPos(i), j = jitter ? jitter(i) : [0, 0]; c.save(); c.translate(x + j[0], y + j[1]); c.scale(i === press ? 1 - 0.14 * k : 1, i === press ? 1 - 0.14 * k : 1); if (i === press && k > 0.01) { c.shadowColor = '#fff'; c.shadowBlur = 40 * k; }
    rr(c, -46, -46, 92, 92, 24); const g = c.createLinearGradient(0, -46, 0, 46); g.addColorStop(0, col); g.addColorStop(1, '#' + new THREE.Color(col).multiplyScalar(0.62).getHexString()); c.fillStyle = g; c.fill(); c.shadowBlur = 0; glyph(c, name); c.restore();
  });
  rr(c, 30, 1010, SW - 60, 122, 40); c.fillStyle = 'rgba(255,255,255,0.18)'; c.fill(); [0, 1, 13, 3].forEach((n, i) => { c.save(); c.translate(84 + i * 124, 1071); rr(c, -42, -42, 84, 84, 22); c.fillStyle = ICONS[n][0]; c.fill(); c.scale(0.9, 0.9); glyph(c, ICONS[n][1]); c.restore(); });
}
// an app growing out of its icon; k 0..1 ; draw(c) paints the full app
export function openApp(c, i, k, draw) {
  if (k <= 0) return; const [x, y] = iconPos(i), e = 1 - (1 - k) ** 3, L = (a, b) => a + (b - a) * e, x0 = L(x - 46, 0), y0 = L(y - 46, 0), w = L(92, SW), h = L(92, SH);
  c.save(); rr(c, x0, y0, w, h, L(24, 2)); c.clip(); c.translate(x0, y0); c.scale(w / SW, h / SH); draw(c); if (e < 0.6) { c.globalAlpha = 1 - e / 0.6; c.fillStyle = ICONS[i][0]; c.fillRect(0, 0, SW, SH); } c.restore();
}
export function musicApp(c, t = 0) {
  const g = c.createLinearGradient(0, 0, 0, SH); g.addColorStop(0, '#5b2a9d'); g.addColorStop(1, '#170b2e'); c.fillStyle = g; c.fillRect(0, 0, SW, SH); status(c);
  c.save(); c.translate(SW / 2, 400); c.rotate(t * 0.8); c.beginPath(); c.arc(0, 0, 190, 0, 7); c.fillStyle = '#0d0d12'; c.fill(); c.strokeStyle = 'rgba(255,255,255,0.13)'; c.lineWidth = 2; for (let r = 90; r < 185; r += 12) { c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); } c.beginPath(); c.arc(0, 0, 76, 0, 7); c.fillStyle = '#ffb02e'; c.fill(); c.fillStyle = '#e8554e'; c.beginPath(); c.arc(0, 0, 76, 0, 1.6); c.lineTo(0, 0); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 10, 0, 7); c.fill(); c.restore();
  c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold 52px ${F}`; c.fillText('నా పాటలు', SW / 2, 680);
  for (let i = 0; i < 27; i++) { const h = 18 + 62 * Math.abs(Math.sin(t * 5 + i * 1.7) * Math.sin(t * 2.3 + i)); c.fillStyle = i < 12 ? '#ffd23f' : 'rgba(255,255,255,0.45)'; rr(c, 62 + i * 15.8, 800 - h / 2, 9, h, 4); c.fill(); }
  c.fillStyle = '#fff'; c.beginPath(); c.arc(SW / 2, 980, 62, 0, 7); c.fill(); c.fillStyle = '#3c1b70'; c.fillRect(SW / 2 - 22, 954, 15, 52); c.fillRect(SW / 2 + 7, 954, 15, 52);
  c.strokeStyle = '#fff'; c.lineWidth = 8; c.lineJoin = 'round'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(SW / 2 + s * 130, 958); c.lineTo(SW / 2 + s * 155, 980); c.lineTo(SW / 2 + s * 130, 1002); c.stroke(); }
}
export function touchDot(c, x, y, k, col = '255,255,255') { if (k <= 0 || k >= 1) return; c.lineWidth = 12 * (1 - k); c.strokeStyle = `rgba(${col},${1 - k})`; c.beginPath(); c.arc(x, y, 20 + 110 * k, 0, 7); c.stroke(); c.fillStyle = `rgba(${col},${0.45 * (1 - k)})`; c.beginPath(); c.arc(x, y, 34, 0, 7); c.fill(); }
