// Round instruments: airspeed, altimeter, compass strip, fuel and hull bars.
import { clamp, pad3 } from '../core/math3d.js';
export function dial(ctx, x, y, r, frac, label, value, colour) {
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(16,24,34,0.78)'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.6; ctx.stroke();
  const a0 = Math.PI * 0.75, a1 = Math.PI * 2.25;
  ctx.beginPath(); ctx.arc(x, y, r - 5, a0, a0 + (a1 - a0) * clamp(frac, 0, 1));
  ctx.strokeStyle = colour; ctx.lineWidth = 4; ctx.stroke();
  const na = a0 + (a1 - a0) * clamp(frac, 0, 1);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(na) * (r - 10), y + Math.sin(na) * (r - 10));
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
  ctx.font = `700 ${Math.round(r * 0.42)}px system-ui, sans-serif`;
  ctx.fillText(value, x, y + r * 0.52);
  ctx.font = `600 ${Math.round(r * 0.24)}px system-ui, sans-serif`;
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillText(label, x, y - r * 0.42);
  ctx.restore();
}
export function compassStrip(ctx, w, headingDeg) {
  const cx = w / 2, y = 30, span = 340;
  ctx.save();
  ctx.fillStyle = 'rgba(16,24,34,0.66)';
  ctx.beginPath(); ctx.roundRect(cx - span / 2, y - 16, span, 32, 9); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '700 15px system-ui, sans-serif';
  const names = { 0: 'N', 45: 'NE', 90: 'E', 135: 'SE', 180: 'S', 225: 'SW', 270: 'W', 315: 'NW' };
  for (let d = -60; d <= 60; d += 15) {
    const deg = ((Math.round(headingDeg / 15) * 15 + d) % 360 + 360) % 360;
    const x = cx + (d - (headingDeg % 15)) * (span / 130);
    ctx.globalAlpha = 1 - Math.abs(d) / 85;
    ctx.fillText(names[deg] || pad3(deg), x, y + 1);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#ffd873';
  ctx.beginPath(); ctx.moveTo(cx - 6, y + 18); ctx.lineTo(cx + 6, y + 18); ctx.lineTo(cx, y + 10);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}
export function bar(ctx, x, y, w, frac, label, colour) {
  ctx.save();
  ctx.fillStyle = 'rgba(16,24,34,0.7)';
  ctx.beginPath(); ctx.roundRect(x, y, w, 17, 6); ctx.fill();
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.roundRect(x + 2, y + 2, Math.max(0, (w - 4) * clamp(frac, 0, 1)), 13, 5); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = '600 11px system-ui, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 7, y + 9);
  ctx.restore();
}
