// Badge shelf for the title screen footer.
import { BADGES } from '../data/badges.js';
import { text } from './panel.js';
export function drawBadgeShelf(ctx, w, y, save) {
  const startX = w / 2 - (BADGES.length * 30) / 2;
  BADGES.forEach((b, i) => {
    const earned = save.badges.includes(b.id);
    ctx.save();
    ctx.beginPath(); ctx.arc(startX + i * 30 + 12, y, 11, 0, Math.PI * 2);
    ctx.fillStyle = earned ? 'rgba(255,216,115,0.9)' : 'rgba(255,255,255,0.16)';
    ctx.fill();
    ctx.fillStyle = earned ? '#5a3d08' : 'rgba(255,255,255,0.5)';
    ctx.font = '700 11px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('★', startX + i * 30 + 12, y + 0.5);
    ctx.restore();
  });
  text(ctx, 'pilot badges', w / 2, y + 24, 11.5, 'rgba(255,255,255,0.75)', 'center', 500);
}
