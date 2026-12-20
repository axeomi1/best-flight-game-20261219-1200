// The Kestrel M-2 as a small polygon model, drawn in screen space at the
// chase point so she stays crisp: high wing, cream fuselage, red trim,
// spinning prop disc, fixed gear. Bank and pitch come from the sim.
export function drawPlane(ctx, cam, plane, stalled) {
  const cx = cam.w / 2, cy = cam.h * 0.56;
  const s = cam.h / 800;
  const bank = plane.roll * 0.85, pitch = plane.pitch;
  ctx.save();
  ctx.translate(cx, cy + Math.sin(plane.prop * 0.5) * 1.2 * s);
  ctx.rotate(bank);
  const squash = 1 - Math.abs(pitch) * 0.35;
  ctx.scale(s, s * squash);
  // Tailplane and fin (behind, drawn first)
  poly(ctx, [[-46, 26], [46, 26], [38, 34], [-38, 34]], '#b8402f');
  poly(ctx, [[-5, 30], [5, 30], [7, -2], [-2, -6]], '#c94a36');
  // Rear fuselage tapering to the tail
  poly(ctx, [[-13, 34], [13, 34], [17, -6], [-17, -6]], '#e8ddc4');
  // Main wing, slight dihedral, red tips
  poly(ctx, [[-168, -16], [-30, -26], [30, -26], [168, -16], [172, -2], [30, -10], [-30, -10], [-172, -2]], '#efe3c8');
  poly(ctx, [[-172, -2], [-168, -16], [-128, -20], [-126, -6]], '#c94a36');
  poly(ctx, [[172, -2], [168, -16], [128, -20], [126, -6]], '#c94a36');
  // Wing struts
  ctx.strokeStyle = 'rgba(90,70,50,0.8)'; ctx.lineWidth = 3;
  line(ctx, -70, -12, -16, 16); line(ctx, 70, -12, 16, 16);
  // Cabin and nose
  poly(ctx, [[-19, -8], [19, -8], [16, -44], [-16, -44]], '#f4ecd6');
  poly(ctx, [[-15, -30], [15, -30], [13, -46], [-13, -46]], '#7fb2c9'); // glass
  poly(ctx, [[-16, -44], [16, -44], [12, -62], [-12, -62]], '#c94a36');
  // Fixed gear with spats
  ctx.strokeStyle = '#5a4632'; ctx.lineWidth = 4;
  line(ctx, -14, 8, -30, 34); line(ctx, 14, 8, 30, 34);
  ellipse(ctx, -32, 40, 9, 13, '#3c3c40');
  ellipse(ctx, 32, 40, 9, 13, '#3c3c40');
  // Prop disc, blurred by speed
  const blur = 0.10 + plane.throttle * 0.14;
  ctx.beginPath(); ctx.ellipse(0, -64, 40, 4.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(60,52,44,${blur})`; ctx.fill();
  const a = plane.prop;
  ctx.strokeStyle = 'rgba(70,58,44,0.55)'; ctx.lineWidth = 4;
  line(ctx, Math.cos(a) * -38, -64 + Math.sin(a) * 4, Math.cos(a) * 38, -64 - Math.sin(a) * 4);
  ellipse(ctx, 0, -64, 5, 5, '#8c4a34');
  ctx.restore();
  if (stalled) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 60 * s, -34 * s);
      ctx.quadraticCurveTo(i * 60 * s + 12 * s, -46 * s, i * 60 * s + 26 * s, -36 * s);
      ctx.stroke();
    }
    ctx.restore();
  }
}
function poly(ctx, pts, fill) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function line(ctx, x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
}
