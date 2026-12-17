// hud.js — the top bar and every screen around the street: title with
// how-to-play, the village street map with stars, pause, caught, and the
// gelato win screen with per-street stats. The HUD always shows the four
// things a stealth player watches: HEAT, village alarm, olives, objective.

function drawSunIcon(ctx, x, y, r, time) {
  ctx.strokeStyle = '#f4a91f'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (var i = 0; i < 8; i++) {
    var a = i * Math.PI / 4 + time * 0.25;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * (r + 3), y + Math.sin(a) * (r + 3));
    ctx.lineTo(x + Math.cos(a) * (r + 9), y + Math.sin(a) * (r + 9));
    ctx.stroke();
  }
  ctx.fillStyle = '#ffd644';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#e08a10'; ctx.lineWidth = 2; ctx.stroke();
}

function drawHudBar(ctx, state) {
  ctx.fillStyle = PALETTE.tealDark;
  ctx.fillRect(0, 0, VIEW_W, HUD_H);
  ctx.fillStyle = 'rgba(255,214,64,0.9)';
  ctx.fillRect(0, HUD_H - 3, VIEW_W, 3);
  ctx.textBaseline = 'middle';
  // Street name + objective.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff6e3';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText('SIESTA · ' + state.level.name, 18, 20);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#bfe3e6';
  ctx.fillText('Objective: reach the GELATO cart unseen — shade is safe, sun is not', 18, 43);
  // HEAT meter.
  var heatX = 560, heatW = 250;
  drawSunIcon(ctx, heatX - 24, 29, 11, state.time);
  ctx.fillStyle = '#fff6e3';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('HEAT', heatX, 16);
  ctx.fillStyle = 'rgba(255,246,227,0.22)';
  drawRoundedRect(ctx, heatX + 56, 8, heatW, 17, 8); ctx.fill();
  var heatFrac = state.player.heat / 100;
  var grad = ctx.createLinearGradient(heatX + 56, 0, heatX + 56 + heatW, 0);
  grad.addColorStop(0, PALETTE.heatLow); grad.addColorStop(1, PALETTE.heatHigh);
  ctx.fillStyle = grad;
  if (heatFrac > 0.01) { drawRoundedRect(ctx, heatX + 56, 8, heatW * heatFrac, 17, 8); ctx.fill(); }
  ctx.fillStyle = state.player.inShade ? '#7fe0d4' : '#ffb59a';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText(state.player.inShade ? 'IN SHADE · cooling' : 'IN SUN · heating!', heatX + 56, 42);
  // Village alarm bells.
  var alarmX = 950;
  ctx.fillStyle = '#fff6e3';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('ALARM', alarmX, 16);
  for (var i = 0; i < 3; i++) {
    var bx = alarmX + 74 + i * 30, lit = i < state.alarm;
    ctx.fillStyle = lit ? '#e33e1f' : 'rgba(255,246,227,0.28)';
    ctx.beginPath();
    ctx.arc(bx, 17, 10, Math.PI, 0);
    ctx.lineTo(bx + 12, 27); ctx.lineTo(bx - 12, 27);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(bx, 30, 3.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#bfe3e6';
  ctx.font = '14px Georgia, serif';
  ctx.fillText(state.alarm === 0 ? 'village asleep' : 'cones wider!', alarmX, 44);
  // Olives + clock.
  ctx.fillStyle = '#fff6e3';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('OLIVES', 1120, 16);
  for (var o = 0; o < Math.max(state.player.olives, 0); o++) {
    ctx.fillStyle = '#8fbf4d';
    ctx.beginPath(); ctx.arc(1196 + o * 17, 17, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#4a6b24';
    ctx.beginPath(); ctx.arc(1198 + o * 17, 14, 2.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#bfe3e6';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('click = throw · ' + formatClock(state.levelTime), 1120, 43);
}

function drawBanner(ctx, state) {
  if (state.bannerTimer <= 0) return;
  ctx.globalAlpha = clampValue(state.bannerTimer, 0, 1);
  drawLabelPill(ctx, VIEW_W / 2, HUD_H + 34, state.banner, 'rgba(217,43,31,0.94)', '#ffffff', 19);
  ctx.globalAlpha = 1;
}

function drawDimOverlay(ctx, alpha) {
  ctx.fillStyle = 'rgba(24,16,8,' + alpha + ')';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

function drawTitleScreen(ctx, state) {
  drawLevelScene(ctx, state);
  drawDimOverlay(ctx, 0.38);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(8,63,71,0.92)';
  drawRoundedRect(ctx, 290, 96, 700, 560, 26); ctx.fill();
  ctx.strokeStyle = '#ffd644'; ctx.lineWidth = 4;
  drawRoundedRect(ctx, 290, 96, 700, 560, 26); ctx.stroke();
  drawSunIcon(ctx, 640, 168, 30, state.time);
  ctx.fillStyle = '#fff6e3';
  ctx.font = 'bold 92px Georgia, serif';
  ctx.fillText('SIESTA', 640, 258);
  ctx.font = 'italic 27px Georgia, serif';
  ctx.fillStyle = '#ffd644';
  ctx.fillText('— shade to shade —', 640, 312);
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = '#eaf6f4';
  var lines = [
    'Noon. The whole village sleeps — except the grandmothers.',
    'Cross 6 sunny streets to the gelato cart, unseen.',
    'Teal shade hides and cools you. Open sun cooks you.',
    '',
    'WASD / arrows — move        SHIFT — sneak (quiet, slow)',
    'MOUSE click — throw an olive to distract',
    'F — parasol (moving shade)   P — pause   R — restart street',
    'Gravel crunches. Carpets are silent. Cats are alarms.',
    'A near miss rings the village bell: wider cones for all.'
  ];
  for (var i = 0; i < lines.length; i++) ctx.fillText(lines[i], 640, 354 + i * 28);
  var pulse = 0.75 + Math.sin(state.time * 3.4) * 0.25;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffd644';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('▶  CLICK or press ENTER to start', 640, 628);
  ctx.globalAlpha = 1;
}

function starRow(ctx, x, y, earned, size) {
  for (var i = 0; i < 3; i++) {
    ctx.fillStyle = i < earned ? '#ffd644' : 'rgba(120,100,80,0.45)';
    ctx.strokeStyle = 'rgba(90,60,20,0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (var p = 0; p < 10; p++) {
      var a = -Math.PI / 2 + p * Math.PI / 5;
      var r = p % 2 ? size * 0.45 : size;
      var px = x + (i - 1) * size * 2.3 + Math.cos(a) * r;
      var py = y + Math.sin(a) * r;
      if (p === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
}

function drawStreetMapScreen(ctx, state) {
  ctx.fillStyle = '#f2d8a8';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  var rand = seededRandom(77);
  ctx.fillStyle = 'rgba(201,133,78,0.35)';
  for (var i = 0; i < 160; i++) {
    ctx.beginPath();
    ctx.ellipse(rand() * VIEW_W, rand() * VIEW_H, 16, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.tealDark;
  ctx.font = 'bold 52px Georgia, serif';
  ctx.fillText('SIESTA — the sleeping village', 640, 66);
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillStyle = '#7a5228';
  ctx.fillText('six streets to the gelato cart · ★ unseen · ★ no cat woken · ★ under par', 640, 108);
  // Winding street through the six nodes.
  var nodes = [[170, 560], [360, 360], [560, 540], [740, 330], [930, 520], [1120, 300]];
  ctx.strokeStyle = '#c9854e'; ctx.lineWidth = 34; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(70, 640);
  for (var n = 0; n < nodes.length; n++) ctx.lineTo(nodes[n][0], nodes[n][1]);
  ctx.lineTo(1210, 210);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,246,227,0.85)'; ctx.lineWidth = 4;
  ctx.setLineDash([16, 14]);
  ctx.beginPath();
  ctx.moveTo(70, 640);
  for (var m = 0; m < nodes.length; m++) ctx.lineTo(nodes[m][0], nodes[m][1]);
  ctx.lineTo(1210, 210);
  ctx.stroke();
  ctx.setLineDash([]);
  // Decorative rooftops and trees between nodes.
  for (var d = 0; d < 9; d++) {
    var hx = 90 + d * 138, hy = d % 2 ? 660 : 170;
    ctx.fillStyle = 'rgba(90,45,20,0.25)';
    drawRoundedRect(ctx, hx + 6, hy + 8, 104, 74, 7); ctx.fill();
    ctx.fillStyle = PALETTE.wallCream;
    drawRoundedRect(ctx, hx, hy, 104, 74, 7); ctx.fill();
    ctx.fillStyle = d % 2 ? PALETTE.roofOrange : PALETTE.roofRed;
    drawRoundedRect(ctx, hx + 10, hy + 10, 84, 54, 5); ctx.fill();
    // Curved tile rows + ridge, same language as the street roofs.
    for (var ty = hy + 16; ty < hy + 60; ty += 13) {
      for (var tx = hx + 14; tx < hx + 88; tx += 15) {
        ctx.fillStyle = (tx + ty) % 3 ? 'rgba(232,130,84,0.8)' : 'rgba(178,74,44,0.8)';
        ctx.beginPath(); ctx.arc(tx + 7, ty + 6, 7, Math.PI, 0); ctx.fill();
      }
    }
    ctx.strokeStyle = 'rgba(255,220,180,0.75)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(hx + 8, hy + 37); ctx.lineTo(hx + 96, hy + 37); ctx.stroke();
    // Chimney + bougainvillea corner.
    ctx.fillStyle = '#9a5a44'; ctx.fillRect(hx + 66, hy + 16, 13, 13);
    ctx.fillStyle = '#e86aa0';
    for (var bl = 0; bl < 7; bl++) {
      ctx.beginPath();
      ctx.arc(hx + 94 + Math.sin(bl * 2.4 + d) * 9, hy + 10 + bl * 4, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  drawOrangeTree(ctx, { x: 250, y: 640, r: 52 }, state.time);
  drawOrangeTree(ctx, { x: 1030, y: 640, r: 52 }, state.time);
  drawOrangeTree(ctx, { x: 640, y: 180, r: 48 }, state.time);
  drawSunIcon(ctx, 104, 84, 34, state.time);
  for (var k = 0; k < LEVELS.length; k++) {
    var node = nodes[k];
    var unlocked = k <= state.unlockedLevel;
    var selected = k === state.mapSelection;
    if (selected) {
      ctx.strokeStyle = '#e33e1f'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(node[0], node[1], 56 + Math.sin(state.time * 4) * 4, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = unlocked ? PALETTE.teal : '#9a8a76';
    ctx.beginPath(); ctx.arc(node[0], node[1], 46, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff6e3'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#fff6e3';
    ctx.font = 'bold 40px Georgia, serif';
    ctx.fillText(unlocked ? String(k + 1) : '🔒', node[0], node[1] + 2);
    drawLabelPill(ctx, node[0], node[1] + 74, LEVELS[k].name.split('· ')[1] || LEVELS[k].name,
      'rgba(255,246,227,0.95)', PALETTE.ink, 16);
    starRow(ctx, node[0], node[1] + 108, state.stars[k] || 0, 15);
  }
  drawGelatoCartExit(ctx, { x: 1162, y: 216 }, state.time);
  ctx.fillStyle = PALETTE.tealDark;
  ctx.font = 'bold 23px Georgia, serif';
  ctx.fillText('← → choose street · ENTER / click to sneak in · total ★ ' + totalStars(state) + ' / 18', 640, 756);
}

function totalStars(state) {
  var sum = 0;
  for (var i = 0; i < state.stars.length; i++) sum += state.stars[i] || 0;
  return sum;
}

function drawPauseScreen(ctx, state) {
  drawLevelScene(ctx, state);
  drawHudBar(ctx, state);
  drawDimOverlay(ctx, 0.55);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff6e3';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('SIESTA PAUSED', 640, 330);
  ctx.font = '24px Georgia, serif';
  ctx.fillText('P / Esc — resume · R — restart street · M — street map', 640, 402);
  ctx.fillText('WASD move · SHIFT sneak · click throws an olive · F parasol', 640, 446);
}

function drawCaughtScreen(ctx, state) {
  drawLevelScene(ctx, state);
  drawHudBar(ctx, state);
  drawDimOverlay(ctx, 0.45);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(120,20,12,0.92)';
  drawRoundedRect(ctx, 340, 250, 600, 300, 24); ctx.fill();
  ctx.strokeStyle = '#ffd644'; ctx.lineWidth = 4;
  drawRoundedRect(ctx, 340, 250, 600, 300, 24); ctx.stroke();
  ctx.fillStyle = '#fff6e3';
  ctx.font = 'bold 58px Georgia, serif';
  ctx.fillText(state.caughtReason === 'heat' ? 'YOU FAINTED!' : 'CAUGHT!', 640, 330);
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText(state.caughtReason === 'heat'
    ? 'Too long in the noon sun. Hop shade to shade.'
    : 'A grandmother has seen the parcel. The street wakes.', 640, 392);
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillStyle = '#ffd644';
  ctx.fillText('R / click — try the street again · M — map', 640, 472);
}

function drawWinScreen(ctx, state) {
  drawLevelScene(ctx, state);
  drawDimOverlay(ctx, 0.34);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(255,246,227,0.96)';
  drawRoundedRect(ctx, 330, 120, 620, 560, 26); ctx.fill();
  ctx.strokeStyle = '#e86a8a'; ctx.lineWidth = 5;
  drawRoundedRect(ctx, 330, 120, 620, 560, 26); ctx.stroke();
  ctx.fillStyle = PALETTE.tealDark;
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText(state.levelIndex >= LEVELS.length - 1 ? 'PIAZZA CONQUERED!' : 'GELATO REACHED!', 640, 188);
  ctx.font = 'italic 23px Georgia, serif';
  ctx.fillStyle = '#7a5228';
  ctx.fillText(state.level.name + ' — crossed at noon, parcel intact', 640, 232);
  drawGelatoCartExit(ctx, { x: 640, y: 372 }, state.time, true);
  starRow(ctx, 640, 486, state.lastStars, 26);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '22px Georgia, serif';
  var rows = [
    (state.spottedCount === 0 ? '★' : '☆') + '  unseen — near misses: ' + state.spottedCount,
    (state.catsWoken === 0 ? '★' : '☆') + '  cats still asleep — woken: ' + state.catsWoken,
    (state.levelTime <= state.level.par ? '★' : '☆') + '  time ' + formatClock(state.levelTime) +
      ' · par ' + formatClock(state.level.par) + ' · alarm bells: ' + state.alarm
  ];
  for (var i = 0; i < rows.length; i++) ctx.fillText(rows[i], 640, 530 + i * 32);
  ctx.fillStyle = PALETTE.teal;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText(state.levelIndex >= LEVELS.length - 1
    ? 'ENTER — street map · total ★ ' + totalStars(state) + ' / 18'
    : 'ENTER / click — next street · M — map', 640, 642);
}
