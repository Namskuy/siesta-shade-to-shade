'use strict';
/* PRESSRUN core engine — pure logic, no DOM (Node harness loads this).
   Signature: the press roars on a cycle and masks your footsteps;
   steam valves slice vision cones and mask noise inside the cloud. */
const W = 1280, H = 720;
const BOUNDS = { x0: 44, x1: 1236, y0: 118, y1: 692 };
const GUARD_TYPES = {
  guard:   { range: 255, fov: 1.05, detect: 1.0,  chase: 148 },
  captain: { range: 290, fov: 1.18, detect: 1.35, chase: 172 },
  spotter: { range: 340, fov: 0.72, detect: 0.85, chase: 128 },
  editor:  { range: 215, fov: 0.62, detect: 0.8,  chase: 0 },
  camera:  { range: 300, fov: 0.66, detect: 0.9,  chase: 0 },
};
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
function angDiff(a, b) { let d = a - b; while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI; return d; }

function propRects(p) {
  return {
    feet: { x: p.cx - p.w * 0.36, y: p.by - 30, w: p.w * 0.72, h: 34 },
    body: { x: p.cx - p.w * 0.38, y: p.by - p.h * 0.78, w: p.w * 0.76, h: p.h * 0.78 },
  };
}
function segRect(x1, y1, x2, y2, r) {
  // slab test: does segment intersect rect?
  const dx = x2 - x1, dy = y2 - y1; let t0 = 0, t1 = 1;
  for (const [p, q] of [[-dx, x1 - r.x], [dx, r.x + r.w - x1],
                        [-dy, y1 - r.y], [dy, r.y + r.h - y1]]) {
    if (Math.abs(p) < 1e-9) { if (q < 0) return false; }
    else { const t = q / p; if (p < 0) { if (t > t1) return false; if (t > t0) t0 = t; }
           else { if (t < t0) return false; if (t < t1) t1 = t; } }
  }
  return t0 <= t1;
}
function rayRect(ox, oy, ang, maxD, r) {
  const dx = Math.cos(ang), dy = Math.sin(ang); let tmin = 0, tmax = maxD;
  for (const [o, d, lo, hi] of [[ox, dx, r.x, r.x + r.w], [oy, dy, r.y, r.y + r.h]]) {
    if (Math.abs(d) < 1e-9) { if (o < lo || o > hi) return maxD; }
    else { let t1 = (lo - o) / d, t2 = (hi - o) / d;
      if (t1 > t2) [t1, t2] = [t2, t1];
      tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
      if (tmin > tmax) return maxD; }
  }
  return tmin > 0 ? tmin : maxD;
}
function castRay(ox, oy, ang, maxD, rects) {
  let d = maxD;
  // stage bounds as walls
  d = Math.min(d, rayRect(ox, oy, ang, d, { x: BOUNDS.x0 - 400, y: -400, w: 400, h: 1600 }));
  d = Math.min(d, rayRect(ox, oy, ang, d, { x: BOUNDS.x1, y: -400, w: 400, h: 1600 }));
  d = Math.min(d, rayRect(ox, oy, ang, d, { x: -400, y: BOUNDS.y0 - 46 - 400, w: 2200, h: 400 }));
  d = Math.min(d, rayRect(ox, oy, ang, d, { x: -400, y: BOUNDS.y1 + 6, w: 2200, h: 400 }));
  for (const r of rects) d = Math.min(d, rayRect(ox, oy, ang, d, r));
  return d;
}
function lineOfSight(x1, y1, x2, y2, rects, clouds) {
  for (const r of rects) if (segRect(x1, y1, x2, y2, r)) return false;
  for (const c of clouds || []) {
    // distance from cloud centre to segment
    const vx = x2 - x1, vy = y2 - y1, L2 = vx * vx + vy * vy || 1;
    const t = clamp(((c.x - x1) * vx + (c.y - y1) * vy) / L2, 0, 1);
    if (dist(c.x, c.y, x1 + vx * t, y1 + vy * t) < c.r * 0.72) return false;
  }
  return true;
}

