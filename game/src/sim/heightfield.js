// Procedural terrain height: ridged fbm, flattened near the home strip.
import { fbm } from '../core/rng.js';
import { smoothstep } from '../core/math3d.js';
export function makeHeightfield(route, strip = null) {
  const seed = route.seed, amp = route.amp, sea = route.sea;
  return function heightAt(x, z) {
    const n = fbm(x / 1400, z / 1400, seed, 4);
    const ridge = 1 - Math.abs(2 * fbm(x / 700 + 9, z / 700 - 4, seed + 55, 3) - 1);
    let h = sea + (n * 0.65 + ridge * ridge * 0.55) * amp;
    // Flatten a generous apron around the departure strip at origin.
    const d0 = Math.hypot(x, z);
    h = h * smoothstep(160, 700, d0) + 2 * (1 - smoothstep(160, 700, d0));
    // And a level shelf for the destination strip.
    if (strip) {
      const ds = Math.hypot(x - strip.x, z - strip.z);
      const shelf = Math.max(sea + 3, 6);
      h = h * smoothstep(240, 800, ds) + shelf * (1 - smoothstep(240, 800, ds));
    }
    return h;
  };
}
export function slopeAt(heightAt, x, z) {
  const e = 18;
  const dx = heightAt(x + e, z) - heightAt(x - e, z);
  const dz = heightAt(x, z + e) - heightAt(x, z - e);
  return { dx: dx / (2 * e), dz: dz / (2 * e) };
}
