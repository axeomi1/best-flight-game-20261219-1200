// Frame-time smoothing so physics stays stable on slow displays.
export function makeStepper(maxStep = 1 / 30) {
  let acc = 0;
  return function steps(dt) {
    acc += Math.min(dt, 0.1);
    const out = [];
    while (acc >= maxStep) { out.push(maxStep); acc -= maxStep; }
    if (acc > 0.001) { out.push(acc); acc = 0; }
    return out.length ? out : [Math.min(dt, maxStep)];
  };
}
