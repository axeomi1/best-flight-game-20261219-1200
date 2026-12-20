// Wind field: steady front plus gust noise and ridge lift near slopes.
import { valueNoise } from '../core/rng.js';
export function windAt(weather, t, x, z, slope, heading) {
  const dir = 0.7; // fronts blow from the south-west on every route
  const gust = (valueNoise(t * 0.35, 3.7, 91) - 0.5) * 2 * weather.gust
             + Math.sin(t * 1.7 + x * 0.004) * weather.gust * 0.35;
  const speed = Math.max(0, weather.wind + gust);
  const wx = Math.sin(dir) * speed, wz = Math.cos(dir) * speed;
  // Ridge lift: wind climbing a slope lifts; the lee side sinks.
  const climb = slope.dx * wx + slope.dz * wz;
  const lift = Math.max(-6, Math.min(7, climb * 1.6));
  const head = -(Math.sin(heading) * wx + Math.cos(heading) * wz);
  return { x: wx, z: wz, lift, speed, headwind: head };
}
