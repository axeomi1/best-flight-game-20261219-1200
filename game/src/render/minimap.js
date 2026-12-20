// Small north-up chart, bottom-centre-left: plane, rings, strip.
export function drawMinimap(ctx, cam, plane, course, nextIndex) {
  const w = 148, h = 148, x = cam.w - w - 22, y = 64;
  ctx.save();
  ctx.fillStyle = 'rgba(14,24,34,0.62)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.stroke();
  const scale = 0.016;
  const px = x + w / 2, py = y + h / 2;
  const plot = (wx, wz, colour, r) => {
    const sx = px + (wx - plane.x) * scale, sy = py - (wz - plane.z) * scale;
    if (sx < x + 5 || sx > x + w - 5 || sy < y + 5 || sy > y + h - 5) return;
    ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fillStyle = colour; ctx.fill();
  };
  course.rings.forEach((ring, i) => plot(ring.x, ring.z,
    ring.taken ? '#8fe3a0' : i === nextIndex ? '#ffd873' : 'rgba(255,255,255,0.7)', i === nextIndex ? 5 : 3.4));
  plot(course.strip.x, course.strip.z, '#ff9a5c', 5);
  // Plane arrow
  ctx.translate(px, py);
  ctx.rotate(plane.heading);
  ctx.beginPath();
  ctx.moveTo(0, -8); ctx.lineTo(5.5, 6); ctx.lineTo(0, 3); ctx.lineTo(-5.5, 6);
  ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.font = '700 11px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('N', x + w / 2, y + 14);
  ctx.restore();
}
