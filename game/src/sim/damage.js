// Ground contact: gentle arrival, firm arrival, or a bent aeroplane.
export function groundContact(plane, groundY) {
  const agl = plane.y - groundY;
  if (agl > 3.2) return null;
  const sink = -plane.vspeed;
  const bank = Math.abs(plane.roll);
  if (sink > 7.5 || bank > 0.75 || plane.speed > 62) {
    return { kind: 'crash', sink, damage: 55 + sink * 6 };
  }
  if (sink > 3.4 || bank > 0.42) return { kind: 'firm', sink, damage: 8 + sink * 3 };
  return { kind: 'gentle', sink, damage: Math.max(0, sink - 1) * 1.5 };
}
export function cargoHurt(contact, fragile) {
  if (!contact) return 0;
  if (contact.kind === 'crash') return 1;
  return Math.min(0.85, Math.max(0, contact.sink - 1.2) * 0.16 * fragile);
}
