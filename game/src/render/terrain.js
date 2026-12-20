// Heightfield terrain mesh around the camera, flat-shaded with fog.
// Clean colour bands by altitude and slope; water where the land dips under.
import { project } from './camera.js';
import { mixHex } from '../data/palette.js';
import { clamp } from '../core/math3d.js';
import { TUNE } from '../data/tuning.js';

function terrainColour(biome, h, slope, sea) {
  if (h < sea + 2.5) return biome.sand;
  const t = clamp((h - sea) / 340, 0, 1);
  let c = t < 0.35 ? mixHex(biome.low, biome.mid, t / 0.35)
        : t < 0.7 ? mixHex(biome.mid, biome.high, (t - 0.35) / 0.35)
        : mixHex(biome.high, biome.peak, (t - 0.7) / 0.3);
  if (slope > 0.85 && t < 0.75) c = mixHex(biome.high, '#6b5a4a', 0.55);
  return c;
}

export function drawTerrain(ctx, cam, heightAt, biome, sea, vis) {
  const step = TUNE.terrainStep, cells = TUNE.terrainCells;
  const half = Math.floor(cells / 2);
  const baseX = Math.round(cam.x / step) * step;
  const baseZ = Math.round(cam.z / step) * step;
  // Sample heights once per frame into a grid.
  const grid = [];
  for (let j = 0; j <= cells; j++) {
    grid.push([]);
    for (let i = 0; i <= cells; i++) {
      const x = baseX + (i - half) * step, z = baseZ + (j - half) * step;
      grid[j].push({ x, z, h: heightAt(x, z) });
    }
  }
  const quads = [];
  for (let j = 0; j < cells; j++) for (let i = 0; i < cells; i++) {
    const a = grid[j][i], b = grid[j][i + 1], c = grid[j + 1][i + 1], d = grid[j + 1][i];
    const mx = (a.x + c.x) / 2, mz = (a.z + c.z) / 2;
    const dist = Math.hypot(mx - cam.x, mz - cam.z);
    if (dist > vis + step * 2) continue;
    quads.push({ a, b, c, d, dist });
  }
  quads.sort((p, q) => q.dist - p.dist);
  for (const q of quads) {
    const pts = [q.a, q.b, q.c, q.d].map(v => project(cam, v.x, v.h, v.z));
    if (pts.some(p => !p)) continue;
    const hAvg = (q.a.h + q.b.h + q.c.h + q.d.h) / 4;
    const slope = Math.abs(q.c.h - q.a.h) / (step * 1.4);
    const fogT = clamp((q.dist - vis * 0.35) / (vis * 0.75), 0, 1);
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let k = 1; k < 4; k++) ctx.lineTo(pts[k].x, pts[k].y);
    ctx.closePath();
    ctx.fillStyle = hAvg < sea ? biome.water : terrainColour(biome, hAvg, slope, sea);
    ctx.fill();
    // Per-quad tint jitter breaks the mesh grid into fields and rock faces.
    const jitter = ((Math.sin(q.a.x * 12.9898 + q.a.z * 78.233) * 43758.5453) % 1 + 1) % 1;
    ctx.fillStyle = jitter > 0.5 ? `rgba(255,246,220,${(jitter - 0.5) * 0.16})`
                                 : `rgba(20,34,22,${(0.5 - jitter) * 0.16})`;
    ctx.fill();
    if (fogT > 0.02) {
      ctx.fillStyle = hexA(biome.fog, fogT * 0.92);
      ctx.fill();
    }
  }
}
export function hexA(hex, a) {
  const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${a})`;
}
