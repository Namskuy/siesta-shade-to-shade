// main.js — SIESTA's state machine and game loop. Screens: title, street
// map, playing, paused, caught, gelato win. One courier, six streets,
// grandmothers with vision cones, teal shade for cover, a HEAT meter for
// the noon sun, gravel noise, sleeping cats, thrown olives and a parasol.
// Deterministic ?scene= staging exists so screenshots are real renders of
// exact moments (cover action, near miss, map, win) without playing by hand.

var GameState = null;

function createCourier(level) {
  return {
    x: level.start.x, y: level.start.y, facing: 0,
    heat: 12, inShade: true, sneaking: false, moving: false,
    olives: level.olives, hasParasol: false, parasolOpen: false,
    walkPhase: 0, stepTimer: 0, surface: 'stone'
  };
}

function createGameState() {
  var state = {
    screen: 'title', time: 0, levelIndex: 0, level: getLevel(0),
    player: null, guards: [], cats: [], noiseRings: [], particles: [],
    olivesInFlight: [], landedOlives: [],
    alarm: 0, spottedCount: 0, catsWoken: 0, levelTime: 0,
    banner: '', bannerTimer: 0, caughtReason: 'seen', lastStars: 0,
    stars: [0, 0, 0, 0, 0, 0], unlockedLevel: 0, mapSelection: 0,
    heatWarnTimer: 0, stagedScene: null
  };
  loadProgress(state);
  startStreet(state, 0);
  state.screen = 'title';
  return state;
}

function loadProgress(state) {
  try {
    var raw = window.localStorage.getItem('siesta-progress');
    if (!raw) return;
    var saved = JSON.parse(raw);
    if (saved.stars) state.stars = saved.stars;
    if (typeof saved.unlocked === 'number') state.unlockedLevel = saved.unlocked;
  } catch (e) { /* private mode: progress simply does not persist */ }
}
function saveProgress(state) {
  try {
    window.localStorage.setItem('siesta-progress', JSON.stringify({
      stars: state.stars, unlocked: state.unlockedLevel
    }));
  } catch (e) { /* ignore */ }
}

function startStreet(state, index) {
  state.levelIndex = clampValue(index, 0, LEVELS.length - 1);
  state.level = getLevel(state.levelIndex);
  state.player = createCourier(state.level);
  state.guards = createAllGrandmothers(state.level);
  state.cats = createSleepingCats(state.level);
  state.noiseRings = [];
  state.olivesInFlight = [];
  state.landedOlives = [];
  state.alarm = 0;
  state.spottedCount = 0;
  state.catsWoken = 0;
  state.levelTime = 0;
  state.banner = state.level.subtitle;
  state.bannerTimer = 2.6;
  applyVillageAlarmToGuards(state.guards, 0);
  state.screen = 'playing';
}

function moveCourier(state, dt) {
  var player = state.player;
  var move = readMovementVector();
  player.moving = move.moving;
  player.sneaking = isSneakHeld();
  if (!move.moving) return;
  player.facing = Math.atan2(move.y, move.x);
  var speed = player.sneaking ? TUNING.sneakSpeed : TUNING.walkSpeed;
  if (player.parasolOpen) speed *= TUNING.parasolSpeedFactor;
  var nx = player.x + move.x * speed * dt;
  var ny = player.y + move.y * speed * dt;
  if (!circleHitsAnyWall(nx, player.y, TUNING.playerRadius, state.level)) player.x = nx;
  if (!circleHitsAnyWall(player.x, ny, TUNING.playerRadius, state.level)) player.y = ny;
  player.walkPhase += dt * speed * 0.075;
  // Footsteps: sound + a noise ring sized by the surface underfoot.
  player.surface = surfaceKindAt(state.level, player.x, player.y);
  player.stepTimer -= dt;
  if (player.stepTimer <= 0) {
    player.stepTimer = player.sneaking ? 0.52 : 0.34;
    playFootstep(player.surface, player.sneaking ? 0.5 : 1);
    emitNoise(state, player.x, player.y,
      noiseRadiusForSurface(player.surface, player.sneaking), 'steps');
  }
}

