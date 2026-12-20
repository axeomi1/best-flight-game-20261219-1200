// WINDMAIL — bush-pilot mail runs. Boot, state machine, flight loop.
import { makeCamera, updateCamera } from './render/camera.js';
import { drawSky } from './render/sky.js';
import { drawTerrain } from './render/terrain.js';
import { drawClouds, drawRain } from './render/clouds.js';
import { drawPlane } from './render/plane-model.js';
import { drawRings, drawTargetMarker } from './render/rings.js';
import { drawRunway } from './render/runway.js';
import { drawProps, scatterProps } from './render/trees.js';
import { stepParticles, burst, dust, clearParticles } from './render/particles.js';
import { drawMinimap } from './render/minimap.js';
import { drawShadow } from './render/shadow.js';
import { canReach } from './sim/glide.js';
import { drawHud } from './ui/hud.js';
import { drawTitle } from './ui/title-screen.js';
import { drawRoutes } from './ui/routes-screen.js';
import { drawHangar } from './ui/hangar-screen.js';
import { drawResults } from './ui/results-screen.js';
import { drawHelp } from './ui/help.js';
import { toast, drawToast } from './ui/toast.js';
import { drawVignette } from './fx/vignette.js';
import { initKeys, stickInput, wasPressed, endFrameKeys } from './input/keys.js';
import { initMouse, mouse, consumeClick, hit } from './input/mouse.js';
import { initTouch, touch } from './input/touch.js';
import { initAudio, engineSound, ringChime, thud, chime, setMuted } from './fx/audio.js';
import { BIOMES } from './data/palette.js';
import { ROUTES, routeById } from './data/routes-index.js';
import { WEATHER } from './data/weather-types.js';
import { cargoEffect } from './data/cargo.js';
import { planeStats } from './data/plane-specs.js';
import { UPGRADES, upgradeLevel } from './data/upgrades.js';
import { radioLine } from './data/flavour.js';
import { makeHeightfield, slopeAt } from './sim/heightfield.js';
import { newPlaneState, stepFlight } from './sim/flight-model.js';
import { windAt } from './sim/wind.js';
import { layCourse, ringPassed } from './sim/rings.js';
import { scoreRoute } from './sim/scoring.js';
import { groundContact, cargoHurt } from './sim/damage.js';
import { newComfort, stepComfort } from './sim/comfort.js';
import { autopilotInput } from './sim/autopilot.js';
import { burnFuel } from './sim/fuel.js';
import { getSave, putSave, awardBadges } from './sim/save-state.js';
import { earnedBadges } from './sim/badges-check.js';
import { applyRefuel, applyRepair } from './sim/economy.js';
import { campaignFinish } from './modes/campaign.js';
import { racePay, raceGrade } from './modes/race.js';
import { freeRoute, FREE_SKIES } from './modes/free.js';
import { stormRoute, stormWeather, stormPay } from './modes/storm.js';
import { clamp, dist2d } from './core/math3d.js';
import { TUNE } from './data/tuning.js';
import { makeStepper } from './core/loop-stats.js';
const stepper = makeStepper();

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
let W = 1280, H = 800;
function resize() {
  W = canvas.width = Math.min(1600, innerWidth);
  H = canvas.height = Math.min(1000, innerHeight);
}
addEventListener('resize', resize); resize();
initKeys(); initMouse(canvas); initTouch(canvas);

const save = getSave();
setMuted(save.muted);
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

let screen = 'title';
let mode = 'campaign';
let route = ROUTES[0];
let heightAt = makeHeightfield(route);
let course = layCourse(route);
let props = scatterProps(route, heightAt);
let plane = newPlaneState();
let cam = makeCamera(W, H);
let run = null;
let lastScore = null, lastBadges = [];
let demoT = 0;

