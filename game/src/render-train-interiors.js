'use strict';
/* Carriage interiors: dawn landscape rushing past the windows, panelled
   walls, brass lamps, patterned upholstery, luggage with stickers,
   dining tables with steam — four depth layers, one warm light source. */
LT.drawWindowLandscape = function (c, x, y, w, h, t, seed) {
  c.save(); LT.rr(c, x, y, w, h, 26); c.clip();
  const sky = c.createLinearGradient(x, y, x, y + h);
  sky.addColorStop(0, '#1d3350'); sky.addColorStop(0.45, '#4a5a7e');
  sky.addColorStop(0.72, '#e88a5e'); sky.addColorStop(1, '#ffd9a0');
  c.fillStyle = sky; c.fillRect(x, y, w, h);
  const rnd = LT.rng(seed * 977 + 13);
  c.fillStyle = 'rgba(255,246,220,0.85)';
  for (let i = 0; i < 26; i++) { const sx = x + rnd() * w, sy = y + rnd() * h * 0.4; LT.ell(c, sx, sy, 1.6, 1.6); c.fill(); }
  /* moon + dawn glow */
  if (seed % 2 === 0) {
    const mx = x + w * (0.3 + (seed % 3) * 0.22);
    c.fillStyle = '#fff3d0'; LT.ell(c, mx, y + h * 0.24, 17, 17); c.fill();
    c.fillStyle = 'rgba(74,90,126,0.55)'; LT.ell(c, mx - 9, y + h * 0.24 - 5, 14, 14); c.fill();
  }
  const sun = c.createRadialGradient(x + w * 0.3, y + h * 0.86, 4, x + w * 0.3, y + h * 0.86, 90);
  sun.addColorStop(0, 'rgba(255,220,150,0.95)'); sun.addColorStop(1, 'rgba(255,180,110,0)');
  c.fillStyle = sun; c.fillRect(x, y, w, h);
  /* far hills + village lights */
  c.fillStyle = '#3a4a6e'; c.beginPath(); c.moveTo(x, y + h * 0.78);
  for (let i = 0; i <= 8; i++) c.lineTo(x + (w * i) / 8, y + h * (0.66 + 0.1 * Math.sin(i * 1.7 + seed)));
  c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.closePath(); c.fill();
  c.fillStyle = '#ffd166';
  for (let i = 0; i < 9; i++) { const vx = x + ((rnd() * w + t * 14) % w); c.fillRect(vx, y + h * 0.8 + rnd() * 8, 3.4, 3.4); }
  /* near field + pines rushing past */
  c.fillStyle = '#22384a'; c.beginPath(); c.moveTo(x, y + h * 0.9);
  c.quadraticCurveTo(x + w * 0.5, y + h * 0.82, x + w, y + h * 0.92);
  c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.closePath(); c.fill();
  c.fillStyle = '#16283a';
  for (let i = 0; i < 5; i++) {
    const px = x + w - ((t * 150 + i * 97 + seed * 61) % (w + 90)) + 30, py = y + h * 0.97, ph = 44 + (i % 3) * 15;
    LT.poly(c, [[px - 13, py], [px, py - ph], [px + 13, py]]); c.fill();
    LT.poly(c, [[px - 10, py - ph * 0.4], [px, py - ph * 1.18], [px + 10, py - ph * 0.4]]); c.fill();
  }
  /* telegraph pole whipping past */
  const poleX = x + w - ((t * 330 + seed * 173) % (w + 160)) + 60;
  c.strokeStyle = 'rgba(16,24,40,0.85)'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(poleX, y + h); c.lineTo(poleX, y + h * 0.34); c.stroke();
  c.lineWidth = 4; c.beginPath(); c.moveTo(poleX - 20, y + h * 0.4); c.lineTo(poleX + 20, y + h * 0.4); c.stroke();
  c.restore();
  /* brass frame + mullions */
  c.strokeStyle = '#8a6a38'; c.lineWidth = 9; LT.rr(c, x, y, w, h, 26); c.stroke();
  c.strokeStyle = LT.PAL.brass; c.lineWidth = 3; LT.rr(c, x - 4, y - 4, w + 8, h + 8, 29); c.stroke();
  c.strokeStyle = 'rgba(138,106,56,0.8)'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(x + w / 2, y + 4); c.lineTo(x + w / 2, y + h - 4); c.stroke();
};
LT.drawCarriageBack = function (c, G) {
  const L = G.level, t = G.t, bob = Math.sin(t * 6.8) * 1.6;
  c.save(); c.translate(0, bob);
  const wall = c.createLinearGradient(0, LT.HUD, 0, LT.FLOOR);
  wall.addColorStop(0, L.wall2); wall.addColorStop(0.6, L.wall); wall.addColorStop(1, '#2c1c22');
  c.fillStyle = wall; c.fillRect(0, LT.HUD, LT.W, LT.FLOOR - LT.HUD);
  /* wallpaper damask dots */
  c.fillStyle = 'rgba(255,230,190,0.07)';
  for (let x = 26; x < LT.W; x += 52) for (let y = LT.HUD + 34; y < LT.FLOOR - 90; y += 52) {
    LT.ell(c, x + ((y / 52) % 2) * 26, y, 4.5, 7); c.fill();
  }
  /* ceiling + beams + hanging straps */
  c.fillStyle = '#241820'; c.fillRect(0, LT.HUD, LT.W, 34);
  c.fillStyle = LT.PAL.woodDark;
  for (let x = 60; x < LT.W; x += 210) c.fillRect(x, LT.HUD, 26, 40);
  c.fillStyle = L.trim; c.fillRect(0, LT.HUD + 34, LT.W, 4);
  for (let i = 0; i < 6; i++) {
    const sx = 130 + i * 205, sway = Math.sin(t * 2.6 + i * 1.3) * 7;
    c.strokeStyle = '#4a3428'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(sx, LT.HUD + 36); c.quadraticCurveTo(sx + sway * 0.4, LT.HUD + 74, sx + sway, LT.HUD + 104); c.stroke();
    c.strokeStyle = LT.PAL.brass; c.lineWidth = 4.5;
    LT.ell(c, sx + sway, LT.HUD + 118, 11, 15); c.stroke();
  }
  /* windows with curtains */
  const winW = G.levelIdx === 3 ? 252 : 218;
  for (let i = 0; i < 4; i++) {
    const wx = 52 + i * 312, wy = LT.HUD + 58;
    LT.drawWindowLandscape(c, wx, wy, winW, 196, t, i + G.levelIdx * 4);
    [-1, 1].forEach(side => {
      const cx = side < 0 ? wx - 6 : wx + winW + 6, sway = Math.sin(t * 2.2 + i + side) * 4;
      c.fillStyle = L.curtain;
      c.beginPath(); c.moveTo(cx, wy - 12);
      c.bezierCurveTo(cx + side * 26, wy + 50, cx + side * 12 + sway, wy + 130, cx + side * 22 + sway, wy + 208);
      c.bezierCurveTo(cx + side * 4, wy + 150, cx - side * 2, wy + 60, cx - side * 4, wy - 12);
      c.closePath(); c.fill(); LT.outline(c, 2.5);
      c.strokeStyle = 'rgba(90,40,20,0.4)'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(cx + side * 9, wy + 6); c.quadraticCurveTo(cx + side * 15 + sway, wy + 110, cx + side * 13 + sway, wy + 196); c.stroke();
      c.fillStyle = LT.PAL.brass; LT.ell(c, cx + side * 8, wy + 140, 5, 5); c.fill();
    });
    c.fillStyle = LT.PAL.brass; c.fillRect(wx - 14, wy - 16, winW + 28, 6);
  }
  /* wainscot panels + brass rail */
  c.fillStyle = 'rgba(52,32,28,0.62)'; c.fillRect(0, 452, LT.W, LT.FLOOR - 452);
  c.strokeStyle = 'rgba(232,169,76,0.5)'; c.lineWidth = 3;
  for (let x = 36; x < LT.W - 60; x += 168) { LT.rr(c, x, 470, 138, 112, 10); c.stroke(); }
  c.fillStyle = LT.PAL.brass; c.fillRect(0, 448, LT.W, 5);
  LT.drawLevelProps(c, G);
  /* lamps (glow drawn later, fixtures here) */
  L.lamps.forEach((lx, i) => {
    c.strokeStyle = '#3a2a18'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(lx, LT.HUD + 38); c.lineTo(lx, 150); c.stroke();
    const shadeG = c.createLinearGradient(lx - 34, 150, lx + 34, 192);
    shadeG.addColorStop(0, '#f0bc66'); shadeG.addColorStop(1, '#a8742e');
    c.fillStyle = shadeG;
    c.beginPath(); c.moveTo(lx - 15, 150); c.lineTo(lx + 15, 150); c.lineTo(lx + 36, 190);
    c.quadraticCurveTo(lx, 200, lx - 36, 190); c.closePath(); c.fill(); LT.outline(c, 3);
    c.fillStyle = '#8a5f24'; LT.rr(c, lx - 17, 144, 34, 9, 4); c.fill(); LT.outline(c, 2.5);
    if (G.lampsOn[i]) {
      c.fillStyle = '#ffe9a8'; LT.ell(c, lx, 190, 13, 10); c.fill();
    } else {
      c.fillStyle = '#6e6a72'; LT.ell(c, lx, 190, 13, 10); c.fill(); LT.outline(c, 2.5);
    }
  });
  c.restore();
  /* floor */
  const fl = c.createLinearGradient(0, LT.FLOOR, 0, LT.H);
  fl.addColorStop(0, '#8a5a34'); fl.addColorStop(1, '#4a2c1a');
  c.fillStyle = fl; c.fillRect(0, LT.FLOOR, LT.W, LT.H - LT.FLOOR);
  c.strokeStyle = 'rgba(40,22,12,0.55)'; c.lineWidth = 2.5;
  for (let x = 0; x < LT.W; x += 92) { c.beginPath(); c.moveTo(x, LT.FLOOR); c.lineTo(x - 26, LT.H); c.stroke(); }
  c.beginPath(); c.moveTo(0, LT.FLOOR + 34); c.lineTo(LT.W, LT.FLOOR + 34); c.stroke();
  /* carpet runner with diamond pattern */
  c.fillStyle = L.carpet; c.fillRect(30, LT.FLOOR + 12, LT.W - 60, 62);
  c.strokeStyle = L.trim; c.lineWidth = 3; c.strokeRect(38, LT.FLOOR + 18, LT.W - 76, 50);
  c.fillStyle = 'rgba(255,217,160,0.5)';
  for (let x = 84; x < LT.W - 60; x += 76) {
    LT.poly(c, [[x, LT.FLOOR + 28], [x + 17, LT.FLOOR + 43], [x, LT.FLOOR + 58], [x - 17, LT.FLOOR + 43]]); c.fill();
  }
  /* noisy surfaces made visible */
  L.surfaces.forEach(s => {
    if (s.type === 'metal') {
      c.fillStyle = '#5a6270'; c.fillRect(s.x, LT.FLOOR + 8, s.w, 66);
      c.strokeStyle = '#39404c'; c.lineWidth = 3;
      for (let x = s.x + 8; x < s.x + s.w; x += 16) { c.beginPath(); c.moveTo(x, LT.FLOOR + 12); c.lineTo(x, LT.FLOOR + 70); c.stroke(); }
      c.fillStyle = '#c9ccd4'; [[s.x + 8, LT.FLOOR + 16], [s.x + s.w - 8, LT.FLOOR + 16]].forEach(p => { LT.ell(c, p[0], p[1], 3.4, 3.4); c.fill(); });
    } else {
      c.fillStyle = '#a8763e'; c.fillRect(s.x, LT.FLOOR + 8, s.w, 66);
      c.strokeStyle = 'rgba(70,42,18,0.7)'; c.lineWidth = 2.5;
      for (let x = s.x; x <= s.x + s.w; x += 34) { c.beginPath(); c.moveTo(x, LT.FLOOR + 8); c.lineTo(x - 8, LT.FLOOR + 74); c.stroke(); }
      c.strokeStyle = 'rgba(255,230,180,0.35)';
      c.beginPath(); c.moveTo(s.x + 14, LT.FLOOR + 40); c.quadraticCurveTo(s.x + s.w / 2, LT.FLOOR + 30, s.x + s.w - 14, LT.FLOOR + 44); c.stroke();
    }
  });
};
LT.drawLevelProps = function (c, G) {
  const t = G.t, idx = G.levelIdx;
  if (idx === 0) { /* upper berths with curtains + reading lights */
    [196, 820].forEach(bx => {
      c.fillStyle = LT.PAL.wood; LT.rr(c, bx, 330, 250, 26, 8); c.fill(); LT.outline(c, 3);
      c.fillStyle = '#7a9e7e'; LT.rr(c, bx + 8, 308, 234, 30, 12); c.fill(); LT.outline(c, 3);
      c.fillStyle = '#f3ead8'; LT.rr(c, bx + 16, 300, 52, 26, 10); c.fill(); LT.outline(c, 2.5);
      c.fillStyle = G.level.curtain;
      c.beginPath(); c.moveTo(bx + 150, 296); c.quadraticCurveTo(bx + 196 + Math.sin(t * 2 + bx) * 4, 330, bx + 188, 360);
      c.lineTo(bx + 150, 360); c.closePath(); c.fill(); LT.outline(c, 2.5);
    });
  }
  if (idx === 1) { /* chandelier + menu board + plant */
    const sway = Math.sin(t * 1.9) * 6;
    c.strokeStyle = '#3a2a18'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(640, LT.HUD + 36); c.lineTo(640 + sway, 168); c.stroke();
    c.strokeStyle = LT.PAL.brass; c.lineWidth = 6;
    LT.ell(c, 640 + sway, 196, 82, 20); c.stroke();
    c.lineWidth = 3.4; c.beginPath();
    c.moveTo(640 + sway - 82, 196); c.lineTo(640 + sway, 168);
    c.moveTo(640 + sway + 82, 196); c.lineTo(640 + sway, 168); c.stroke();
    for (let i = -2; i <= 2; i++) {
      const cx = 640 + sway + i * 38, cy = 198 - Math.abs(i) * -4;
      c.fillStyle = '#fff6dd'; c.fillRect(cx - 4, cy - 26, 8, 24); LT.outline(c, 2);
      const fl = 1 + Math.sin(t * 11 + i * 2) * 0.18;
      c.fillStyle = '#ffb347'; LT.ell(c, cx, cy - 34, 5, 9 * fl); c.fill();
      c.fillStyle = '#ffe9a8'; LT.ell(c, cx, cy - 32, 2.4, 4.6 * fl); c.fill();
    }
    c.fillStyle = '#2c2c34'; LT.rr(c, 1052, 300, 128, 128, 8); c.fill(); LT.outline(c, 3.5);
    c.strokeStyle = LT.PAL.brass; c.lineWidth = 3; LT.rr(c, 1060, 308, 112, 112, 6); c.stroke();
    c.strokeStyle = 'rgba(255,246,220,0.75)'; c.lineWidth = 3.4; c.lineCap = 'round';
    [336, 360, 384].forEach((y, r) => { c.beginPath(); c.moveTo(1076, y); c.lineTo(1076 + 52 + (r % 2) * 22, y); c.stroke(); });
    c.fillStyle = '#ffd166'; LT.ell(c, 1116, 322, 9, 9); c.fill();
  }
  if (idx === 2) { /* mail sorting shelves with envelopes */
    [120, 470].forEach(sx => {
      c.fillStyle = LT.PAL.woodDark; LT.rr(c, sx, 292, 230, 150, 8); c.fill(); LT.outline(c, 3.5);
      const rnd = LT.rng(sx);
      for (let r = 0; r < 3; r++) for (let col = 0; col < 4; col++) {
        const ex = sx + 12 + col * 54, ey = 304 + r * 46;
        c.fillStyle = '#241820'; c.fillRect(ex, ey, 46, 38);
        if (rnd() > 0.3) {
          c.save(); c.translate(ex + 23, ey + 20); c.rotate((rnd() - 0.5) * 0.24);
          c.fillStyle = ['#fff6dd', '#f3dfba', '#dfe8f3'][Math.floor(rnd() * 3)];
          c.fillRect(-17, -11, 34, 22); LT.outline(c, 2);
          c.fillStyle = LT.PAL.danger; c.fillRect(8, -9, 7, 8); c.restore();
        }
      }
    });
    c.fillStyle = LT.PAL.brass; LT.ell(c, 1086, 330, 34, 34); c.fill(); LT.outline(c, 3.5);
    c.fillStyle = '#fff6dd'; LT.ell(c, 1086, 330, 26, 26); c.fill();
    c.strokeStyle = '#8a5a12'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(1086, 330); c.lineTo(1100, 314); c.stroke();
  }
  if (idx === 3) { /* telescope + framed route poster */
    c.save(); c.translate(1010, 470); c.rotate(-0.5 + Math.sin(t * 0.7) * 0.03);
    c.fillStyle = LT.PAL.brass; LT.rr(c, -70, -13, 140, 26, 12); c.fill(); LT.outline(c, 3.5);
    c.fillStyle = '#8a6a38'; LT.rr(c, 44, -16, 30, 32, 8); c.fill(); LT.outline(c, 3);
    c.fillStyle = '#bfe3ff'; LT.ell(c, 74, 0, 6, 13); c.fill(); c.restore();
    c.strokeStyle = LT.PAL.woodDark; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.moveTo(1010, 478); c.lineTo(972, LT.FLOOR); c.moveTo(1010, 478); c.lineTo(1052, LT.FLOOR); c.stroke();
    c.fillStyle = '#f3dfba'; LT.rr(c, 120, 306, 150, 104, 6); c.fill(); LT.outline(c, 3.5);
    c.strokeStyle = '#b85c38'; c.lineWidth = 4; c.setLineDash([7, 6]);
    c.beginPath(); c.moveTo(140, 384); c.quadraticCurveTo(195, 330, 252, 348); c.stroke(); c.setLineDash([]);
    c.fillStyle = '#e88a5e'; LT.ell(c, 248, 340, 15, 15); c.fill(); LT.outline(c, 2.5);
    c.fillStyle = '#35647c'; LT.poly(c, [[138, 392], [168, 352], [198, 392]]); c.fill();
  }
  /* wall clock in every carriage */
  c.fillStyle = LT.PAL.woodDark; LT.ell(c, 640, 330, 37, 37); c.fill(); LT.outline(c, 3.5);
  c.fillStyle = '#fff6dd'; LT.ell(c, 640, 330, 30, 30); c.fill();
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.fillStyle = '#8a5a44'; LT.ell(c, 640 + Math.sin(a) * 24, 330 - Math.cos(a) * 24, 2, 2); c.fill(); }
  c.strokeStyle = '#33231c'; c.lineWidth = 4; c.lineCap = 'round';
  const mins = (t * 2 + G.levelIdx * 47) % 60;
  c.beginPath(); c.moveTo(640, 330); c.lineTo(640 + Math.sin(mins / 60 * 6.28) * 22, 330 - Math.cos(mins / 60 * 6.28) * 22); c.stroke();
  c.lineWidth = 5.5; c.beginPath(); c.moveTo(640, 330); c.lineTo(640 + Math.sin(5.6) * 15, 330 - Math.cos(5.6) * 15); c.stroke();
  c.fillStyle = LT.PAL.danger; LT.ell(c, 640, 330, 4, 4); c.fill();
};
LT.drawSuitcase = function (c, x, y, w, h, color, seed) {
  c.fillStyle = color; LT.rr(c, x, y, w, h, 10); c.fill(); LT.outline(c, 3.5);
  c.fillStyle = 'rgba(255,255,255,0.18)'; LT.rr(c, x + 6, y + 5, w - 12, h * 0.32, 8); c.fill();
  c.strokeStyle = '#4a2c1a'; c.lineWidth = 6;
  [0.24, 0.76].forEach(f => { c.beginPath(); c.moveTo(x + w * f, y + 2); c.lineTo(x + w * f, y + h - 2); c.stroke(); });
  c.strokeStyle = '#33231c'; c.lineWidth = 4.5;
  c.beginPath(); c.arc(x + w / 2, y + 2, 13, Math.PI, 0); c.stroke();
  const rnd = LT.rng(seed * 31 + 7);
  const cols = ['#ffd166', '#7ab648', '#ff8fa0', '#7ab8d9'];
  for (let i = 0; i < 3; i++) {
    c.save(); c.translate(x + 16 + rnd() * (w - 32), y + 14 + rnd() * (h - 28)); c.rotate((rnd() - 0.5) * 0.7);
    c.fillStyle = cols[Math.floor(rnd() * 4)]; LT.rr(c, -10, -7, 20, 14, 3); c.fill(); LT.outline(c, 2); c.restore();
  }
};
LT.drawPlatforms = function (c, G) {
  const L = G.level, t = G.t;
  L.platforms.forEach((pf, pi) => {
    if (pf.type === 'rack') {
      c.strokeStyle = LT.PAL.brass; c.lineWidth = 6; c.lineCap = 'round';
      c.beginPath(); c.moveTo(pf.x, pf.y); c.lineTo(pf.x + pf.w, pf.y); c.stroke();
      c.lineWidth = 3.4;
      for (let x = pf.x + 16; x < pf.x + pf.w; x += 34) { c.beginPath(); c.moveTo(x, pf.y); c.lineTo(x + 12, pf.y + 22); c.stroke(); }
      c.strokeStyle = '#8a6a38'; c.lineWidth = 5;
      [pf.x + 8, pf.x + pf.w - 8].forEach(x => { c.beginPath(); c.moveTo(x, pf.y); c.lineTo(x, pf.y - 66); c.stroke(); });
      LT.drawSuitcase(c, pf.x + 26, pf.y - 52, 104, 50, ['#8e3b46', '#2e6e5e', '#5e446e'][pi % 3], pi + G.levelIdx);
      LT.drawSuitcase(c, pf.x + pf.w - 128, pf.y - 46, 92, 44, ['#b87a38', '#35647c', '#a84a56'][pi % 3], pi + 9);
      c.fillStyle = '#c96f4a'; LT.rr(c, pf.x + pf.w / 2 - 34, pf.y - 34, 68, 32, 12); c.fill(); LT.outline(c, 3);
      c.strokeStyle = '#8a4a26'; c.lineWidth = 4; c.beginPath(); c.arc(pf.x + pf.w / 2, pf.y - 34, 16, Math.PI, 0); c.stroke();
    } else if (pf.type === 'table') {
      c.fillStyle = LT.PAL.woodDark; c.fillRect(pf.x + 18, pf.y + 26, 16, LT.FLOOR - pf.y - 26);
      c.fillRect(pf.x + pf.w - 34, pf.y + 26, 16, LT.FLOOR - pf.y - 26);
      c.fillStyle = '#fbf3e2';
      c.beginPath(); c.moveTo(pf.x - 8, pf.y); c.lineTo(pf.x + pf.w + 8, pf.y);
      c.lineTo(pf.x + pf.w - 14, pf.y + 44); c.quadraticCurveTo(pf.x + pf.w / 2, pf.y + 58, pf.x + 14, pf.y + 44);
      c.closePath(); c.fill(); LT.outline(c, 3.5);
      c.fillStyle = 'rgba(184,92,56,0.35)';
      for (let x = pf.x + 30; x < pf.x + pf.w - 20; x += 54) { LT.ell(c, x, pf.y + 26, 7, 7); c.fill(); }
      /* plates, cake, teapot with steam, glasses */
      [70, 210, 350].forEach((off, i) => {
        const px = pf.x + off; if (px > pf.x + pf.w - 30) return;
        c.fillStyle = '#fff'; LT.ell(c, px, pf.y - 4, 30, 9); c.fill(); LT.outline(c, 2.5);
        c.fillStyle = ['#e88a5e', '#7ab648', '#d96a7a'][i]; LT.ell(c, px, pf.y - 9, 19, 8); c.fill();
        c.fillStyle = '#ffd166'; LT.ell(c, px - 6, pf.y - 14, 5, 5); c.fill();
      });
      const tx = pf.x + 140;
      c.fillStyle = '#bfe3ff'; LT.ell(c, tx, pf.y - 18, 24, 19); c.fill(); LT.outline(c, 3);
      c.strokeStyle = '#7ab8d9'; c.lineWidth = 6; c.beginPath(); c.arc(tx + 26, pf.y - 18, 11, -1.2, 1.4); c.stroke();
      LT.poly(c, [[tx - 20, pf.y - 24], [tx - 38, pf.y - 34], [tx - 18, pf.y - 12]]); c.fillStyle = '#bfe3ff'; c.fill(); LT.outline(c, 2.5);
      c.fillStyle = '#7ab8d9'; LT.ell(c, tx, pf.y - 38, 8, 5); c.fill(); LT.outline(c, 2.5);
      for (let i = 0; i < 3; i++) {
        const st = (t * 0.5 + i * 0.33) % 1;
        c.fillStyle = 'rgba(255,255,255,' + (0.55 * (1 - st)) + ')';
        LT.ell(c, tx - 36 + Math.sin(t * 3 + i * 2) * 5, pf.y - 44 - st * 44, 6 + st * 9, 8 + st * 11); c.fill();
      }
      const cx2 = pf.x + pf.w - 80;
      c.fillStyle = '#f3c6d3'; LT.rr(c, cx2 - 30, pf.y - 34, 60, 30, 7); c.fill(); LT.outline(c, 3);
      c.fillStyle = '#fff'; LT.rr(c, cx2 - 30, pf.y - 40, 60, 12, 6); c.fill(); LT.outline(c, 2.5);
      c.fillStyle = LT.PAL.danger; [-16, 0, 16].forEach(off => { LT.ell(c, cx2 + off, pf.y - 44, 6, 6); c.fill(); });
    } else if (pf.type === 'crates') {
      LT.drawCrate(c, pf.x, pf.y, pf.w * 0.52, LT.FLOOR - pf.y, 3);
      LT.drawCrate(c, pf.x + pf.w * 0.52, pf.y + 18, pf.w * 0.48, LT.FLOOR - pf.y - 18, 8);
    } else if (pf.type === 'piano') {
      c.fillStyle = '#241820';
      c.beginPath(); c.moveTo(pf.x, pf.y); c.lineTo(pf.x + pf.w - 60, pf.y);
      c.bezierCurveTo(pf.x + pf.w + 26, pf.y + 6, pf.x + pf.w + 10, pf.y + 52, pf.x + pf.w - 70, pf.y + 62);
      c.lineTo(pf.x, pf.y + 62); c.closePath(); c.fill(); LT.outline(c, 3.5);
      c.fillStyle = 'rgba(255,255,255,0.14)'; c.beginPath(); c.moveTo(pf.x + 10, pf.y + 6); c.lineTo(pf.x + pf.w - 90, pf.y + 6); c.lineTo(pf.x + pf.w - 120, pf.y + 26); c.lineTo(pf.x + 10, pf.y + 26); c.closePath(); c.fill();
      c.fillStyle = '#fff'; c.fillRect(pf.x + 6, pf.y + 30, 150, 20); LT.outline(c, 2.5);
      c.fillStyle = '#241820'; for (let x = pf.x + 14; x < pf.x + 148; x += 13) c.fillRect(x, pf.y + 30, 6, 12);
      c.fillRect(pf.x + 16, pf.y + 62, 14, LT.FLOOR - pf.y - 62);
      c.fillRect(pf.x + pf.w - 90, pf.y + 62, 14, LT.FLOOR - pf.y - 62);
      /* open lid + sheet music + candelabra */
      c.fillStyle = '#33222e'; LT.poly(c, [[pf.x + 120, pf.y], [pf.x + 250, pf.y - 96], [pf.x + 282, pf.y - 84], [pf.x + 190, pf.y]]); c.fill(); LT.outline(c, 3);
      c.fillStyle = '#fff6dd'; c.save(); c.translate(pf.x + 96, pf.y - 34); c.rotate(-0.14); c.fillRect(-24, -30, 48, 58); LT.outline(c, 2.5);
      c.strokeStyle = '#8a7a5e'; c.lineWidth = 2; for (let y = -18; y < 22; y += 9) { c.beginPath(); c.moveTo(-18, y); c.lineTo(18, y); c.stroke(); } c.restore();
      c.strokeStyle = LT.PAL.brass; c.lineWidth = 4;
      c.beginPath(); c.moveTo(pf.x + 40, pf.y); c.lineTo(pf.x + 40, pf.y - 44); c.stroke();
      [-16, 0, 16].forEach(off => {
        c.fillStyle = '#fff6dd'; c.fillRect(pf.x + 40 + off - 3.4, pf.y - 66, 7, 20); LT.outline(c, 2);
        c.fillStyle = '#ffb347'; LT.ell(c, pf.x + 40 + off, pf.y - 72, 4, 7.5); c.fill();
      });
    }
  });
};
LT.drawCrate = function (c, x, y, w, h, seed) {
  c.fillStyle = '#b07a42'; LT.rr(c, x, y, w, h, 6); c.fill(); LT.outline(c, 3.5);
  c.strokeStyle = 'rgba(90,54,24,0.75)'; c.lineWidth = 3.4;
  for (let yy = y + h / 3; yy < y + h - 4; yy += h / 3) { c.beginPath(); c.moveTo(x + 4, yy); c.lineTo(x + w - 4, yy); c.stroke(); }
  c.strokeStyle = '#8a5a2b'; c.lineWidth = 7;
  c.strokeRect(x + 7, y + 7, w - 14, h - 14);
  c.beginPath(); c.moveTo(x + 7, y + 7); c.lineTo(x + w - 7, y + h - 7); c.moveTo(x + w - 7, y + 7); c.lineTo(x + 7, y + h - 7); c.stroke();
  c.fillStyle = 'rgba(255,240,210,0.85)';
  c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(-0.06);
  LT.rr(c, -26, -15, 52, 30, 4); c.fill(); LT.outline(c, 2.5);
  c.fillStyle = '#b85c38'; LT.poly(c, [[0, -9], [3, -2], [10, -2], [4.5, 2.5], [6.5, 9], [0, 5], [-6.5, 9], [-4.5, 2.5], [-10, -2], [-3, -2]]); c.fill();
  c.restore();
};
LT.drawCover = function (c, cv, G) {
  const L = G.level, x = cv.x, w = cv.w, top = LT.FLOOR - cv.h, t = G.t;
  LT.shadow(c, x + w / 2, LT.FLOOR, w * 0.52);
  if (cv.type === 'seat' || cv.type === 'booth') {
    const g = c.createLinearGradient(x, top, x + w, LT.FLOOR);
    g.addColorStop(0, L.uphol2); g.addColorStop(1, L.uphol);
    c.fillStyle = g; LT.rr(c, x, top, w, cv.h + 8, 26); c.fill(); LT.outline(c, 4);
    c.fillStyle = 'rgba(255,255,255,0.16)'; LT.rr(c, x + 10, top + 8, w - 20, 30, 16); c.fill();
    /* tufting buttons + diamond stitching */
    c.strokeStyle = 'rgba(40,16,20,0.4)'; c.lineWidth = 2.4;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
      const bx = x + w * (0.25 + i * 0.25), by = top + 34 + j * 38;
      LT.poly(c, [[bx, by - 15], [bx + 15, by], [bx, by + 15], [bx - 15, by]]); c.stroke();
      c.fillStyle = L.trim; LT.ell(c, bx, by, 3.6, 3.6); c.fill();
    }
    c.fillStyle = LT.PAL.woodDark;
    LT.rr(c, x - 8, top + cv.h * 0.52, 24, 42, 10); c.fill(); LT.outline(c, 3);
    LT.rr(c, x + w - 16, top + cv.h * 0.52, 24, 42, 10); c.fill(); LT.outline(c, 3);
    c.fillStyle = '#f3ead8'; LT.rr(c, x + w * 0.3, top - 8, w * 0.4, 24, 10); c.fill(); LT.outline(c, 2.5);
    if (cv.type === 'booth') { /* little table lamp on the booth */
      c.strokeStyle = LT.PAL.brass; c.lineWidth = 4.5;
      c.beginPath(); c.moveTo(x + w / 2, top + 4); c.lineTo(x + w / 2, top - 26); c.stroke();
      c.fillStyle = '#ffd9a0'; c.beginPath(); c.moveTo(x + w / 2 - 19, top - 24);
      c.quadraticCurveTo(x + w / 2, top - 52, x + w / 2 + 19, top - 24); c.closePath(); c.fill(); LT.outline(c, 3);
    }
  } else if (cv.type === 'suitcases') {
    LT.drawSuitcase(c, x, LT.FLOOR - 58, w, 58, '#35647c', 21);
    LT.drawSuitcase(c, x + 8, top, w - 16, cv.h - 52, '#a84a56', 34);
    c.fillStyle = '#ffd166'; LT.rr(c, x + w / 2 - 17, top - 20, 34, 20, 6); c.fill(); LT.outline(c, 2.5);
  } else if (cv.type === 'crates') {
    LT.drawCrate(c, x, top + 30, w, cv.h - 30, 5);
    LT.drawCrate(c, x + 10, top, w - 20, 44, 12);
  } else if (cv.type === 'sacks') {
    [[x + 6, 62, '#c9b18a'], [x + w - 58, 74, '#b89a6e'], [x + 26, cv.h, '#d6c096']].forEach(s => {
      c.fillStyle = s[2];
      c.beginPath(); c.moveTo(s[0], LT.FLOOR);
      c.bezierCurveTo(s[0] - 6, LT.FLOOR - s[1] * 0.6, s[0] + 8, LT.FLOOR - s[1], s[0] + 26, LT.FLOOR - s[1]);
      c.bezierCurveTo(s[0] + 46, LT.FLOOR - s[1], s[0] + 56, LT.FLOOR - s[1] * 0.55, s[0] + 52, LT.FLOOR);
      c.closePath(); c.fill(); LT.outline(c, 3.5);
      c.strokeStyle = '#8a6a44'; c.lineWidth = 4;
      c.beginPath(); c.moveTo(s[0] + 12, LT.FLOOR - s[1] + 12); c.quadraticCurveTo(s[0] + 26, LT.FLOOR - s[1] + 20, s[0] + 40, LT.FLOOR - s[1] + 12); c.stroke();
      c.fillStyle = '#fff6dd'; LT.rr(c, s[0] + 14, LT.FLOOR - s[1] * 0.55, 26, 18, 3); c.fill(); LT.outline(c, 2);
      c.fillStyle = LT.PAL.danger; c.fillRect(s[0] + 31, LT.FLOOR - s[1] * 0.55 + 2, 6, 7);
    });
  } else if (cv.type === 'plant') {
    c.fillStyle = '#b85c38'; LT.poly(c, [[x + 14, LT.FLOOR], [x + 22, top + 46], [x + w - 22, top + 46], [x + w - 14, LT.FLOOR]]); c.fill(); LT.outline(c, 3.5);
    c.fillStyle = '#d1744a'; LT.rr(c, x + 16, top + 36, w - 32, 18, 7); c.fill(); LT.outline(c, 3);
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI / 2 + (i - 4) * 0.34 + Math.sin(t * 1.8 + i) * 0.045;
      const len = 74 + (i % 3) * 22, ex = x + w / 2 + Math.cos(a) * len, ey = top + 42 + Math.sin(a) * len;
      c.strokeStyle = '#2e6e4a'; c.lineWidth = 5; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x + w / 2, top + 44); c.quadraticCurveTo(x + w / 2 + Math.cos(a) * len * 0.5, top + 42 + Math.sin(a) * len * 0.62, ex, ey); c.stroke();
      c.save(); c.translate(ex, ey); c.rotate(a + 0.5);
      c.fillStyle = i % 2 ? '#3c8a5e' : '#2e7a52';
      LT.ell(c, 0, 0, 22, 10); c.fill(); LT.outline(c, 2.5);
      c.strokeStyle = 'rgba(220,255,220,0.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-18, 0); c.lineTo(18, 0); c.stroke();
      c.restore();
    }
  }
};
LT.drawObjective = function (c, G) {
  if (G.carry) return;
  const L = G.level, x = L.objX, y = L.objY, t = G.t;
  const pulse = 0.75 + Math.sin(t * 4.2) * 0.25;
  const glow = c.createRadialGradient(x, y - 26, 4, x, y - 26, 74);
  glow.addColorStop(0, 'rgba(255,215,110,' + 0.75 * pulse + ')'); glow.addColorStop(1, 'rgba(255,190,80,0)');
  c.fillStyle = glow; LT.ell(c, x, y - 26, 74, 74); c.fill();
  c.save(); c.translate(x, y - 30 + Math.sin(t * 2.6) * 4); c.rotate(Math.sin(t * 1.8) * 0.07);
  if (G.levelIdx === 0) { /* golden ticket */
    c.fillStyle = '#ffd166'; LT.rr(c, -34, -20, 68, 40, 7); c.fill(); LT.outline(c, 3.5);
    c.strokeStyle = '#b87a1e'; c.lineWidth = 2.6; c.setLineDash([5, 5]);
    c.beginPath(); c.moveTo(14, -20); c.lineTo(14, 20); c.stroke(); c.setLineDash([]);
    c.fillStyle = '#b87a1e'; LT.poly(c, [[-12, -11], [-8, -2], [1, -2], [-6, 3.5], [-3.5, 12], [-12, 6.5], [-20, 12], [-17.5, 3.5], [-24, -2], [-15, -2]]); c.fill();
    c.fillStyle = '#8a5a12'; c.fillRect(20, -9, 9, 18);
  } else if (G.levelIdx === 1) { /* brass key */
    c.strokeStyle = '#e8a94c'; c.lineWidth = 9; c.lineCap = 'round';
    LT.ell(c, -18, 0, 15, 15); c.stroke(); LT.outline(c, 2);
    c.beginPath(); c.moveTo(-4, 0); c.lineTo(34, 0); c.stroke();
    c.lineWidth = 8; c.beginPath(); c.moveTo(24, 0); c.lineTo(24, 15); c.moveTo(35, 0); c.lineTo(35, 19); c.stroke();
    c.fillStyle = '#fff0bc'; LT.ell(c, -23, -7, 4.5, 3); c.fill();
  } else if (G.levelIdx === 2) { /* sealed parcel */
    c.fillStyle = '#c9a86a'; LT.rr(c, -32, -24, 64, 48, 6); c.fill(); LT.outline(c, 3.5);
    c.strokeStyle = '#8a6a38'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(0, -24); c.lineTo(0, 24); c.moveTo(-32, 0); c.lineTo(32, 0); c.stroke();
    c.fillStyle = LT.PAL.danger; LT.ell(c, 0, 0, 9, 9); c.fill(); LT.outline(c, 2.5);
    c.fillStyle = '#fff6dd'; LT.rr(c, -27, -20, 22, 15, 3); c.fill(); LT.outline(c, 2);
  } else { /* star compass */
    c.fillStyle = '#e8a94c'; LT.ell(c, 0, 0, 27, 27); c.fill(); LT.outline(c, 3.5);
    c.fillStyle = '#fff6dd'; LT.ell(c, 0, 0, 21, 21); c.fill(); LT.outline(c, 2.5);
    c.fillStyle = '#b85c38'; LT.poly(c, [[0, -19], [5, 0], [0, 19], [-5, 0]]); c.fill();
    c.fillStyle = '#35647c'; LT.poly(c, [[-19, 0], [0, 5], [19, 0], [0, -5]]); c.fill();
    c.fillStyle = LT.PAL.brass; LT.ell(c, 0, 0, 4.5, 4.5); c.fill(); LT.outline(c, 2);
    c.strokeStyle = '#8a6a38'; c.lineWidth = 4; LT.ell(c, 0, -33, 8, 8); c.stroke();
  }
  c.restore();
  /* sparkles + label pill */
  for (let i = 0; i < 5; i++) {
    const a = t * 2.4 + i * 1.256, sx = x + Math.cos(a) * 46, sy = y - 30 + Math.sin(a) * 30;
    c.fillStyle = 'rgba(255,240,190,0.95)';
    LT.poly(c, [[sx, sy - 7], [sx + 2.4, sy - 2.4], [sx + 7, sy], [sx + 2.4, sy + 2.4], [sx, sy + 7], [sx - 2.4, sy + 2.4], [sx - 7, sy], [sx - 2.4, sy - 2.4]]); c.fill();
  }
  c.fillStyle = 'rgba(16,24,40,0.82)'; LT.rr(c, x - 62, y - 92, 124, 26, 13); c.fill();
  c.strokeStyle = LT.PAL.brass; c.lineWidth = 2; LT.rr(c, x - 62, y - 92, 124, 26, 13); c.stroke();
  LT.text(c, L.objective.toUpperCase(), x, y - 78, 14.5, '#ffd9a0', 'center', 800);
};
LT.drawExitDoor = function (c, G) {
  const x = G.level.exitX - 44, t = G.t, open = G.carry;
  const glow = c.createRadialGradient(x + 44, 470, 8, x + 44, 470, 150);
  glow.addColorStop(0, open ? 'rgba(255,200,120,0.85)' : 'rgba(255,190,110,0.52)');
  glow.addColorStop(1, 'rgba(255,180,100,0)');
  c.fillStyle = glow; LT.ell(c, x + 44, 470, 150, 190); c.fill();
  c.fillStyle = '#3a2418'; LT.rr(c, x - 8, 368, 104, LT.FLOOR - 368 + 6, 40); c.fill(); LT.outline(c, 4);
  const dg = c.createLinearGradient(x, 380, x + 88, LT.FLOOR);
  dg.addColorStop(0, open ? '#8a5a34' : '#5d3a26'); dg.addColorStop(1, '#3c2416');
  c.fillStyle = dg; LT.rr(c, x, 378, 88, LT.FLOOR - 378, 34); c.fill(); LT.outline(c, 3.5);
  /* round dawn window */
  const wg = c.createLinearGradient(x + 44, 398, x + 44, 470);
  wg.addColorStop(0, '#4a5a7e'); wg.addColorStop(0.65, '#e88a5e'); wg.addColorStop(1, '#ffd9a0');
  c.fillStyle = wg; LT.ell(c, x + 44, 434, 27, 27); c.fill();
  c.strokeStyle = LT.PAL.brass; c.lineWidth = 6; LT.ell(c, x + 44, 434, 29, 29); c.stroke();
  c.fillStyle = '#fff3d0'; LT.ell(c, x + 58, 420, 7, 7); c.fill();
  c.fillStyle = '#22384a'; LT.poly(c, [[x + 18, 458], [x + 40, 434], [x + 56, 458]]); c.fill();
  c.strokeStyle = 'rgba(232,169,76,0.65)'; c.lineWidth = 3;
  LT.rr(c, x + 14, 486, 60, 96, 12); c.stroke();
  c.fillStyle = LT.PAL.brass; LT.ell(c, x + 16, 512, 8, 8); c.fill(); LT.outline(c, 2.5);
  c.fillStyle = open ? '#ffd166' : '#8a7a5e';
  LT.poly(c, [[x + 30, 352], [x + 58, 352], [x + 58, 342], [x + 76, 360], [x + 58, 378], [x + 58, 368], [x + 30, 368]]); c.fill(); LT.outline(c, 2.5);
  if (open) {
    c.fillStyle = 'rgba(255,220,150,' + (0.5 + Math.sin(t * 5) * 0.2) + ')';
    c.fillRect(x + 84, 392, 5, LT.FLOOR - 392);
  }
};
LT.drawLampGlow = function (c, G) {
  G.level.lamps.forEach((lx, i) => {
    if (!G.lampsOn[i]) return;
    const flick = 0.94 + Math.sin(G.t * 9 + i * 3) * 0.06;
    const g = c.createRadialGradient(lx, 196, 10, lx, 330, 330 * flick);
    g.addColorStop(0, 'rgba(255,220,150,0.34)'); g.addColorStop(0.55, 'rgba(255,195,105,0.13)');
    g.addColorStop(1, 'rgba(255,190,90,0)');
    c.fillStyle = g; LT.ell(c, lx, 330, 330 * flick, 330 * flick); c.fill();
    /* light pool on floor */
    c.fillStyle = 'rgba(255,205,120,0.13)'; LT.ell(c, lx, LT.FLOOR + 26, 190, 30); c.fill();
  });
};
LT.drawForeground = function (c, G) {
  const t = G.t;
  /* near seat-back silhouettes framing the shot */
  [[-70, 1], [LT.W - 40, -1]].forEach(cfg => {
    c.save(); c.translate(cfg[0], LT.H + 26); c.scale(cfg[1], 1);
    c.fillStyle = 'rgba(18,14,26,0.72)';
    LT.rr(c, 0, -96, 150, 116, 38); c.fill();
    c.fillStyle = 'rgba(255,190,110,0.13)'; LT.rr(c, 12, -86, 124, 26, 16); c.fill();
    c.restore();
  });
  /* foreground leaves, top corners */
  [[30, 1], [LT.W - 30, -1]].forEach(cfg => {
    c.save(); c.translate(cfg[0], LT.HUD - 6); c.scale(cfg[1], 1);
    for (let i = 0; i < 6; i++) {
      const a = 0.5 + i * 0.34 + Math.sin(t * 1.6 + i) * 0.04;
      c.save(); c.rotate(a); c.fillStyle = 'rgba(16,36,34,0.9)';
      LT.ell(c, 62, 0, 62, 17); c.fill(); c.restore();
    }
    c.restore();
  });
  const v = c.createRadialGradient(LT.W / 2, LT.H / 2, LT.H * 0.42, LT.W / 2, LT.H / 2, LT.H * 0.95);
  v.addColorStop(0, 'rgba(8,10,24,0)'); v.addColorStop(1, 'rgba(8,10,24,0.42)');
  c.fillStyle = v; c.fillRect(0, 0, LT.W, LT.H);
};