function raiseVillageAlarm(state, reason) {
  if (state.alarm < 3) {
    state.alarm++;
    applyVillageAlarmToGuards(state.guards, state.alarm);
    playAlarmBell();
    state.banner = reason + ' Village alarm ' + state.alarm + '/3 — cones widen!';
    state.bannerTimer = 2.4;
  }
}

function finishStreetWithGelato(state) {
  var stars = 0;
  if (state.spottedCount === 0) stars++;
  if (state.catsWoken === 0) stars++;
  if (state.levelTime <= state.level.par) stars++;
  state.lastStars = stars;
  if (stars > (state.stars[state.levelIndex] || 0)) state.stars[state.levelIndex] = stars;
  state.unlockedLevel = Math.max(state.unlockedLevel,
    Math.min(LEVELS.length - 1, state.levelIndex + 1));
  saveProgress(state);
  playGelatoJingle();
  state.screen = 'win';
}

function failStreet(state, reason) {
  state.caughtReason = reason;
  playCaughtSting();
  state.screen = 'caught';
}

function updatePlayingStreet(state, dt) {
  state.levelTime += dt;
  if (state.bannerTimer > 0) state.bannerTimer -= dt;
  moveCourier(state, dt);
  var player = state.player;
  // Parasol pickup + toggle.
  if (!player.hasParasol && state.level.parasol &&
      distanceBetween(player.x, player.y, state.level.parasol.x, state.level.parasol.y) < 38) {
    player.hasParasol = true;
    state.banner = 'Parasol! Press F: moving shade, slow + obvious.';
    state.bannerTimer = 2.6;
    playParasolWhoosh();
  }
  if (wasKeyPressed('f') && player.hasParasol) {
    player.parasolOpen = !player.parasolOpen;
    playParasolWhoosh();
  }
  if (consumeClick()) throwOliveTowardMouse(state);
  updateOlivesInFlight(state, dt);
  updateNoiseRings(state, dt);
  updateSleepingCats(state, dt);
  if (updateHeatMeter(player, state.level, dt)) { failStreet(state, 'heat'); return; }
  if (player.heat > 82) {
    state.heatWarnTimer -= dt;
    if (state.heatWarnTimer <= 0) { state.heatWarnTimer = 0.9; playHeatWarning(); }
  }
  for (var i = 0; i < state.guards.length; i++) {
    if (state.guards[i].state !== 'chase') {
      updateGrandmotherPatrol(state.guards[i], dt, state.level, state.alarm);
    }
  }
  var caught = updateDetectionForAllGuards(state.guards, player, state.level, dt, {
    onSuspicion: function () { playSuspicionTick(); },
    onNearMiss: function () {
      state.spottedCount++;
      raiseVillageAlarm(state, 'Near miss!');
    }
  });
  if (caught) {
    updateGrandmotherChase(caught, player, dt, state.level);
    failStreet(state, 'seen');
    return;
  }
  updateCicadaAmbience(dt, !anyGuardSuspicious(state.guards));
  // The gelato cart: reach it and the street is yours.
  if (distanceBetween(player.x, player.y, state.level.exit.x, state.level.exit.y) < TUNING.exitRadius) {
    finishStreetWithGelato(state);
  }
}