function weatherNow() {
  if (mode === 'storm' && run) return stormWeather(run.time / 60);
  return WEATHER[route.weather];
}
function setupWorld(r) {
  route = r;
  const rawHeight = makeHeightfield(route);
  course = layCourse(route, rawHeight);
  heightAt = makeHeightfield(route, course.strip);
  props = scatterProps(route, heightAt);
  plane = newPlaneState();
  cam = makeCamera(W, H);
  cam.x = plane.x; cam.y = plane.y + 10; cam.z = plane.z - 34;
  clearParticles();
}
function startRun(r, m) {
  mode = m;
  setupWorld(r);
  const stats = planeStats(save);
  run = { routeName: r.name, time: 0, rings: 0, nextRing: 0,
          fuel: Math.min(save.fuel, stats.fuelCap), hull: Math.min(save.hull, stats.hullCap),
          cargoDamage: 0, comfort: r.cargo === 'passenger' ? 100 : null,
          comfortState: newComfort(), landed: false, touchSink: 0, agl: 99,
          fuelAtLand: 0, hullFrac: 1, finished: false, radioStep: 0 };
  screen = 'fly';
  initAudio();
  toast(radioLine('start', save.deliveries));
  statusEl.textContent = `Flying ${r.name}. Thread the gold rings, land at ${r.to}.`;
}
function finishRun(landed, contact) {
  if (!run || run.finished) return;
  run.finished = true;
  run.landed = landed;
  run.touchSink = contact ? contact.sink : 0;
  run.fuelAtLand = run.fuel;
  const stats = planeStats(save);
  run.hullFrac = clamp(run.hull / stats.hullCap, 0, 1);
  if (run.comfort !== null) run.comfort = run.comfortState.value;
  save.fuel = run.fuel; save.hull = Math.max(8, run.hull);
  save.totalTime += run.time;
  let score = scoreRoute(route, run);
  if (mode === 'race') {
    score = { ...score, stars: raceGrade(route, run), pay: racePay(route, run) };
    save.credits += score.pay;
    save.stars[route.id] = Math.max(save.stars[route.id] || 0, score.stars);
  } else if (mode === 'storm') {
    score = { ...score, stars: run.time > 300 ? 3 : run.time > 180 ? 2 : run.time > 60 ? 1 : 0,
              pay: stormPay(run.time / 60, run.rings) };
    save.credits += score.pay;
  } else if (mode === 'campaign') {
    campaignFinish(save, route, score);
  }
  lastBadges = awardBadges(save, earnedBadges(route, run, score, save));
  lastScore = score;
  putSave(save);
  screen = 'results';
  engineSound(0, 0, false);
  if (score.stars > 0) { chime(660, 0.25); setTimeout(() => chime(990, 0.35), 140); }
}

