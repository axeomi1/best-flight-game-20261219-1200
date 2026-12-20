// Gentle autopilot used by the attract/demo scene and screenshot staging.
import { clamp, wrapAngle, headingTo } from '../core/math3d.js';
export function autopilotInput(plane, target) {
  const want = headingTo(plane.x, plane.z, target.x, target.z);
  const err = wrapAngle(want - plane.heading);
  const altErr = target.y - plane.y;
  return {
    roll: clamp(err * 1.4, -0.75, 0.75),
    pitch: clamp(altErr / 260, -0.4, 0.45),
    rudder: clamp(err * 0.4, -0.5, 0.5),
    throttleUp: plane.speed < 52, throttleDown: plane.speed > 66,
  };
}
