// Persistent pilot record: credits, unlocks, stars, badges, totals.
import { loadSave, writeSave } from '../core/storage.js';
export function freshSave() {
  return { credits: 350, fuel: 120, hull: 100, unlocked: 1, stars: {}, best: {},
           upgrades: {}, badges: [], totalTime: 0, deliveries: 0, muted: false };
}
export function getSave() {
  const s = loadSave();
  if (s && typeof s.credits === 'number') return Object.assign(freshSave(), s);
  return freshSave();
}
export function putSave(save) { writeSave(save); }
export function awardBadges(save, earned) {
  const fresh = [];
  for (const id of earned) if (!save.badges.includes(id)) { save.badges.push(id); fresh.push(id); }
  return fresh;
}
