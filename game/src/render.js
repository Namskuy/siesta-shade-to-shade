// render.js — all drawing. Bright midday, top-down: terracotta cobbles,
// cream houses with tiled roofs, striped awnings, orange trees, laundry
// lines, a fountain, market stalls, a church. Shade is painted teal on
// the ground so cover reads at a glance; vision cones are translucent
// yellow fans clipped by walls; the gelato cart glows as the exit.

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function drawLabelPill(ctx, x, y, text, fill, ink, fontSize) {
  ctx.font = 'bold ' + (fontSize || 15) + 'px Georgia, serif';
  var w = ctx.measureText(text).width + 22;
  ctx.fillStyle = fill || 'rgba(255,246,227,0.94)';
  drawRoundedRect(ctx, x - w / 2, y - 15, w, 30, 15); ctx.fill();
  ctx.strokeStyle = 'rgba(44,28,16,0.35)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = ink || PALETTE.ink;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
}

function drawStreetGround(ctx, level, time) {
  ctx.fillStyle = '#d98e54';
  ctx.fillRect(0, HUD_H, VIEW_W, VIEW_H - HUD_H);
  ctx.fillStyle = PALETTE.street;
  ctx.fillRect(STREET.x, STREET.y, STREET.w, STREET.h);
  // Cobblestone courses with seeded jitter — same stones every frame.
  var rand = seededRandom(1234);
  ctx.strokeStyle = 'rgba(160,95,50,0.35)';
  ctx.lineWidth = 2;
  for (var y = STREET.y + 34; y < STREET.y + STREET.h; y += 34) {
    ctx.beginPath(); ctx.moveTo(STREET.x, y); ctx.lineTo(STREET.x + STREET.w, y); ctx.stroke();
  }
  for (var i = 0; i < 260; i++) {
    var cx = STREET.x + rand() * STREET.w, cy = STREET.y + rand() * STREET.h;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(201,133,78,0.5)' : 'rgba(244,196,138,0.55)';
    ctx.beginPath(); ctx.ellipse(cx, cy, 13 + rand() * 10, 7 + rand() * 5, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Sun glare pooling in the middle of the street.
  var glare = ctx.createRadialGradient(640, 420, 60, 640, 420, 640);
  glare.addColorStop(0, 'rgba(255,236,180,0.34)');
  glare.addColorStop(1, 'rgba(255,236,180,0)');
  ctx.fillStyle = glare;
  ctx.fillRect(STREET.x, STREET.y, STREET.w, STREET.h);
  ctx.strokeStyle = 'rgba(120,64,32,0.8)';
  ctx.lineWidth = 4;
  ctx.strokeRect(STREET.x, STREET.y, STREET.w, STREET.h);
}

function drawSurfaces(ctx, level) {
  for (var i = 0; i < level.surfaces.length; i++) {
    var s = level.surfaces[i];
    if (s.kind === 'gravel') {
      ctx.fillStyle = PALETTE.gravel;
      drawRoundedRect(ctx, s.x, s.y, s.w, s.h, 14); ctx.fill();
      var rand = seededRandom(s.x * 7 + s.y);
      ctx.fillStyle = PALETTE.gravelDot;
      for (var g = 0; g < s.w * s.h / 260; g++) {
        ctx.beginPath();
        ctx.arc(s.x + 6 + rand() * (s.w - 12), s.y + 6 + rand() * (s.h - 12), 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      drawLabelPill(ctx, s.x + s.w / 2, s.y + s.h - 17, 'GRAVEL · LOUD', 'rgba(90,70,45,0.85)', '#fff6e3', 12);
    } else if (s.kind === 'grass') {
      ctx.fillStyle = PALETTE.grass;
      drawRoundedRect(ctx, s.x, s.y, s.w, s.h, 16); ctx.fill();
      var rand2 = seededRandom(s.x * 13 + s.y);
      ctx.strokeStyle = PALETTE.grassDark; ctx.lineWidth = 2;
      for (var b = 0; b < s.w * s.h / 420; b++) {
        var bx = s.x + 8 + rand2() * (s.w - 16), by = s.y + 10 + rand2() * (s.h - 16);
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + 3, by - 9); ctx.stroke();
      }
    } else if (s.kind === 'carpet') {
      ctx.fillStyle = PALETTE.carpet;
      drawRoundedRect(ctx, s.x, s.y, s.w, s.h, 8); ctx.fill();
      ctx.strokeStyle = PALETTE.carpetTrim; ctx.lineWidth = 4;
      drawRoundedRect(ctx, s.x + 7, s.y + 7, s.w - 14, s.h - 14, 6); ctx.stroke();
      ctx.fillStyle = 'rgba(232,196,106,0.8)';
      for (var d = 0; d < Math.floor(s.w / 42); d++) {
        ctx.save();
        ctx.translate(s.x + 26 + d * 42, s.y + s.h / 2);
        ctx.rotate(Math.PI / 4); ctx.fillRect(-7, -7, 14, 14);
        ctx.restore();
      }
    }
  }
}

function drawShadeZones(ctx, level, time) {
  for (var i = 0; i < level.shades.length; i++) {
    var s = level.shades[i];
    ctx.fillStyle = PALETTE.shade;
    ctx.strokeStyle = PALETTE.shadeEdge;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([9, 7]);
    if (s.kind === 'tree') {
      ctx.beginPath(); ctx.arc(s.x + 10, s.y + 14, s.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else {
      drawRoundedRect(ctx, s.x, s.y, s.w, s.h, 10); ctx.fill(); ctx.stroke();
    }
    ctx.setLineDash([]);
  }
}

function drawStripedCanopy(ctx, x, y, w, h, colorA, colorB) {
  var stripe = 22;
  for (var i = 0; i * stripe < w; i++) {
    ctx.fillStyle = i % 2 ? colorA : colorB;
    ctx.fillRect(x + i * stripe, y, Math.min(stripe, w - i * stripe), h);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.fillRect(x, y + h - 5, w, 5);
  // Scalloped valance.
  ctx.fillStyle = colorA;
  for (var s = 0; s * stripe < w; s++) {
    ctx.beginPath();
    ctx.arc(x + s * stripe + stripe / 2, y + h, stripe / 2, 0, Math.PI);
    ctx.fill();
  }
}

function drawAwningsAndArcades(ctx, level) {
  for (var i = 0; i < level.shades.length; i++) {
    var s = level.shades[i];
    if (s.kind === 'awning' || s.kind === 'stall') {
      drawStripedCanopy(ctx, s.x, s.y - 4, s.w, 20, '#0d6e76', '#fff6e3');
    } else if (s.kind === 'arcade') {
      ctx.fillStyle = '#e9d3ac';
      ctx.fillRect(s.x, s.y - 6, s.w, 16);
      ctx.fillStyle = '#b98d5a';
      var arch = 46;
      for (var a = 0; a * arch < s.w; a++) {
        ctx.beginPath();
        ctx.arc(s.x + a * arch + arch / 2, s.y + 12, 15, Math.PI, 0);
        ctx.fill();
        ctx.fillRect(s.x + a * arch + 4, s.y + 10, 7, 26);
      }
    }
  }
}

function drawHouseBlock(ctx, house, index) {
  // Drop shadow to the south-east: noon sun, short and hard.
  ctx.fillStyle = 'rgba(90,45,20,0.30)';
  drawRoundedRect(ctx, house.x + 9, house.y + 11, house.w, house.h, 8); ctx.fill();
  ctx.fillStyle = house.wall;
  drawRoundedRect(ctx, house.x, house.y, house.w, house.h, 8); ctx.fill();
  // Tiled roof inset, ridge line, tile courses.
  var inset = Math.min(20, house.h * 0.22);
  ctx.fillStyle = house.roof;
  drawRoundedRect(ctx, house.x + inset, house.y + inset, house.w - inset * 2, house.h - inset * 2, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,30,15,0.45)'; ctx.lineWidth = 2;
  for (var ty = house.y + inset + 13; ty < house.y + house.h - inset - 4; ty += 13) {
    ctx.beginPath(); ctx.moveTo(house.x + inset + 3, ty); ctx.lineTo(house.x + house.w - inset - 3, ty); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,220,180,0.65)'; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(house.x + inset + 6, house.y + house.h / 2);
  ctx.lineTo(house.x + house.w - inset - 6, house.y + house.h / 2);
  ctx.stroke();
  // Chimney with a wisp of siesta smoke.
  var chX = house.x + house.w * (0.22 + (index % 3) * 0.24), chY = house.y + house.h * 0.3;
  ctx.fillStyle = '#9a5a44'; ctx.fillRect(chX, chY, 20, 20);
  ctx.fillStyle = '#6e3d2c'; ctx.fillRect(chX - 2, chY - 3, 24, 6);
  // Shuttered windows along the street face, all closed for siesta.
  ctx.fillStyle = '#2e5e63';
  var wins = Math.max(2, Math.floor(house.w / 86));
  for (var wI = 0; wI < wins; wI++) {
    var wx = house.x + 26 + wI * (house.w - 52) / Math.max(1, wins - 1) - 11;
    ctx.fillRect(wx, house.y + house.h - 15, 22, 11);
    ctx.fillStyle = '#f6e3c2'; ctx.fillRect(wx + 10, house.y + house.h - 15, 2, 11);
    ctx.fillStyle = '#2e5e63';
  }
  if (house.label) {
    drawLabelPill(ctx, house.x + house.w / 2, house.y + house.h / 2, house.label,
      'rgba(255,246,227,0.92)', PALETTE.ink, 17);
  }
  ctx.strokeStyle = 'rgba(90,45,20,0.55)'; ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, house.x, house.y, house.w, house.h, 8); ctx.stroke();
}

function drawOrangeTree(ctx, shade, time) {
  ctx.fillStyle = '#6e4526';
  ctx.beginPath(); ctx.arc(shade.x, shade.y, 9, 0, Math.PI * 2); ctx.fill();
  var rand = seededRandom(shade.x * 3 + shade.y);
  for (var i = 0; i < 15; i++) {
    var a = rand() * Math.PI * 2, d = rand() * shade.r * 0.62;
    var lx = shade.x + Math.cos(a) * d, ly = shade.y + Math.sin(a) * d;
    ctx.fillStyle = i % 3 ? PALETTE.leaf : PALETTE.leafLight;
    ctx.beginPath(); ctx.arc(lx, ly, 20 + rand() * 15, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = PALETTE.orange;
  for (var o = 0; o < 13; o++) {
    var oa = rand() * Math.PI * 2, od = 12 + rand() * shade.r * 0.72;
    ctx.beginPath();
    ctx.arc(shade.x + Math.cos(oa) * od, shade.y + Math.sin(oa) * od, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawLaundryLines(ctx, level, time) {
  for (var i = 0; i < level.laundry.length; i++) {
    var L = level.laundry[i];
    ctx.strokeStyle = 'rgba(60,40,25,0.75)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(L[0], L[1]);
    ctx.quadraticCurveTo((L[0] + L[2]) / 2, (L[1] + L[3]) / 2 + 12, L[2], L[3]);
    ctx.stroke();
    var colors = ['#fff6e3', '#e86a8a', '#4aa3a2', '#f4c542', '#7a9cc6'];
    var pieces = 5;
    for (var p = 0; p < pieces; p++) {
      var t = (p + 0.7) / (pieces + 0.4);
      var px = lerpValue(L[0], L[2], t);
      var py = lerpValue(L[1], L[3], t) + Math.sin(t * Math.PI) * 10;
      var sway = Math.sin(time * 1.6 + p * 1.3 + i) * 3;
      ctx.fillStyle = colors[(p + i) % colors.length];
      ctx.fillRect(px - 13, py, 26, 30 + sway);
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      ctx.fillRect(px - 13, py + 24 + sway, 26, 6);
    }
  }
}

function drawFountain(ctx, fountain, time) {
  if (!fountain) return;
  ctx.fillStyle = 'rgba(90,45,20,0.28)';
  ctx.beginPath(); ctx.arc(fountain.x + 7, fountain.y + 9, fountain.r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d9c39a';
  ctx.beginPath(); ctx.arc(fountain.x, fountain.y, fountain.r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3fa7c4';
  ctx.beginPath(); ctx.arc(fountain.x, fountain.y, fountain.r - 10, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2.5;
  for (var i = 0; i < 3; i++) {
    var rr = 10 + ((time * 22 + i * 13) % (fountain.r - 18));
    ctx.globalAlpha = 0.8 - rr / fountain.r * 0.6;
    ctx.beginPath(); ctx.arc(fountain.x, fountain.y, rr, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#e9dcc0';
  ctx.beginPath(); ctx.arc(fountain.x, fountain.y, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (var d = 0; d < 7; d++) {
    var a = time * 2.4 + d * 0.9;
    ctx.beginPath();
    ctx.arc(fountain.x + Math.cos(a) * 17, fountain.y + Math.sin(a) * 17 - 6, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawVisionCones(ctx, state) {
  for (var i = 0; i < state.guards.length; i++) {
    var guard = state.guards[i];
    var poly = buildVisionConePolygon(guard, state.level);
    var hot = guard.detection;
    ctx.beginPath();
    ctx.moveTo(poly[0].x, poly[0].y);
    for (var p = 1; p < poly.length; p++) ctx.lineTo(poly[p].x, poly[p].y);
    ctx.closePath();
    var grad = ctx.createRadialGradient(guard.x, guard.y, 12, guard.x, guard.y, guard.coneRange);
    if (hot > 0.55) {
      grad.addColorStop(0, 'rgba(255,70,30,0.55)');
      grad.addColorStop(1, 'rgba(255,70,30,0.14)');
    } else if (hot > 0.25) {
      grad.addColorStop(0, 'rgba(255,150,40,0.52)');
      grad.addColorStop(1, 'rgba(255,150,40,0.13)');
    } else {
      grad.addColorStop(0, 'rgba(255,214,64,0.50)');
      grad.addColorStop(1, 'rgba(255,214,64,0.12)');
    }
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = hot > 0.25 ? 'rgba(220,70,25,0.8)' : PALETTE.coneEdge;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
}

function drawNoiseRings(ctx, state) {
  for (var i = 0; i < state.noiseRings.length; i++) {
    var ring = state.noiseRings[i];
    var t = ring.age / ring.life;
    ctx.strokeStyle = ring.kind === 'meow' ? 'rgba(217,43,31,' + (0.85 * (1 - t)) + ')'
      : ring.kind === 'olive' ? 'rgba(90,140,40,' + (0.85 * (1 - t)) + ')'
      : 'rgba(255,246,227,' + (0.9 * (1 - t)) + ')';
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(ring.x, ring.y, ring.radius * t, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(ring.x, ring.y, ring.radius * t * 0.72, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = '#5a7d2a';
  for (var o = 0; o < state.landedOlives.length; o++) {
    ctx.beginPath(); ctx.arc(state.landedOlives[o].x, state.landedOlives[o].y, 5, 0, Math.PI * 2); ctx.fill();
  }
  for (var f = 0; f < state.olivesInFlight.length; f++) {
    var olive = state.olivesInFlight[f];
    var ox = lerpValue(olive.fromX, olive.toX, olive.t);
    var oy = lerpValue(olive.fromY, olive.toY, olive.t) - Math.sin(olive.t * Math.PI) * 46;
    ctx.fillStyle = 'rgba(60,40,20,0.3)';
    ctx.beginPath(); ctx.arc(lerpValue(olive.fromX, olive.toX, olive.t), lerpValue(olive.fromY, olive.toY, olive.t), 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6d9c33';
    ctx.beginPath(); ctx.arc(ox, oy, 6, 0, Math.PI * 2); ctx.fill();
  }
}

function drawGelatoCartExit(ctx, exit, time, hideArrow) {
  var pulse = 1 + Math.sin(time * 3.2) * 0.07;
  ctx.strokeStyle = 'rgba(255,255,255,0.95)';
  ctx.lineWidth = 4;
  ctx.setLineDash([12, 9]);
  ctx.beginPath(); ctx.arc(exit.x, exit.y, TUNING.exitRadius * pulse, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(255,214,64,0.20)';
  ctx.beginPath(); ctx.arc(exit.x, exit.y, TUNING.exitRadius * pulse, 0, Math.PI * 2); ctx.fill();
  // Cart body, wheels, striped canopy, gelato tubs.
  ctx.fillStyle = 'rgba(90,45,20,0.3)';
  drawRoundedRect(ctx, exit.x - 44, exit.y - 8, 96, 52, 9); ctx.fill();
  ctx.fillStyle = '#fff6e3';
  drawRoundedRect(ctx, exit.x - 50, exit.y - 16, 96, 52, 9); ctx.fill();
  ctx.strokeStyle = '#c65a35'; ctx.lineWidth = 3;
  drawRoundedRect(ctx, exit.x - 50, exit.y - 16, 96, 52, 9); ctx.stroke();
  var tubColors = ['#f28bb4', '#8fd0a8', '#f6d365', '#a87fd0'];
  for (var i = 0; i < 4; i++) {
    ctx.fillStyle = tubColors[i];
    ctx.beginPath(); ctx.arc(exit.x - 32 + i * 22, exit.y + 8, 9, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#3c2a1a';
  ctx.beginPath(); ctx.arc(exit.x - 32, exit.y + 40, 11, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(exit.x + 30, exit.y + 40, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a6a4a';
  ctx.fillRect(exit.x - 54, exit.y - 58, 5, 46);
  ctx.fillRect(exit.x + 44, exit.y - 58, 5, 46);
  drawStripedCanopy(ctx, exit.x - 60, exit.y - 66, 118, 24, '#e86a8a', '#fff6e3');
  drawLabelPill(ctx, exit.x, exit.y - 88, 'GELATO · EXIT ★', '#e86a8a', '#ffffff', 17);
  // Bouncing arrow so the goal is unmistakable in a thumbnail. Near the
  // top of the street it points in from the side instead of hiding
  // under the HUD bar.
  if (hideArrow) return;
  var bob = Math.sin(time * 4) * 6;
  ctx.fillStyle = '#e33e1f';
  ctx.beginPath();
  if (exit.y < 300) {
    ctx.moveTo(exit.x - 78 + bob, exit.y);
    ctx.lineTo(exit.x - 104 + bob, exit.y - 16);
    ctx.lineTo(exit.x - 104 + bob, exit.y + 16);
  } else {
    ctx.moveTo(exit.x, exit.y - 118 + bob);
    ctx.lineTo(exit.x - 15, exit.y - 142 + bob);
    ctx.lineTo(exit.x + 15, exit.y - 142 + bob);
  }
  ctx.closePath(); ctx.fill();
}

function drawSleepingCat(ctx, cat, time) {
  ctx.fillStyle = 'rgba(90,45,20,0.25)';
  ctx.beginPath(); ctx.ellipse(cat.x + 3, cat.y + 6, 24, 13, 0, 0, Math.PI * 2); ctx.fill();
  var breathe = cat.awake ? 0 : Math.sin(cat.breathPhase) * 1.6;
  ctx.fillStyle = cat.color;
  ctx.beginPath(); ctx.ellipse(cat.x, cat.y, 23, 14 + breathe, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cat.x + 18, cat.y - 6, 11, 0, Math.PI * 2); ctx.fill();
  // Ears, tail curl, stripes.
  ctx.beginPath();
  ctx.moveTo(cat.x + 10, cat.y - 15); ctx.lineTo(cat.x + 14, cat.y - 25); ctx.lineTo(cat.x + 19, cat.y - 15);
  ctx.moveTo(cat.x + 20, cat.y - 16); ctx.lineTo(cat.x + 26, cat.y - 24); ctx.lineTo(cat.x + 29, cat.y - 13);
  ctx.fill();
  ctx.strokeStyle = cat.color; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cat.x - 16, cat.y + 4, 13, Math.PI * 0.4, Math.PI * 1.7);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(60,35,15,0.45)'; ctx.lineWidth = 3;
  for (var i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(cat.x - 10 + i * 9, cat.y - 11);
    ctx.lineTo(cat.x - 7 + i * 9, cat.y + 9);
    ctx.stroke();
  }
  if (cat.awake) {
    ctx.fillStyle = '#2c1c10';
    ctx.beginPath(); ctx.arc(cat.x + 21, cat.y - 8, 2.4, 0, Math.PI * 2); ctx.fill();
    if (cat.meowTimer > 0) drawLabelPill(ctx, cat.x + 6, cat.y - 44, 'MEOW!', '#d92b1f', '#ffffff', 16);
  } else {
    var zFloat = (time * 0.7 + cat.breathPhase) % 1;
    ctx.fillStyle = 'rgba(44,28,16,' + (0.85 - zFloat * 0.6) + ')';
    ctx.font = 'bold ' + (15 + zFloat * 8) + 'px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('z', cat.x + 30, cat.y - 22 - zFloat * 22);
    ctx.fillText('Z', cat.x + 42, cat.y - 36 - zFloat * 22);
  }
}

function drawGrandmother(ctx, guard, time) {
  var bob = guard.speedNow > 0 ? Math.abs(Math.sin(guard.walkPhase)) * 3 : 0;
  ctx.fillStyle = 'rgba(90,45,20,0.32)';
  ctx.beginPath(); ctx.ellipse(guard.x + 4, guard.y + 16, 21, 9, 0, 0, Math.PI * 2); ctx.fill();
  // Long dark dress — high contrast against the bright street.
  ctx.fillStyle = guard.dress;
  ctx.beginPath();
  ctx.moveTo(guard.x - 19, guard.y + 20 - bob);
  ctx.quadraticCurveTo(guard.x - 17, guard.y - 12, guard.x, guard.y - 14 - bob);
  ctx.quadraticCurveTo(guard.x + 17, guard.y - 12, guard.x + 19, guard.y + 20 - bob);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,246,227,0.85)';   // apron
  ctx.beginPath();
  ctx.moveTo(guard.x - 10, guard.y + 19 - bob);
  ctx.lineTo(guard.x - 7, guard.y - 2 - bob);
  ctx.lineTo(guard.x + 7, guard.y - 2 - bob);
  ctx.lineTo(guard.x + 10, guard.y + 19 - bob);
  ctx.closePath(); ctx.fill();
  // Shawl in the facing direction, head, white bun, spectacles.
  var fx = Math.cos(guard.angle), fy = Math.sin(guard.angle);
  ctx.fillStyle = PALETTE.grandmotherShawl;
  ctx.beginPath(); ctx.arc(guard.x + fx * 5, guard.y - 12 - bob + fy * 4, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.skin;
  ctx.beginPath(); ctx.arc(guard.x + fx * 8, guard.y - 16 - bob + fy * 6, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f4f0e8';
  ctx.beginPath(); ctx.arc(guard.x - fx * 3, guard.y - 26 - bob - fy * 2, 8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2c1c10'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(guard.x + fx * 13, guard.y - 16 - bob + fy * 9, 5, 0, Math.PI * 2); ctx.stroke();
  // Cane tapping ahead.
  ctx.strokeStyle = '#6e4526'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(guard.x + fx * 16, guard.y + 2 - bob + fy * 10);
  ctx.lineTo(guard.x + fx * 26, guard.y + 20 + fy * 14);
  ctx.stroke();
  // Detection meter + ? / ! bubble.
  if (guard.detection > 0.02) {
    ctx.fillStyle = 'rgba(44,28,16,0.75)';
    drawRoundedRect(ctx, guard.x - 24, guard.y - 58, 48, 9, 4); ctx.fill();
    ctx.fillStyle = guard.detection > 0.55 ? '#e33e1f' : '#f4c542';
    drawRoundedRect(ctx, guard.x - 22, guard.y - 56, 44 * guard.detection, 5, 2); ctx.fill();
  }
  var symbol = guardAlertSymbol(guard);
  if (symbol) {
    var pop = symbol === '!' ? 1 + Math.sin(time * 10) * 0.12 : 1;
    ctx.fillStyle = symbol === '!' ? '#d92b1f' : '#f4c542';
    ctx.beginPath(); ctx.arc(guard.x, guard.y - 78, 17 * pop, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff6e3'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = symbol === '!' ? '#ffffff' : '#2c1c10';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(symbol, guard.x, guard.y - 77);
  }
}

function drawCourier(ctx, player, time) {
  var bob = player.moving ? Math.abs(Math.sin(player.walkPhase)) * 3.5 : 0;
  var crouch = player.sneaking ? 4 : 0;
  // Shade ring under the courier: teal = hidden, white = exposed.
  ctx.strokeStyle = player.inShade ? 'rgba(13,110,118,0.95)' : 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 3.5;
  ctx.setLineDash(player.inShade ? [] : [6, 6]);
  ctx.beginPath(); ctx.arc(player.x, player.y + 4, 23, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(90,45,20,0.32)';
  ctx.beginPath(); ctx.ellipse(player.x + 4, player.y + 17, 19, 8, 0, 0, Math.PI * 2); ctx.fill();
  // Legs, shirt, parcel on the back, cap toward facing.
  var legSwing = player.moving ? Math.sin(player.walkPhase) * 8 : 0;
  ctx.strokeStyle = '#33415e'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(player.x - 6, player.y + 8);
  ctx.lineTo(player.x - 6 + legSwing * 0.6, player.y + 20);
  ctx.moveTo(player.x + 6, player.y + 8);
  ctx.lineTo(player.x + 6 - legSwing * 0.6, player.y + 20);
  ctx.stroke();
  ctx.fillStyle = PALETTE.courierShirt;
  ctx.beginPath(); ctx.arc(player.x, player.y - 2 - bob + crouch, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#b07a45';   // the parcel that must not wake anyone
  drawRoundedRect(ctx, player.x - 13, player.y - 16 - bob + crouch, 26, 20, 3); ctx.fill();
  ctx.strokeStyle = '#7a5228'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(player.x, player.y - 16 - bob + crouch);
  ctx.lineTo(player.x, player.y + 4 - bob + crouch);
  ctx.moveTo(player.x - 13, player.y - 6 - bob + crouch);
  ctx.lineTo(player.x + 13, player.y - 6 - bob + crouch);
  ctx.stroke();
  ctx.fillStyle = PALETTE.skin;
  ctx.beginPath(); ctx.arc(player.x, player.y - 20 - bob + crouch, 11, 0, Math.PI * 2); ctx.fill();
  var fx = Math.cos(player.facing), fy = Math.sin(player.facing);
  ctx.fillStyle = PALETTE.courierCap;
  ctx.beginPath(); ctx.arc(player.x, player.y - 23 - bob + crouch, 11.5, Math.PI, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.ellipse(player.x + fx * 13, player.y - 21 - bob + crouch + fy * 8, 10, 5, player.facing, 0, Math.PI * 2);
  ctx.fill();
  if (player.parasolOpen) {
    // Striped portable shade: cools you, announces you.
    ctx.fillStyle = 'rgba(13,110,118,0.30)';
    ctx.beginPath(); ctx.arc(player.x, player.y + 8, 40, 0, Math.PI * 2); ctx.fill();
    for (var i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 ? '#e86a8a' : '#fff6e3';
      ctx.beginPath();
      ctx.moveTo(player.x, player.y - 34 - bob);
      ctx.arc(player.x, player.y - 34 - bob, 42, i * Math.PI / 4, (i + 1) * Math.PI / 4);
      ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(120,50,70,0.6)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(player.x, player.y - 34 - bob, 42, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#6e4526'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(player.x, player.y - 34 - bob); ctx.lineTo(player.x + 8, player.y + 6); ctx.stroke();
  }
  if (player.heat > 72) {
    ctx.fillStyle = 'rgba(227,62,31,0.9)';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('TOO HOT!', player.x, player.y - 52 - bob);
  }
}

function drawParasolPickup(ctx, spot, time) {
  if (!spot) return;
  var bob = Math.sin(time * 2.6) * 4;
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3;
  ctx.setLineDash([7, 6]);
  ctx.beginPath(); ctx.arc(spot.x, spot.y, 30, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  for (var i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 ? '#e86a8a' : '#fff6e3';
    ctx.beginPath();
    ctx.moveTo(spot.x, spot.y - 14 + bob);
    ctx.arc(spot.x, spot.y - 14 + bob, 30, i * Math.PI / 4, (i + 1) * Math.PI / 4);
    ctx.closePath(); ctx.fill();
  }
  drawLabelPill(ctx, spot.x, spot.y + 42, 'PARASOL · F', 'rgba(232,106,138,0.95)', '#ffffff', 13);
}

function drawOliveAim(ctx, state) {
  var player = state.player;
  if (player.olives <= 0 || state.screen !== 'playing') return;
  var dx = Input.mouseX - player.x, dy = Input.mouseY - player.y;
  var dist = Math.sqrt(dx * dx + dy * dy);
  if (dist < 20) return;
  var reach = Math.min(dist, TUNING.oliveRange);
  var tx = player.x + dx / dist * reach, ty = player.y + dy / dist * reach;
  ctx.strokeStyle = 'rgba(90,140,40,0.75)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([4, 8]);
  ctx.beginPath(); ctx.moveTo(player.x, player.y); ctx.lineTo(tx, ty); ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = 'rgba(90,140,40,0.9)';
  ctx.beginPath(); ctx.arc(tx, ty, 13, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#6d9c33';
  ctx.beginPath(); ctx.arc(tx, ty, 5, 0, Math.PI * 2); ctx.fill();
}

function updateDustParticles(state, dt) {
  if (Math.random() < 0.35) {
    state.particles.push({
      x: STREET.x + Math.random() * STREET.w, y: STREET.y + Math.random() * STREET.h,
      vx: 9 + Math.random() * 14, vy: -3 + Math.random() * 6,
      life: 2.6, age: 0, size: 1.6 + Math.random() * 2.6
    });
  }
  if (state.player && state.player.heat > 55 && Math.random() < 0.5) {
    state.particles.push({
      x: state.player.x + (Math.random() - 0.5) * 26, y: state.player.y - 26,
      vx: 0, vy: -34, life: 0.8, age: 0, size: 3.4, heat: true
    });
  }
  for (var i = state.particles.length - 1; i >= 0; i--) {
    var p = state.particles[i];
    p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.age > p.life) state.particles.splice(i, 1);
  }
}
function drawDustParticles(ctx, state) {
  for (var i = 0; i < state.particles.length; i++) {
    var p = state.particles[i];
    var fade = 1 - p.age / p.life;
    ctx.fillStyle = p.heat ? 'rgba(255,120,60,' + 0.55 * fade + ')'
      : 'rgba(255,240,205,' + 0.5 * fade + ')';
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
}

// One full street frame, back to front.
function drawLevelScene(ctx, state) {
  var level = state.level, time = state.time;
  drawStreetGround(ctx, level, time);
  drawSurfaces(ctx, level);
  drawShadeZones(ctx, level, time);
  drawVisionCones(ctx, state);
  drawNoiseRings(ctx, state);
  drawFountain(ctx, level.fountain, time);
  drawGelatoCartExit(ctx, level.exit, time);
  if (!state.player.hasParasol) drawParasolPickup(ctx, level.parasol, time);
  for (var i = 0; i < level.houses.length; i++) drawHouseBlock(ctx, level.houses[i], i);
  drawAwningsAndArcades(ctx, level);
  for (var s = 0; s < level.shades.length; s++) {
    if (level.shades[s].kind === 'tree') drawOrangeTree(ctx, level.shades[s], time);
  }
  drawLaundryLines(ctx, level, time);
  for (var c = 0; c < state.cats.length; c++) drawSleepingCat(ctx, state.cats[c], time);
  drawOliveAim(ctx, state);
  for (var g = 0; g < state.guards.length; g++) drawGrandmother(ctx, state.guards[g], time);
  drawCourier(ctx, state.player, time);
  drawDustParticles(ctx, state);
  if (level.hints) {
    for (var h = 0; h < level.hints.length; h++) {
      drawLabelPill(ctx, level.hints[h].x, level.hints[h].y, level.hints[h].text,
        'rgba(8,63,71,0.88)', '#fff6e3', 14);
    }
  }
}
