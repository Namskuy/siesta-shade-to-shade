'use strict';
/* Ambient life and feedback particles: dust in lamplight, noise rings,
   coin trails, smoke puffs, sparkles, floating Zzz — the carriage is
   never still, even when the player is. */
LT.initAmbient = function (G) {
  G.dust = [];
  const rnd = LT.rng(4242 + G.levelIdx * 131);
  for (let i = 0; i < 70; i++) G.dust.push({ x: rnd() * LT.W, y: 110 + rnd() * 470, r: 1 + rnd() * 2.6, s: 4 + rnd() * 12, ph: rnd() * 6.28 });
  G.rings = []; G.puffs = []; G.sparks = [];
};
LT.updateAmbient = function (dt, G) {
  G.dust.forEach(d => {
    d.x -= d.s * dt; d.y += Math.sin(G.t * 1.4 + d.ph) * 6 * dt;
    if (d.x < -6) { d.x = LT.W + 6; d.y = 110 + Math.random() * 470; }
  });
  G.rings = G.rings.filter(r => { r.r += dt * 260; r.a -= dt * 0.9; return r.r < r.max && r.a > 0; });
  G.puffs = G.puffs.filter(p => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += dt * 22; return p.t < 2.4; });
  G.sparks = G.sparks.filter(s => { s.t += dt; return s.t < 0.9; });
  if (G.smokeT > 0) G.smokeT -= dt;
};
LT.drawAmbient = function (c, G) {
  const t = G.t;
  /* dust motes catching the light */
  G.dust.forEach(d => {
    const lit = LT.lampLightAt(G, d.x);
    c.fillStyle = 'rgba(255,232,180,' + (0.10 + lit * 0.5) + ')';
    LT.ell(c, d.x, d.y, d.r, d.r); c.fill();
  });
  /* noise rings on the floor */
  G.rings.forEach(r => {
    c.save(); c.strokeStyle = 'rgba(255,217,160,' + Math.max(0, r.a) + ')'; c.lineWidth = 3;
    LT.ell(c, r.x, r.y, r.r, r.r * 0.24); c.stroke(); c.restore();
  });
  /* thrown coin + trail */
  if (G.coinFlight) {
    const cf = G.coinFlight;
    cf.trail.forEach((p, i) => {
      c.fillStyle = 'rgba(255,209,102,' + (i / cf.trail.length * 0.55) + ')';
      LT.ell(c, p[0], p[1], 4.5, 4.5); c.fill();
    });
    c.save(); c.translate(cf.x, cf.y); c.rotate(t * 14);
    c.fillStyle = '#ffd166'; LT.ell(c, 0, 0, 10, 10); c.fill(); LT.outline(c, 2.5);
    c.fillStyle = '#b87a1e'; LT.ell(c, 0, 0, 4.5, 4.5); c.fill(); c.restore();
  }
  G.sparks.forEach(s => {
    c.save(); c.translate(s.x, s.y - s.t * 26); c.globalAlpha = 1 - s.t;
    c.fillStyle = '#ffe9a8';
    LT.poly(c, [[0, -15], [4, -4], [15, 0], [4, 4], [0, 15], [-4, 4], [-15, 0], [-4, -4]]); c.fill();
    c.restore();
  });
  /* smoke */
  G.puffs.forEach(p => {
    c.fillStyle = 'rgba(210,214,228,' + Math.max(0, 0.42 - p.t * 0.17) + ')';
    LT.ell(c, p.x, p.y, p.r, p.r * 0.78); c.fill();
  });
  /* sleeping Zzz */
  const zzz = (x, y, seed) => {
    for (let i = 0; i < 3; i++) {
      const ph = (t * 0.42 + seed + i * 0.33) % 1;
      c.save(); c.globalAlpha = (1 - ph) * 0.9;
      LT.text(c, 'z', x + ph * 26 + Math.sin(t * 2 + i) * 4, y - ph * 52, 15 + ph * 17, '#bfe3ff', 'center', 900);
      c.restore();
    }
  };
  G.level.passengers.forEach((px, i) => zzz(px - 18, 500, i * 0.37));
  if (G.level.cat && G.catWake < 0.6) zzz(G.level.cat.x + 46, LT.FLOOR - 52, 0.21);
  /* collectible coins */
  G.coins.forEach(coin => {
    if (coin.got) return;
    const bob = Math.sin(t * 3.4 + coin.x) * 4, sq = Math.abs(Math.cos(t * 3 + coin.x));
    c.save(); c.translate(coin.x, coin.y + bob); c.scale(0.35 + sq * 0.65, 1);
    const g = c.createRadialGradient(-3, -4, 2, 0, 0, 13);
    g.addColorStop(0, '#fff0bc'); g.addColorStop(1, '#e8a94c');
    c.fillStyle = g; LT.ell(c, 0, 0, 11.5, 11.5); c.fill(); LT.outline(c, 2.5);
    c.strokeStyle = '#b87a1e'; c.lineWidth = 2; LT.ell(c, 0, 0, 7, 7); c.stroke();
    c.restore();
  });
};
