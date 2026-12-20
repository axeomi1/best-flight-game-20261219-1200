// Small 3D math helpers for the chase-camera renderer.
export const clamp = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const TAU = Math.PI * 2;
export function wrapAngle(a) { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; }
export function dist2d(ax, az, bx, bz) { const dx = ax - bx, dz = az - bz; return Math.hypot(dx, dz); }
export function headingTo(ax, az, bx, bz) { return Math.atan2(bx - ax, bz - az); }
export function smoothstep(a, b, x) { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
export function fmt(n, d = 0) { return n.toFixed(d); }
export function pad3(n) { return String(Math.round(((n % 360) + 360) % 360)).padStart(3, '0'); }
