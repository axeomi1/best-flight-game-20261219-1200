// Small transient messages low on the screen, never over the plane.
let current = null;
export function toast(text, seconds = 2.4) { current = { text, until: performance.now() / 1000 + seconds }; }
export function drawToast(ctx, w, h) {
  if (!current) return;
  const now = performance.now() / 1000;
  if (now > current.until) { current = null; return; }
  ctx.save();
  ctx.font = '600 16px system-ui, sans-serif';
  const tw = ctx.measureText(current.text).width + 36;
  ctx.globalAlpha = Math.min(1, (current.until - now) * 2);
  ctx.fillStyle = 'rgba(16,24,34,0.78)';
  ctx.beginPath(); ctx.roundRect(w / 2 - tw / 2, h - 168, tw, 36, 10); ctx.fill();
  ctx.fillStyle = '#ffe9a8'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(current.text, w / 2, h - 149);
  ctx.restore();
}
