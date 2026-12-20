// Scattered pines and village roofs for scale, seeded per route.
import { project } from './camera.js';
import { mulberry32 } from '../core/rng.js';
export function scatterProps(route, heightAt) {
  const rnd = mulberry32(route.seed * 31 + 7);
  const trees = [], houses = [];
  for (let i = 0; i < 260; i++) {
    const x = (rnd() - 0.5) * 5600, z = rnd() * 7200 - 600;
    const h = heightAt(x, z);
    if (h > route.sea + 4 && h < route.sea + 240) trees.push({ x, z, h, s: 9 + rnd() * 10 });
  }
  // Village clusters strung along the mail corridor, so the ground below
  // the rings has lit windows to navigate by after dark.
  for (let c = 0; c < 7; c++) {
    const cx = (rnd() - 0.5) * 2200, cz = 200 + c * 950 + rnd() * 500;
    const n = 7 + Math.floor(rnd() * 7);
    for (let i = 0; i < n; i++) {
      const x = cx + (rnd() - 0.5) * 420, z = cz + (rnd() - 0.5) * 420;
      const h = heightAt(x, z);
      if (h > route.sea + 2) houses.push({ x, z, h, s: 12 + rnd() * 10, tone: rnd() });
    }
  }
  return { trees, houses };
}
export function drawProps(ctx, cam, props, biome) {
  const items = [];
  for (const t of props.trees) items.push({ ...t, kind: 'tree' });
  for (const h of props.houses) items.push({ ...h, kind: 'house' });
  items.sort((a, b) => Math.hypot(b.x - cam.x, b.z - cam.z) - Math.hypot(a.x - cam.x, a.z - cam.z));
  for (const it of items) {
    const dist = Math.hypot(it.x - cam.x, it.z - cam.z);
    if (dist > 1900) continue;
    const base = project(cam, it.x, it.h, it.z);
    const top = project(cam, it.x, it.h + it.s, it.z);
    if (!base || !top) continue;
    const wpx = Math.max(1.5, (it.s * 0.55 / base.z) * cam.focal);
    if (it.kind === 'tree') {
      ctx.beginPath();
      ctx.moveTo(base.x - wpx, base.y);
      ctx.lineTo(top.x, top.y);
      ctx.lineTo(base.x + wpx, base.y);
      ctx.closePath();
      ctx.fillStyle = biome.mid; ctx.fill();
    } else {
      const dark = biome.stars > 0;
      ctx.fillStyle = dark ? '#3a4152' : (it.tone > 0.5 ? '#e6dcc4' : '#d8c8a8');
      ctx.fillRect(base.x - wpx, top.y + wpx * 0.4, wpx * 2, base.y - top.y - wpx * 0.4);
      ctx.beginPath();
      ctx.moveTo(base.x - wpx * 1.15, top.y + wpx * 0.45);
      ctx.lineTo(top.x, top.y - wpx * 0.3);
      ctx.lineTo(base.x + wpx * 1.15, top.y + wpx * 0.45);
      ctx.closePath(); ctx.fillStyle = dark ? '#4a3226' : '#a8542f'; ctx.fill();
      if (dark && wpx > 3) {
        // Village lamps: warm lit windows after dark, seeded by tone.
        const wy = top.y + wpx * 0.85, ws = Math.max(1.6, wpx * 0.34);
        ctx.fillStyle = 'rgba(255,196,92,0.95)';
        ctx.fillRect(base.x - wpx * 0.62, wy, ws, ws * 1.25);
        if (it.tone > 0.35) ctx.fillRect(base.x + wpx * 0.28, wy, ws, ws * 1.25);
        const glow = ctx.createRadialGradient(base.x, wy, 1, base.x, wy, wpx * 2.4);
        glow.addColorStop(0, 'rgba(255,180,80,0.20)');
        glow.addColorStop(1, 'rgba(255,180,80,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(base.x - wpx * 2.4, wy - wpx * 2.4, wpx * 4.8, wpx * 4.8);
      }
    }
  }
}
