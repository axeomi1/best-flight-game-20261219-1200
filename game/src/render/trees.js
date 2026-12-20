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
  for (let i = 0; i < 26; i++) {
    const x = (rnd() - 0.5) * 900, z = rnd() * 600 - 300;
    houses.push({ x, z, h: heightAt(x, z), s: 12 + rnd() * 10, tone: rnd() });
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
      ctx.fillStyle = it.tone > 0.5 ? '#e6dcc4' : '#d8c8a8';
      ctx.fillRect(base.x - wpx, top.y + wpx * 0.4, wpx * 2, base.y - top.y - wpx * 0.4);
      ctx.beginPath();
      ctx.moveTo(base.x - wpx * 1.15, top.y + wpx * 0.45);
      ctx.lineTo(top.x, top.y - wpx * 0.3);
      ctx.lineTo(base.x + wpx * 1.15, top.y + wpx * 0.45);
      ctx.closePath(); ctx.fillStyle = '#a8542f'; ctx.fill();
    }
  }
}
