// Mouse as a soft stick while held; clicks drive menus through hit regions.
export const mouse = { x: 0, y: 0, held: false, clicked: false, pitch: 0, roll: 0 };
export function initMouse(canvas) {
  canvas.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
    mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
    if (mouse.held) {
      mouse.roll = Math.max(-1, Math.min(1, (mouse.x / canvas.width - 0.5) * 2.4));
      mouse.pitch = Math.max(-1, Math.min(1, (mouse.y / canvas.height - 0.5) * 2.2));
    }
  });
  canvas.addEventListener('pointerdown', e => { mouse.held = true; mouse.clicked = true; });
  addEventListener('pointerup', () => { mouse.held = false; mouse.pitch = 0; mouse.roll = 0; });
}
export function consumeClick() { const c = mouse.clicked; mouse.clicked = false; return c; }
export function hit(x, y, w, h) {
  return mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h;
}
