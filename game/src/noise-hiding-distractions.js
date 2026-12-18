'use strict';
/* Noise surfaces, hiding spots, thrown-coin distractions, smoke puffs
   and snuffable lamps — the tools that turn a patrol route into a plan. */
LT.surfaceAt = function (G, x, y) {
  if (y < LT.FLOOR - 8) return 'carpet';
  const s = G.level.surfaces.find(s => x >= s.x && x <= s.x + s.w);
  return s ? s.type : 'carpet';
};
LT.noiseRadiusFor = function (G) {
  const p = G.player;
  if (!p.moving || !p.onGround) return 0;
  const surf = LT.surfaceAt(G, p.x, p.y);
  let r = surf === 'metal' ? 235 : surf === 'wood' ? 165 : 55;
  if (p.crouch) r *= 0.32;
  if (G.carry) r *= 1.15;
  return r;
};
LT.updateNoise = function (dt, G) {
  G.noiseRadius = LT.noiseRadiusFor(G);
  if (G.noiseRadius > 70) {
    G.guards.forEach(g => {
      if (Math.abs(g.x - G.player.x) < Math.min(G.noiseRadius, g.hear + 60) && g.suspicion < 0.25)
        LT.distractGuard(g, G.player.x);
    });
  }
  if (G.player.moving && G.player.onGround) {
    G.stepT -= dt * (G.player.crouch ? 0.6 : 1);
    if (G.stepT <= 0) {
      G.stepT = 0.34;
      LT.Audio.step(LT.surfaceAt(G, G.player.x, G.player.y), G.player.crouch);
      if (G.noiseRadius > 90) G.rings.push({ x: G.player.x, y: G.player.y - 4, r: 8, max: G.noiseRadius, a: 0.5 });
    }
  }
};
LT.updateHiding = function (G) {
  const p = G.player;
  G.hidden = p.crouch && G.level.hides.some(h => p.x > h.x - 8 && p.x < h.x + h.w + 8) && p.y > LT.FLOOR - 8;
};
LT.throwCoin = function (G, tx, ty) {
  if (G.coinsLeft <= 0 || G.coinFlight) return;
  G.coinsLeft--;
  const sx = G.player.x + G.player.dir * 20, sy = G.player.y - 92;
  const dx = tx - sx, dy = ty - sy, T = LT.clamp(Math.abs(dx) / 520, 0.45, 1.05);
  G.coinFlight = { x: sx, y: sy, vx: dx / T, vy: dy / T - 0.5 * 900 * T, t: 0, trail: [] };
  G.player.throwT = 0.35;
};
LT.updateCoinFlight = function (dt, G) {
  const cf = G.coinFlight; if (!cf) return;
  cf.t += dt; cf.vy += 900 * dt; cf.x += cf.vx * dt; cf.y += cf.vy * dt;
  cf.trail.push([cf.x, cf.y]); if (cf.trail.length > 16) cf.trail.shift();
  if (cf.y >= LT.FLOOR - 6 || cf.t > 1.6) {
    LT.Audio.ping();
    G.rings.push({ x: cf.x, y: LT.FLOOR - 4, r: 10, max: 240, a: 0.85 });
    G.sparks.push({ x: cf.x, y: LT.FLOOR - 14, t: 0, kind: 'ping' });
    G.guards.forEach(g => { if (Math.abs(g.x - cf.x) < 460) LT.distractGuard(g, cf.x); });
    if (G.dog && Math.abs(G.dog.x - cf.x) < 380) { G.dog.dir = cf.x >= G.dog.x ? 1 : -1; G.dog.x += G.dog.dir * 30; }
    G.coinFlight = null;
  }
};
LT.useSmoke = function (G) {
  if (G.smokeLeft <= 0 || G.smokeT > 0) return;
  G.smokeLeft--; G.smokeT = 2.6; LT.Audio.smoke();
  for (let i = 0; i < 26; i++) G.puffs.push({
    x: G.player.x + (Math.random() - 0.5) * 90, y: G.player.y - 30 - Math.random() * 80,
    r: 16 + Math.random() * 30, vx: (Math.random() - 0.5) * 36, vy: -14 - Math.random() * 22, t: 0
  });
  G.guards.forEach(g => { g.suspicion = Math.min(g.suspicion, 0.2); });
};
LT.snuffNearestLamp = function (G) {
  let best = -1, bd = 150;
  G.level.lamps.forEach((lx, i) => { const d = Math.abs(G.player.x - lx); if (d < bd) { bd = d; best = i; } });
  if (best >= 0) {
    G.lampsOn[best] = !G.lampsOn[best];
    G.toast(G.lampsOn[best] ? 'Lamp relit.' : 'Lamp snuffed — shadow is safer.');
    LT.Audio.tone(G.lampsOn[best] ? 900 : 500, 0.15, 'triangle', 0.04);
  }
};
