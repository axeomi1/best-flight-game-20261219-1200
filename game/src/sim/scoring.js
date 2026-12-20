// Route scoring: rings, time vs par, landing quality, cargo care -> stars and pay.
export function scoreRoute(route, run) {
  const ringPts = run.rings * 100;
  const timeBonus = Math.max(0, Math.round((route.par - run.time) * 2));
  const landingPts = run.landed ? Math.max(0, 120 - Math.round(run.touchSink * 26)) : 0;
  const carePts = Math.round((1 - run.cargoDamage) * 80);
  const hullPts = Math.round(run.hullFrac * 60);
  const total = ringPts + timeBonus + landingPts + carePts + hullPts;
  const stars = !run.landed ? 0 : total >= 640 ? 3 : total >= 470 ? 2 : total >= 300 ? 1 : 0;
  const pay = run.landed ? Math.round(route.pay * (0.55 + 0.15 * stars) + ringPts * 0.2) : Math.round(ringPts * 0.15);
  return { ringPts, timeBonus, landingPts, carePts, hullPts, total, stars, pay };
}
export function gradeWord(stars) {
  return ['Undelivered', 'Delivered', 'Smartly flown', 'Postmaster standard'][stars] || 'Delivered';
}