function stepFly(dt, demo = false) {
  const stats = planeStats(save);
  const cargo = cargoEffect(route.cargo);
  const weather = weatherNow();
  const slope = slopeAt(heightAt, plane.x, plane.z);
  const wind = windAt(weather, performance.now() / 1000, plane.x, plane.z, slope, plane.heading);
  let input;
  if (demo) {
    const target = course.rings[Math.min(run ? run.nextRing : 0, 3)] || course.strip;
    input = autopilotInput(plane, { x: target.x, y: target.y || 200, z: target.z });
  } else {
    input = stickInput(mouse.held ? mouse : null);
    input.roll = clamp(input.roll + touch.roll, -1, 1);
    input.pitch = clamp(input.pitch + touch.pitch, -1, 1);
    if (touch.throttleUp) input.throttleUp = true;
  }
  const { stalled } = stepFlight(plane, input, dt, stats, cargo, wind);
  if (stalled) cam.shake = Math.max(cam.shake, 0.35);
  const groundY = Math.max(heightAt(plane.x, plane.z), route.sea);
  run.agl = plane.y - groundY;
  run.time += dt;
  if (!demo) {
    burnFuel(run, plane, dt, stats);
    if (run.comfort !== null) run.comfort = stepComfort(run.comfortState, plane, dt, stalled);
    engineSound(plane.throttle, plane.speed, true);
    // Rings
    const ring = course.rings[run.nextRing];
    if (ring && ringPassed(plane, ring, TUNE.ringRadius)) {
      ring.taken = true; run.rings += 1; run.nextRing += 1;
      burst(ring.x, ring.y, ring.z, 'rgba(255,214,110,0.95)', 30, 16);
      ringChime(run.rings);
      toast(run.rings === 4 ? radioLine('final') : run.rings === 2 ? radioLine('half') : radioLine('ring', run.rings));
    }
    // Ground
    const contact = groundContact(plane, groundY);
    if (contact && plane.vspeed < 0.5) {
      const nearStrip = dist2d(plane.x, plane.z, course.strip.x, course.strip.z) < 260;
      run.hull = Math.max(0, run.hull - contact.damage);
      run.cargoDamage = Math.min(1, run.cargoDamage + cargoHurt(contact, cargo.fragile));
      dust(plane.x, groundY, plane.z, contact.kind === 'crash' ? 46 : 26);
      thud(); cam.shake = Math.max(cam.shake, contact.kind === 'crash' ? 1 : 0.4);
      if (contact.kind === 'crash' || run.hull <= 0) { finishRun(false, contact); return; }
      if (nearStrip && run.nextRing >= 4 || nearStrip && mode !== 'campaign') {
        toast(radioLine('land'));
        finishRun(true, contact); return;
      }
      if (nearStrip) toast('Strip reached — rings first, then land.');
      plane.y = groundY + 3.4;
      plane.vspeed = Math.abs(plane.vspeed) * 0.25;
      plane.pitch = Math.max(plane.pitch, 0.06);
    }
    if (plane.y < route.sea + 2 && route.sea >= 0) {
      run.hull = Math.max(0, run.hull - 30);
      plane.y = route.sea + 4; plane.vspeed = 3;
      toast('Salt water! Climb, Postcard, climb.');
      if (run.hull <= 0) { finishRun(false, { sink: 6 }); return; }
    }
    if (run.fuel <= 0.5 && !run.glideWarned) {
      run.glideWarned = true;
      const d = dist2d(plane.x, plane.z, course.strip.x, course.strip.z);
      toast(canReach(run.agl, plane.speed, d) ? 'Engine silent — the strip is in glide reach.'
                                               : 'Engine silent — pick a soft field.');
    }
    if (run.time > 900) { finishRun(false, null); return; }
  }
  updateCamera(cam, plane, dt);
  cam.w = W; cam.h = H; cam.focal = H * 1.05; cam.cx = W / 2; cam.cy = H * 0.52;
}

function drawWorld() {
  const biome = BIOMES[route.biome];
  const weather = weatherNow();
  drawSky(ctx, cam, biome, weather);
  drawTerrain(ctx, cam, heightAt, biome, route.sea, weather.vis);
  drawProps(ctx, cam, props, biome);
  const stripGround = Math.max(heightAt(course.strip.x, course.strip.z), route.sea);
  drawRunway(ctx, cam, course.strip, stripGround, route.biome === 'night' || route.biome === 'dusk');
  drawRings(ctx, cam, course.rings, run ? run.nextRing : 0, performance.now() / 1000);
  drawShadow(ctx, cam, plane, Math.max(heightAt(plane.x, plane.z), route.sea));
  drawClouds(ctx, cam, plane, weather, performance.now() / 1000, biome.stars);
  stepParticles(ctx, cam, 1 / 60);
  drawPlane(ctx, cam, plane, false);
  drawRain(ctx, cam, weather, performance.now() / 1000);
  drawVignette(ctx, W, H, route.biome === 'night' ? 0.34 : 0.2);
}

function targetLabel() {
  if (!run) return '';
  if (run.nextRing < 4) {
    const ring = course.rings[run.nextRing];
    const d = Math.round(dist2d(plane.x, plane.z, ring.x, ring.z));
    return `◯ Ring ${run.nextRing + 1} · ${d} m`;
  }
  const d = Math.round(dist2d(plane.x, plane.z, course.strip.x, course.strip.z));
  return `🛬 ${route.to} · ${d} m`;
}

