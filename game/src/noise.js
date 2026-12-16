// noise.js — sound is the second stealth sense. Gravel crunches in
// expanding rings a grandmother can hear, grass whispers, red carpet is
// silent. Sleeping cats are noise mines: wake one and its meow pulls
// every nearby grandmother to the spot. A thrown olive is the opposite —
// a noise you place on purpose, with the mouse, to empty a doorway.

function surfaceKindAt(level, x, y) {
  for (var i = 0; i < level.surfaces.length; i++) {
    if (pointInRect(x, y, level.surfaces[i])) return level.surfaces[i].kind;
  }
  return 'stone';
}
function noiseRadiusForSurface(surface, sneaking) {
  if (sneaking) return surface === 'gravel' ? 40 : 0;
  if (surface === 'gravel') return TUNING.gravelNoiseRadius;
  if (surface === 'grass') return TUNING.grassNoiseRadius;
  if (surface === 'carpet') return TUNING.carpetNoiseRadius;
  return 46;   // cobblestone taps
}

function createNoiseRing(x, y, radius, kind) {
  return { x: x, y: y, radius: radius, kind: kind, age: 0, life: 0.85 };
}

function emitNoise(state, x, y, radius, kind) {
  if (radius <= 0) return;
  state.noiseRings.push(createNoiseRing(x, y, radius, kind));
  for (var i = 0; i < state.guards.length; i++) {
    var g = state.guards[i];
    if (distanceBetween(g.x, g.y, x, y) <= radius &&
        hasLineOfSight(state.level, g.x, g.y, x, y)) {
      sendGuardToInvestigate(g, x, y);
    }
  }
}

function updateNoiseRings(state, dt) {
  for (var i = state.noiseRings.length - 1; i >= 0; i--) {
    state.noiseRings[i].age += dt;
    if (state.noiseRings[i].age > state.noiseRings[i].life) state.noiseRings.splice(i, 1);
  }
}

// Cats: asleep until you blunder close on a loud surface (or step on one
// at any speed). A woken cat meows once, loudly, then sulks awake.
function createSleepingCats(level) {
  var cats = [];
  for (var i = 0; i < level.cats.length; i++) {
    cats.push({ x: level.cats[i].x, y: level.cats[i].y, color: level.cats[i].color,
                awake: false, meowTimer: 0, breathPhase: i * 2.1 });
  }
  return cats;
}
function updateSleepingCats(state, dt) {
  var player = state.player;
  for (var i = 0; i < state.cats.length; i++) {
    var cat = state.cats[i];
    cat.breathPhase += dt * 2;
    if (cat.meowTimer > 0) cat.meowTimer -= dt;
    if (cat.awake) continue;
    var dist = distanceBetween(player.x, player.y, cat.x, cat.y);
    var surface = surfaceKindAt(state.level, player.x, player.y);
    var loud = surface === 'gravel' && !player.sneaking;
    if ((dist < TUNING.catWakeRadius && loud && player.moving) || dist < 26) {
      cat.awake = true;
      cat.meowTimer = 1.6;
      state.catsWoken++;
      playCatMeow();
      emitNoise(state, cat.x, cat.y, TUNING.catMeowRadius, 'meow');
      state.banner = 'The cat tells everyone!';
      state.bannerTimer = 1.8;
    }
  }
}

// Olives: click to throw one toward the mouse. It arcs, lands with a
// plip, and grandmothers within earshot go to look at the olive instead
// of at you. Limited per street; the HUD counts them.
function throwOliveTowardMouse(state) {
  var player = state.player;
  if (player.olives <= 0) return false;
  var dx = Input.mouseX - player.x, dy = Input.mouseY - player.y;
  var dist = Math.sqrt(dx * dx + dy * dy);
  if (dist < 12) return false;
  var reach = Math.min(dist, TUNING.oliveRange);
  player.olives--;
  state.olivesInFlight.push({
    fromX: player.x, fromY: player.y,
    toX: player.x + dx / dist * reach, toY: player.y + dy / dist * reach,
    t: 0, flight: TUNING.oliveFlightTime
  });
  playTone(900, 1400, 0.12, 'sine', 0.05);
  return true;
}
function updateOlivesInFlight(state, dt) {
  for (var i = state.olivesInFlight.length - 1; i >= 0; i--) {
    var olive = state.olivesInFlight[i];
    olive.t += dt / olive.flight;
    if (olive.t >= 1) {
      state.olivesInFlight.splice(i, 1);
      playOlivePlip();
      emitNoise(state, olive.toX, olive.toY, TUNING.oliveNoiseRadius, 'olive');
      state.landedOlives.push({ x: olive.toX, y: olive.toY });
    }
  }
}
