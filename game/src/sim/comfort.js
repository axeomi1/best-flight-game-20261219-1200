// Passenger comfort: banks, G and sink all spend it; smooth flying keeps it.
export function newComfort() { return { value: 100 }; }
export function stepComfort(c, plane, dt, stalled) {
  let drain = 0;
  drain += Math.max(0, Math.abs(plane.roll) - 0.45) * 14;
  drain += Math.max(0, Math.abs(plane.vspeed) - 7) * 1.4;
  if (stalled) drain += 22;
  c.value = Math.max(0, Math.min(100, c.value - drain * dt + (drain === 0 ? dt * 1.2 : 0)));
  return c.value;
}
