// Results ledger: stars, the score lines, pay, and any new badges.
import { panel, button, text } from './panel.js';
import { gradeWord } from '../sim/scoring.js';
import { BADGES } from '../data/badges.js';
export function drawResults(ctx, w, h, route, run, score, newBadges) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,18,28,0.45)';
  ctx.fillRect(0, 0, w, h);
  const pw = 560, ph = 470, x = w / 2 - pw / 2, y = h / 2 - ph / 2;
  panel(ctx, x, y, pw, ph, `${route.name} — ${gradeWord(score.stars)}`);
  text(ctx, '★'.repeat(score.stars) + '☆'.repeat(3 - score.stars),
       w / 2, y + 92, 44, '#ffd873', 'center', 800);
  const lines = [
    ['Beacon rings', `${run.rings}/4`, score.ringPts],
    ['Time vs par', `${Math.floor(run.time / 60)}:${String(Math.floor(run.time % 60)).padStart(2, '0')} / ${route.par}s`, score.timeBonus],
    ['Landing', run.landed ? `${run.touchSink.toFixed(1)} m/s sink` : 'not landed', score.landingPts],
    ['Cargo care', `${Math.round((1 - run.cargoDamage) * 100)}% intact`, score.carePts],
    ['Hull remaining', `${Math.round(run.hullFrac * 100)}%`, score.hullPts],
  ];
  lines.forEach(([label, val, pts], i) => {
    const ly = y + 142 + i * 38;
    text(ctx, label, x + 36, ly, 16, '#fff', 'left', 600);
    text(ctx, val, x + pw - 130, ly, 15, 'rgba(255,255,255,0.8)', 'right', 500);
    text(ctx, `+${pts}`, x + pw - 36, ly, 16, '#ffe9a8', 'right', 700);
  });
  text(ctx, `Pay ${score.pay} credits`, w / 2, y + 352, 21, '#8fe3a0', 'center', 800);
  if (newBadges.length) {
    const names = newBadges.map(id => (BADGES.find(b => b.id === id) || {}).name || id).join(' · ');
    text(ctx, `🏅 New badge: ${names}`, w / 2, y + 384, 15, '#ffd873', 'center', 700);
  }
  const againHit = { id: 'again', x: x + 36, y: y + ph - 62, w: 220, h: 42 };
  button(ctx, againHit.x, againHit.y, againHit.w, 42, '↻ Fly again');
  const mapHit = { id: 'map', x: x + pw - 256, y: y + ph - 62, w: 220, h: 42 };
  button(ctx, mapHit.x, mapHit.y, mapHit.w, 42, 'Route ledger →', { primary: true });
  ctx.restore();
  return { againHit, mapHit };
}
