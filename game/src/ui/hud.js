// Flight HUD: clean corners, small warnings, nothing over the aeroplane.
import { dial, compassStrip, bar } from './gauges.js';
import { clamp } from '../core/math3d.js';
export function drawHud(ctx, cam, plane, run, stats, stalled) {
  const w = cam.w, h = cam.h;
  const speedKt = plane.speed * 1.94;
  const altFt = Math.max(0, plane.y * 3.28);
  compassStrip(ctx, w, plane.heading * 180 / Math.PI);
  dial(ctx, 74, h - 76, 52, plane.speed / 90, 'KNOTS', String(Math.round(speedKt)), '#7fd4ff');
  dial(ctx, 196, h - 76, 52, clamp(plane.y / 700, 0, 1), 'ALT FT', String(Math.round(altFt / 10) * 10), '#ffd873');
  // Vertical speed chip
  chip(ctx, 268, h - 104, `VS ${plane.vspeed >= 0 ? '+' : ''}${plane.vspeed.toFixed(1)} m/s`);
  chip(ctx, 268, h - 74, `THR ${Math.round(plane.throttle * 100)}%`);
  bar(ctx, w - 212, h - 112, 188, run.fuel / stats.fuelCap, `FUEL ${Math.round(run.fuel)} L`,
      run.fuel < 22 ? '#e06a4a' : '#8fd47f');
  bar(ctx, w - 212, h - 88, 188, run.hull / stats.hullCap, `HULL ${Math.round(run.hull)}`,
      run.hull < 35 ? '#e06a4a' : '#7fb2c9');
  if (run.comfort !== null) {
    bar(ctx, w - 212, h - 64, 188, run.comfort / 100, `COMFORT ${Math.round(run.comfort)}`, '#e8b4d8');
  }
  // Route progress, top-left, small
  ctx.save();
  ctx.fillStyle = 'rgba(16,24,34,0.66)';
  ctx.beginPath(); ctx.roundRect(18, 18, 232, 64, 10); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'left';
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.fillText(run.routeName, 32, 42);
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  const mins = Math.floor(run.time / 60), secs = Math.floor(run.time % 60);
  ctx.fillText(`Rings ${run.rings}/4 · ${mins}:${String(secs).padStart(2, '0')}`, 32, 64);
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.arc(150 + i * 24, 60, 7, 0, Math.PI * 2);
    ctx.strokeStyle = i < run.rings ? '#8fe3a0' : 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 2.6; ctx.stroke();
  }
  ctx.restore();
  if (stalled) warning(ctx, w, 'STALL — nose down, add power');
  else if (run.fuel <= 0.5) warning(ctx, w, 'FUEL EMPTY — glide for the strip');
  else if (run.agl < 26 && plane.vspeed < -4) warning(ctx, w, 'SINK RATE');
}
function chip(ctx, x, y, text) {
  ctx.save();
  ctx.fillStyle = 'rgba(16,24,34,0.7)';
  ctx.beginPath(); ctx.roundRect(x, y, 108, 24, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = '600 12.5px system-ui, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x + 9, y + 13);
  ctx.restore();
}
function warning(ctx, w, text) {
  ctx.save();
  ctx.font = '700 15px system-ui, sans-serif';
  const tw = ctx.measureText(text).width + 30;
  ctx.fillStyle = 'rgba(150,40,28,0.88)';
  ctx.beginPath(); ctx.roundRect(w / 2 - tw / 2, 56, tw, 30, 9); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, 72);
  ctx.restore();
}