let lastHits = null;
function handleClicks() {
  if (!consumeClick() || !lastHits) return;
  const inHit = h => h && hit(h.x, h.y, h.w, h.h);
  if (screen === 'title') {
    for (const h of lastHits) if (inHit(h)) {
      initAudio(); chime(880, 0.12);
      if (h.id === 'free') startRun(freeRoute(FREE_SKIES[save.deliveries % FREE_SKIES.length], 500 + save.deliveries), 'free');
      else if (h.id === 'storm') startRun(stormRoute(), 'storm');
      else { mode = h.id; screen = 'routes'; }
      return;
    }
  } else if (screen === 'routes') {
    if (inHit(lastHits.hangarHit)) { screen = 'hangar'; return; }
    if (inHit(lastHits.backHit)) { screen = 'title'; setupDemo(); return; }
    for (const h of lastHits.hits) if (inHit(h)) { startRun(routeById(h.id), mode); return; }
  } else if (screen === 'hangar') {
    const stats = planeStats(save);
    if (inHit(lastHits.backHit)) { screen = 'routes'; return; }
    if (inHit(lastHits.fuelHit)) { if (applyRefuel(save, stats)) { putSave(save); chime(990, 0.15); } return; }
    if (inHit(lastHits.repHit)) { if (applyRepair(save, stats)) { putSave(save); chime(990, 0.15); } return; }
    for (const h of lastHits.hits) if (inHit(h)) {
      const id = h.id.slice(4);
      const u = UPGRADES.find(x => x.id === id);
      const lvl = upgradeLevel(save, id);
      if (u && lvl < 3 && save.credits >= u.levels[lvl].cost) {
        save.credits -= u.levels[lvl].cost;
        save.upgrades[id] = lvl + 1;
        putSave(save); chime(1180, 0.2);
        toast(`${u.name}: ${u.levels[lvl].label} fitted.`);
      }
      return;
    }
  } else if (screen === 'results') {
    if (inHit(lastHits.againHit)) { startRun(route, mode); return; }
    if (inHit(lastHits.mapHit)) { screen = mode === 'free' || mode === 'storm' ? 'title' : 'routes'; if (screen === 'title') setupDemo(); return; }
  } else if (screen === 'pause') {
    if (inHit(lastHits)) { screen = 'fly'; return; }
  }
}

function setupDemo() {
  setupWorld(ROUTES[2]); // canyon light for the title backdrop
  plane.y = 300; plane.speed = 56; plane.throttle = 0.8;
  run = { routeName: route.name, time: 0, rings: 1, nextRing: 1, fuel: 100, hull: 100,
          comfort: null, agl: 200 };
  course.rings[0].taken = true;
}

// Screenshot staging: deterministic scenes for the dossier cover set.
function stageShot(kind) {
  if (kind === 'cover') {
    setupWorld(ROUTES[2]); // Canyon Post: red rock reads instantly
    plane.x = course.rings[0].x - 30; plane.z = course.rings[0].z - 380;
    plane.y = course.rings[0].y - 6; plane.heading = Math.atan2(course.rings[0].x - plane.x, course.rings[0].z - plane.z);
    plane.speed = 57; plane.throttle = 0.78; plane.roll = 0.18; plane.pitch = 0.04;
    run = { routeName: route.name, time: 74, rings: 0, nextRing: 0, fuel: 96, hull: 100, comfort: null, agl: 180 };
    cam.x = plane.x - Math.sin(plane.heading) * 34;
    cam.z = plane.z - Math.cos(plane.heading) * 34;
    cam.y = plane.y + 10; cam.heading = plane.heading; cam.roll = 0.09; cam.pitch = 0.05;
    screen = 'shot-fly';
  } else if (kind === 'night') {
    setupWorld(ROUTES[7]); // Night Ferry: stars, moon, village lamps, lit rings
    course.rings[0].taken = true; course.rings[1].taken = true;
    const ring = course.rings[2];
    plane.x = ring.x - 46; plane.z = ring.z - 330;
    plane.y = ring.y - 4; plane.heading = Math.atan2(ring.x - plane.x, ring.z - plane.z);
    plane.speed = 55; plane.throttle = 0.74; plane.roll = -0.2; plane.pitch = 0.03;
    run = { routeName: route.name, time: 132, rings: 2, nextRing: 2, fuel: 71, hull: 100, comfort: null, agl: 210 };
    cam.x = plane.x - Math.sin(plane.heading) * 34;
    cam.z = plane.z - Math.cos(plane.heading) * 34;
    cam.y = plane.y + 10; cam.heading = plane.heading; cam.roll = -0.1; cam.pitch = 0.05;
    toast(radioLine('half', 1), 30);
    screen = 'shot-fly';
  } else if (kind === 'map') {
    save.unlocked = 8; save.credits = 1240;
    save.stars = { r01: 3, r02: 3, r03: 2, r04: 2, r05: 1, r06: 2 };
    setupDemo(); screen = 'routes'; mode = 'campaign';
  } else if (kind === 'hangar') {
    save.credits = 1680; save.upgrades = { engine: 1, wings: 1, tank: 1, hull: 0, prop: 1, glass: 1 };
    save.fuel = 84; save.hull = 76;
    setupDemo(); screen = 'hangar';
  } else if (kind === 'results') {
    setupWorld(ROUTES[5]);
    plane.y = 240; plane.speed = 52; plane.roll = 0.3;
    run = { routeName: route.name, time: 187, rings: 4, nextRing: 4, fuel: 58, hull: 94,
            cargoDamage: 0.06, comfort: 93, landed: true, touchSink: 0.8, hullFrac: 0.94, agl: 0 };
    lastScore = scoreRoute(route, run);
    lastBadges = ['gentle'];
    cam.x = plane.x; cam.y = plane.y + 10; cam.z = plane.z - 34; cam.heading = 0;
    screen = 'results';
  } else if (kind === 'storm') {
    setupWorld(ROUTES[8]); // Storm Ledger: rain, lightning, ring in the murk
    course.rings[0].taken = true;
    const ring = course.rings[1];
    plane.x = ring.x + 38; plane.z = ring.z - 310;
    plane.y = ring.y + 6; plane.heading = Math.atan2(ring.x - plane.x, ring.z - plane.z);
    plane.speed = 59; plane.throttle = 0.86; plane.roll = 0.27; plane.pitch = 0.02;
    run = { routeName: route.name, time: 96, rings: 1, nextRing: 1, fuel: 83, hull: 92, comfort: null, agl: 240 };
    cam.x = plane.x - Math.sin(plane.heading) * 34;
    cam.z = plane.z - Math.cos(plane.heading) * 34;
    cam.y = plane.y + 10; cam.heading = plane.heading; cam.roll = 0.13; cam.pitch = 0.05;
    toast(radioLine('ring', 0), 30);
    screen = 'shot-fly';
  }
}

