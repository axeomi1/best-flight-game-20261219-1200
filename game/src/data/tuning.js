// Global flight and economy tuning. One place, real numbers.
export const TUNE = {
  gravity: 22,            // m/s^2, slightly kind
  cruiseSpeed: 58,        // m/s at full throttle, level
  stallSpeed: 24,         // m/s indicated where lift gives up
  maxPitch: 0.62,         // rad
  maxRoll: 1.05,          // rad
  pitchRate: 0.85,        // rad/s at full stick
  rollRate: 1.7,          // rad/s
  yawFromRoll: 0.62,      // heading change per rad of bank per second
  dragBase: 0.0065,
  liftCoef: 0.0066,
  fuelBurn: 0.55,         // litres per second at full throttle
  ringRadius: 26,         // metres, generous gate
  worldScale: 1,
  viewDistance: 2600,
  terrainStep: 90,
  terrainCells: 30,
};
export const TITLE = 'WINDMAIL — bush-pilot mail runs: 12 routes, 48 beacon rings, 4 modes, stall-and-glide flight, weather fronts, cargo economy';
