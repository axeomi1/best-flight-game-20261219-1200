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
export function drawClouds(ctx, cam, plane, weather, t, dim = 0) {
  const dark = weather.rain > 0.4;
  for (const c of puffs) {
    let x = c.x + Math.floor((plane.x - c.x) / 5200 + 0.5) * 5200 + t * weather.wind * 2;
    let z = c.z + Math.floor((plane.z - c.z) / 5200 + 0.5) * 5200;
    const p = project(cam, x, c.y, z);
    if (!p || p.z > weather.vis + 900) continue;
    const r = (c.r / p.z) * cam.focal;
    if (r < 6) continue;
    const g = ctx.createRadialGradient(p.x, p.y, r * 0.1, p.x, p.y, r);
    const col = dark ? '82,96,112' : dim > 0 ? '120,138,172' : '255,255,255';
    g.addColorStop(0, `rgba(${col},${(c.a * (dark ? 1.5 : 1 - dim * 0.45)).toFixed(3)})`);
    g.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(p.x, p.y, r, r * 0.42, 0, 0, Math.PI * 2); ctx.fill();
  }
}
export function drawRain(ctx, cam, weather, t) {
  if (weather.rain <= 0) return;
  if (weather.rain > 0.4) drawLightning(ctx, cam, t);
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
// Lightning: a strike every few seconds — sky flash plus a jagged bolt
// seeded per strike, flickering out. Purely visual; the wind does the work.
function drawLightning(ctx, cam, t) {
  const cycle = 3.4, phase = t % cycle;
  if (phase > 0.55) return;
  const strike = Math.floor(t / cycle);
  const rnd = mulberry32(777000 + strike * 131);
  const flicker = phase < 0.1 ? 1 : phase < 0.22 ? 0.35 : phase < 0.34 ? 0.9 : 0.45;
  ctx.fillStyle = `rgba(210,225,245,${(0.16 * flicker).toFixed(3)})`;
  ctx.fillRect(0, 0, cam.w, cam.h * 0.62);
  let x = cam.w * (0.14 + rnd() * 0.72), y = cam.h * 0.04;
  const pts = [[x, y]];
  while (y < cam.h * 0.52) {
    x += (rnd() - 0.5) * 64; y += 34 + rnd() * 52;
    pts.push([x, y]);
  }
  for (const [wdt, col] of [[7, `rgba(170,200,255,${0.35 * flicker})`],
                            [2.6, `rgba(245,250,255,${0.95 * flicker})`]]) {
    ctx.strokeStyle = col; ctx.lineWidth = wdt; ctx.lineJoin = 'round';
    ctx.beginPath();
    pts.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py));
    ctx.stroke();
  }
  // One fork off the main bolt.
  const [fx, fy] = pts[Math.min(3, pts.length - 1)];
  ctx.strokeStyle = `rgba(230,240,255,${0.7 * flicker})`; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(fx, fy);
  ctx.lineTo(fx + (rnd() - 0.2) * 90, fy + 70 + rnd() * 60);
  ctx.stroke();
}
