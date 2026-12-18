'use strict';
/* HUD and screens: slim brass-trimmed bar (objective, tools, alarm
   bells, detection eye), title poster, carriage route map, dawn win. */
LT.drawHUD = function (c, G) {
  const L = G.level;
  c.fillStyle = 'rgba(13,22,36,0.92)'; c.fillRect(0, 0, LT.W, LT.HUD);
  c.fillStyle = LT.PAL.brass; c.fillRect(0, LT.HUD - 3, LT.W, 3);
  LT.text(c, 'LAST TRAIN TO DAWN', 22, 22, 19, '#ffd9a0', 'left', 900);
  LT.text(c, L.name, 22, 46, 15.5, '#bfe3ff', 'left', 700);
  /* objective pill */
  c.fillStyle = 'rgba(255,209,102,0.14)'; LT.rr(c, 420, 10, 440, 42, 21); c.fill();
  c.strokeStyle = LT.PAL.brass; c.lineWidth = 2; LT.rr(c, 420, 10, 440, 42, 21); c.stroke();
  c.fillStyle = '#ffd166'; LT.poly(c, [[452, 18], [456, 27], [465, 27], [458, 32.5], [460.5, 42], [452, 36.5], [443.5, 42], [446, 32.5], [439, 27], [448, 27]]); c.fill();
  LT.text(c, G.carry ? 'Reach the dawn door →' : 'Lift the ' + L.objective, 476, 32, 20, '#fff3d0', 'left', 800);
  /* tools + coins */
  let tx = 892;
  const chip = (label, val, color) => {
    c.fillStyle = 'rgba(255,255,255,0.08)'; LT.rr(c, tx, 12, 74, 38, 12); c.fill();
    LT.text(c, label, tx + 12, 32, 17, color, 'left', 900);
    LT.text(c, '×' + val, tx + 38, 32, 17, '#fff3d0', 'left', 800);
    tx += 84;
  };
  chip('◎', G.coinsGot, '#ffd166'); chip('●', G.coinsLeft, '#ffe9a8'); chip('☁', G.smokeLeft, '#bfe3ff');
  /* alarm bells */
  for (let i = 0; i < 3; i++) {
    const bx = 1156 + i * 36, on = i < G.alarms;
    c.fillStyle = on ? LT.PAL.danger : 'rgba(255,255,255,0.16)';
    c.beginPath(); c.moveTo(bx - 11, 40); c.quadraticCurveTo(bx - 11, 18, bx, 15);
    c.quadraticCurveTo(bx + 11, 18, bx + 11, 40); c.closePath(); c.fill(); LT.outline(c, 2);
    LT.ell(c, bx, 44, 4, 4); c.fill();
  }
  /* detection eye meter */
  const ex = 640, ey = LT.HUD + 26;
  if (G.detection > 0.02 || G.hidden) {
    c.fillStyle = 'rgba(13,22,36,0.78)'; LT.rr(c, ex - 96, ey - 17, 192, 34, 17); c.fill();
    c.strokeStyle = G.detection > 0.6 ? LT.PAL.danger : LT.PAL.brass; c.lineWidth = 2.4;
    LT.rr(c, ex - 96, ey - 17, 192, 34, 17); c.stroke();
    c.fillStyle = '#fff'; LT.ell(c, ex - 62, ey, 17, 10.5); c.fill(); LT.outline(c, 2.5);
    c.fillStyle = G.detection > 0.6 ? LT.PAL.danger : '#26324a';
    LT.ell(c, ex - 62 + Math.sin(G.t * 3) * 4, ey, 6, 7.5); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.18)'; LT.rr(c, ex - 34, ey - 6, 112, 12, 6); c.fill();
    c.fillStyle = G.detection > 0.6 ? LT.PAL.danger : '#ffb347';
    if (G.detection > 0.01) { LT.rr(c, ex - 34, ey - 6, 112 * G.detection, 12, 6); c.fill(); }
    if (G.hidden) LT.text(c, 'HIDDEN', ex + 22, ey + 30, 14, '#9fe8c0', 'center', 900);
  }
  /* hint + toast */
  c.fillStyle = 'rgba(13,22,36,0.78)'; LT.rr(c, 250, LT.H - 40, 780, 30, 15); c.fill();
  LT.text(c, G.toastT > 0 ? G.toastMsg : L.hint, 640, LT.H - 24, 15.5, G.toastT > 0 ? '#ffd9a0' : '#d9e6f2', 'center', 700);
};
LT.drawTitlePoster = function (c, G) {
  /* the dining car as a living poster backdrop, hero front and centre */
  LT.drawCarriageBack(c, G); LT.drawPlatforms(c, G);
  G.guards.forEach(g => LT.drawVisionCone(c, g, G));
  G.guards.forEach(g => LT.drawGuard(c, g, G.t));
  LT.drawExitDoor(c, G); LT.drawObjective(c, G);
  const hero = { x: 600, y: LT.FLOOR, dir: 1, crouch: true, moving: false, onGround: true, phase: 0, throwT: 0, landT: 0 };
  LT.drawFoxCourier(c, hero, G.t, false);
  G.level.covers.forEach(cv => LT.drawCover(c, cv, G));
  if (G.level.cat) LT.drawSleepingCat(c, G.level.cat.x, LT.FLOOR, G.t, 0);
  LT.drawLampGlow(c, G); LT.drawAmbient(c, G); LT.drawForeground(c, G);
  const shade = c.createLinearGradient(0, 0, 0, 330);
  shade.addColorStop(0, 'rgba(10,16,32,0.88)'); shade.addColorStop(1, 'rgba(10,16,32,0)');
  c.fillStyle = shade; c.fillRect(0, 0, LT.W, 330);
  LT.text(c, 'LAST TRAIN', 640, 104, 92, '#fff3d0', 'center', 900);
  LT.text(c, 'TO DAWN', 640, 188, 92, '#ffb37a', 'center', 900);
  c.fillStyle = LT.PAL.brass; c.fillRect(440, 228, 400, 4);
  LT.text(c, 'a sleeping-car stealth · four carriages · one little courier', 640, 258, 21, '#d9e6f2', 'center', 700);
  const pulse = 0.85 + Math.sin(G.t * 3.4) * 0.15;
  c.save(); c.globalAlpha = pulse;
  c.fillStyle = 'rgba(13,22,36,0.85)'; LT.rr(c, 470, 622, 340, 52, 26); c.fill();
  c.strokeStyle = LT.PAL.brass; c.lineWidth = 2.6; LT.rr(c, 470, 622, 340, 52, 26); c.stroke();
  LT.text(c, 'Press ENTER to sneak aboard', 640, 649, 21, '#ffd9a0', 'center', 800);
  c.restore();
};
LT.drawRouteMap = function (c, G) {
  const sky = c.createLinearGradient(0, 0, 0, LT.H);
  sky.addColorStop(0, '#16283f'); sky.addColorStop(0.55, '#4a4a6e'); sky.addColorStop(0.8, '#e88a5e'); sky.addColorStop(1, '#ffd9a0');
  c.fillStyle = sky; c.fillRect(0, 0, LT.W, LT.H);
  const rnd = LT.rng(777);
  c.fillStyle = 'rgba(255,246,220,0.8)';
  for (let i = 0; i < 90; i++) { LT.ell(c, rnd() * LT.W, rnd() * 300, 1.7, 1.7); c.fill(); }
  c.fillStyle = '#fff3d0'; LT.ell(c, 1120, 110, 34, 34); c.fill();
  c.fillStyle = 'rgba(74,74,110,0.6)'; LT.ell(c, 1104, 100, 28, 28); c.fill();
  c.fillStyle = '#2c3a5e'; c.beginPath(); c.moveTo(0, 520);
  for (let i = 0; i <= 10; i++) c.lineTo(i * 128, 470 + Math.sin(i * 1.9) * 44);
  c.lineTo(LT.W, LT.H); c.lineTo(0, LT.H); c.closePath(); c.fill();
  c.fillStyle = '#1a2a44';
  for (let i = 0; i < 16; i++) { const px = 30 + i * 82, ph = 60 + (i % 4) * 22; LT.poly(c, [[px - 17, 580], [px, 580 - ph], [px + 17, 580]]); c.fill(); }
  LT.text(c, 'THE NIGHT LINE', 640, 92, 54, '#fff3d0', 'center', 900);
  LT.text(c, 'sneak every carriage before the sun catches you', 640, 138, 20, '#d9e6f2', 'center', 700);
  /* the train, carriage by carriage */
  const names = ['Sleeping', 'Dining', 'Mail', 'Observation'];
  const cols = ['#8e3b46', '#2e6e5e', '#5e446e', '#b85c38'];
  for (let i = 0; i < 4; i++) {
    const x = 92 + i * 282, y = 330, done = G.cleared[i], current = i === G.levelIdx;
    c.save(); if (current) { c.shadowColor = '#ffb37a'; c.shadowBlur = 34; }
    const g = c.createLinearGradient(x, y, x, y + 150);
    g.addColorStop(0, cols[i]); g.addColorStop(1, '#241820');
    c.fillStyle = g; LT.rr(c, x, y, 256, 142, 26); c.fill(); LT.outline(c, 4); c.restore();
    c.fillStyle = '#241820'; LT.rr(c, x - 6, y - 22, 268, 30, 14); c.fill(); LT.outline(c, 3);
    for (let wnd = 0; wnd < 3; wnd++) {
      const wx = x + 26 + wnd * 76;
      const wg = c.createLinearGradient(wx, y + 30, wx, y + 96);
      wg.addColorStop(0, done ? '#ffd9a0' : '#4a5a7e'); wg.addColorStop(1, done ? '#ffb37a' : '#e88a5e');
      c.fillStyle = wg; LT.rr(c, wx, y + 30, 58, 62, 16); c.fill();
      c.strokeStyle = LT.PAL.brass; c.lineWidth = 3.4; LT.rr(c, wx, y + 30, 58, 62, 16); c.stroke();
    }
    LT.text(c, (i + 1) + ' · ' + names[i], x + 128, y + 118, 20, '#fff3d0', 'center', 800);
    c.fillStyle = '#14101e';
    [52, 204].forEach(off => { LT.ell(c, x + off, y + 152, 25, 25); c.fill(); LT.outline(c, 3);
      c.fillStyle = '#8a8f9a'; LT.ell(c, x + off, y + 152, 9, 9); c.fill(); c.fillStyle = '#14101e'; });
    if (done) { c.fillStyle = '#ffd166'; LT.poly(c, [[x + 128, y - 62], [x + 136, y - 44], [x + 155, y - 44], [x + 140, y - 33], [x + 145, y - 15], [x + 128, y - 26], [x + 111, y - 15], [x + 116, y - 33], [x + 101, y - 44], [x + 120, y - 44]]); c.fill(); LT.outline(c, 2.5); }
    if (i < 3) { c.strokeStyle = '#8a6a38'; c.lineWidth = 7; c.beginPath(); c.moveTo(x + 256, y + 96); c.lineTo(x + 282, y + 96); c.stroke(); }
  }
  c.strokeStyle = '#8a8f9a'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(0, 512); c.lineTo(LT.W, 512); c.stroke();
  c.strokeStyle = '#4a3428'; c.lineWidth = 8;
  for (let x = 16; x < LT.W; x += 56) { c.beginPath(); c.moveTo(x, 504); c.lineTo(x, 522); c.stroke(); }
  LT.text(c, 'ENTER — board carriage ' + (G.levelIdx + 1) + ' · 1–4 choose carriage', 640, 606, 21, '#fff3d0', 'center', 800);
  LT.text(c, 'A/D move · W jump · S crouch behind cover · click throw coin · Q smoke · F snuff lamp · P pause', 640, 646, 17, '#d9e6f2', 'center', 600);
};
LT.drawDawnWin = function (c, G) {
  const sky = c.createLinearGradient(0, 0, 0, LT.H);
  sky.addColorStop(0, '#7ab8d9'); sky.addColorStop(0.45, '#f3c6a0'); sky.addColorStop(0.75, '#ffb37a'); sky.addColorStop(1, '#ffd9a0');
  c.fillStyle = sky; c.fillRect(0, 0, LT.W, LT.H);
  const sun = c.createRadialGradient(640, 470, 10, 640, 470, 420);
  sun.addColorStop(0, 'rgba(255,244,200,0.98)'); sun.addColorStop(0.24, 'rgba(255,214,140,0.85)'); sun.addColorStop(1, 'rgba(255,180,110,0)');
  c.fillStyle = sun; c.fillRect(0, 0, LT.W, LT.H);
  c.fillStyle = '#fff6dd'; LT.ell(c, 640, 470, 74, 74); c.fill();
  c.fillStyle = '#5e7a8a'; c.beginPath(); c.moveTo(0, 540);
  for (let i = 0; i <= 10; i++) c.lineTo(i * 128, 500 + Math.sin(i * 2.1 + 1) * 38);
  c.lineTo(LT.W, LT.H); c.lineTo(0, LT.H); c.closePath(); c.fill();
  c.fillStyle = '#33505e'; c.beginPath(); c.moveTo(0, 610);
  c.quadraticCurveTo(420, 560, 820, 606); c.quadraticCurveTo(1080, 634, LT.W, 612);
  c.lineTo(LT.W, LT.H); c.lineTo(0, LT.H); c.closePath(); c.fill();
  /* birds + the little train arriving */
  c.strokeStyle = '#33505e'; c.lineWidth = 3.4; c.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const bx = 180 + i * 130 + Math.sin(G.t * 1.4 + i) * 14, by = 150 + (i % 3) * 44 + Math.cos(G.t * 2 + i) * 7, flap = Math.sin(G.t * 7 + i * 2) * 7;
    c.beginPath(); c.moveTo(bx - 15, by + flap); c.quadraticCurveTo(bx - 5, by - 7, bx, by);
    c.quadraticCurveTo(bx + 5, by - 7, bx + 15, by + flap); c.stroke();
  }
  const tx = 330 + Math.sin(G.t * 0.6) * 8;
  ['#8e3b46', '#2e6e5e', '#5e446e', '#b85c38'].forEach((col, i) => {
    const x = tx + i * 158;
    c.fillStyle = col; LT.rr(c, x, 548, 146, 74, 16); c.fill(); LT.outline(c, 3.5);
    c.fillStyle = '#ffd9a0'; for (let w = 0; w < 3; w++) { LT.rr(c, x + 16 + w * 44, 564, 32, 34, 9); c.fill(); }
    c.fillStyle = '#14101e'; [34, 112].forEach(off => { LT.ell(c, x + off, 630, 16, 16); c.fill(); });
  });
  const hero = { x: 640, y: 690, dir: 1, crouch: false, moving: false, onGround: true, phase: 0, throwT: 0, landT: 0 };
  c.save(); c.translate(0, -6); LT.drawFoxCourier(c, hero, G.t, true); c.restore();
  LT.text(c, 'DAWN — DELIVERED!', 640, 104, 68, '#fff6dd', 'center', 900);
  LT.text(c, 'Pip slipped through every carriage and the letter arrived with the sun.', 640, 156, 21, '#5d3a26', 'center', 700);
  const stars = G.totalStars;
  for (let i = 0; i < 3; i++) {
    const sx = 640 + (i - 1) * 92, sy = 238, on = i < stars;
    c.fillStyle = on ? '#ffd166' : 'rgba(255,255,255,0.4)';
    c.save(); c.translate(sx, sy); c.rotate(Math.sin(G.t * 2 + i) * 0.08);
    LT.poly(c, [[0, -38], [10, -13], [37, -12], [16, 5], [23, 32], [0, 17], [-23, 32], [-16, 5], [-37, -12], [-10, -13]]);
    c.fill(); LT.outline(c, 3.5); c.restore();
  }
  c.fillStyle = 'rgba(255,246,221,0.88)'; LT.rr(c, 420, 300, 440, 118, 20); c.fill(); LT.outline(c, 3);
  LT.text(c, 'Coins gathered      ' + G.totalCoins + ' / 20', 640, 332, 21, '#5d3a26', 'center', 800);
  LT.text(c, 'Alarms raised        ' + G.totalAlarms, 640, 366, 21, '#5d3a26', 'center', 800);
  LT.text(c, G.totalAlarms === 0 ? 'GHOST COURIER — never seen' : 'The conductor is still looking for you', 640, 400, 19, '#b85c38', 'center', 900);
  LT.text(c, 'ENTER — ride the night line again', 640, 448, 20, '#5d3a26', 'center', 900);
};
LT.drawOverlayCard = function (c, title, lines, color) {
  c.fillStyle = 'rgba(10,16,32,0.62)'; c.fillRect(0, 0, LT.W, LT.H);
  c.fillStyle = 'rgba(255,246,221,0.96)'; LT.rr(c, 360, 210, 560, 270, 26); c.fill(); LT.outline(c, 4);
  LT.text(c, title, 640, 278, 42, color || '#8e3b46', 'center', 900);
  lines.forEach((s, i) => LT.text(c, s, 640, 336 + i * 38, 20, '#4a3428', 'center', 700));
};
