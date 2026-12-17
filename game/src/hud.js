// hud.js — SIESTA v3: slim HUD bar + poster screens. Title is a poster
// (village behind, hero courier and grandmother large, sun badge), the
// street map is a little painted village, win/caught keep the street
// visible behind the card. HUD shows HEAT, alarm, olives, objective.

function drawSunIcon(ctx, x, y, r, time) {
  ctx.strokeStyle = '#f4a91f'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  for (var i = 0; i < 8; i++) {
    var a = i * Math.PI / 4 + time * 0.25;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * (r + 4), y + Math.sin(a) * (r + 4));
    ctx.lineTo(x + Math.cos(a) * (r + 11), y + Math.sin(a) * (r + 11));
    ctx.stroke();
  }
  var grad = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 2, x, y, r);
  grad.addColorStop(0, '#ffe98a');
  grad.addColorStop(1, '#ffb52e');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#e08a10'; ctx.lineWidth = 2.2; ctx.stroke();
  // Sleepy sun face: closed eyes, small smile — it is siesta, after all.
  ctx.strokeStyle = 'rgba(150,90,10,0.85)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x - r * 0.34, y - r * 0.08, r * 0.17, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + r * 0.34, y - r * 0.08, r * 0.17, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y + r * 0.22, r * 0.26, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
}

