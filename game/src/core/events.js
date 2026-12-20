// Tiny event bus: sim emits, ui/fx listen. Keeps modules single-purpose.
const listeners = new Map();
export function on(name, fn) {
  if (!listeners.has(name)) listeners.set(name, []);
  listeners.get(name).push(fn);
}
export function emit(name, payload) {
  const list = listeners.get(name);
  if (list) for (const fn of list) fn(payload);
}
export function clearEvents() { listeners.clear(); }
