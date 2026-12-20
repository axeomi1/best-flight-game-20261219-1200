// Route ledger: twelve contracts with stars, weather and cargo at a glance.
import { panel, button, text } from './panel.js';
import { wrap } from './title-screen.js';
import { ROUTES } from '../data/routes-index.js';
import { CARGO } from '../data/cargo.js';
import { WEATHER } from '../data/weather-types.js';
export function drawRoutes(ctx, w, h, save, mode) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,18,28,0.55)';
  ctx.fillRect(0, 0, w, h);
  const pw = Math.min(1060, w - 80), ph = h - 110;
  const x = w / 2 - pw / 2, y = 42;
  panel(ctx, x, y, pw, ph, mode === 'race' ? 'Ring Race — pick a course' : 'Mail Routes — the ledger');
  text(ctx, `Credits ${save.credits} · Fuel ${Math.round(save.fuel)} L · Hull ${Math.round(save.hull)}`,
       x + pw - 24, y + 38, 15, '#ffe9a8', 'right', 700);
  const cols = 3, cw = (pw - 48 - (cols - 1) * 14) / cols, ch = (ph - 150) / 4;
  const hits = [];
  ROUTES.forEach((r, i) => {
    const cx = x + 24 + (i % cols) * (cw + 14);
    const cy = y + 58 + Math.floor(i / cols) * (ch + 10);
    const locked = mode === 'campaign' && i + 1 > save.unlocked;
    const stars = save.stars[r.id] || 0;
    ctx.fillStyle = locked ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.11)';
    ctx.beginPath(); ctx.roundRect(cx, cy, cw, ch, 11); ctx.fill();
    text(ctx, `${i + 1}. ${r.name}`, cx + 14, cy + 26, 16.5, locked ? 'rgba(255,255,255,0.45)' : '#fff', 'left', 700);
    text(ctx, '★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars), cx + cw - 14, cy + 26, 15, '#ffd873', 'right', 700);
    text(ctx, `${r.from} → ${r.to}`, cx + 14, cy + 47, 13, 'rgba(255,255,255,0.8)', 'left', 500);
    text(ctx, `${CARGO[r.cargo].icon} ${CARGO[r.cargo].label} · ${WEATHER[r.weather].label} · ${r.pay} cr`,
         cx + 14, cy + 66, 12.5, 'rgba(255,255,255,0.72)', 'left', 500);
    if (!locked) hits.push({ id: r.id, x: cx, y: cy, w: cw, h: ch });
    else text(ctx, '🔒 deliver the route before', cx + 14, cy + ch - 12, 12, 'rgba(255,255,255,0.45)');
  });
  const hangarHit = { id: 'hangar', x: x + 24, y: y + ph - 58, w: 190, h: 40 };
  button(ctx, hangarHit.x, hangarHit.y, hangarHit.w, hangarHit.h, '🔧 Hangar & fuel');
  const backHit = { id: 'back', x: x + pw - 214, y: y + ph - 58, w: 190, h: 40 };
  button(ctx, backHit.x, backHit.y, backHit.w, backHit.h, '← Title');
  ctx.restore();
  return { hits, hangarHit, backHit };
}
export { wrap };
