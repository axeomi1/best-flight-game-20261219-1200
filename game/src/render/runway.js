// Destination strip: gravel runway, threshold marks, windsock, lamp row.
import { project } from './camera.js';
export function drawRunway(ctx, cam, strip, groundY, night) {
  const L = 340, W = 34;
  const corners = [
    [strip.x - W / 2, strip.z - L / 2], [strip.x + W / 2, strip.z - L / 2],
    [strip.x + W / 2, strip.z + L / 2], [strip.x - W / 2, strip.z + L / 2],
  ].map(([x, z]) => project(cam, x, groundY + 0.6, z));
  if (corners.some(p => !p)) return;
  ctx.beginPath();
  ctx.moveTo(corners[0].x, corners[0].y);
  for (let i = 1; i < 4; i++) ctx.lineTo(corners[i].x, corners[i].y);
  ctx.closePath();
  ctx.fillStyle = '#8d8574'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2; ctx.stroke();
  // Centreline dashes
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 7; i++) {
    const z = strip.z - L / 2 + 30 + i * 44;
    const a = project(cam, strip.x - 1.6, groundY + 0.8, z);
    const b = project(cam, strip.x + 1.6, groundY + 0.8, z + 20);
    if (a && b) ctx.fillRect(Math.min(a.x, b.x), Math.min(a.y, b.y),
                              Math.max(2, Math.abs(b.x - a.x)), Math.max(2, Math.abs(b.y - a.y)));
  }
  // Edge lamps, lit at dusk and night
  for (let i = 0; i <= 6; i++) {
    const z = strip.z - L / 2 + i * (L / 6);
    for (const side of [-1, 1]) {
      const p = project(cam, strip.x + side * (W / 2 + 4), groundY + 2, z);
      if (!p) continue;
      ctx.beginPath(); ctx.arc(p.x, p.y, night ? 4 : 2.4, 0, Math.PI * 2);
      ctx.fillStyle = night ? '#ffd873' : '#e8e2d2'; ctx.fill();
    }
  }
  // Windsock pole beside the threshold
  const base = project(cam, strip.x + W / 2 + 16, groundY, strip.z - L / 2 + 20);
  const top = project(cam, strip.x + W / 2 + 16, groundY + 17, strip.z - L / 2 + 20);
  if (base && top) {
    ctx.strokeStyle = '#e8e2d2'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(base.x, base.y); ctx.lineTo(top.x, top.y); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(top.x, top.y);
    ctx.lineTo(top.x + 17, top.y + 3.5);
    ctx.lineTo(top.x, top.y + 7);
    ctx.closePath(); ctx.fillStyle = '#e06a2c'; ctx.fill();
  }
}
