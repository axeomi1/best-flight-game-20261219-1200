// Biome palettes: sky, fog, terrain ramp, water, accent. Clean, readable colour.
// stars: 0-1 starfield strength; lit windows and moonlight follow it.
export const BIOMES = {
  coast:  { skyTop: '#3d7ac2', skyBot: '#cfe8f4', fog: '#cfe0ea', sun: '#fff3cf', stars: 0,
            low: '#7fae5c', mid: '#5d8a4c', high: '#8a8f7a', peak: '#e8e6da', water: '#2e7fa8', sand: '#e3d29b' },
  canyon: { skyTop: '#4a86c4', skyBot: '#f2ddba', fog: '#ecd9b8', sun: '#fff0c0', stars: 0,
            low: '#c98d54', mid: '#b06a3c', high: '#8c4f30', peak: '#e0b184', water: '#3f8f96', sand: '#e8c98f' },
  alpine: { skyTop: '#3565a8', skyBot: '#d9ecf7', fog: '#d5e4ee', sun: '#ffffff', stars: 0,
            low: '#5f7f5e', mid: '#4c6a58', high: '#7d8b8d', peak: '#f4f8fb', water: '#35779e', sand: '#cfd6cf' },
  jungle: { skyTop: '#3f8f9e', skyBot: '#d8f0dc', fog: '#c4e2cc', sun: '#fff6cf', stars: 0,
            low: '#4d9455', mid: '#357544', high: '#2a5d3a', peak: '#9db98a', water: '#2b8a7a', sand: '#e6d8a3' },
  dusk:   { skyTop: '#3a3f6e', skyBot: '#f0a56b', fog: '#d9a37e', sun: '#ffd9a0', stars: 0.45,
            low: '#6d7a52', mid: '#55663f', high: '#6e5a4a', peak: '#e8c9a8', water: '#3c5f7e', sand: '#e0bd8d' },
  night:  { skyTop: '#0b1428', skyBot: '#24365a', fog: '#26334d', sun: '#e8eefc', stars: 1,
            low: '#33503e', mid: '#27402f', high: '#3d4a52', peak: '#c9d4e2', water: '#1d3d5c', sand: '#8d94a0' },
  desert: { skyTop: '#5b97cf', skyBot: '#f6e3bb', fog: '#eedcae', sun: '#fff3c4', stars: 0,
            low: '#dcb878', mid: '#cda35e', high: '#b08248', peak: '#f0dcae', water: '#4b9aa4', sand: '#eed49c' },
  storm:  { skyTop: '#2e3a49', skyBot: '#7e93a6', fog: '#8b9dab', sun: '#e6edf2', stars: 0,
            low: '#5d7a58', mid: '#47624a', high: '#5a6668', peak: '#d3dde2', water: '#33586e', sand: '#b9b49b' },
};
export function mixHex(a, b, t) {
  const pa = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16));
  const c = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}
