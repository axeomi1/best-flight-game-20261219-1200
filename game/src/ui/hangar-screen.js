// Hangar: six upgrade tracks, refuel and repair, plane stats in plain words.
import { panel, button, text } from './panel.js';
import { UPGRADES, upgradeLevel } from '../data/upgrades.js';
import { refuelCost, repairCost } from '../sim/economy.js';
import { PLANE } from '../data/plane-specs.js';
export function drawHangar(ctx, w, h, save, stats) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,18,28,0.55)';
  ctx.fillRect(0, 0, w, h);
  const pw = Math.min(1020, w - 80), ph = h - 110;
  const x = w / 2 - pw / 2, y = 42;
  panel(ctx, x, y, pw, ph, `Hangar — ${PLANE.name}`);
  text(ctx, `Credits ${save.credits}`, x + pw - 24, y + 38, 16, '#ffe9a8', 'right', 700);
  text(ctx, `Cruise ${Math.round(stats.cruise * 1.94)} kt · Stall ${stats.stall.toFixed(1)} m/s · Tank ${stats.fuelCap} L · Hull ${stats.hullCap}`,
       x + 24, y + 66, 14.5, 'rgba(255,255,255,0.88)', 'left', 600);
  const cols = 2, cw = (pw - 48 - 14) / cols, ch = 104;
  const hits = [];
  UPGRADES.forEach((u, i) => {
    const cx = x + 24 + (i % cols) * (cw + 14);
    const cy = y + 84 + Math.floor(i / cols) * (ch + 12);
    const lvl = upgradeLevel(save, u.id);
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    ctx.beginPath(); ctx.roundRect(cx, cy, cw, ch, 11); ctx.fill();
    text(ctx, `${u.icon} ${u.name}`, cx + 16, cy + 30, 17, '#fff', 'left', 700);
    text(ctx, '●'.repeat(lvl) + '○'.repeat(3 - lvl), cx + cw - 16, cy + 30, 15, '#ffd873', 'right', 700);
    if (lvl < 3) {
      const next = u.levels[lvl];
      text(ctx, next.label, cx + 16, cy + 56, 14.5, '#ffe9a8', 'left', 600);
      text(ctx, next.desc, cx + 16, cy + 78, 13.5, 'rgba(255,255,255,0.8)', 'left', 500);
      const bw = 118;
      const afford = save.credits >= next.cost;
      button(ctx, cx + cw - bw - 14, cy + ch - 46, bw, 34, `${next.cost} cr`, { disabled: !afford, primary: afford });
      if (afford) hits.push({ id: 'buy:' + u.id, x: cx + cw - bw - 14, y: cy + ch - 46, w: bw, h: 34 });
    } else {
      text(ctx, 'Fully fitted. She hums.', cx + 16, cy + 60, 14.5, '#8fe3a0', 'left', 600);
    }
  });
  const fy = y + ph - 58;
  const fuelHit = { id: 'fuel', x: x + 24, y: fy, w: 230, h: 40 };
  button(ctx, fuelHit.x, fy, fuelHit.w, 40, `⛽ Refuel (${refuelCost(save, stats)} cr)`);
  const repHit = { id: 'repair', x: x + 268, y: fy, w: 230, h: 40 };
  button(ctx, repHit.x, fy, repHit.w, 40, `🛠 Repair (${repairCost(save, stats)} cr)`);
  const backHit = { id: 'back', x: x + pw - 214, y: fy, w: 190, h: 40 };
  button(ctx, backHit.x, fy, backHit.w, 40, '← Routes', { primary: true });
  ctx.restore();
  return { hits, fuelHit, repHit, backHit };
}
