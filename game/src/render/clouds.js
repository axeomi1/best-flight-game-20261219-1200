// Soft billboard clouds drifting with the front; rain streaks when it pours.
import { project } from './camera.js';
import { mulberry32 } from '../core/rng.js';
const puffs = [];
{
  const rnd = mulberry32(4242);
  for (let i = 0; i < 90; i++) {
    puffs.push({ x: (rnd() - 0.5) * 5200, z: (rnd() - 0.5) * 5200,
                 y: 380 + rnd() * 240, r: 60 + rnd() * 110, a: 0.16 + rnd() * 0.22 });
  }
}
export function drawClouds(ctx, cam, plane, weather, t) {
  const dark = weather.rain > 0.4;
  for (const c of puffs) {
    let x = c.x + Math.floor((plane.x - c.x) / 5200 + 0.5) * 5200 + t * weather.wind * 2;
    let z = c.z + Math.floor((plane.z - c.z) / 5200 + 0.5) * 5200;
    const p = project(cam, x, c.y, z);
    if (!p || p.z > weather.vis + 900) continue;
    const r = (c.r / p.z) * cam.focal;
    if (r < 6) continue;
    const g = ctx.createRadialGradient(p.x, p.y, r * 0.1, p.x, p.y, r);
    const col = dark ? '105,118,132' : '255,255,255';
    g.addColorStop(0, `rgba(${col},${c.a})`);
    g.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(p.x, p.y, r, r * 0.42, 0, 0, Math.PI * 2); ctx.fill();
  }
}
export function drawRain(ctx, cam, weather, t) {
  if (weather.rain <= 0) return;
  ctx.strokeStyle = `rgba(210,228,240,${0.35 * weather.rain})`;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  const n = Math.floor(140 * weather.rain);
  for (let i = 0; i < n; i++) {
    const x = ((i * 173 + t * 620) % (cam.w + 80)) - 40;
    const y = ((i * 291 + t * 980) % (cam.h + 60)) - 30;
    ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 17);
  }
  ctx.stroke();
}
