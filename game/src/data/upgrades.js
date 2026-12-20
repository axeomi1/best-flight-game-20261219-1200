// Hangar upgrades: six tracks, three levels each, bought with route pay.
export const UPGRADES = [
  { id: 'engine', name: 'Engine', icon: '⚙', levels: [
    { cost: 300, label: 'Rebored cylinders', desc: '+8% thrust' },
    { cost: 700, label: 'Turbo kit', desc: '+16% thrust, better climb' },
    { cost: 1400, label: 'Race-tuned radial', desc: '+26% thrust' } ] },
  { id: 'wings', name: 'Wings', icon: '🪽', levels: [
    { cost: 250, label: 'Fresh fabric', desc: 'Stall 1 m/s slower' },
    { cost: 600, label: 'Slotted flaps', desc: 'Stall 2 m/s slower, kinder break' },
    { cost: 1200, label: 'Long-span wing', desc: 'Stall 3.5 m/s slower, floats' } ] },
  { id: 'tank', name: 'Fuel tank', icon: '⛽', levels: [
    { cost: 200, label: 'Belly tank', desc: '+40 L fuel' },
    { cost: 500, label: 'Wing tanks', desc: '+90 L fuel' },
    { cost: 1000, label: 'Ferry tank', desc: '+150 L, sip at cruise' } ] },
  { id: 'hull', name: 'Hull', icon: '🛡', levels: [
    { cost: 250, label: 'Patched longerons', desc: '+25 hull' },
    { cost: 600, label: 'Steel gear legs', desc: '+55 hull, firmer landings' },
    { cost: 1200, label: 'Armoured belly', desc: '+100 hull' } ] },
  { id: 'prop', name: 'Propeller', icon: '✦', levels: [
    { cost: 300, label: 'Carved walnut prop', desc: '+5% cruise' },
    { cost: 700, label: 'Variable pitch', desc: '+10% cruise, quieter' },
    { cost: 1400, label: 'Carbon scimitar', desc: '+16% cruise' } ] },
  { id: 'glass', name: 'Instruments', icon: '◎', levels: [
    { cost: 200, label: 'Gyro compass', desc: 'Steadier heading tape' },
    { cost: 500, label: 'Radio altimeter', desc: 'Ground warning earlier' },
    { cost: 1000, label: 'Beacon receiver', desc: 'Rings call from further' } ] },
];
export function upgradeLevel(save, id) { return (save.upgrades && save.upgrades[id]) || 0; }
