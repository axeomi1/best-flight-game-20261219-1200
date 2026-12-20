// Sky gradient, sun disc and distant ridge silhouettes.
import { horizonY } from './camera.js';
export function drawSky(ctx, cam, biome, weather) {
  const hy = Math.max(-200, Math.min(cam.h + 200, horizonY(cam)));
  const g = ctx.createLinearGradient(0, 0, 0, Math.max(1, hy));
  g.addColorStop(0, biome.skyTop);
  g.addColorStop(1, biome.skyBot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, cam.w, cam.h);
  // Sun, placed off the nose-left so screenshots read warm.
  const sunX = cam.w * 0.72 - Math.sin(cam.heading) * 60;
  const sunY = Math.max(46, hy - cam.h * 0.34);
  const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 150);
  glow.addColorStop(0, biome.sun);
  glow.addColorStop(0.25, biome.sun + '55');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 160, sunY - 160, 320, 320);
  ctx.beginPath(); ctx.arc(sunX, sunY, 21, 0, Math.PI * 2);
  ctx.fillStyle = biome.sun; ctx.fill();
  if (weather.rain > 0.4) {
    ctx.fillStyle = 'rgba(70,84,98,0.35)';
    ctx.fillRect(0, 0, cam.w, cam.h * 0.3);
  }
}
