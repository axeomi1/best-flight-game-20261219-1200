// Light particle pool: ring burst, dust on touchdown, spray in rain.
import { project } from './camera.js';
const pool = [];
export function burst(x, y, z, colour, n = 26, spread = 14) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, b = Math.random() * Math.PI - Math.PI / 2;
    pool.push({ x, y, z, vx: Math.cos(a) * Math.cos(b) * spread,
                vy: Math.sin(b) * spread, vz: Math.sin(a) * Math.cos(b) * spread,
                life: 0.9, colour });
  }
}
export function dust(x, y, z, n = 30) { burst(x, y + 1, z, 'rgba(214,196,160,0.8)', n, 9); }
export function stepParticles(ctx, cam, dt) {
  for (let i = pool.length - 1; i >= 0; i--) {
    const p = pool[i];
    p.life -= dt;
    if (p.life <= 0) { pool.splice(i, 1); continue; }
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    p.vy -= 6 * dt;
    const s = project(cam, p.x, p.y, p.z);
    if (!s) continue;
    ctx.globalAlpha = Math.min(1, p.life * 1.6);
    ctx.beginPath();
    ctx.arc(s.x, s.y, Math.max(1.4, 260 / s.z), 0, Math.PI * 2);
    ctx.fillStyle = p.colour; ctx.fill();
  }
  ctx.globalAlpha = 1;
}
export function clearParticles() { pool.length = 0; }
