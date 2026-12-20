// Touch halves: left/right bank, upper/lower pitch, two-finger throttle.
export const touch = { roll: 0, pitch: 0, throttleUp: false };
export function initTouch(canvas) {
  const update = e => {
    touch.roll = 0; touch.pitch = 0; touch.throttleUp = e.touches.length >= 2;
    for (const t of e.touches) {
      const r = canvas.getBoundingClientRect();
      const nx = (t.clientX - r.left) / r.width, ny = (t.clientY - r.top) / r.height;
      touch.roll += (nx - 0.5) * 1.6;
      touch.pitch += (ny - 0.5) * 1.4;
    }
  };
  canvas.addEventListener('touchstart', update, { passive: true });
  canvas.addEventListener('touchmove', update, { passive: true });
  canvas.addEventListener('touchend', () => { touch.roll = 0; touch.pitch = 0; touch.throttleUp = false; });
}
