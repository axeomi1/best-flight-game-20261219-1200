// Title over the live demo flight: name, spec line, four mode cards.
import { panel, button, text } from './panel.js';
import { MODES } from '../modes/registry.js';
import { TITLE } from '../data/tuning.js';
import { drawBadgeShelf } from './badges-line.js';
export function drawTitle(ctx, w, h, save) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,18,28,0.34)';
  ctx.fillRect(0, 0, w, h);
  text(ctx, 'WINDMAIL', w / 2, 118, 64, '#ffffff', 'center', 800);
  text(ctx, 'bush-pilot mail runs over coast, canyon and snowline', w / 2, 152, 19, '#ffe9a8', 'center', 600);
  text(ctx, '12 routes · 48 beacon rings · 4 modes · stall-and-glide flight · weather fronts · cargo economy',
       w / 2, 182, 15.5, 'rgba(255,255,255,0.92)', 'center', 600);
  const cw = 252, gap = 18, total = cw * 4 + gap * 3;
  const x0 = w / 2 - total / 2, y = h - 252;
  const hits = [];
  MODES.forEach((m, i) => {
    const x = x0 + i * (cw + gap);
    panel(ctx, x, y, cw, 148, null);
    text(ctx, m.icon, x + 24, y + 48, 30, '#ffd873', 'left', 700);
    text(ctx, m.name, x + 24, y + 84, 21, '#fff', 'left', 700);
    wrap(ctx, m.desc, x + 24, y + 108, cw - 44, 19, 14, 'rgba(255,255,255,0.85)');
    hits.push({ id: m.id, x, y, w: cw, h: 148 });
  });
  text(ctx, `Credits ${save.credits} · Deliveries ${save.deliveries} · Badges ${save.badges.length}/12`,
       w / 2, y - 26, 15, '#ffffff', 'center', 600);
  drawBadgeShelf(ctx, w, h - 88, save);
  text(ctx, 'Arrows / WASD fly · Shift throttle · Q/E rudder · Esc menu · M mute',
       w / 2, h - 40, 14.5, 'rgba(255,255,255,0.9)', 'center', 500);
  ctx.restore();
  return hits;
}
export function wrap(ctx, str, x, y, maxW, lh, size, colour) {
  ctx.save();
  ctx.font = `500 ${size}px system-ui, sans-serif`;
  ctx.fillStyle = colour; ctx.textAlign = 'left';
  const words = str.split(' ');
  let line = '', yy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, yy); line = word; yy += lh; }
    else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
  ctx.restore();
}
export { TITLE };
