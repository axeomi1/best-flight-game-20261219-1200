// The mail plane: a high-wing bush monoplane, and how upgrades bend her numbers.
import { upgradeLevel } from './upgrades.js';
export const PLANE = {
  name: 'Kestrel M-2 "Postcard"',
  baseThrust: 1, baseStall: 24, baseFuel: 120, baseHull: 100, baseCruise: 58,
};
export function planeStats(save) {
  const eng = upgradeLevel(save, 'engine'), wing = upgradeLevel(save, 'wings');
  const tank = upgradeLevel(save, 'tank'), hull = upgradeLevel(save, 'hull');
  const prop = upgradeLevel(save, 'prop'), glass = upgradeLevel(save, 'glass');
  return {
    thrust: PLANE.baseThrust * (1 + [0, 0.08, 0.16, 0.26][eng]),
    stall: PLANE.baseStall - [0, 1, 2, 3.5][wing],
    fuelCap: PLANE.baseFuel + [0, 40, 90, 150][tank],
    hullCap: PLANE.baseHull + [0, 25, 55, 100][hull],
    cruise: PLANE.baseCruise * (1 + [0, 0.05, 0.10, 0.16][prop]),
    beaconRange: 1400 + glass * 500,
    burnMul: tank >= 3 ? 0.85 : 1,
  };
}
