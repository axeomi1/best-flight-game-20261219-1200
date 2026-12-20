// Free flight: pick any sky, no contract. Esc returns to the map.
export const FREE_SKIES = ['coast', 'canyon', 'alpine', 'jungle', 'dusk', 'night', 'desert'];
export function freeRoute(biome, seed) {
  return { id: 'free', name: 'Free Flight', from: '—', to: '—', biome, seed,
           weather: biome === 'night' ? 'clear' : 'breeze', cargo: 'mail',
           pay: 0, par: 9999, amp: biome === 'alpine' ? 320 : 150, sea: biome === 'canyon' ? -30 : 0,
           blurb: 'No cargo, no clock.' };
}