if (shot) stageShot(shot); else setupDemo();

let prev = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - prev) / 1000);
  prev = now;
  if (wasPressed('KeyM')) { save.muted = !save.muted; setMuted(save.muted); putSave(save); }
  if (screen === 'fly' && wasPressed('Escape')) screen = 'pause';
  else if (screen === 'pause' && wasPressed('Escape')) screen = 'fly';
  else if ((screen === 'routes' || screen === 'hangar') && wasPressed('Escape')) { screen = 'title'; setupDemo(); }

  if (screen === 'title' || screen === 'routes' || screen === 'hangar') {
    demoT += dt;
    stepFly(dt, true);
    if (plane.z > course.strip.z - 400) setupDemo();
  } else if (screen === 'fly') {
    for (const s of stepper(dt)) { if (screen === 'fly') stepFly(s, false); }
  }

  drawWorld();
  if (screen === 'fly' || screen === 'pause' || screen === 'shot-fly') {
    const stats = planeStats(save);
    const stalled = plane.speed < stats.stall + cargoEffect(route.cargo).stallAdd;
    drawHud(ctx, cam, plane, run, stats, stalled && screen !== 'shot-fly');
    drawMinimap(ctx, cam, plane, course, run.nextRing);
    const target = run.nextRing < 4 ? course.rings[run.nextRing]
      : { x: course.strip.x, y: Math.max(heightAt(course.strip.x, course.strip.z), route.sea) + 30, z: course.strip.z };
    drawTargetMarker(ctx, cam, target, targetLabel());
    drawToast(ctx, W, H);
  }
  if (screen === 'title') lastHits = drawTitle(ctx, W, H, save);
  else if (screen === 'routes') lastHits = drawRoutes(ctx, W, H, save, mode);
  else if (screen === 'hangar') lastHits = drawHangar(ctx, W, H, save, planeStats(save));
  else if (screen === 'results') lastHits = drawResults(ctx, W, H, route, run, lastScore, lastBadges);
  else if (screen === 'pause') lastHits = drawHelp(ctx, W, H);
  handleClicks();
  endFrameKeys();
}
requestAnimationFrame(frame);
