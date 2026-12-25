// Text and buttons on the picture, shared look for all shots. cam() gives the camera that drew the frame.
import { W, H, FONT, clamp, project } from './lib.js';
import { win, pop, pill, GOLD } from './hud.js';

export const RED = '#E0262B', GRN = '#35d06a', SKY = '#7fd4ff';
export const TE = (px) => `bold ${px}px ${FONT}`;
const ICON = {
  like(c) { c.beginPath(); c.roundRect(-50, -12, 24, 56, 5); c.fill(); c.beginPath(); c.moveTo(-18, 40); c.lineTo(-18, -10); c.lineTo(4, -50); c.quadraticCurveTo(22, -52, 18, -28); c.lineTo(13, -10); c.lineTo(44, -10); c.quadraticCurveTo(56, -6, 51, 8); c.lineTo(42, 38); c.quadraticCurveTo(38, 46, 28, 46); c.lineTo(-8, 46); c.closePath(); c.fill(); },
  share(c) { c.beginPath(); c.moveTo(8, -44); c.lineTo(54, -4); c.lineTo(8, 36); c.lineTo(8, 14); c.quadraticCurveTo(-32, 12, -52, 42); c.quadraticCurveTo(-46, -18, 8, -22); c.closePath(); c.fill(); },
  bell(c) { c.beginPath(); c.moveTo(-40, 26); c.quadraticCurveTo(-26, 12, -26, -10); c.quadraticCurveTo(-24, -42, 0, -44); c.quadraticCurveTo(24, -42, 26, -10); c.quadraticCurveTo(26, 12, 40, 26); c.closePath(); c.fill(); c.beginPath(); c.arc(0, 36, 11, 0, 7); c.fill(); },
};
// largest size up to px at which the text fits into w pixels
export function fit(ctx, text, px, w) { ctx.save(); ctx.font = TE(px); const m = ctx.measureText(text).width; ctx.restore(); return m > w ? px * w / m : px; }
export function outlined(ctx, text, x, y, size, color = '#fff', a = 1) {
  if (a <= 0.01) return;
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.font = TE(size); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.lineWidth = size * 0.22; ctx.strokeStyle = 'rgba(0,0,0,0.8)'; ctx.strokeText(text, x, y); ctx.fillStyle = color; ctx.fillText(text, x, y); ctx.restore();
}
export function makeUI(cam) {
  // pointer label that always stays inside the frame
  function label(ctx, text, p, a, dx, dy, { size = 56, color = '#fff' } = {}) {
    if (a <= 0.01) return; const [x, y, z] = project(p, cam()); if (z > 1) return;
    ctx.save(); ctx.globalAlpha = clamp(a); ctx.font = TE(size);
    const w = ctx.measureText(text).width, tx = clamp(x + dx, w / 2 + 44, W - w / 2 - 44), ty = clamp(y + dy, 230, H - 170);
    ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(tx, ty + (dy < 0 ? size * 0.5 : -size * 0.62)); ctx.stroke();
    ctx.strokeStyle = color; ctx.lineWidth = 4.5; ctx.stroke(); ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, 10, 0, 7); ctx.fill(); ctx.restore();
    outlined(ctx, text, tx, ty, size, color, a);
  }
  const title = (ctx, text, t, a, b, { size = 74, edge = GOLD, y = 0.14 } = {}) => { if (t >= a && t < b) pill(ctx, text, W / 2, H * y, win(t, a, b, 0.15), { size, s: pop(t, a), edge }); };
  function button(ctx, x, y, k, bg, icon, text) {
    if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.beginPath(); ctx.arc(0, 0, 92, 0, 7); ctx.fillStyle = bg; ctx.fill();
    ctx.lineWidth = 8; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.fillStyle = '#fff'; icon(ctx); outlined(ctx, text, 0, 138, 50); ctx.restore();
  }
  function endCard(ctx, t, t0, END, { like, share, sub }, y = 0.25) {
    if (t < t0) return;
    pill(ctx, 'నెక్స్ట్ [ఏం జరుగుతుంది?]', W / 2, H * (y - 0.13), win(t, t0 + 0.2, END + 1, 0.2), { size: 66, s: pop(t, t0 + 0.2) });
    button(ctx, W * 0.2, H * y, pop(t, like), '#2f7de1', ICON.like, 'లైక్'); button(ctx, W * 0.5, H * y, pop(t, share), '#2eaa4f', ICON.share, 'షేర్');
    button(ctx, W * 0.8, H * y, pop(t, sub), RED, ICON.bell, 'సబ్‌స్క్రైబ్');
  }
  const at2d = (p) => project(p, cam());
  return { label, title, button, endCard, at2d };
}
export function redEdge(ctx, a) {
  if (a <= 0.01) return; const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.22, W / 2, H / 2, H * 0.62); g.addColorStop(0, 'rgba(200,0,0,0)'); g.addColorStop(1, 'rgba(190,0,0,0.6)');
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
}
