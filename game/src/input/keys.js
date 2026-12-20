// Keyboard stick: arrows/WASD pitch and roll, Shift/Ctrl throttle, Q/E rudder.
const down = new Set();
let pressed = new Set();
export function initKeys() {
  addEventListener('keydown', e => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    if (!e.repeat) pressed.add(e.code);
    down.add(e.code);
  });
  addEventListener('keyup', e => down.delete(e.code));
  addEventListener('blur', () => down.clear());
}
export function stickInput(mouse) {
  const pitch = (down.has('ArrowDown') || down.has('KeyS') ? 1 : 0)
              - (down.has('ArrowUp') || down.has('KeyW') ? 1 : 0) + (mouse ? mouse.pitch : 0);
  const roll = (down.has('ArrowRight') || down.has('KeyD') ? 1 : 0)
             - (down.has('ArrowLeft') || down.has('KeyA') ? 1 : 0) + (mouse ? mouse.roll : 0);
  return {
    pitch: Math.max(-1, Math.min(1, pitch)),
    roll: Math.max(-1, Math.min(1, roll)),
    rudder: (down.has('KeyE') ? 1 : 0) - (down.has('KeyQ') ? 1 : 0),
    throttleUp: down.has('ShiftLeft') || down.has('ShiftRight') || down.has('KeyR'),
    throttleDown: down.has('ControlLeft') || down.has('KeyF'),
  };
}
export function wasPressed(code) {
  const hit = pressed.has(code);
  if (hit) pressed.delete(code);
  return hit;
}
export function endFrameKeys() { pressed = new Set(); }
