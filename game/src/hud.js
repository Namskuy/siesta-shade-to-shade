'use strict';
/* PRESSRUN HUD + screens — brass/cream styling after the HUD reference
   sheet: noise gauge, plates counter, suspicion eye, gadget hotbar,
   paused modal, stage-clear Ghost card. */
const MENU_BTNS = [
  { id: 'play', x: 487, y: 358, w: 306, h: 64 },
  { id: 'levels', x: 487, y: 463, w: 306, h: 64 },
  { id: 'how', x: 487, y: 568, w: 306, h: 64 },
];
let hoverBtn = null;
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function brassPanel(ctx, x, y, w, h) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#f7ecd2'); g.addColorStop(1, '#e8d5ab');
  rr(ctx, x, y, w, h, 14); ctx.fillStyle = g; ctx.fill();
  ctx.shadowBlur = 0; ctx.lineWidth = 3; ctx.strokeStyle = '#a87c2e'; ctx.stroke();
  rr(ctx, x + 7, y + 7, w - 14, h - 14, 10);
  ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(168,124,46,0.65)'; ctx.stroke();
  for (const [cx, cy] of [[x+16,y+16],[x+w-16,y+16],[x+16,y+h-16],[x+w-16,y+h-16]]) {
    ctx.beginPath(); ctx.arc(cx, cy, 5, 0, 7);
    ctx.fillStyle = '#c9973f'; ctx.fill(); ctx.strokeStyle = '#7c5a1e'; ctx.stroke();
  }
  ctx.restore();
}
function brassButton(ctx, x, y, w, h, label, hot, green) {
  ctx.save();
  const g = ctx.createLinearGradient(x, y, x, y + h);
  if (green) { g.addColorStop(0, '#2e9e63'); g.addColorStop(1, '#1d7045'); }
  else if (hot) { g.addColorStop(0, '#f2b64c'); g.addColorStop(1, '#cf8626'); }
  else { g.addColorStop(0, '#33465e'); g.addColorStop(1, '#22334a'); }
  rr(ctx, x, y, w, h, 10); ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = 2.4; ctx.strokeStyle = '#d9ab55'; ctx.stroke();
  ctx.font = 'bold 21px Georgia'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff6df'; ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 4;
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  ctx.restore();
}
function gauge(ctx, cx, cy, r, v, label, col) {
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7);
  ctx.fillStyle = '#1b2636'; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#c9973f'; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, r - 7, Math.PI * 0.78, Math.PI * 0.78 + Math.PI * 1.44 * clamp(v, 0, 1));
  ctx.lineWidth = 6; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.stroke();
  ctx.font = 'bold ' + (label.length > 6 ? 6.5 : 8.5) + 'px Georgia'; ctx.textAlign = 'center'; ctx.fillStyle = '#e8d5ab';
  ctx.fillText(label, cx, cy + r - 13);
  ctx.restore();
}
function drawHUD(ctx, t) {
  const def = game.level, p = game.player;
  // top brass bar
  ctx.save();
  const g = ctx.createLinearGradient(0, 8, 0, 76);
  g.addColorStop(0, 'rgba(38,52,72,0.94)'); g.addColorStop(1, 'rgba(22,32,46,0.94)');
  rr(ctx, 250, 8, 780, 66, 16); ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = 2.6; ctx.strokeStyle = '#c9973f'; ctx.stroke();
  const noiseR = playerNoiseRadius();
  const noiseV = game.roaring ? 1 : noiseR / 235;
  gauge(ctx, 308, 41, 29, noiseV, 'NOISE', game.roaring ? '#7fe6c8' : noiseR > 130 ? '#ff9a5c' : '#ffd76a');
  ctx.font = 'bold 12px Georgia'; ctx.textAlign = 'center';
  ctx.fillStyle = game.roaring ? '#7fe6c8' : '#cdbb92';
  ctx.fillText(game.roaring ? 'PRESS ROAR — MASKED!' :
    pressMasked() ? 'STEAM-MASKED' : 'press in ' + Math.max(0, def.pressPeriod - game.pressT).toFixed(0) + 's',
    430, 34);
  // press cycle bar
  rr(ctx, 352, 44, 156, 9, 4); ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fill();
  rr(ctx, 352, 44, 156 * clamp(game.pressT / (def.pressPeriod + def.roar), 0, 1), 9, 4);
  ctx.fillStyle = game.roaring ? '#7fe6c8' : '#c9973f'; ctx.fill();
  // plates counter
  drawSprite(ctx, 'plate', 548, 64, 46, false);
  ctx.font = 'bold 27px Georgia'; ctx.fillStyle = '#fff6df'; ctx.textAlign = 'left';
  ctx.fillText(game.platesGot + ' / ' + game.plates.length, 580, 52);
  ctx.font = 'bold 11px Georgia'; ctx.fillStyle = '#cdbb92';
  ctx.fillText('PLATES', 582, 68);
  if (game.goldGot) { drawSprite(ctx, 'gold_r', 668, 62, 38, false);
    ctx.font = 'bold 18px Georgia'; ctx.fillStyle = '#ffd76a';
    ctx.fillText('×' + game.goldGot, 690, 54); }
  if (game.hasKey) drawSprite(ctx, 'key', 742, 62, 42, false);
  gauge(ctx, 972, 41, 29, game.detection, 'SUSPICION',
        game.detection > 0.72 ? '#e33f36' : game.detection > 0.38 ? '#ffa63c' : '#ffd76a');
  ctx.font = 'bold 15px Georgia'; ctx.textAlign = 'right'; ctx.fillStyle = '#e8d5ab';
  ctx.fillText(def.name, 928, 36);
  ctx.font = '12px Georgia'; ctx.fillStyle = '#9fb2c8';
  const mm = String(Math.floor(game.time / 60)).padStart(2, '0'),
        ss = String(Math.floor(game.time % 60)).padStart(2, '0');
  ctx.fillText(mm + ':' + ss + ' · alarms ' + game.alarms, 928, 58);
  ctx.restore();
  // gadget hotbar bottom-left
  ctx.save();
  rr(ctx, 18, 636, 252, 70, 12);
  ctx.fillStyle = 'rgba(22,32,46,0.9)'; ctx.fill();
  ctx.lineWidth = 2.2; ctx.strokeStyle = '#c9973f'; ctx.stroke();
  const slots = [['gold_r', game.decoys, 'CLICK · DECOY'], ['cloud', game.inks, 'Q · INK SMOKE'],
                 ['bomb', game.lightsOff > 0 ? Math.ceil(game.lightsOff) : '—', 'DARK']];
  slots.forEach((s, i) => {
    const x = 30 + i * 82;
    rr(ctx, x, 644, 72, 54, 8); ctx.fillStyle = 'rgba(255,246,223,0.07)'; ctx.fill();
    ctx.strokeStyle = 'rgba(201,151,63,0.55)'; ctx.lineWidth = 1.2; ctx.stroke();
    drawSprite(ctx, s[0], x + 24, 692, 40, false);
    ctx.font = 'bold 17px Georgia'; ctx.textAlign = 'left'; ctx.fillStyle = '#fff6df';
    ctx.fillText(String(s[1]), x + 44, 674);
    ctx.font = 'bold 8.5px Georgia'; ctx.fillStyle = '#cdbb92'; ctx.textAlign = 'center';
    ctx.fillText(s[2], x + 36, 694);
  });
  ctx.restore();
  // hint + toast
  ctx.save(); ctx.textAlign = 'center';
  ctx.font = '14px Georgia'; ctx.fillStyle = 'rgba(232,213,171,0.92)';
  ctx.shadowColor = '#000'; ctx.shadowBlur = 6;
  ctx.fillText(def.hint, W / 2 + 120, 702);
  if (game.toastT > 0) {
    ctx.globalAlpha = clamp(game.toastT, 0, 1);
    ctx.font = 'bold 21px Georgia'; ctx.fillStyle = '#fff6df';
    ctx.fillText(game.toast, W / 2, 112);
  }
  ctx.restore();
}
function drawMenu(ctx, t) {
  const im = IMG.menu;
  if (im && im.width) ctx.drawImage(im, 0, 0, W, H);
  else { ctx.fillStyle = '#16202e'; ctx.fillRect(0, 0, W, H); }
  ctx.save(); ctx.textAlign = 'center';
  ctx.font = 'italic 19px Georgia'; ctx.fillStyle = '#f3e5c3';
  ctx.shadowColor = '#000'; ctx.shadowBlur = 8;
  ctx.fillText('Steal the dawn plates. Ride the roar. Leave no footprints.', W / 2, 338);
  for (const b of MENU_BTNS) if (hoverBtn === b.id) {
    rr(ctx, b.x - 4, b.y - 4, b.w + 8, b.h + 8, 14);
    ctx.lineWidth = 3.4; ctx.strokeStyle = 'rgba(255,215,106,0.95)'; ctx.stroke();
  }
  ctx.font = '13px Georgia'; ctx.fillStyle = 'rgba(243,229,195,0.85)';
  ctx.fillText('WASD move · SHIFT sneak · CLICK decoy · E steam/gate/vent · Q ink smoke · P pause', W / 2, 700);
  ctx.restore();
}
function drawLevels(ctx) {
  drawMenu(ctx, 0);
  ctx.fillStyle = 'rgba(8,12,20,0.62)'; ctx.fillRect(0, 0, W, H);
  brassPanel(ctx, 240, 92, 800, 536);
  ctx.save(); ctx.textAlign = 'center';
  ctx.font = 'bold 38px Georgia'; ctx.fillStyle = '#4a3418';
  ctx.fillText('THE NIGHT SHIFT', W / 2, 152);
  LEVELS.forEach((lv, i) => {
    const x = 292 + (i % 3) * 240, y = 188 + Math.floor(i / 3) * 168;
    const hot = hoverBtn === 'lv' + i;
    rr(ctx, x, y, 216, 142, 12);
    ctx.fillStyle = hot ? '#33465e' : '#22334a'; ctx.fill();
    ctx.lineWidth = 2.4; ctx.strokeStyle = '#c9973f'; ctx.stroke();
    const bg = IMG['bg' + lv.bg];
    if (bg && bg.width) { ctx.save(); rr(ctx, x + 8, y + 8, 200, 74, 8); ctx.clip();
      ctx.drawImage(bg, x + 8, y + 8, 200, 74); ctx.restore(); }
    ctx.font = 'bold 16px Georgia'; ctx.fillStyle = '#fff6df';
    ctx.fillText(lv.name, x + 108, y + 106);
    ctx.font = '15px Georgia'; ctx.fillStyle = '#ffd76a';
    ctx.fillText('★'.repeat(game.stars[i]) + '☆'.repeat(3 - game.stars[i]), x + 108, y + 130);
  });
  brassButton(ctx, 540, 552, 200, 48, 'BACK', hoverBtn === 'back');
  ctx.restore();
}
function drawHow(ctx) {
  drawMenu(ctx, 0);
  ctx.fillStyle = 'rgba(8,12,20,0.62)'; ctx.fillRect(0, 0, W, H);
  brassPanel(ctx, 300, 70, 680, 580);
  ctx.save(); ctx.textAlign = 'center';
  ctx.font = 'bold 36px Georgia'; ctx.fillStyle = '#4a3418';
  ctx.fillText('HOW TO PLAY', W / 2, 128);
  ctx.textAlign = 'left'; ctx.font = '19px Georgia'; ctx.fillStyle = '#3c2c14';
  const lines = [
    'Steal every printing plate, then slip out the green door.',
    '',
    'WASD / arrows — move        SHIFT — sneak (slow, quiet)',
    'CLICK — throw a gold type-block decoy (guards investigate)',
    'E — steam valve / breaker / gate / vent      Q — ink smoke',
    'P — pause      R — restart      M — mute',
    '',
    '★ THE PRESS ROARS every few seconds: while it roars,',
    '   your footsteps are masked. Cross loud floors then!',
    '★ Steam clouds slice lantern cones and hide your steps.',
    '★ Lantern cones are cut by cover. ? means suspicious,',
    '   ! means run — detection drains when you break sight.',
    '★ The dog smells you through cover; steam breaks scent.',
    '★ Creaky pallets and ink spills betray you. Gold sorts',
    '   are bonus loot. Zero alarms earns the GHOST rank.',
  ];
  lines.forEach((s, i) => ctx.fillText(s, 356, 176 + i * 27));
  brassButton(ctx, 540, 580, 200, 48, 'BACK', hoverBtn === 'back');
  ctx.restore();
}
function drawPause(ctx) {
  ctx.fillStyle = 'rgba(8,12,20,0.55)'; ctx.fillRect(0, 0, W, H);
  brassPanel(ctx, 440, 170, 400, 380);
  ctx.save(); ctx.textAlign = 'center';
  ctx.font = 'bold 42px Georgia'; ctx.fillStyle = '#4a3418';
  ctx.fillText('PAUSED', W / 2, 238);
  brassButton(ctx, 530, 272, 220, 54, 'RESUME', hoverBtn === 'resume', true);
  brassButton(ctx, 530, 344, 220, 54, 'RESTART', hoverBtn === 'restart');
  brassButton(ctx, 530, 416, 220, 54, 'MENU', hoverBtn === 'menu');
  ctx.restore();
}
function drawClear(ctx, final) {
  ctx.fillStyle = 'rgba(8,12,20,0.5)'; ctx.fillRect(0, 0, W, H);
  brassPanel(ctx, 390, 130, 500, 460);
  const gr = ghostRank();
  ctx.save(); ctx.textAlign = 'center';
  ctx.font = 'bold 40px Georgia'; ctx.fillStyle = '#4a3418';
  ctx.fillText(final ? 'DAWN EDITION PRINTED!' : 'STAGE CLEAR', W / 2, 202);
  // ghost badge
  ctx.beginPath(); ctx.arc(W / 2, 300, 62, 0, 7);
  const g = ctx.createLinearGradient(0, 238, 0, 362);
  g.addColorStop(0, '#2e9e63'); g.addColorStop(1, '#1d7045');
  ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#c9973f'; ctx.stroke();
  ctx.font = 'bold 27px Georgia'; ctx.fillStyle = '#fff6df';
  ctx.fillText(gr.rank, W / 2, 310);
  ctx.font = '24px Georgia'; ctx.fillStyle = '#b8862e';
  ctx.fillText('★'.repeat(gr.stars) + '☆'.repeat(3 - gr.stars), W / 2, 398);
  const mm = String(Math.floor(game.time / 60)).padStart(2, '0'),
        ss = String(Math.floor(game.time % 60)).padStart(2, '0');
  ctx.font = '19px Georgia'; ctx.fillStyle = '#3c2c14';
  ctx.fillText('TIME ' + mm + ':' + ss + '   ·   ALARMS ' + game.alarms +
               '   ·   GOLD ' + game.goldGot, W / 2, 440);
  if (final) ctx.fillText('Total alarms ' + game.totalAlarms + ' — the city reads at dawn.',
                          W / 2, 472);
  brassButton(ctx, 530, 500, 220, 54, final ? 'MENU' : 'NEXT', hoverBtn === 'next', true);
  ctx.restore();
}
