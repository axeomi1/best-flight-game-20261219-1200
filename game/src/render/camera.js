// Chase camera: sits behind and above the plane, banks a little with her.
import { clamp } from '../core/math3d.js';
export function makeCamera(w, h) {
  return { w, h, focal: h * 1.05, cx: w / 2, cy: h * 0.52,
           x: 0, y: 0, z: 0, heading: 0, pitch: 0, roll: 0, shake: 0 };
}
export function updateCamera(cam, plane, dt) {
  const back = 34, up = 10.5;
  const tx = plane.x - Math.sin(plane.heading) * back;
  const tz = plane.z - Math.cos(plane.heading) * back;
  const ty = plane.y + up - plane.pitch * 14;
  const k = Math.min(1, dt * 5.5);
  cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k; cam.z += (tz - cam.z) * k;
  let dh = plane.heading - cam.heading;
  while (dh > Math.PI) dh -= Math.PI * 2;
  while (dh < -Math.PI) dh += Math.PI * 2;
  cam.heading += dh * Math.min(1, dt * 4.2);
  cam.pitch += ((plane.pitch * 0.55 - 0.10) - cam.pitch) * Math.min(1, dt * 4);
  cam.roll += (plane.roll * 0.42 - cam.roll) * Math.min(1, dt * 4);
  cam.shake = Math.max(0, cam.shake - dt * 2.4);
}
// Project a world point. Returns {x, y, z} screen + depth, or null behind camera.
export function project(cam, x, y, z) {
  let dx = x - cam.x, dy = y - cam.y, dz = z - cam.z;
  const sh = Math.sin(-cam.heading), ch = Math.cos(-cam.heading);
  let rx = dx * ch - dz * sh, rz = dx * sh + dz * ch;
  const sp = Math.sin(-cam.pitch), cp = Math.cos(-cam.pitch);
  let ry = dy * cp - rz * sp; rz = dy * sp + rz * cp;
  if (rz < 2) return null;
  let sx = cam.cx + (rx / rz) * cam.focal;
  let sy = cam.cy - (ry / rz) * cam.focal;
  if (cam.roll) {
    const sr = Math.sin(-cam.roll), cr = Math.cos(-cam.roll);
    const ox = sx - cam.cx, oy = sy - cam.cy;
    sx = cam.cx + ox * cr - oy * sr;
    sy = cam.cy + ox * sr + oy * cr;
  }
  if (cam.shake > 0) {
    sx += (Math.random() - 0.5) * cam.shake * 9;
    sy += (Math.random() - 0.5) * cam.shake * 9;
  }
  return { x: sx, y: sy, z: rz };
}
export function horizonY(cam) {
  return cam.cy + Math.tan(-cam.pitch) * cam.focal * 0.9;
}
export { clamp };
