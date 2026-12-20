// Campaign rules: deliver, get paid, unlock the next strip.
export function campaignFinish(save, route, score) {
  if (score.stars > 0) {
    save.deliveries += 1;
    const idx = Number(route.id.slice(1));
    save.unlocked = Math.max(save.unlocked, Math.min(12, idx + 1));
  }
  save.stars[route.id] = Math.max(save.stars[route.id] || 0, score.stars);
  save.best[route.id] = Math.max(save.best[route.id] || 0, score.total);
  save.credits += score.pay;
}
