// Beacon rings: the next gate glows gold, later gates wait pale, taken go green.
import { project } from './camera.js';
import { TUNE } from '../data/tuning.js';
export function drawRings(ctx, cam, rings, nextIndex, t) {
  const order = rings.map((r, i) => ({ r, i })).reverse();
  for (const { r, i } of order) {
    const p = project(cam, r.x, r.y, r.z);
    if (!p) continue;
    const radius = (TUNE.ringRadius / p.z) * cam.focal;
    if (radius < 3) continue;
    const isNext = i === nextIndex;
    const col = r.taken ? 'rgba(110,220,140,0.85)'
      : isNext ? `rgba(255,196,64,${0.9 + Math.sin(t * 5) * 0.1})`
      : 'rgba(230,240,248,0.55)';
    ctx.beginPath();
    ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
    ctx.strokeStyle = col;
    ctx.lineWidth = Math.max(2, radius * 0.09);
    ctx.stroke();
    if (isNext) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius * 1.16, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,196,64,0.35)';
      ctx.lineWidth = Math.max(1.5, radius * 0.05);
      ctx.stroke();
      // Small beacon pips so the gate reads at distance.
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 + t * 0.8;
        ctx.beginPath();
        ctx.arc(p.x + Math.cos(a) * radius, p.y + Math.sin(a) * radius, Math.max(2, radius * 0.07), 0, Math.PI * 2);
        ctx.fillStyle = '#ffe9a8'; ctx.fill();
      }
    }
  }
}
export function drawTargetMarker(ctx, cam, target, label) {
  const p = project(cam, target.x, target.y, target.z);
  const w = cam.w, h = cam.h;
  let x, y, off = false;
  if (!p) { x = w / 2; y = h - 90; off = true; }
  else {
    x = Math.max(46, Math.min(w - 46, p.x));
    y = Math.max(70, Math.min(h - 90, p.y));
    off = x !== p.x || y !== p.y;
  }
  ctx.save();
  ctx.translate(x, y - 46);
  ctx.fillStyle = 'rgba(20,28,38,0.72)';
  roundRect(ctx, -52, -15, 104, 26, 8); ctx.fill();
  ctx.fillStyle = '#ffd873';
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, 0, -1);
  ctx.beginPath();
  ctx.moveTo(-6, 12); ctx.lineTo(6, 12); ctx.lineTo(0, 22); ctx.closePath();
  ctx.fillStyle = 'rgba(20,28,38,0.72)'; ctx.fill();
  ctx.restore();
  return off;
}
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
