'use strict';
/* Guard patrols: five kinds with learnable routes, pauses where they
   look around, investigation of noises and thrown coins, and a dog
   who patrols by scent instead of sight. */
LT.makeGuard = function (def, alarmTier) {
  const k = LT.GUARD_KINDS[def.kind];
  return {
    kind: def.kind, x: def.x, y: LT.FLOOR, dir: def.dir, min: def.min, max: def.max,
    speed: def.speed * (1 + alarmTier * 0.14), coneLen: k.cone * (1 + alarmTier * 0.10),
    spread: k.spread, hear: k.hear, phase: Math.random() * 6.28,
    pauseT: 0, look: 0, suspicion: 0, state: 'patrol', tx: def.x, waitT: 0, seen: false
  };
};
LT.guardEye = g => ({ x: g.x + g.dir * 16, y: g.y - 108 });
LT.updateGuard = function (g, dt, G) {
  g.phase += dt * (g.state === 'investigate' ? 9 : 6);
  if (g.suspicion > 0.25 && g.suspicion < 1 && G.player) {
    /* suspicious: stop and stare toward the player */
    g.dir = G.player.x >= g.x ? 1 : -1; g.look = LT.lerp(g.look, 0, dt * 6); return;
  }
  if (g.pauseT > 0) {
    g.pauseT -= dt;
    g.look = Math.sin(G.t * 1.6 + g.phase) * 0.34; /* looking around */
    return;
  }
  g.look = LT.lerp(g.look, Math.sin(G.t * 0.9 + g.phase) * 0.13, dt * 3);
  let target = null, sp = g.speed;
  if (g.state === 'investigate') {
    target = g.tx; sp = g.speed * 1.55;
    if (Math.abs(g.x - target) < 14) {
      g.waitT -= dt; g.look = Math.sin(G.t * 2.4 + g.phase) * 0.5;
      if (g.waitT <= 0) { g.state = 'patrol'; g.pauseT = 0.5; }
      return;
    }
  } else {
    target = g.dir > 0 ? g.max : g.min;
    if (Math.abs(g.x - target) < 8) { g.dir *= -1; g.pauseT = 1.1 + (g.phase % 1); return; }
  }
  g.dir = target >= g.x ? 1 : -1;
  g.x += g.dir * sp * dt;
};
LT.distractGuard = function (g, x) {
  if (g.suspicion >= 1) return;
  g.state = 'investigate'; g.tx = LT.clamp(x, 70, 1150); g.waitT = 1.6;
};
LT.makeDog = function (def) {
  return def ? { x: def.x, y: LT.FLOOR, dir: def.dir, min: def.min, max: def.max,
    speed: def.speed, phase: 2.1, pauseT: 0, scent: 0, state: 'patrol', tx: def.x } : null;
};
LT.updateDog = function (dog, dt, G) {
  if (!dog) return;
  dog.phase += dt * 10;
  const p = G.player, d = Math.abs(p.x - dog.x);
  const smells = d < 190 && !G.hidden && G.smokeT <= 0 && p.y > LT.FLOOR - 90;
  dog.scent = LT.clamp(dog.scent + (smells ? dt * (d < 95 ? 0.85 : 0.4) : -dt * 0.35), 0, 1);
  if (dog.scent >= 1) { G.caught('Biscuit the dog found you by scent!'); return; }
  if (dog.scent > 0.3) { dog.dir = p.x >= dog.x ? 1 : -1; dog.x += dog.dir * dog.speed * 0.55 * dt; return; }
  if (dog.pauseT > 0) { dog.pauseT -= dt; return; }
  const target = dog.dir > 0 ? dog.max : dog.min;
  if (Math.abs(dog.x - target) < 8) { dog.dir *= -1; dog.pauseT = 0.9; return; }
  dog.x += dog.dir * dog.speed * dt;
};
LT.updateCatAndPassengers = function (dt, G) {
  const L = G.level;
  if (L.cat) {
    const d = Math.abs(G.player.x - L.cat.x);
    if (G.noiseRadius > 60 && d < G.noiseRadius + 40 && G.catWake < 1) {
      G.catWake = Math.min(1, G.catWake + dt * 0.8);
      if (G.catWake >= 1 && !G.catMeowed) {
        G.catMeowed = true; LT.Audio.meow();
        G.guards.forEach(g => LT.distractGuard(g, G.player.x));
        G.toast('The cat woke up and told everyone!');
      }
    } else G.catWake = Math.max(0, G.catWake - dt * 0.12);
  }
  L.passengers.forEach(px => {
    const d = Math.abs(G.player.x - px);
    if (G.noiseRadius > 80 && d < G.noiseRadius && G.player.y > LT.FLOOR - 60)
      G.wakeMeter = Math.min(1, G.wakeMeter + dt * 0.55);
  });
  G.wakeMeter = Math.max(0, G.wakeMeter - dt * 0.06);
  if (G.wakeMeter >= 1) G.caught('You woke the whole carriage!');
};
