// Sky gradient, sun/moon disc, starfield after dark, storm gloom.
import { horizonY } from './camera.js';
import { mulberry32 } from '../core/rng.js';
const starField = [];
{
  const rnd = mulberry32(90210);
  for (let i = 0; i < 340; i++) {
    starField.push({ u: rnd(), v: Math.pow(rnd(), 1.6), r: 0.6 + rnd() * 1.5, tw: rnd() * 6.28 });
  }
}
export function drawSky(ctx, cam, biome, weather) {
  const hy = Math.max(-200, Math.min(cam.h + 200, horizonY(cam)));
  const g = ctx.createLinearGradient(0, 0, 0, Math.max(1, hy));
  g.addColorStop(0, biome.skyTop);
  g.addColorStop(1, biome.skyBot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, cam.w, cam.h);
  if (biome.stars > 0) {
    // Stars parallax gently with heading so banking sweeps the sky.
    const shift = -Math.sin(cam.heading) * cam.w * 0.08;
    const t = performance.now() / 1000;
    for (const s of starField) {
      const x = ((s.u * cam.w + shift) % cam.w + cam.w) % cam.w;
      const y = s.v * Math.max(60, hy) * 0.92;
      const a = biome.stars * (0.35 + 0.65 * (1 - s.v)) * (0.75 + 0.25 * Math.sin(t * 1.7 + s.tw));
      ctx.fillStyle = `rgba(235,242,255,${a.toFixed(3)})`;
      ctx.beginPath(); ctx.arc(x, y, s.r, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Sun, placed off the nose-left so screenshots read warm. In a storm
  // front it is only a pale smudge behind the murk, never a clean disc.
  const sunX = cam.w * 0.72 - Math.sin(cam.heading) * 60;
  const sunY = Math.max(46, hy - cam.h * 0.34);
  const murk = weather.rain > 0.4;
  const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 150);
  glow.addColorStop(0, murk ? 'rgba(230,237,242,0.35)' : biome.sun);
  glow.addColorStop(0.25, murk ? 'rgba(230,237,242,0.12)' : biome.sun + '55');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 160, sunY - 160, 320, 320);
  if (!murk) {
    ctx.beginPath(); ctx.arc(sunX, sunY, 21, 0, Math.PI * 2);
    ctx.fillStyle = biome.sun; ctx.fill();
  }
  if (biome.stars >= 1) {
    // Crescent shadow turns the disc into a moon on night routes.
    ctx.beginPath(); ctx.arc(sunX + 11, sunY - 6, 18, 0, Math.PI * 2);
    ctx.fillStyle = biome.skyTop; ctx.globalAlpha = 0.88; ctx.fill(); ctx.globalAlpha = 1;
  }
  if (weather.rain > 0.4) {
    // Storm ceiling: dark cloud deck fading down, no hard band edge.
    const deck = ctx.createLinearGradient(0, 0, 0, cam.h * 0.46);
    deck.addColorStop(0, 'rgba(38,48,60,0.72)');
    deck.addColorStop(0.7, 'rgba(52,64,78,0.38)');
    deck.addColorStop(1, 'rgba(52,64,78,0)');
    ctx.fillStyle = deck;
    ctx.fillRect(0, 0, cam.w, cam.h * 0.46);
  }
}
