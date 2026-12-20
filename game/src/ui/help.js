// Pause / help card: controls and the three rules that keep mail dry.
import { panel, button, text } from './panel.js';
export function drawHelp(ctx, w, h) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,18,28,0.5)';
  ctx.fillRect(0, 0, w, h);
  const pw = 620, ph = 420, x = w / 2 - pw / 2, y = h / 2 - ph / 2;
  panel(ctx, x, y, pw, ph, 'Flying the Postcard');
  const lines = [
    ['↑ ↓ / W S', 'Pitch — pull to climb, push to dive'],
    ['← → / A D', 'Bank — the turn follows the bank'],
    ['Shift / Ctrl', 'Throttle up / down (R / F also work)'],
    ['Q / E', 'Rudder trim'],
    ['Mouse hold', 'Soft stick toward the pointer'],
    ['Esc', 'Pause · M mute'],
    ['', ''],
    ['Rule one', 'Speed is lift. Below stall speed she drops her nose.'],
    ['Rule two', 'Thread the gold ring, then land on the far strip.'],
    ['Rule three', 'Fuel and hull are money. The hangar sells both back.'],
  ];
  lines.forEach(([k, v], i) => {
    const ly = y + 82 + i * 31;
    text(ctx, k, x + 36, ly, 15, '#ffd873', 'left', 700);
    text(ctx, v, x + 190, ly, 15, '#fff', 'left', 500);
  });
  const hit = { id: 'resume', x: w / 2 - 110, y: y + ph - 62, w: 220, h: 42 };
  button(ctx, hit.x, hit.y, hit.w, 42, 'Resume flight', { primary: true });
  ctx.restore();
  return hit;
}
