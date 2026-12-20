// Credits, fuel and repairs between routes.
export const FUEL_PRICE = 1.2;   // credits per litre
export const REPAIR_PRICE = 2.5; // credits per hull point
export function refuelCost(save, stats) {
  return Math.ceil(Math.max(0, stats.fuelCap - save.fuel) * FUEL_PRICE);
}
export function repairCost(save, stats) {
  return Math.ceil(Math.max(0, stats.hullCap - save.hull) * REPAIR_PRICE);
}
export function applyRefuel(save, stats) {
  const cost = refuelCost(save, stats);
  if (save.credits < cost) return false;
  save.credits -= cost; save.fuel = stats.fuelCap; return true;
}
export function applyRepair(save, stats) {
  const cost = repairCost(save, stats);
  if (save.credits < cost) return false;
  save.credits -= cost; save.hull = stats.hullCap; return true;
}
