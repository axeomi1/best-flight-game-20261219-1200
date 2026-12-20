// Which badges a finished run earns, given the pilot record.
export function earnedBadges(route, run, score, save) {
  const out = [];
  if (score.stars > 0) out.push('first-post');
  if (run.rings === 4) out.push('ring-keeper');
  if (run.landed && run.touchSink < 1) out.push('greased');
  if (run.landed && run.fuelAtLand <= 0.5) out.push('deadstick');
  if (score.stars > 0 && route.weather === 'storm') out.push('storm-rider');
  if (score.stars > 0 && route.id === 'r08') out.push('night-owl');
  if (route.cargo === 'passenger' && run.comfort > 90 && run.landed) out.push('gentle');
  if (Object.keys(save.stars).filter(k => save.stars[k] > 0).length >= 12) out.push('full-ledger');
  if (score.stars === 3) out.push('gold-wings');
  if (save.totalTime >= 1800) out.push('marathon');
  if (save.credits >= 2000) out.push('rich');
  if (run.landed && run.hullFrac >= 0.999) out.push('unbroken');
  return out;
}
