'use strict';
/* LAST TRAIN TO DAWN — main loop and game state.
   Pip the fox courier sneaks four sleeping-car carriages before dawn:
   lift each carriage's treasure, stay out of the lantern cones, keep
   the passengers asleep, and slip through the dawn door. */
LT.Game = {
  state: 'title', t: 0, levelIdx: 1, level: LT.LEVELS[1],
  player: null, guards: [], dog: null, coins: [], lampsOn: [],
  carry: false, hidden: false, detection: 0, noiseRadius: 0,
  alarms: 0, totalAlarms: 0, coinsGot: 0, totalCoins: 0,
  coinsLeft: 3, smokeLeft: 2, smokeT: 0, coinFlight: null,
  catWake: 0, catMeowed: false, wakeMeter: 0, stepT: 0,
  toastMsg: '', toastT: 0, cleared: [false, false, false, false],
  levelTime: 0, totalStars: 0, caughtMsg: '', shake: 0, keys: {},
  dust: [], rings: [], puffs: [], sparks: [],
  toast(msg) { this.toastMsg = msg; this.toastT = 2.6; },
  loadLevel(idx, keepAlarms) {
    this.levelIdx = idx; this.level = LT.LEVELS[idx];
    const L = this.level;
    this.player = { x: L.startX, y: LT.FLOOR, vx: 0, vy: 0, dir: 1, crouch: false,
      moving: false, onGround: true, phase: 0, throwT: 0, landT: 0 };
    this.guards = L.guards.map(g => LT.makeGuard(g, this.alarms));
    this.dog = LT.makeDog(L.dog);
    this.coins = L.coins.map(cn => ({ x: cn[0], y: cn[1], got: false }));
    this.lampsOn = L.lamps.map(() => true);
    this.carry = false; this.hidden = false; this.detection = 0;
    this.coinsGot = 0; this.coinsLeft = 3; this.smokeLeft = 2; this.smokeT = 0;
    this.coinFlight = null; this.catWake = 0; this.catMeowed = false;
    this.wakeMeter = 0; this.levelTime = 0;
    if (!keepAlarms) this.alarms = 0;
    LT.initAmbient(this);
  },
  startRun() {
    this.totalAlarms = 0; this.totalCoins = 0; this.totalStars = 0;
    this.cleared = [false, false, false, false]; this.alarms = 0;
    this.loadLevel(0); this.state = 'map';
  },
  caught(msg) {
    if (this.state !== 'play') return;
    this.alarms++; this.totalAlarms++; this.caughtMsg = msg; this.shake = 14;
    LT.Audio.alarm();
    if (this.alarms >= 3) { this.state = 'gameover'; return; }
    const idx = this.levelIdx, alarms = this.alarms;
    this.loadLevel(idx, true); this.alarms = alarms;
    this.guards = this.level.guards.map(g => LT.makeGuard(g, alarms));
    this.toast(msg + ' Alarm ' + alarms + '/3 — back to the carriage door.');
    this.state = 'play';
  },
  clearLevel() {
    this.cleared[this.levelIdx] = true;
    this.totalCoins += this.coinsGot;
    const ghost = this.alarms === 0, rich = this.coinsGot >= 4, swift = this.levelTime < 75;
    this.totalStars = Math.max(this.totalStars, (ghost ? 1 : 0) + (rich ? 1 : 0) + (swift ? 1 : 0));
    LT.Audio.door();
    if (this.levelIdx >= 3) {
      this.totalStars = this.totalAlarms === 0 ? 3 : this.totalAlarms === 1 ? 2 : 1;
      if (this.totalCoins >= 14 && this.totalStars < 3) this.totalStars++;
      this.state = 'win';
    } else {
      this.loadLevel(this.levelIdx + 1);
      this.state = 'map';
    }
  },
  updatePlayer(dt) {
    const p = this.player, k = this.keys;
    const left = k['arrowleft'] || k['a'], right = k['arrowright'] || k['d'];
    p.crouch = !!(k['arrowdown'] || k['s'] || k['shift']);
    const speed = p.crouch ? 118 : (this.carry ? 238 : 268);
    const accel = p.onGround ? 2400 : 1500;
    if (left) { p.vx -= accel * dt; p.dir = -1; }
    if (right) { p.vx += accel * dt; p.dir = 1; }
    if (!left && !right) p.vx *= Math.pow(0.0001, dt * (p.onGround ? 1 : 0.25));
    p.vx = LT.clamp(p.vx, -speed, speed);
    if ((k['arrowup'] || k['w'] || k[' ']) && p.onGround && !p.crouch) {
      p.vy = -560; p.onGround = false; LT.Audio.noise(0.06, 0.02, 700);
    }
    p.vy += 1500 * dt;
    const prevY = p.y;
    p.x = LT.clamp(p.x + p.vx * dt, 56, 1224);
    p.y += p.vy * dt;
    /* land on floor or platforms */
    let ground = LT.FLOOR;
    this.level.platforms.forEach(pf => {
      if (p.x > pf.x - 8 && p.x < pf.x + pf.w + 8 && prevY <= pf.y + 2 && p.y >= pf.y && p.vy >= 0)
        ground = Math.min(ground, pf.y);
    });
    if (p.y >= ground) {
      if (!p.onGround && p.vy > 320) { p.landT = 0.16; LT.Audio.noise(0.07, 0.03, 500); }
      p.y = ground; p.vy = 0; p.onGround = true;
    } else if (p.y < ground - 2) p.onGround = false;
    p.moving = Math.abs(p.vx) > 24;
    if (p.moving && p.onGround) p.phase += dt * (p.crouch ? 7.5 : 11.5);
    if (p.throwT > 0) p.throwT -= dt;
    if (p.landT > 0) p.landT -= dt;
    /* objective pickup */
    const L = this.level;
    if (!this.carry && Math.abs(p.x - L.objX) < 52 && Math.abs(p.y - L.objY) < 74) {
      this.carry = true; LT.Audio.pickup();
      this.sparks.push({ x: L.objX, y: L.objY - 34, t: 0, kind: 'pickup' });
      this.toast(L.objective + ' lifted! Now the dawn door, quietly.');
    }
    /* coins */
    this.coins.forEach(coin => {
      if (!coin.got && Math.abs(p.x - coin.x) < 40 && Math.abs((p.y - 56) - coin.y) < 62) {
        coin.got = true; this.coinsGot++; LT.Audio.coin();
        this.sparks.push({ x: coin.x, y: coin.y, t: 0, kind: 'coin' });
      }
    });
    /* exit */
    if (Math.abs(p.x - L.exitX) < 46 && p.y > LT.FLOOR - 8) {
      if (this.carry) this.clearLevel();
      else if (this.toastT <= 0) this.toast('Locked. Lift the ' + L.objective + ' first.');
    }
  },
  update(dt) {
    this.t += dt;
    if (this.toastT > 0) this.toastT -= dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 34);
    LT.Audio.update(dt, this.state === 'play');
    if (this.state === 'title' || this.state === 'map' || this.state === 'win') {
      this.guards.forEach(g => LT.updateGuard(g, dt, this));
      LT.updateAmbient(dt, this);
      return;
    }
    if (this.state !== 'play') return;
    this.levelTime += dt;
    this.updatePlayer(dt);
    LT.updateHiding(this);
    LT.updateNoise(dt, this);
    this.guards.forEach(g => LT.updateGuard(g, dt, this));
    LT.updateDog(this.dog, dt, this);
    LT.updateCatAndPassengers(dt, this);
    LT.updateDetection(dt, this);
    LT.updateCoinFlight(dt, this);
    LT.updateAmbient(dt, this);
  },
  draw(c) {
    c.save();
    if (this.shake > 0) c.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake * 0.6);
    if (this.state === 'title') { LT.drawTitlePoster(c, this); c.restore(); return; }
    if (this.state === 'map') { LT.drawRouteMap(c, this); c.restore(); return; }
    if (this.state === 'win') { LT.drawDawnWin(c, this); c.restore(); return; }
    const L = this.level;
    LT.drawCarriageBack(c, this);
    /* sleeping passengers on the back seats */
    L.passengers.forEach((px, i) => {
      c.fillStyle = L.uphol; LT.rr(c, px - 74, 478, 152, 134, 24); c.fill(); LT.outline(c, 3.5);
      c.fillStyle = 'rgba(255,255,255,0.14)'; LT.rr(c, px - 62, 488, 128, 26, 14); c.fill();
      LT.drawSleepingPassenger(c, px, 540, this.t, i + this.levelIdx);
    });
    LT.drawPlatforms(c, this);
    LT.drawExitDoor(c, this);
    /* cones under characters, cut by cover */
    this.guards.forEach(g => LT.drawVisionCone(c, g, this));
    this.guards.forEach(g => { LT.drawGuard(c, g, this.t); LT.drawSuspicion(c, g.x, g.y - 196, g.suspicion, this.t); });
    if (this.dog) { LT.drawDog(c, this.dog, this.t); LT.drawSuspicion(c, this.dog.x, this.dog.y - 118, this.dog.scent, this.t); }
    LT.drawObjective(c, this);
    /* hero, then foreground cover occludes a crouching hero */
    if (this.player) LT.drawFoxCourier(c, this.player, this.t, this.carry);
    L.covers.forEach(cv => LT.drawCover(c, cv, this));
    if (L.cat) LT.drawSleepingCat(c, L.cat.x, LT.FLOOR, this.t, this.catWake);
    LT.drawLampGlow(c, this);
    LT.drawAmbient(c, this);
    LT.drawForeground(c, this);
    c.restore();
    LT.drawHUD(c, this);
    if (this.state === 'pause') LT.drawOverlayCard(c, 'Paused', [
      'The train rolls on without you…', 'ENTER — resume', 'R — restart carriage · M — mute'], '#35647c');
    if (this.state === 'gameover') LT.drawOverlayCard(c, 'The carriage woke!', [
      this.caughtMsg, 'Three alarms — the inspector wins this ride.',
      'ENTER — sneak aboard again'], '#8e3b46');
  }
};
/* ---- boot, input, deterministic screenshot staging (?scene=...) ---- */
(function boot() {
  const canvas = document.getElementById('game');
  const c = canvas.getContext('2d');
  const G = LT.Game;
  G.loadLevel(1);
  const params = new URLSearchParams(location.search);
  const scene = params.get('scene');
  if (scene === 'cover') {
    G.state = 'play'; G.loadLevel(1); G.t = 7.3;
    G.player.x = 638; G.player.crouch = true; G.player.dir = 1;
    G.guards[0].x = 468; G.guards[0].dir = 1; G.guards[0].suspicion = 0.42; G.guards[0].pauseT = 9;
    G.guards[1].x = 908; G.guards[1].dir = -1; G.guards[1].pauseT = 9;
    G.guards[2].x = 232; G.guards[2].dir = 1; G.guards[2].pauseT = 9;
    G.detection = 0.42; G.coinsGot = 2; G.coinsLeft = 2;
    G.coinFlight = { x: 952, y: 372, vx: 0, vy: 0, t: 0, trail: [[700, 470], [770, 420], [850, 390], [952, 372]] };
    G.rings.push({ x: 638, y: LT.FLOOR - 4, r: 64, max: 200, a: 0.55 });
  } else if (scene === 'sleep') {
    G.state = 'play'; G.loadLevel(0); G.t = 11.7;
    G.player.x = 518; G.player.crouch = true; G.player.dir = 1; G.carry = false;
    G.guards[0].x = 762; G.guards[0].dir = -1; G.guards[0].suspicion = 0.3; G.guards[0].pauseT = 9;
    G.guards[1].x = 1096; G.guards[1].dir = -1; G.guards[1].pauseT = 9;
    G.detection = 0.3; G.coinsGot = 3;
  } else if (scene === 'mail') {
    G.state = 'play'; G.loadLevel(2); G.t = 5.9;
    G.player.x = 788; G.player.crouch = true; G.player.dir = 1; G.hidden = true;
    G.guards[0].x = 668; G.guards[0].dir = 1; G.guards[0].pauseT = 9;
    G.guards[1].x = 488; G.guards[1].dir = 1; G.guards[1].pauseT = 9;
    if (G.dog) { G.dog.x = 1018; G.dog.dir = -1; G.dog.scent = 0.46; }
    G.detection = 0.46; G.coinsGot = 2; G.smokeLeft = 1;
    for (let i = 0; i < 10; i++) G.puffs.push({ x: 726 + i * 8, y: 520 - (i % 4) * 22, r: 24 + (i % 3) * 10, vx: 0, vy: 0, t: 0.4 });
  } else if (scene === 'win') {
    G.state = 'win'; G.t = 3.4; G.totalCoins = 16; G.totalAlarms = 0; G.totalStars = 3;
  } else if (scene === 'title') {
    G.state = 'title'; G.loadLevel(1); G.t = 7.3;
    G.guards[0].x = 430; G.guards[0].dir = 1; G.guards[0].pauseT = 9;
    G.guards[1].x = 1052; G.guards[1].dir = -1; G.guards[1].pauseT = 9;
    G.guards[2].x = 232; G.guards[2].dir = 1; G.guards[2].pauseT = 9;
  } else if (scene === 'map') {
    G.state = 'map'; G.levelIdx = 1; G.cleared = [true, false, false, false]; G.t = 2.2;
  }
  window.addEventListener('keydown', e => {
    const key = e.key.toLowerCase();
    G.keys[key] = true; LT.Audio.init();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) e.preventDefault();
    if (key === 'enter') {
      if (G.state === 'title') G.startRun();
      else if (G.state === 'map') { G.loadLevel(G.levelIdx); G.state = 'play'; }
      else if (G.state === 'pause') G.state = 'play';
      else if (G.state === 'gameover' || G.state === 'win') G.startRun();
    }
    if (G.state === 'map' && ['1', '2', '3', '4'].includes(key)) G.levelIdx = Number(key) - 1;
    if (key === 'p' && (G.state === 'play' || G.state === 'pause')) G.state = G.state === 'play' ? 'pause' : 'play';
    if (key === 'm') LT.Audio.muted = !LT.Audio.muted;
    if (key === 'r' && (G.state === 'play' || G.state === 'pause')) { const a = G.alarms; G.loadLevel(G.levelIdx, true); G.alarms = a; G.state = 'play'; }
    if (G.state === 'play') {
      if (key === 'q') LT.useSmoke(G);
      if (key === 'f') LT.snuffNearestLamp(G);
      if (key === 'e') { /* interact is automatic; E also throws a coin ahead */
        LT.throwCoin(G, G.player.x + G.player.dir * 300, LT.FLOOR - 10);
      }
    }
  });
  window.addEventListener('keyup', e => { G.keys[e.key.toLowerCase()] = false; });
  canvas.addEventListener('pointerdown', e => {
    LT.Audio.init();
    if (G.state !== 'play') return;
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) * LT.W / r.width, y = (e.clientY - r.top) * LT.H / r.height;
    LT.throwCoin(G, x, Math.min(y, LT.FLOOR - 8));
  });
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!scene) G.update(dt); else G.t += dt * 0.0; /* staged scenes hold their pose */
    G.draw(c);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  window.LT_GAME = G; /* for headless playtests */
})();