function updateScreenTransitions(state) {
  if (state.screen === 'title') {
    if (wasKeyPressed('enter') || wasKeyPressed(' ') || consumeClick()) {
      state.screen = 'map';
      state.mapSelection = Math.min(state.unlockedLevel, LEVELS.length - 1);
    }
  } else if (state.screen === 'map') {
    if (wasKeyPressed('arrowleft') || wasKeyPressed('a')) {
      state.mapSelection = Math.max(0, state.mapSelection - 1);
    }
    if (wasKeyPressed('arrowright') || wasKeyPressed('d')) {
      state.mapSelection = Math.min(state.unlockedLevel, state.mapSelection + 1);
    }
    if (wasKeyPressed('enter') || wasKeyPressed(' ')) startStreet(state, state.mapSelection);
    if (consumeClick()) {
      var nodes = [[170, 560], [360, 360], [560, 540], [740, 330], [930, 520], [1120, 300]];
      for (var i = 0; i < nodes.length; i++) {
        if (i <= state.unlockedLevel &&
            distanceBetween(Input.mouseX, Input.mouseY, nodes[i][0], nodes[i][1]) < 62) {
          startStreet(state, i);
          break;
        }
      }
    }
  } else if (state.screen === 'playing') {
    if (wasKeyPressed('p') || wasKeyPressed('escape')) state.screen = 'paused';
    else if (wasKeyPressed('r')) startStreet(state, state.levelIndex);
    else if (wasKeyPressed('m')) state.screen = 'map';
  } else if (state.screen === 'paused') {
    if (wasKeyPressed('p') || wasKeyPressed('escape') || wasKeyPressed('enter')) state.screen = 'playing';
    else if (wasKeyPressed('r')) startStreet(state, state.levelIndex);
    else if (wasKeyPressed('m')) state.screen = 'map';
  } else if (state.screen === 'caught') {
    if (wasKeyPressed('r') || wasKeyPressed('enter') || consumeClick()) {
      startStreet(state, state.levelIndex);
    } else if (wasKeyPressed('m')) state.screen = 'map';
  } else if (state.screen === 'win') {
    if (wasKeyPressed('m')) state.screen = 'map';
    else if (wasKeyPressed('enter') || wasKeyPressed(' ') || consumeClick()) {
      if (state.levelIndex < LEVELS.length - 1) startStreet(state, state.levelIndex + 1);
      else state.screen = 'map';
    }
  }
}

function drawCurrentScreen(ctx, state) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (state.screen === 'title') drawTitleScreen(ctx, state);
  else if (state.screen === 'map') drawStreetMapScreen(ctx, state);
  else if (state.screen === 'paused') drawPauseScreen(ctx, state);
  else if (state.screen === 'caught') drawCaughtScreen(ctx, state);
  else if (state.screen === 'win') drawWinScreen(ctx, state);
  else {
    drawLevelScene(ctx, state);
    drawHudBar(ctx, state);
    drawBanner(ctx, state);
  }
}

