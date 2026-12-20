// Routes 1-4: the gentle school runs. Each route: 4 beacon rings then the strip.
export const ROUTES_A = [
  { id: 'r01', name: 'First Post', from: 'Pell Bay', to: 'Gullrest', biome: 'coast', seed: 1101,
    weather: 'clear', cargo: 'mail', pay: 120, par: 150, amp: 60, sea: 0,
    blurb: 'Morning letters over a calm bay. Learn the rings, mind the gulls.' },
  { id: 'r02', name: 'Orchard Run', from: 'Gullrest', to: 'Marrow Farm', biome: 'coast', seed: 1207,
    weather: 'breeze', cargo: 'seed', pay: 150, par: 165, amp: 90, sea: -4,
    blurb: 'Seed sacks for the orchard strip. A crosswind off the headland.' },
  { id: 'r03', name: 'Canyon Post', from: 'Marrow Farm', to: 'Redgate', biome: 'canyon', seed: 1313,
    weather: 'clear', cargo: 'mail', pay: 210, par: 180, amp: 210, sea: -30,
    blurb: 'Thread the red canyon. The rings sit low; so should you.' },
  { id: 'r04', name: 'Ferry of Letters', from: 'Redgate', to: 'Isla Verda', biome: 'jungle', seed: 1429,
    weather: 'rain', cargo: 'medicine', pay: 260, par: 195, amp: 130, sea: 0,
    blurb: 'Medicine for the island clinic, through warm rain.' },
];
