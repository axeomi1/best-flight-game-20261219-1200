// Ground shadow: the cheapest honest altitude cue there is.
import { project } from './camera.js';
import { clamp } from '../core/math3d.js';
export function drawShadow(ctx, cam, plane, groundY) {
  const agl = plane.y - groundY;
  if (agl > 420) return;
  const p = project(cam, plane.x, groundY + 0.5, plane.z);
  if (!p) return;
  const r = clamp((26 / p.z) * cam.focal, 3, 90);
  ctx.save();
  ctx.globalAlpha = clamp(0.42 - agl / 1100, 0.05, 0.42);
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, r, r * 0.32, -plane.roll * 0.4, 0, Math.PI * 2);
  ctx.fillStyle = '#10202c';
  ctx.fill();
  ctx.restore();
}
