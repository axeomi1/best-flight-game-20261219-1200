// Glide maths for deadstick moments: how far the strip can be.
export function glideRange(agl, speed) {
  const ratio = 9.5; // the Postcard glides about 9.5:1 clean
  return agl * ratio * Math.min(1.15, speed / 46);
}
export function canReach(agl, speed, distance) {
  return glideRange(agl, speed) > distance * 1.08;
}
