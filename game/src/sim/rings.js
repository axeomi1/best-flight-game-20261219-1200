// Beacon ring course: four gates laid along a wandering line to the far strip.
import { mulberry32 } from '../core/rng.js';
export function layCourse(route, heightAt = null) {
  const rnd = mulberry32(route.seed * 7 + 13);
  const rings = [];
  let x = 0, z = 500;
  for (let i = 0; i < 4; i++) {
    z += 950 + rnd() * 500;
    x += (rnd() - 0.5) * 1500;
    x = Math.max(-1600, Math.min(1600, x));
    const ground = heightAt ? Math.max(heightAt(x, z), route.sea) : 0;
    rings.push({ x, z, y: Math.max(160, ground + 105 + rnd() * 130), taken: false, index: i });
  }
  const strip = { x: x + (rnd() - 0.5) * 600, z: z + 1250, heading: 0 };
  return { rings, strip };
}
export function ringPassed(plane, ring, radius) {
  const d = Math.hypot(plane.x - ring.x, plane.y - ring.y, plane.z - ring.z);
  return d < radius;
}
