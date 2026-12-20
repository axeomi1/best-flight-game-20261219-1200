// Shared menu panel drawing: soft card, title, buttons with hover.
import { mouse, hit } from '../input/mouse.js';
export function panel(ctx, x, y, w, h, title) {
  ctx.save();
  ctx.fillStyle = 'rgba(14,22,32,0.82)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1.4; ctx.stroke();
  if (title) {
    ctx.fillStyle = '#ffd873'; ctx.textAlign = 'left';
    ctx.font = '700 21px system-ui, sans-serif';
    ctx.fillText(title, x + 24, y + 38);
  }
  ctx.restore();
}
export function button(ctx, x, y, w, h, label, opts = {}) {
  const hover = hit(x, y, w, h) && !opts.disabled;
  ctx.save();
  ctx.fillStyle = opts.disabled ? 'rgba(70,80,92,0.55)'
    : opts.primary ? (hover ? '#e8a83c' : '#d99a2b')
    : hover ? 'rgba(255,255,255,0.24)' : 'rgba(255,255,255,0.13)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill();
  ctx.fillStyle = opts.disabled ? 'rgba(255,255,255,0.45)' : opts.primary ? '#241a08' : '#fff';
  ctx.font = `700 ${opts.font || 16}px system-ui, sans-serif`;
  ctx.textAlign = opts.align || 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, opts.align === 'left' ? x + 16 : x + w / 2, y + h / 2 + 1);
  ctx.restore();
  return hover;
}
export function text(ctx, str, x, y, size = 15, colour = '#fff', align = 'left', weight = 500) {
  ctx.save();
  ctx.fillStyle = colour; ctx.textAlign = align;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.fillText(str, x, y);
  ctx.restore();
}
export { mouse };