// ---- deterministic screenshot staging (?scene=cover|nearmiss|map|win|title)
function stageScreenshotScene(state, scene) {
  state.stagedScene = scene;
  if (scene === 'cover') {
    // Market at Noon mid-action: courier cooling in stall shade at the
    // edge of a cone, HEAT high, alarm raised, cart in view top-right.
    startStreet(state, 2);
    state.player.x = 576; state.player.y = 436;
    state.player.heat = 64; state.player.inShade = true;
    state.player.hasParasol = true; state.player.olives = 3;
    state.player.facing = -0.5; state.player.moving = true; state.player.walkPhase = 2.2;
    state.alarm = 1; state.levelTime = 38;
    applyVillageAlarmToGuards(state.guards, 1);
    placeGuardForScene(state.guards[0], 470, 262, 0.12, 0.18);
    placeGuardForScene(state.guards[1], 720, 578, -2.05, 0.58);
    placeGuardForScene(state.guards[2], 1006, 438, 2.85, 0.08);
    state.noiseRings.push(createNoiseRing(576, 436, 118, 'steps'));
    state.cats[1].x = 1006; state.cats[1].y = 434;
    state.noiseRings[0].age = 0.4;
    state.banner = 'Near miss! Village alarm 1/3 — cones widen!';
    state.bannerTimer = 3;
    Input.mouseX = 860; Input.mouseY = 340;
  } else if (scene === 'nearmiss') {
    // Gravel crunch, a woken cat, and a grandmother turning with '?'.
    startStreet(state, 2);
    state.player.x = 590; state.player.y = 450;
    state.player.heat = 47; state.player.inShade = false;
    state.player.facing = 0.4; state.player.moving = true; state.player.walkPhase = 4.1;
    state.levelTime = 26; state.catsWoken = 1;
    placeGuardForScene(state.guards[0], 760, 262, 2.6, 0.1);
    placeGuardForScene(state.guards[1], 520, 540, -0.7, 0.62);
    placeGuardForScene(state.guards[2], 1040, 380, 3.0, 0.05);
    state.guards[1].state = 'investigate';
    state.cats[0].awake = true; state.cats[0].meowTimer = 1.6;
    state.noiseRings.push(createNoiseRing(590, 450, 118, 'steps'));
    state.noiseRings[0].age = 0.45;
    state.noiseRings.push(createNoiseRing(state.cats[0].x, state.cats[0].y, 205, 'meow'));
    state.noiseRings[1].age = 0.3;
    state.banner = 'The cat tells everyone!';
    state.bannerTimer = 3;
    Input.mouseX = 880; Input.mouseY = 520;
  } else if (scene === 'map') {
    state.stars = [3, 2, 2, 1, 0, 0];
    state.unlockedLevel = 5;
    state.mapSelection = 2;
    state.screen = 'map';
  } else if (scene === 'win') {
    startStreet(state, 2);
    state.levelTime = 54; state.spottedCount = 0; state.catsWoken = 0;
    state.alarm = 0; state.lastStars = 3;
    state.stars = [3, 2, 3, 0, 0, 0];
    state.player.x = state.level.exit.x - 70;
    state.player.y = state.level.exit.y + 30;
    state.screen = 'win';
  } else if (scene.indexOf('street') === 0) {
    // Any street, mid-patrol, for visual checks of every layout.
    var idx = clampValue(parseInt(scene.slice(6), 10) - 1 || 0, 0, LEVELS.length - 1);
    startStreet(state, idx);
    state.bannerTimer = 0;
    state.player.x = (state.level.start.x + state.level.exit.x) / 2;
    state.player.y = (state.level.start.y + state.level.exit.y) / 2;
    state.player.moving = true; state.player.walkPhase = 2.4;
    state.player.facing = 0.3; state.levelTime = 20;
    state.guards.forEach(function (g, gi) {
      var a = g.route[0], b = g.route[1] || g.route[0];
      placeGuardForScene(g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2,
        Math.atan2(b[1] - a[1], b[0] - a[0]), gi === 0 ? 0.4 : 0.05);
    });
    Input.mouseX = state.player.x + 180; Input.mouseY = state.player.y - 60;
  } else if (scene === 'title') {
    state.screen = 'title';
  }
}
function placeGuardForScene(guard, x, y, angle, detection) {
  guard.x = x; guard.y = y; guard.angle = angle;
  guard.detection = detection; guard.state = 'patrol'; guard.speedNow = 40;
}

function bootSiestaGame() {
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  installInputListeners(canvas);
  GameState = createGameState();
  var params = new URLSearchParams(window.location.search);
  var scene = params.get('scene');
  if (scene) stageScreenshotScene(GameState, scene);
  var last = performance.now();
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    GameState.time += dt;
    updateScreenTransitions(GameState);
    if (GameState.screen === 'playing' && !GameState.stagedScene) {
      updatePlayingStreet(GameState, dt);
    } else if (GameState.bannerTimer > 0 && GameState.stagedScene) {
      // Staged scenes hold their pose; only dust and water keep moving.
    }
    updateDustParticles(GameState, dt);
    drawCurrentScreen(ctx, GameState);
    endInputFrame();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

window.addEventListener('DOMContentLoaded', bootSiestaGame);
