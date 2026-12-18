'use strict';
/* PRESSRUN boot, input, loop, and deterministic ?shot= staging for
   screenshot posters (menu/cover/steam/dog/camera/pause/win/levels/how). */
(function () {
  if (typeof document === 'undefined') return;
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const keys = {};
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  game.onEvent = (name, data) => AudioSys.play(name, data);
  loadImages();
  loadLevel(0); game.screen = 'menu';

  function input() {
    return { left: keys.KeyA || keys.ArrowLeft, right: keys.KeyD || keys.ArrowRight,
      up: keys.KeyW || keys.ArrowUp, down: keys.KeyS || keys.ArrowDown,
      sneak: keys.ShiftLeft || keys.ShiftRight };
  }
  function toGame(ev) {
    const r = canvas.getBoundingClientRect();
    return { x: (ev.clientX - r.left) * W / r.width,
             y: (ev.clientY - r.top) * H / r.height };
  }
  function btnAt(x, y) {
    if (game.screen === 'menu')
      for (const b of MENU_BTNS)
        if (x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h) return b.id;
    if (game.screen === 'levels') {
      for (let i = 0; i < 6; i++) {
        const bx = 292 + (i % 3) * 240, by = 188 + Math.floor(i / 3) * 168;
        if (x > bx && x < bx + 216 && y > by && y < by + 142) return 'lv' + i;
      }
      if (x > 540 && x < 740 && y > 552 && y < 600) return 'back';
    }
    if (game.screen === 'how' && x > 540 && x < 740 && y > 580 && y < 628) return 'back';
    if (game.screen === 'pause') {
      if (x > 530 && x < 750 && y > 272 && y < 326) return 'resume';
      if (x > 530 && x < 750 && y > 344 && y < 398) return 'restart';
      if (x > 530 && x < 750 && y > 416 && y < 470) return 'menu';
    }
    if ((game.screen === 'clear' || game.screen === 'final') &&
        x > 530 && x < 750 && y > 500 && y < 554) return 'next';
    return null;
  }
  canvas.addEventListener('mousemove', ev => {
    const p = toGame(ev); hoverBtn = btnAt(p.x, p.y);
    canvas.style.cursor = hoverBtn ? 'pointer' : 'crosshair';
  });
  canvas.addEventListener('click', ev => {
    AudioSys.init(); if (AudioSys.ctx) AudioSys.ctx.resume();
    const p = toGame(ev), b = btnAt(p.x, p.y);
    if (game.screen === 'menu') {
      if (b === 'play') loadLevel(0);
      else if (b === 'levels') game.screen = 'levels';
      else if (b === 'how') game.screen = 'how';
    } else if (game.screen === 'levels') {
      if (b && b.startsWith('lv')) loadLevel(+b.slice(2));
      else if (b === 'back') game.screen = 'menu';
    } else if (game.screen === 'how') { if (b === 'back') game.screen = 'menu'; }
    else if (game.screen === 'pause') {
      if (b === 'resume') game.screen = 'play';
      else if (b === 'restart') loadLevel(game.levelIdx);
      else if (b === 'menu') game.screen = 'menu';
    } else if (game.screen === 'clear') {
      if (b === 'next') loadLevel(game.levelIdx + 1);
    } else if (game.screen === 'final') {
      if (b === 'next') game.screen = 'menu';
    } else if (game.screen === 'play') throwDecoy(p.x, p.y);
  });
  addEventListener('keydown', ev => {
    AudioSys.init(); if (AudioSys.ctx) AudioSys.ctx.resume();
    keys[ev.code] = true;
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(ev.code))
      ev.preventDefault();
    if (ev.code === 'KeyM') game.muted = !game.muted;
    if (game.screen === 'menu' && (ev.code === 'Enter' || ev.code === 'Space')) loadLevel(0);
    else if (game.screen === 'play') {
      if (ev.code === 'KeyP' || ev.code === 'Escape') game.screen = 'pause';
      else if (ev.code === 'KeyR') loadLevel(game.levelIdx);
      else if (ev.code === 'KeyE' || ev.code === 'Space') interact();
      else if (ev.code === 'KeyQ') inkSmoke();
    } else if (game.screen === 'pause' &&
               (ev.code === 'KeyP' || ev.code === 'Escape')) game.screen = 'play';
    else if (game.screen === 'clear' && ev.code === 'Enter') loadLevel(game.levelIdx + 1);
  });
  addEventListener('keyup', ev => { keys[ev.code] = false; });

  /* deterministic staging so screenshots are posters, not accidents */
  function stage(name) {
    if (name === 'menu') { game.screen = 'menu'; return; }
    if (name === 'levels') { game.stars = [3, 2, 0, 0, 0, 0]; game.screen = 'levels'; return; }
    if (name === 'how') { game.screen = 'how'; return; }
    if (name === 'cover' || name === 'steam') {
      loadLevel(0);
      game.player.x = 560; game.player.y = 408; game.player.sneaking = true;
      game.player.face = 0; game.player.moving = true;
      const g = game.guards[0]; g.x = 812; g.y = 618; g.face = -2.55;
      g.state = 'suspicious'; g.detect = 0.46;
      openValve(game.valves[0]);
      for (let i = 0; i < 26; i++) update(1 / 60, {});
      game.player.x = 560; game.player.y = 408; game.player.sneaking = true;
      game.player.moving = true; game.detection = 0.46;
      game.ripples.push({ x: 560, y: 408, r: 58, max: 150, a: 0.5, kind: 'masked' });
      game.toast = ''; game.toastT = 0;
    } else if (name === 'dog') {
      loadLevel(1);
      game.player.x = 700; game.player.y = 560; game.player.sneaking = true;
      game.player.face = 0;
      const d = game.dogs[0]; d.x = 865; d.y = 592; d.face = Math.PI;
      d.scent = 0.58; d.state = 'track';
      const g = game.guards[0]; g.x = 415; g.y = 612; g.face = 0.15;
      for (let i = 0; i < 8; i++)
        game.prints.push({ x: 560 + i * 18, y: 585 - i * 4, a: 0.8, life: 12 });
      game.detection = 0.3; game.toast = ''; game.toastT = 0;
    } else if (name === 'camera') {
      loadLevel(4);
      game.hasKey = true; game.key.got = true;
      game.player.x = 520; game.player.y = 470; game.player.sneaking = true;
      game.player.face = 0;
      game.cameras[0].face = 1.05; game.cameras[0].detect = 0.4;
      game.cameras[1].face = -2.2;
      game.guards[0].x = 255; game.guards[0].y = 478; game.guards[0].face = 0.2;
      const g = game.guards[1]; g.x = 920; g.y = 430; g.face = Math.PI;
      g.state = 'suspicious'; g.detect = 0.4;
      game.detection = 0.42; game.toast = ''; game.toastT = 0;
    } else if (name === 'pause') {
      loadLevel(2); game.screen = 'pause';
      game.player.x = 520; game.player.y = 520;
    } else if (name === 'win') {
      loadLevel(0); game.platesGot = 1; game.goldGot = 1;
      game.time = 96; game.alarms = 0; game.screen = 'clear'; game.toastT = 0;
      game.player.x = 1080; game.player.y = 260;
    } else if (name === 'roar') {
      loadLevel(5);
      game.pressT = game.level.pressPeriod + 0.4; game.roaring = true;
      game.player.x = 640; game.player.y = 600; game.player.moving = true;
      game.player.face = 0;
      const g = game.guards[0]; g.x = 820; g.y = 330; g.face = 2.6;
      for (let i = 0; i < 20; i++)
        game.particles.push({ x: 140 + i * 56, y: 150 + (i % 5) * 66,
          vx: 40, vy: 30, life: 2, rot: i });
      game.toast = ''; game.toastT = 0;
    }
  }
  if (shot) stage(shot);
  else if (params.get('level')) loadLevel(clamp(+params.get('level') - 1, 0, 5));

  let last = performance.now(), simT = 0;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    simT += dt;
    if (!shot && game.screen === 'play') update(dt, input());
    ctx.clearRect(0, 0, W, H);
    if (imagesReady < IMG_NAMES.length) {
      ctx.fillStyle = '#0d1521'; ctx.fillRect(0, 0, W, H);
      ctx.font = 'bold 34px Georgia'; ctx.textAlign = 'center';
      ctx.fillStyle = '#e8d5ab';
      ctx.fillText('PRESSRUN', W / 2, H / 2 - 12);
      ctx.font = '16px Georgia'; ctx.fillStyle = '#9fb2c8';
      ctx.fillText('inking the plates… ' + imagesReady + '/' + IMG_NAMES.length, W / 2, H / 2 + 26);
      requestAnimationFrame(frame); return;
    }
    if (game.screen === 'menu') drawMenu(ctx, simT);
    else if (game.screen === 'levels') drawLevels(ctx);
    else if (game.screen === 'how') drawHow(ctx);
    else {
      drawWorld(ctx, shot ? 2.35 : simT);
      drawHUD(ctx, simT);
      if (game.screen === 'pause') drawPause(ctx);
      if (game.screen === 'clear') drawClear(ctx, false);
      if (game.screen === 'final') drawClear(ctx, true);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
