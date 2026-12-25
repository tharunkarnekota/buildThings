// Title text for Shorts covers, kept inside the part that YouTube always shows.
// The channel page crops the 1080x1920 cover to about 2:3 (measured: y 155 to 1765). SAFE stays about 75 px inside that.
export const SAFE = { x0: 60, x1: 1020, y0: 230, y1: 1690 };
const F = '"Nirmala UI","Gautami","Noto Sans Telugu",sans-serif';

// Zoom the 3D picture (below 1 shows more of the scene) and move it down by dy pixels, so the subject sits between the title and the bottom cut.
export function frame(cam, zoom, dy, W = 1080, H = 1920) { cam.zoom = zoom; cam.setViewOffset(W, H, 0, -dy, W, H); cam.updateProjectionMatrix(); return cam; }

// lines: [text, size, color]. Each line shrinks to fit the width; lines are stacked by their real glyph height, so vowel signs never touch.
// Returns the y where the title ends. Throws if the title leaves the safe area or goes below maxY.
export function title(ctx, lines, { top = SAFE.y0 + 5, gap = 12, maxY = 860, W = 1080, H = 1920 } = {}) {
  ctx.save(); ctx.globalAlpha = 1; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
  const laid = []; let y = top;
  for (const [txt, want, fill] of lines) {
    let size = want, m, edge;
    for (; ; size -= 2) { ctx.font = `900 ${size}px ${F}`; m = ctx.measureText(txt); edge = size * 0.09; if (m.actualBoundingBoxLeft + m.actualBoundingBoxRight + edge * 2 <= SAFE.x1 - SAFE.x0) break; }
    const x = W / 2 + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, base = y + edge + m.actualBoundingBoxAscent;
    y = base + m.actualBoundingBoxDescent + edge; laid.push({ txt, size, fill, x, base, edge }); y += gap;
  }
  const end = y - gap;
  if (top < SAFE.y0 || end > Math.min(maxY, SAFE.y1)) throw new Error(`thumbnail title runs from ${top} to ${Math.round(end)}, allowed ${SAFE.y0} to ${Math.min(maxY, SAFE.y1)}`);
  const g = ctx.createLinearGradient(0, 0, 0, end + 160); g.addColorStop(0, 'rgba(0,0,0,0.82)'); g.addColorStop((end - 60) / (end + 160), 'rgba(0,0,0,0.62)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, end + 160);
  for (const l of laid) {
    ctx.font = `900 ${l.size}px ${F}`; ctx.lineWidth = l.edge * 2; ctx.strokeStyle = '#120a04'; ctx.strokeText(l.txt, l.x, l.base);
    ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 18; ctx.fillStyle = l.fill; ctx.fillText(l.txt, l.x, l.base); ctx.shadowBlur = 0;
  }
  ctx.restore(); console.info('title ends at', Math.round(end), laid.map((l) => l.size).join(' ')); return end;
}
