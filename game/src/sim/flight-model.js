// Arcade-but-honest flight model: lift, stall break, energy trade, ground roll.
import { clamp, wrapAngle } from '../core/math3d.js';
import { TUNE } from '../data/tuning.js';
export function newPlaneState() {
  return { x: 0, y: 74, z: -420, heading: 0, pitch: 0.02, roll: 0,
           speed: 42, throttle: 0.72, vspeed: 0, airborne: true, prop: 0 };
}
export function stepFlight(p, input, dt, stats, cargo, wind) {
  const stallSpeed = stats.stall + cargo.stallAdd;
  // Stick: pitch and roll chase the input, with speed-scaled authority.
  const authority = clamp(p.speed / 40, 0.35, 1.15);
  p.pitch += (input.pitch * TUNE.maxPitch - p.pitch) * Math.min(1, dt * 2.6 * authority);
  p.roll += (input.roll * TUNE.maxRoll - p.roll) * Math.min(1, dt * 3.2 * authority);
  if (input.throttleUp) p.throttle = clamp(p.throttle + dt * 0.55, 0, 1);
  if (input.throttleDown) p.throttle = clamp(p.throttle - dt * 0.55, 0, 1);
  // Heading follows bank; rudder trims it.
  p.heading = wrapAngle(p.heading + Math.sin(p.roll) * TUNE.yawFromRoll * dt * clamp(p.speed / 45, 0.4, 1.2)
                        + input.rudder * 0.35 * dt);
  // Energy: thrust, drag, and gravity along the flight path.
  const thrust = p.throttle * stats.thrust * 26;
  const drag = TUNE.dragBase * p.speed * p.speed + Math.abs(p.roll) * 2.2;
  const gravAlong = Math.sin(p.pitch) * TUNE.gravity;
  p.speed = clamp(p.speed + (thrust - drag - gravAlong) * dt, 0, stats.cruise * 1.45);
  // Lift vs weight decides vertical speed; below stall the nose drops and she sinks.
  const lift = TUNE.liftCoef * p.speed * p.speed * Math.cos(p.roll) * (1 + p.pitch * 0.9);
  const stalled = p.speed < stallSpeed && p.airborne;
  let targetV = Math.sin(p.pitch) * p.speed * 0.82 + (lift - TUNE.gravity) * 0.55;
  if (stalled) {
    targetV = -9 - (stallSpeed - p.speed) * 0.8;
    p.pitch += (-0.34 - p.pitch) * Math.min(1, dt * 1.8); // nose drops, as it should
  }
  p.vspeed += (targetV - p.vspeed) * Math.min(1, dt * 2.2);
  // Integrate position; wind pushes the airframe, not the heading.
  const fx = Math.sin(p.heading), fz = Math.cos(p.heading);
  p.x += (fx * p.speed + wind.x) * dt;
  p.z += (fz * p.speed + wind.z) * dt;
  p.y += (p.vspeed + wind.lift) * dt;
  p.prop += dt * (4 + p.throttle * 46);
  return { stalled, stallSpeed };
}
