// Cargo kinds change how a route is scored, not just what it pays.
export const CARGO = {
  mail:      { label: 'Mail sacks', icon: '✉', weight: 40, fragile: 0.2,
               note: 'Light and forgiving. The bread and butter.' },
  seed:      { label: 'Seed sacks', icon: '🌱', weight: 90, fragile: 0.3,
               note: 'Heavier climb, slower stall margin.' },
  medicine:  { label: 'Medicine crate', icon: '✚', weight: 55, fragile: 0.9,
               note: 'Hard knocks spoil it. Land like you mean it.' },
  parts:     { label: 'Engine parts', icon: '⚙', weight: 140, fragile: 0.5,
               note: 'Iron in the back. Watch the climb rate.' },
  passenger: { label: 'Passenger', icon: '☺', weight: 75, fragile: 1.0,
               note: 'Comfort is scored: gentle banks, softer touchdown.' },
};
export function cargoEffect(kind) {
  const c = CARGO[kind] || CARGO.mail;
  return { stallAdd: c.weight / 60, climbMul: 1 - c.weight / 900, fragile: c.fragile };
}