function drawHudBar(ctx, state) {
  var grad = ctx.createLinearGradient(0, 0, 0, HUD_H);
  grad.addColorStop(0, '#0b4a54');
  grad.addColorStop(1, '#07333b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, HUD_H);
  ctx.fillStyle = '#ffd644';
  ctx.fillRect(0, HUD_H - 3, VIEW_W, 3);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff6e3';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText('SIESTA · ' + state.level.name, 18, 20);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#bfe3e6';
  ctx.fillText('Reach the GELATO cart unseen — shade is safe, sun is not', 18, 43);
  // HEAT meter with sun icon and shade/sun state.
  var heatX = 572, heatW = 238;
  drawSunIcon(ctx, heatX - 26, 29, 12, state.time);
  ctx.fillStyle = '#fff6e3';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('HEAT', heatX, 16);
  ctx.fillStyle = 'rgba(255,246,227,0.20)';
  drawRoundedRect(ctx, heatX + 56, 8, heatW, 17, 8); ctx.fill();
  var heatFrac = state.player.heat / 100;
  var heatGrad = ctx.createLinearGradient(heatX + 56, 0, heatX + 56 + heatW, 0);
  heatGrad.addColorStop(0, PALETTE.heatLow); heatGrad.addColorStop(1, PALETTE.heatHigh);
  ctx.fillStyle = heatGrad;
  if (heatFrac > 0.01) { drawRoundedRect(ctx, heatX + 56, 8, Math.max(17, heatW * heatFrac), 17, 8); ctx.fill(); }
  ctx.strokeStyle = 'rgba(255,246,227,0.5)'; ctx.lineWidth = 1.6;
  drawRoundedRect(ctx, heatX + 56, 8, heatW, 17, 8); ctx.stroke();
  ctx.fillStyle = state.player.inShade ? '#7fe0d4' : '#ffb59a';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText(state.player.inShade ? 'IN SHADE · cooling' : 'IN SUN · heating!', heatX + 56, 42);
  // Village alarm bells.
  var alarmX = 952;
  ctx.fillStyle = '#fff6e3';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('ALARM', alarmX, 16);
  for (var i = 0; i < 3; i++) {
    var bx = alarmX + 76 + i * 30, lit = i < state.alarm;
    var shake = lit ? Math.sin(state.time * 9 + i) * 1.6 : 0;
    ctx.save();
    ctx.translate(bx, 12);
    ctx.rotate(shake * 0.04);
    ctx.fillStyle = lit ? '#e33e1f' : 'rgba(255,246,227,0.28)';
    ctx.beginPath();
    ctx.arc(0, 6, 10, Math.PI, 0);
    ctx.lineTo(12, 16); ctx.lineTo(-12, 16);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(shake, 19, 3.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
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
    ctx.beginPath(); ctx.arc(1196 + o * 17, 17, 7.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,246,220,0.85)';
    ctx.beginPath(); ctx.arc(1193.6 + o * 17, 14.4, 2.1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#4a6b24';
    ctx.beginPath(); ctx.ellipse(1200 + o * 17, 11.5, 3.6, 2, 0.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#bfe3e6';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('click = throw · ' + formatClock(state.levelTime), 1120, 43);
}

function drawBanner(ctx, state) {
  if (state.bannerTimer <= 0) return;
  ctx.globalAlpha = clampValue(state.bannerTimer, 0, 1);
  drawLabelPill(ctx, VIEW_W / 2, HUD_H + 32, state.banner, 'rgba(217,43,31,0.95)', '#ffffff', 19);
  ctx.globalAlpha = 1;
}

function drawDimOverlay(ctx, alpha) {
  ctx.fillStyle = 'rgba(24,16,8,' + alpha + ')';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

function drawTitleScreen(ctx, state) {
  // Poster: the living village behind, title card in front, hero sprites
  // large at the card's feet — courier sneaking, grandmother watching.
  drawLevelScene(ctx, state);
  drawDimOverlay(ctx, 0.30);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(60,32,12,0.35)';
  drawRoundedRect(ctx, 302, 88, 700, 548, 28); ctx.fill();
  var cardGrad = ctx.createLinearGradient(0, 76, 0, 624);
  cardGrad.addColorStop(0, 'rgba(10,74,84,0.96)');
  cardGrad.addColorStop(1, 'rgba(7,51,59,0.97)');
  ctx.fillStyle = cardGrad;
  drawRoundedRect(ctx, 290, 76, 700, 548, 28); ctx.fill();
  ctx.strokeStyle = '#ffd644'; ctx.lineWidth = 4;
  drawRoundedRect(ctx, 290, 76, 700, 548, 28); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,214,100,0.4)'; ctx.lineWidth = 2;
  drawRoundedRect(ctx, 302, 88, 676, 524, 22); ctx.stroke();
  drawSunIcon(ctx, 640, 146, 32, state.time);
  ctx.fillStyle = '#fff6e3';
  ctx.font = 'bold 96px Georgia, serif';
  ctx.fillText('SIESTA', 640, 238);
  ctx.font = 'italic 28px Georgia, serif';
  ctx.fillStyle = '#ffd644';
  ctx.fillText('— shade to shade —', 640, 292);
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
  for (var i = 0; i < lines.length; i++) ctx.fillText(lines[i], 640, 334 + i * 27);
  // Hero sprites at poster scale.
  ctx.save();
  ctx.translate(368, 606);
  ctx.scale(1.38, 1.38);
  ctx.translate(-368, -606);
  drawCourier(ctx, {
    x: 368, y: 582, facing: 0.15, moving: true, sneaking: false,
    walkPhase: state.time * 7, inShade: true, heat: 30, parasolOpen: false
  }, state.time);
  ctx.restore();
  ctx.save();
  ctx.translate(912, 606);
  ctx.scale(1.38, 1.38);
  ctx.translate(-912, -606);
  drawGrandmother(ctx, {
    x: 912, y: 582, angle: Math.PI + 0.2, detection: 0.18, state: 'patrol',
    dress: PALETTE.grandmotherDress, index: 0, speedNow: 0, walkPhase: 0
  }, state.time);
  ctx.restore();
  var pulse = 0.78 + Math.sin(state.time * 3.4) * 0.22;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffd644';
  ctx.font = 'bold 29px Georgia, serif';
  ctx.fillText('▶  CLICK or press ENTER to start', 640, 664);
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
  // Painted village map: parchment, flagstone streets, little houses with
  // the same roofs/facades as the game, trees, church, gelato cart.
  var bg = ctx.createLinearGradient(0, 0, VIEW_W, VIEW_H);
  bg.addColorStop(0, '#f6dcab');
  bg.addColorStop(1, '#eec98f');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  var rand = seededRandom(77);
  ctx.fillStyle = 'rgba(201,133,78,0.16)';
  for (var i = 0; i < 190; i++) {
    ctx.beginPath();
    ctx.ellipse(rand() * VIEW_W, rand() * VIEW_H, 13, 7.5, rand(), 0, Math.PI * 2);
    ctx.fill();
  }
  // Sea corner + beach.
  ctx.fillStyle = 'rgba(64,160,190,0.75)';
  ctx.beginPath();
  ctx.moveTo(VIEW_W, 0); ctx.lineTo(VIEW_W - 330, 0);
  ctx.quadraticCurveTo(VIEW_W - 150, 90, VIEW_W, 190);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  for (var s = 0; s < 18; s++) {
    ctx.fillRect(VIEW_W - 290 + rand() * 260, 8 + rand() * 110, 10 + rand() * 18, 2);
  }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.tealDark;
  ctx.font = 'bold 52px Georgia, serif';
  ctx.fillText('SIESTA — the sleeping village', 600, 64);
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillStyle = '#7a5228';
  ctx.fillText('six streets to the gelato cart · ★ unseen · ★ no cat woken · ★ under par', 600, 106);
  drawSunIcon(ctx, 96, 80, 34, state.time);
  // Winding street through the six nodes.
  var nodes = [[170, 560], [360, 360], [560, 540], [740, 330], [930, 520], [1120, 300]];
  ctx.strokeStyle = '#c9854e'; ctx.lineWidth = 36; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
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
  // Little houses (real house renderer at map scale) + trees.
  var miniHouses = [
    { x: 84, y: 640, w: 150, h: 84, wall: PALETTE.wallCream, roof: PALETTE.roofRed, label: '' },
    { x: 452, y: 648, w: 150, h: 84, wall: PALETTE.wallRose, roof: PALETTE.roofOrange, label: '' },
    { x: 820, y: 648, w: 150, h: 84, wall: PALETTE.wallYellow, roof: PALETTE.roofRed, label: '' },
    { x: 196, y: 150, w: 140, h: 80, wall: PALETTE.wallPink, roof: PALETTE.roofOrange, label: '' },
    { x: 560, y: 140, w: 170, h: 96, wall: PALETTE.wallWhite, roof: PALETTE.roofRed, label: 'CHIESA' },
    { x: 1010, y: 560, w: 150, h: 84, wall: PALETTE.wallCream, roof: PALETTE.roofOrange, label: 'CAFFÈ' }
  ];
  miniHouses.forEach(function (house, hi) { drawHouseBlock(ctx, house, hi + 1, state.time); });
  drawOrangeTree(ctx, { x: 300, y: 668, r: 46 }, state.time);
  drawOrangeTree(ctx, { x: 700, y: 668, r: 46 }, state.time);
  drawOrangeTree(ctx, { x: 420, y: 196, r: 42 }, state.time);
  drawOrangeTree(ctx, { x: 880, y: 200, r: 42 }, state.time);
  for (var k = 0; k < LEVELS.length; k++) {
    var node = nodes[k];
    var unlocked = k <= state.unlockedLevel;
    var selected = k === state.mapSelection;
    if (selected) {
      ctx.strokeStyle = '#e33e1f'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(node[0], node[1], 57 + Math.sin(state.time * 4) * 4, 0, Math.PI * 2); ctx.stroke();
    }
    shadowEllipse(ctx, node[0] - 8, node[1] + 42, 42, 12, 0.28);
    var nodeGrad = ctx.createRadialGradient(node[0] - 14, node[1] - 16, 6, node[0], node[1], 48);
    nodeGrad.addColorStop(0, unlocked ? '#1da0a8' : '#b3a28a');
    nodeGrad.addColorStop(1, unlocked ? PALETTE.teal : '#8a7a62');
    ctx.fillStyle = nodeGrad;
    ctx.beginPath(); ctx.arc(node[0], node[1], 46, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff6e3'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#fff6e3';
    ctx.font = 'bold 40px Georgia, serif';
    ctx.fillText(unlocked ? String(k + 1) : '🔒', node[0], node[1] + 2);
    drawLabelPill(ctx, node[0], node[1] + 74, LEVELS[k].name.split('· ')[1] || LEVELS[k].name,
      'rgba(255,246,227,0.95)', PALETTE.ink, 16);
    starRow(ctx, node[0], node[1] + 108, state.stars[k] || 0, 15);
  }
  // Courier marker walking the route.
  var routeT = (state.time * 0.03) % 1;
  var seg = Math.min(nodes.length - 2, Math.floor(routeT * (nodes.length - 1)));
  var segT = routeT * (nodes.length - 1) - seg;
  drawCourier(ctx, {
    x: lerpValue(nodes[seg][0], nodes[seg + 1][0], segT),
    y: lerpValue(nodes[seg][1], nodes[seg + 1][1], segT) - 8,
    facing: Math.atan2(nodes[seg + 1][1] - nodes[seg][1], nodes[seg + 1][0] - nodes[seg][0]),
    moving: true, sneaking: false, walkPhase: state.time * 8,
    inShade: true, heat: 20, parasolOpen: false
  }, state.time);
  drawGelatoCartExit(ctx, { x: 1162, y: 216 }, state.time);
  ctx.fillStyle = PALETTE.tealDark;
  ctx.font = 'bold 23px Georgia, serif';
  ctx.fillText('← → choose street · ENTER / click to sneak in · total ★ ' + totalStars(state) + ' / 18', 640, 766);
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
  drawSunIcon(ctx, 640, 268, 30, state.time);
  ctx.fillStyle = '#fff6e3';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('SIESTA PAUSED', 640, 348);
  ctx.font = '24px Georgia, serif';
  ctx.fillText('P / Esc — resume · R — restart street · M — street map', 640, 420);
  ctx.fillText('WASD move · SHIFT sneak · click throws an olive · F parasol', 640, 462);
}

function drawCaughtScreen(ctx, state) {
  drawLevelScene(ctx, state);
  drawHudBar(ctx, state);
  drawDimOverlay(ctx, 0.45);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(60,32,12,0.35)';
  drawRoundedRect(ctx, 352, 238, 600, 316, 26); ctx.fill();
  var cardGrad = ctx.createLinearGradient(0, 226, 0, 542);
  cardGrad.addColorStop(0, 'rgba(140,26,16,0.96)');
  cardGrad.addColorStop(1, 'rgba(100,16,10,0.97)');
  ctx.fillStyle = cardGrad;
  drawRoundedRect(ctx, 340, 226, 600, 316, 26); ctx.fill();
  ctx.strokeStyle = '#ffd644'; ctx.lineWidth = 4;
  drawRoundedRect(ctx, 340, 226, 600, 316, 26); ctx.stroke();
  ctx.fillStyle = '#fff6e3';
  ctx.font = 'bold 60px Georgia, serif';
  ctx.fillText(state.caughtReason === 'heat' ? 'YOU FAINTED!' : 'CAUGHT!', 640, 306);
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText(state.caughtReason === 'heat'
    ? 'Too long in the noon sun. Hop shade to shade.'
    : 'A grandmother has seen the parcel. The street wakes.', 640, 366);
  // The grandmother who caught you, large and unimpressed.
  ctx.save();
  ctx.translate(640, 478);
  ctx.scale(1.25, 1.25);
  ctx.translate(-640, -478);
  drawGrandmother(ctx, {
    x: 640, y: 454, angle: 0.1, detection: 1, state: 'chase',
    dress: PALETTE.grandmotherDress, index: 1, speedNow: 0, walkPhase: 0
  }, state.time);
  ctx.restore();
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillStyle = '#ffd644';
  ctx.fillText('R / click — try the street again · M — map', 640, 516);
}

function drawWinScreen(ctx, state) {
  drawLevelScene(ctx, state);
  drawDimOverlay(ctx, 0.32);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(60,32,12,0.32)';
  drawRoundedRect(ctx, 342, 108, 620, 584, 28); ctx.fill();
  var cardGrad = ctx.createLinearGradient(0, 96, 0, 680);
  cardGrad.addColorStop(0, 'rgba(255,250,238,0.98)');
  cardGrad.addColorStop(1, 'rgba(255,240,214,0.98)');
  ctx.fillStyle = cardGrad;
  drawRoundedRect(ctx, 330, 96, 620, 584, 28); ctx.fill();
  ctx.strokeStyle = '#e86a8a'; ctx.lineWidth = 5;
  drawRoundedRect(ctx, 330, 96, 620, 584, 28); ctx.stroke();
  ctx.fillStyle = PALETTE.tealDark;
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText(state.levelIndex >= LEVELS.length - 1 ? 'PIAZZA CONQUERED!' : 'GELATO REACHED!', 640, 166);
  ctx.font = 'italic 23px Georgia, serif';
  ctx.fillStyle = '#7a5228';
  ctx.fillText(state.level.name + ' — crossed at noon, parcel intact', 640, 210);
  drawGelatoCartExit(ctx, { x: 640, y: 356 }, state.time, true);
  // Courier celebrating beside the cart.
  drawCourier(ctx, {
    x: 516, y: 372, facing: 0.2, moving: false, sneaking: false,
    walkPhase: 0, inShade: true, heat: 18, parasolOpen: false
  }, state.time);
  starRow(ctx, 640, 472, state.lastStars, 27);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '22px Georgia, serif';
  var rows = [
    (state.spottedCount === 0 ? '★' : '☆') + '  unseen — near misses: ' + state.spottedCount,
    (state.catsWoken === 0 ? '★' : '☆') + '  cats still asleep — woken: ' + state.catsWoken,
    (state.levelTime <= state.level.par ? '★' : '☆') + '  time ' + formatClock(state.levelTime) +
      ' · par ' + formatClock(state.level.par) + ' · alarm bells: ' + state.alarm
  ];
  for (var i = 0; i < rows.length; i++) ctx.fillText(rows[i], 640, 522 + i * 33);
  ctx.fillStyle = PALETTE.teal;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText(state.levelIndex >= LEVELS.length - 1
    ? 'ENTER — street map · total ★ ' + totalStars(state) + ' / 18'
    : 'ENTER / click — next street · M — map', 640, 642);
}