const game = { screen: 'menu', levelIdx: 0, level: null, player: null,
  guards: [], dogs: [], cameras: [], steam: [], ripples: [], prints: [],
  particles: [], decoyFly: null, detection: 0, alarms: 0, totalAlarms: 0,
  platesGot: 0, goldGot: 0, decoys: 0, inks: 0, hasKey: false,
  time: 0, totalTime: 0, pressT: 0, roaring: false, lightsOff: 0,
  caughtT: 0, toast: '', toastT: 0, nearMiss: 0, muted: false,
  stars: [0,0,0,0,0,0], onEvent: null };
function evt(name, data) { if (game.onEvent) game.onEvent(name, data || {}); }

function loadLevel(idx) {
  const def = LEVELS[idx];
  game.levelIdx = idx; game.level = def;
  game.player = { x: def.start[0], y: def.start[1], face: 0, moving: false,
    sneaking: false, stepT: 0, pickupT: 0, throwT: 0, inInk: false, onPallet: false };
  game.guards = def.guards.map(g => ({ type: g.type, path: g.path, speed: g.speed,
    x: g.path[0][0], y: g.path[0][1], wp: 1 % g.path.length, face: 0,
    state: 'patrol', detect: 0, tx: g.path[0][0], ty: g.path[0][1],
    waitT: 0, loseT: 0, scanPh: Math.random() * 6 }));
  game.dogs = def.dogs.map(g => ({ type: 'dog', path: g.path, speed: g.speed,
    x: g.path[0][0], y: g.path[0][1], wp: 1 % g.path.length, face: 0,
    state: 'patrol', scent: 0, barkT: 0, tx: g.path[0][0], ty: g.path[0][1] }));
  game.cameras = def.cameras.map(c => ({ ...c, face: c.base, detect: 0, ph: Math.random() * 6 }));
  game.valves = def.valves.map(v => ({ ...v, cool: 0 }));
  game.plates = def.plates.map(p => ({ x: p[0], y: p[1], got: false }));
  game.golds = def.gold.map(p => ({ x: p[0], y: p[1], got: false }));
  game.key = def.keyAt ? { x: def.keyAt[0], y: def.keyAt[1], got: false } : null;
  game.gateOpen = false;
  game.steam = []; game.ripples = []; game.prints = []; game.particles = [];
  game.decoyFly = null; game.detection = 0; game.alarms = 0;
  game.platesGot = 0; game.goldGot = 0; game.decoys = def.decoys;
  game.inks = def.inks; game.hasKey = false; game.time = 0;
  game.pressT = def.pressPeriod - 2.2; game.roaring = false;
  game.lightsOff = 0; game.caughtT = 0; game.nearMiss = 0;
  game.toast = def.name + ' — ' + def.sub; game.toastT = 4;
  game.screen = 'play';
  return def;
}
function blockers() {
  const rects = game.level.props.map(p => propRects(p).body);
  if (game.level.gate && !game.gateOpen) {
    const g = game.level.gate;
    rects.push({ x: g.x - g.w / 2, y: g.y - g.h, w: g.w, h: g.h });
  }
  return rects;
}
function solidFeet() {
  const rects = game.level.props.map(p => propRects(p).feet);
  if (game.level.gate && !game.gateOpen) {
    const g = game.level.gate;
    rects.push({ x: g.x - g.w / 2, y: g.y - 34, w: g.w, h: 40 });
  }
  return rects;
}
function collide(e, r) {
  e.x = clamp(e.x, BOUNDS.x0 + r, BOUNDS.x1 - r);
  e.y = clamp(e.y, BOUNDS.y0 + r, BOUNDS.y1);
  for (const s of solidFeet()) {
    const nx = clamp(e.x, s.x, s.x + s.w), ny = clamp(e.y, s.y, s.y + s.h);
    const d = dist(e.x, e.y, nx, ny);
    if (d < r && d > 0.01) { e.x += (e.x - nx) / d * (r - d); e.y += (e.y - ny) / d * (r - d); }
    else if (d <= 0.01) e.y = s.y + s.h + r;
  }
}
function inZone(zones, x, y) {
  return zones.some(z => x > z.x - z.w / 2 && x < z.x + z.w / 2 &&
                         y > z.y - z.h / 2 && y < z.y + z.h / 2);
}
function playerInSteam() {
  const p = game.player;
  return game.steam.some(c => dist(p.x, p.y - 30, c.x, c.y) < c.r);
}
function pressMasked() { return game.roaring || playerInSteam(); }
function playerNoiseRadius() {
  const p = game.player;
  if (!p.moving) return 0;
  let r = p.sneaking ? 44 : 152;
  if (p.onPallet) r = Math.max(r, 235);
  if (pressMasked()) r = 0;
  return r;
}
function emitNoise(x, y, radius, kind) {
  if (radius <= 0) return;
  game.ripples.push({ x, y, r: 8, max: radius, a: 0.55, kind: kind || 'step' });
  for (const g of game.guards) {
    if (g.type === 'editor') continue;
    if (dist(g.x, g.y, x, y) < radius && g.state !== 'alert') {
      g.state = 'suspicious'; g.tx = x; g.ty = y; g.waitT = 0;
      evt('suspicious', { guard: g });
    }
  }
  for (const d of game.dogs)
    if (dist(d.x, d.y, x, y) < radius * 0.8) { d.tx = x; d.ty = y; d.state = 'track'; }
}
function seenBy(e, rangeMul) {
  const p = game.player, t = GUARD_TYPES[e.type];
  const ox = e.x, oy = e.y - (e.type === 'camera' ? 0 : 56);
  const px = p.x, py = p.y - 42;
  const d = dist(ox, oy, px, py);
  const range = t.range * (rangeMul || 1) * (game.lightsOff > 0 ? 0.66 : 1);
  if (d > range) return 0;
  const ang = Math.atan2(py - oy, px - ox);
  if (Math.abs(angDiff(ang, e.face)) > t.fov / 2 && d > 46) return 0;
  if (playerInSteam()) return 0;
  if (!lineOfSight(ox, oy, px, py, blockers(), game.steam)) return 0;
  let rate = t.detect * (1.25 - d / range) * 1.15;
  if (p.sneaking) rate *= 0.5;
  if (!p.moving) rate *= 0.72;
  if (game.level.lamps.some(l => dist(p.x, p.y, l.x, l.y) < 135) && game.lightsOff <= 0)
    rate *= 1.6;
  return Math.max(rate, 0.12);
}
function openValve(v) {
  if (v.cool > 0) return false;
  v.cool = 8;
  for (let i = 0; i < 9; i++) {
    const d = 34 + i * 30;
    game.steam.push({ x: v.x + Math.cos(v.dir) * d, y: v.y - 46 + Math.sin(v.dir) * d * 0.55,
      r: 30 + i * 6, life: 4.6 - i * 0.16, maxLife: 4.6, vx: Math.cos(v.dir) * 26,
      vy: Math.sin(v.dir) * 12 - 6, ph: i * 1.7 });
  }
  emitNoise(v.x, v.y, 90, 'steam');
  evt('steam', { x: v.x, y: v.y });
  return true;
}
function throwDecoy(tx, ty) {
  if (game.decoys <= 0 || game.decoyFly) return false;
  const p = game.player, d = dist(p.x, p.y, tx, ty);
  if (d > 350) { tx = p.x + (tx - p.x) / d * 350; ty = p.y + (ty - p.y) / d * 350; }
  game.decoys--; p.throwT = 0.45;
  game.decoyFly = { x: p.x, y: p.y - 60, sx: p.x, sy: p.y - 60, tx, ty, t: 0 };
  evt('throw', {});
  return true;
}
function inkSmoke() {
  if (game.inks <= 0) return false;
  game.inks--;
  const p = game.player;
  for (let i = 0; i < 6; i++)
    game.steam.push({ x: p.x + (i - 2.5) * 26, y: p.y - 44 + (i % 2) * 16,
      r: 44 + i * 5, life: 3.6, maxLife: 3.6, vx: (i - 2.5) * 7, vy: -9,
      ph: i * 2.1, ink: true });
  for (const g of game.guards) g.detect = Math.min(g.detect, 0.25);
  for (const d of game.dogs) d.scent = 0;
  evt('ink', {});
  return true;
}
function interact() {
  const p = game.player, def = game.level;
  for (const v of game.valves)
    if (dist(p.x, p.y, v.x, v.y) < 86) return openValve(v) ? 'valve' : 'cooling';
  if (def.breaker && dist(p.x, p.y, def.breaker.x, def.breaker.y) < 86) {
    game.lightsOff = 12; evt('breaker', {});
    game.toast = 'Lights out — cones shrink, cameras sleep'; game.toastT = 2.6;
    return 'breaker';
  }
  if (def.gate && !game.gateOpen && dist(p.x, p.y, def.gate.x, def.gate.y) < 110) {
    if (game.hasKey) { game.gateOpen = true; evt('gate', {});
      game.toast = 'The master key turns. Gate open.'; game.toastT = 2.6; return 'gate'; }
    game.toast = 'Locked. The gold master key must be somewhere…'; game.toastT = 2.6;
    evt('locked', {}); return 'locked';
  }
  if (def.vents.length === 2)
    for (let i = 0; i < 2; i++)
      if (dist(p.x, p.y, def.vents[i].x, def.vents[i].y) < 74) {
        const o = def.vents[1 - i]; p.x = o.x; p.y = o.y + 26;
        emitNoise(p.x, p.y, 70, 'vent'); evt('vent', {}); return 'vent';
      }
  return null;
}
function caught(by) {
  game.alarms++; game.totalAlarms++; game.caughtT = 1.5;
  game.detection = 0;
  for (const g of game.guards) { g.detect = 0; g.state = 'patrol'; }
  for (const d of game.dogs) { d.scent = 0; d.state = 'patrol'; }
  for (const c of game.cameras) c.detect = 0;
  game.player.x = game.level.start[0]; game.player.y = game.level.start[1];
  game.toast = 'SPOTTED by ' + by + '! Back to the shadows — plates kept.';
  game.toastT = 3;
  evt('caught', { by });
}
function ghostRank() {
  const a = game.alarms, t = game.time;
  if (a === 0 && t < 150) return { rank: 'GHOST', stars: 3 };
  if (a === 0) return { rank: 'SHADOW', stars: 3 };
  if (a === 1) return { rank: 'WHISPER', stars: 2 };
  if (a <= 3) return { rank: 'RUMBLE', stars: 1 };
  return { rank: 'EXTRA! EXTRA!', stars: 1 };
}
function moveToward(e, tx, ty, speed, dt) {
  const d = dist(e.x, e.y, tx, ty);
  if (d < 6) return true;
  const ang = Math.atan2(ty - e.y, tx - e.x);
  e.face += clamp(angDiff(ang, e.face), -dt * 5.2, dt * 5.2);
  e.x += Math.cos(ang) * Math.min(speed * dt, d);
  e.y += Math.sin(ang) * Math.min(speed * dt, d) * 0.92;
  collide(e, 15);
  return d < 16;
}
function updateGuard(g, dt) {
  const rate = seenBy(g);
  if (rate > 0) {
    const before = g.detect;
    g.detect = clamp(g.detect + rate * dt, 0, 1);
    g.tx = game.player.x; g.ty = game.player.y; g.loseT = 0;
    if (g.detect >= 1 && g.state !== 'alert') {
      g.state = 'alert'; evt('alert', { guard: g });
    } else if (g.detect > 0.34 && g.state === 'patrol') {
      g.state = 'suspicious'; evt('suspicious', { guard: g });
    }
    if (before > 0.55 && g.detect <= before) game.nearMiss++;
  } else {
    if (g.detect > 0.55) game.nearMiss += dt;
    g.detect = clamp(g.detect - dt * (g.state === 'alert' ? 0.1 : 0.34), 0, 1);
    g.loseT += dt;
  }
  game.detection = Math.max(game.detection, g.detect);
  if (g.type === 'editor') {
    g.face = Math.PI / 2 + Math.sin(game.time * 0.45 + g.scanPh) * 0.85;
    if (g.state === 'alert') { caught('the editor'); }
    return;
  }
  if (g.state === 'alert') {
    moveToward(g, game.player.x, game.player.y, GUARD_TYPES[g.type].chase, dt);
    if (dist(g.x, g.y, game.player.x, game.player.y) < 36) caught('a lantern guard');
    else if (g.loseT > 3.2) { g.state = 'suspicious'; g.detect = 0.45; }
  } else if (g.state === 'suspicious') {
    if (moveToward(g, g.tx, g.ty, g.speed * 1.45, dt)) {
      g.waitT += dt;
      g.face += Math.sin(game.time * 2.2 + g.scanPh) * dt * 1.7;
      if (g.waitT > 2.1) { g.state = 'patrol'; g.waitT = 0; g.detect = Math.min(g.detect, 0.2); }
    }
  } else {
    const wp = g.path[g.wp % g.path.length];
    if (moveToward(g, wp[0], wp[1], g.speed, dt)) {
      g.waitT += dt;
      if (g.waitT > 0.7) { g.wp = (g.wp + 1) % g.path.length; g.waitT = 0; }
    }
  }
}
function updateDog(d, dt) {
  const p = game.player;
  const scentRange = p.sneaking ? 118 : 176;
  const smelled = !playerInSteam() && dist(d.x, d.y, p.x, p.y) < scentRange;
  if (smelled) { d.scent = clamp(d.scent + dt * 0.75, 0, 1); d.tx = p.x; d.ty = p.y; d.state = 'track'; }
  else d.scent = clamp(d.scent - dt * 0.22, 0, 1);
  d.barkT = Math.max(0, d.barkT - dt);
  if (d.scent > 0.62 && d.barkT <= 0) {
    d.barkT = 2.6; evt('bark', { dog: d });
    for (const g of game.guards)
      if (g.type !== 'editor' && dist(g.x, g.y, d.x, d.y) < 430 && g.state !== 'alert') {
        g.state = 'suspicious'; g.tx = p.x; g.ty = p.y; g.detect = Math.max(g.detect, 0.4);
      }
  }
  if (dist(d.x, d.y, p.x, p.y) < 34 && d.scent > 0.3) { caught('the press dog'); return; }
  if (d.state === 'track' && d.scent > 0.08) {
    moveToward(d, d.tx, d.ty, d.speed * 1.5, dt);
    if (d.scent <= 0.08) d.state = 'patrol';
  } else {
    const wp = d.path[d.wp % d.path.length];
    if (moveToward(d, wp[0], wp[1], d.speed, dt)) d.wp = (d.wp + 1) % d.path.length;
  }
}
function update(dt, input) {
  if (game.screen !== 'play') return;
  input = input || {};
  game.time += dt; game.totalTime += dt;
  game.toastT = Math.max(0, game.toastT - dt);
  game.caughtT = Math.max(0, game.caughtT - dt);
  game.lightsOff = Math.max(0, game.lightsOff - dt);
  game.detection = Math.max(0, game.detection - dt * 0.5);
  // press roar cycle — the signature mask
  const def = game.level;
  game.pressT += dt;
  const wasRoaring = game.roaring;
  game.roaring = game.pressT >= def.pressPeriod;
  if (game.pressT >= def.pressPeriod + def.roar) game.pressT = 0;
  if (game.roaring && !wasRoaring) {
    evt('roar', {});
    for (let i = 0; i < 26; i++)
      game.particles.push({ x: Math.random() * W, y: 90 + Math.random() * 200,
        vx: 30 + Math.random() * 70, vy: 24 + Math.random() * 46,
        life: 2.4, rot: Math.random() * 6, kind: 'paper' });
  }
  // player
  const p = game.player;
  let mx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  let my = (input.down ? 1 : 0) - (input.up ? 1 : 0);
  p.sneaking = !!input.sneak;
  p.moving = !!(mx || my) && game.caughtT <= 0;
  p.inInk = inZone(def.inksAt, p.x, p.y);
  p.onPallet = inZone(def.pallets, p.x, p.y);
  if (p.moving) {
    const L = Math.hypot(mx, my); mx /= L; my /= L;
    let speed = p.sneaking ? 104 : 196;
    if (p.inInk) speed *= 0.55;
    p.x += mx * speed * dt; p.y += my * speed * dt * 0.92;
    p.face = Math.atan2(my, mx);
    collide(p, 15);
    p.stepT -= dt;
    if (p.stepT <= 0) {
      p.stepT = p.sneaking ? 0.42 : 0.3;
      const r = playerNoiseRadius();
      if (r > 0) emitNoise(p.x, p.y, r, p.onPallet ? 'creak' : 'step');
      else if (pressMasked()) game.ripples.push({ x: p.x, y: p.y, r: 6, max: 44, a: 0.3, kind: 'masked' });
      evt('step', { masked: pressMasked(), pallet: p.onPallet });
      if (p.inInk) game.prints.push({ x: p.x, y: p.y, a: 0.85, life: 14 });
    }
  }
  p.pickupT = Math.max(0, p.pickupT - dt);
  p.throwT = Math.max(0, p.throwT - dt);
  // pickups
  for (const pl of game.plates)
    if (!pl.got && dist(p.x, p.y, pl.x, pl.y) < 44) {
      pl.got = true; game.platesGot++; p.pickupT = 1.1; evt('plate', {});
      game.toast = 'Plate ' + game.platesGot + '/' + game.plates.length +
        (game.platesGot >= game.plates.length ? ' — to the green door!' : '');
      game.toastT = 2.6;
    }
  for (const g of game.golds)
    if (!g.got && dist(p.x, p.y, g.x, g.y) < 42) {
      g.got = true; game.goldGot++; evt('gold', {});
      game.toast = 'Gold type sort pocketed.'; game.toastT = 2;
    }
  if (game.key && !game.key.got && dist(p.x, p.y, game.key.x, game.key.y) < 44) {
    game.key.got = true; game.hasKey = true; evt('key', {});
    game.toast = 'Master key! E at the gate.'; game.toastT = 2.6;
  }
  // decoy flight
  if (game.decoyFly) {
    const f = game.decoyFly; f.t += dt * 2.1;
    f.x = f.sx + (f.tx - f.sx) * f.t;
    f.y = f.sy + (f.ty - f.sy) * f.t - Math.sin(Math.min(f.t, 1) * Math.PI) * 74;
    if (f.t >= 1) { emitNoise(f.tx, f.ty, 268, 'clink'); evt('clink', { x: f.tx, y: f.ty });
      game.decoyFly = null; }
  }
  // steam / ripples / prints / particles
  for (const v of game.valves) v.cool = Math.max(0, v.cool - dt);
  game.steam = game.steam.filter(c => (c.life -= dt) > 0);
  for (const c of game.steam) { c.x += c.vx * dt; c.y += c.vy * dt; c.r += dt * 7; }
  game.ripples = game.ripples.filter(r => (r.r += dt * 190) < r.max);
  game.prints = game.prints.filter(pr => (pr.life -= dt) > 0);
  game.particles = game.particles.filter(pt => (pt.life -= dt) > 0);
  for (const pt of game.particles) { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.rot += dt * 3; }
  // actors
  if (game.caughtT <= 0) {
    for (const g of game.guards) updateGuard(g, dt);
    for (const d of game.dogs) updateDog(d, dt);
    for (const c of game.cameras) {
      c.face = c.base + Math.sin(game.time * 0.55 + c.ph) * c.sweep;
      const rate = game.lightsOff > 0 ? 0 : seenBy({ ...c, type: 'camera', y: c.y + 56 });
      if (rate > 0) {
        c.detect = clamp(c.detect + rate * dt, 0, 1);
        game.detection = Math.max(game.detection, c.detect);
        if (c.detect >= 1) { c.detect = 0.3; caught('a brass camera'); }
      } else c.detect = clamp(c.detect - dt * 0.3, 0, 1);
    }
  }
  // exit
  if (dist(p.x, p.y, def.exit[0], def.exit[1]) < 52) {
    if (game.platesGot >= game.plates.length) {
      const gr = ghostRank();
      game.stars[game.levelIdx] = Math.max(game.stars[game.levelIdx], gr.stars);
      game.screen = game.levelIdx >= LEVELS.length - 1 ? 'final' : 'clear'; game.toastT = 0;
      evt('clear', { rank: gr.rank });
    } else if (game.toastT <= 0) {
      game.toast = 'The door needs every plate: ' + game.platesGot + '/' + game.plates.length;
      game.toastT = 2.2;
    }
  }
}
