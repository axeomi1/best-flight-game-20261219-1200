// Storm Survival: the front strengthens every minute; pay ticks while aloft.
import { WEATHER } from '../data/weather-types.js';
export function stormWeather(minutes) {
  const base = WEATHER.storm;
  const k = 1 + minutes * 0.16;
  return { ...base, wind: base.wind * k, gust: base.gust * k,
           vis: Math.max(650, base.vis - minutes * 70) };
}
export function stormPay(minutes, rings) {
  return Math.round(minutes * 55 + rings * 25);
}
export function stormRoute() {
  return { id: 'storm', name: 'Storm Survival', from: 'Cape Vex', to: 'Cape Vex',
           biome: 'storm', seed: 777, weather: 'storm', cargo: 'mail',
           pay: 0, par: 9999, amp: 190, sea: 0, blurb: 'Stay aloft. That is the whole contract.' };
}
