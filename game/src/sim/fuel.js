// Fuel burn follows throttle; an empty tank means a glider with mail aboard.
import { TUNE } from '../data/tuning.js';
export function burnFuel(run, plane, dt, stats) {
  if (run.fuel <= 0) { plane.throttle = 0; return false; }
  run.fuel = Math.max(0, run.fuel - TUNE.fuelBurn * plane.throttle * stats.burnMul * dt);
  if (run.fuel <= 0) { plane.throttle = 0; return false; }
  return true;
}
export function enduranceMinutes(fuel, throttle) {
  if (throttle <= 0.01) return Infinity;
  return fuel / (TUNE.fuelBurn * throttle) / 60;
}
