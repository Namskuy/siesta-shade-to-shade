// render.js — SIESTA v3 visual rebuild (17 Dec 2026, Dani: sprite/theme/
// background seadanya di v1/v2 — rebuild, bukan poles).
//
// Art direction (G1 contract): Spanish noon, one hard sun from the
// upper-right (NE). Every cast shadow falls to the lower-left (SW) in
// cool teal-blue against warm stone — shade zones ARE those cast
// shadows, so cover reads as light, not as a dashed overlay. Houses are
// 2.5D: hip terracotta roofs over plaster facades with teal shutters,
// arched doors and flower boxes. Characters are upright, ~75px, layered
// (silhouette -> base -> shade -> rim -> face/costume identity -> cast
// shadow): grandmother with grey bun, spectacles, fringed shawl, apron
// and cane; courier with cap, fluttering scarf and gelato parcel.
// Three depth layers: hazy distant village + sea in the gaps (far),
// the plaza (mid), overhanging orange branch + bougainvillea (near).
// Ambient life (G5): laundry fluttering, pigeons pecking and flying,
// pollen in the light, falling leaves, fountain jets, chimney smoke,
// cat tail flicks, bunting. All art is canvas 2D, no external assets.

var SUN_DX = -0.62;   // shadow direction: sun NE -> shadows fall SW
var SUN_DY = 0.42;
var SHADOW_RGB = '14,72,96';

function drawRoundedRect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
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
  var w = ctx.measureText(text).width + 24;
  ctx.fillStyle = 'rgba(60,32,12,0.30)';
  drawRoundedRect(ctx, x - w / 2 + 2, y - 14, w, 30, 15); ctx.fill();
  ctx.fillStyle = fill || 'rgba(255,246,227,0.95)';
  drawRoundedRect(ctx, x - w / 2, y - 16, w, 30, 15); ctx.fill();
  ctx.strokeStyle = 'rgba(80,45,18,0.45)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = ink || PALETTE.ink;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}
// Lighten/darken a #rrggbb colour by factor f (1 = unchanged).
function shadeHex(hex, f) {
  var n = parseInt(hex.slice(1), 16);
  var r = Math.min(255, Math.round(((n >> 16) & 255) * f));
  var g = Math.min(255, Math.round(((n >> 8) & 255) * f));
  var b = Math.min(255, Math.round((n & 255) * f));
  return 'rgb(' + r + ',' + g + ',' + b + ')';
}
function shadowEllipse(ctx, x, y, rx, ry, alpha) {
  ctx.fillStyle = 'rgba(' + SHADOW_RGB + ',' + alpha + ')';
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}
// Long cast shadow of a rect of height hgt, falling SW from its base.
function castRectShadow(ctx, x, y, w, h, hgt, alpha) {
  var ox = SUN_DX * hgt, oy = SUN_DY * hgt;
  ctx.fillStyle = 'rgba(' + SHADOW_RGB + ',' + alpha + ')';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x + ox, y + h + oy);
  ctx.lineTo(x + w + ox, y + h + oy);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w + ox, y + oy);
  ctx.lineTo(x + ox, y + oy);
  ctx.lineTo(x, y);
  ctx.closePath(); ctx.fill();
}

// ---- far layer: hazy village, cypresses and a strip of sea -----------
function drawBackdrop(ctx, time) {
  var sky = ctx.createLinearGradient(0, HUD_H, 0, 210);
  sky.addColorStop(0, '#ffe9bd');
  sky.addColorStop(0.6, '#ffd9a0');
  sky.addColorStop(1, '#f7c489');
  ctx.fillStyle = sky;
  ctx.fillRect(0, HUD_H, VIEW_W, 150);
  // Sea glint on the horizon, right side.
  var sea = ctx.createLinearGradient(820, 0, VIEW_W, 0);
  sea.addColorStop(0, 'rgba(64,160,190,0)');
  sea.addColorStop(1, 'rgba(64,160,190,0.85)');
  ctx.fillStyle = sea;
  ctx.fillRect(820, HUD_H + 6, VIEW_W - 820, 26);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  var rand = seededRandom(31);
  for (var s = 0; s < 26; s++) {
    ctx.fillRect(950 + rand() * 300, HUD_H + 8 + rand() * 20, 8 + rand() * 16, 1.8);
  }
  // Distant rooftops + church tower + cypresses, atmospheric (low contrast).
  var rand2 = seededRandom(97);
  for (var i = 0; i < 22; i++) {
    var hx = i * 62 - 20 + rand2() * 18, hw = 58 + rand2() * 44;
    var hy = HUD_H + 34 + rand2() * 26, hh = 40 + rand2() * 30;
    ctx.fillStyle = 'rgba(243,214,172,0.9)';
    ctx.fillRect(hx, hy, hw, hh);
    ctx.fillStyle = i % 2 ? 'rgba(196,102,64,0.85)' : 'rgba(178,84,52,0.85)';
    ctx.beginPath();
    ctx.moveTo(hx - 4, hy + 4); ctx.lineTo(hx + hw / 2, hy - 14 - rand2() * 8);
    ctx.lineTo(hx + hw + 4, hy + 4); ctx.closePath(); ctx.fill();
  }
  // Bell tower with dome.
  ctx.fillStyle = 'rgba(250,232,196,0.95)';
  ctx.fillRect(1052, HUD_H + 2, 34, 84);
  ctx.fillStyle = 'rgba(178,84,52,0.95)';
  ctx.beginPath(); ctx.arc(1069, HUD_H + 4, 19, Math.PI, 0); ctx.fill();
  ctx.fillRect(1067, HUD_H - 14, 4, 14);
  ctx.fillStyle = 'rgba(90,60,40,0.8)';
  ctx.beginPath(); ctx.arc(1069, HUD_H + 30, 8, Math.PI, 0); ctx.fill();
  ctx.fillRect(1061, HUD_H + 30, 16, 18);
  // Cypress silhouettes.
  var cyps = [120, 470, 760, 1180];
  for (var c = 0; c < cyps.length; c++) {
    ctx.fillStyle = 'rgba(52,96,66,0.85)';
    ctx.beginPath();
    ctx.ellipse(cyps[c], HUD_H + 52, 11, 52, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(84,140,92,0.7)';
    ctx.beginPath();
    ctx.ellipse(cyps[c] + 5, HUD_H + 44, 6, 40, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Warm haze so the far layer sits behind the plaza.
  var haze = ctx.createLinearGradient(0, HUD_H, 0, 220);
  haze.addColorStop(0, 'rgba(255,226,170,0.30)');
  haze.addColorStop(1, 'rgba(255,226,170,0)');
  ctx.fillStyle = haze;
  ctx.fillRect(0, HUD_H, VIEW_W, 162);
}

// ---- mid layer ground: irregular flagstone plaza ----------------------
function drawStreetGround(ctx, level, time) {
  ctx.fillStyle = '#a86436';
  ctx.fillRect(0, HUD_H, VIEW_W, VIEW_H - HUD_H);
  var base = ctx.createLinearGradient(VIEW_W, STREET.y, 0, VIEW_H);
  base.addColorStop(0, '#f4c48c');
  base.addColorStop(0.55, '#ecae72');
  base.addColorStop(1, '#e09c5e');
  ctx.fillStyle = base;
  ctx.fillRect(STREET.x, STREET.y, STREET.w, STREET.h);
  // Flagstones: jittered grid polygons, grout between, sunlit NE edge.
  var rand = seededRandom(2026);
  var tones = ['#f0bc84', '#e2a164', '#f4c892', '#da9558', '#eab276', '#e5a96c', '#f0c08a'];
  var rows = 16, cols = 20;
  var cw = STREET.w / cols, ch = STREET.h / rows;
  for (var r = 0; r < rows; r++) {
    for (var c = 0; c < cols; c++) {
      var x = STREET.x + c * cw, y = STREET.y + r * ch;
      var j = function () { return (rand() - 0.5) * 9; };
      ctx.fillStyle = tones[Math.floor(rand() * tones.length)];
      ctx.beginPath();
      ctx.moveTo(x + 3 + j(), y + 3 + j());
      ctx.lineTo(x + cw - 3 + j(), y + 3 + j());
      ctx.lineTo(x + cw - 3 + j(), y + ch - 3 + j());
      ctx.lineTo(x + 3 + j(), y + ch - 3 + j());
      ctx.closePath(); ctx.fill();
      // Lit lip on the NE edges, shadow lip SW: stones have thickness.
      ctx.strokeStyle = 'rgba(255,242,208,0.40)'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 4, y + ch - 6); ctx.lineTo(x + 4, y + 4); ctx.lineTo(x + cw - 4, y + 4);
      ctx.stroke();
      if (rand() > 0.78) {  // worn patch / crack
        ctx.strokeStyle = 'rgba(160,96,52,0.35)'; ctx.lineWidth = 1.6;
        ctx.beginPath();
        var px = x + 12 + rand() * (cw - 24), py = y + 10 + rand() * (ch - 20);
        ctx.moveTo(px, py); ctx.lineTo(px + 9, py + 5); ctx.lineTo(px + 16, py + 2);
        ctx.stroke();
      }
    }
  }
  // Fallen bougainvillea petals + orange blossom drifting in clusters.
  var petal = seededRandom(777);
  for (var p = 0; p < 130; p++) {
    ctx.fillStyle = p % 3 ? 'rgba(232,90,150,0.50)' : 'rgba(255,246,227,0.65)';
    ctx.beginPath();
    ctx.ellipse(STREET.x + petal() * STREET.w, STREET.y + petal() * STREET.h,
      3.6, 2.2, petal() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Sun pool from the NE corner: the light has a source.
  var glare = ctx.createRadialGradient(VIEW_W - 60, 60, 40, VIEW_W - 60, 60, 980);
  glare.addColorStop(0, 'rgba(255,240,190,0.38)');
  glare.addColorStop(0.55, 'rgba(255,232,175,0.10)');
  glare.addColorStop(1, 'rgba(255,232,175,0)');
  ctx.fillStyle = glare;
  ctx.fillRect(STREET.x, STREET.y, STREET.w, STREET.h);
}

// ---- surfaces: gravel / grass / carpet, drawn as materials ------------
function drawSurfaces(ctx, level) {
  for (var i = 0; i < level.surfaces.length; i++) {
    var s = level.surfaces[i];
    var rand = seededRandom(s.x * 7 + s.y * 3);
    if (s.kind === 'gravel') {
      ctx.fillStyle = '#c9ae8c';
      drawRoundedRect(ctx, s.x, s.y, s.w, s.h, 16); ctx.fill();
      ctx.fillStyle = '#bfa27c';
      drawRoundedRect(ctx, s.x + 5, s.y + 5, s.w - 10, s.h - 10, 12); ctx.fill();
      for (var g = 0; g < s.w * s.h / 150; g++) {
        var gx = s.x + 7 + rand() * (s.w - 14), gy = s.y + 7 + rand() * (s.h - 14);
        var gr = 2 + rand() * 3.4;
        ctx.fillStyle = 'rgba(110,84,54,0.45)';
        ctx.beginPath(); ctx.ellipse(gx + 1.4, gy + 1.8, gr, gr * 0.72, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = ['#d8c2a0', '#cbb28c', '#e2cdaa', '#b89a72'][Math.floor(rand() * 4)];
        ctx.beginPath(); ctx.ellipse(gx, gy, gr, gr * 0.72, rand(), 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,244,214,0.55)';
        ctx.beginPath(); ctx.ellipse(gx - gr * 0.3, gy - gr * 0.3, gr * 0.4, gr * 0.26, 0, 0, Math.PI * 2); ctx.fill();
      }
    } else if (s.kind === 'grass') {
      var grad = ctx.createLinearGradient(s.x, s.y, s.x + s.w, s.y + s.h);
      grad.addColorStop(0, '#86b45c'); grad.addColorStop(1, '#679a48');
      ctx.fillStyle = grad;
      drawRoundedRect(ctx, s.x, s.y, s.w, s.h, 18); ctx.fill();
      ctx.save();
      drawRoundedRect(ctx, s.x, s.y, s.w, s.h, 18); ctx.clip();
      ctx.fillStyle = 'rgba(255,255,220,0.10)';   // mow stripes
      for (var m = 0; m < s.w / 34; m += 2) ctx.fillRect(s.x + m * 34, s.y, 34, s.h);
      ctx.lineCap = 'round';
      for (var b = 0; b < s.w * s.h / 300; b++) {
        var bx = s.x + 6 + rand() * (s.w - 12), by = s.y + 10 + rand() * (s.h - 14);
        ctx.strokeStyle = rand() > 0.5 ? '#59873e' : '#7fae56';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(bx, by);
        ctx.quadraticCurveTo(bx + 2, by - 7, bx + 4 + rand() * 3, by - 11 - rand() * 5);
        ctx.stroke();
      }
      for (var fl = 0; fl < 20; fl++) {
        var fx = s.x + 10 + rand() * (s.w - 20), fy = s.y + 10 + rand() * (s.h - 20);
        ctx.fillStyle = fl % 3 ? '#fff6e3' : '#f6d365';
        for (var pt = 0; pt < 5; pt++) {
          var pa = pt * Math.PI * 2 / 5;
          ctx.beginPath();
          ctx.arc(fx + Math.cos(pa) * 3.4, fy + Math.sin(pa) * 3.4, 2.6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#e8862e';
        ctx.beginPath(); ctx.arc(fx, fy, 2.1, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = 'rgba(62,110,52,0.65)'; ctx.lineWidth = 3;
      drawRoundedRect(ctx, s.x + 2, s.y + 2, s.w - 4, s.h - 4, 16); ctx.stroke();
    } else if (s.kind === 'carpet') {
      shadowEllipse(ctx, s.x + s.w / 2 - 8, s.y + s.h + 3, s.w / 2, 7, 0.20);
      ctx.fillStyle = '#a83a28';
      drawRoundedRect(ctx, s.x, s.y, s.w, s.h, 6); ctx.fill();
      ctx.fillStyle = '#b8452f';
      drawRoundedRect(ctx, s.x + 6, s.y + 6, s.w - 12, s.h - 12, 5); ctx.fill();
      ctx.strokeStyle = '#e8c46a'; ctx.lineWidth = 3;
      drawRoundedRect(ctx, s.x + 11, s.y + 11, s.w - 22, s.h - 22, 4); ctx.stroke();
      ctx.strokeStyle = 'rgba(232,196,106,0.55)'; ctx.lineWidth = 1.6;
      drawRoundedRect(ctx, s.x + 18, s.y + 18, s.w - 36, s.h - 36, 3); ctx.stroke();
      for (var d = 0; d < Math.floor(s.w / 44); d++) {
        ctx.save();
        ctx.translate(s.x + 30 + d * 44, s.y + s.h / 2);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = 'rgba(232,196,106,0.9)';
        ctx.fillRect(-8, -8, 16, 16);
        ctx.fillStyle = '#a83a28';
        ctx.fillRect(-4, -4, 8, 8);
        ctx.restore();
      }
      // Fringe on the short ends.
      ctx.strokeStyle = 'rgba(255,240,205,0.85)'; ctx.lineWidth = 2;
      for (var f = 0; f < s.h / 9; f++) {
        ctx.beginPath();
        ctx.moveTo(s.x - 1, s.y + 6 + f * 9); ctx.lineTo(s.x - 9, s.y + 8 + f * 9);
        ctx.moveTo(s.x + s.w + 1, s.y + 6 + f * 9); ctx.lineTo(s.x + s.w + 9, s.y + 8 + f * 9);
        ctx.stroke();
      }
    }
  }
}

// ---- shade zones as real cast shadows (the stealth cover) -------------
function drawShadeZones(ctx, level, time) {
  for (var i = 0; i < level.shades.length; i++) {
    var s = level.shades[i];
    var rand = seededRandom(s.x * 3 + s.y * 5);
    if (s.kind === 'tree') {
      // Dappled canopy shadow: overlapping soft blobs offset SW of trunk.
      var cx = s.x - 16, cy = s.y + 16;
      for (var layer = 0; layer < 3; layer++) {
        ctx.fillStyle = 'rgba(' + SHADOW_RGB + ',' + (0.16 + layer * 0.10) + ')';
        var rr = s.r * (1.06 - layer * 0.13);
        for (var b = 0; b < 9; b++) {
          var a = b / 9 * Math.PI * 2 + rand() * 0.5;
          var d = rr * (0.45 + rand() * 0.4);
          ctx.beginPath();
          ctx.ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.82,
            rr * 0.52, rr * 0.40, a, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.beginPath(); ctx.ellipse(cx, cy, rr * 0.78, rr * 0.62, 0, 0, Math.PI * 2); ctx.fill();
      }
      // Sun flecks moving inside the shade (leaves swaying above).
      ctx.fillStyle = 'rgba(255,238,185,0.35)';
      for (var f = 0; f < 18; f++) {
        var fa = rand() * Math.PI * 2, fd = rand() * s.r * 0.85;
        var fx = cx + Math.cos(fa) * fd + Math.sin(time * 0.9 + f * 1.7) * 4;
        var fy = cy + Math.sin(fa) * fd * 0.8 + Math.cos(time * 0.7 + f) * 3;
        ctx.beginPath();
        ctx.ellipse(fx, fy, 5 + rand() * 8, 3 + rand() * 4, fa, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Awning / arcade / stall shade: parallelogram cast SW, soft edge,
      // scalloped south rim where the canopy edge breaks the light.
      var ox = SUN_DX * 34, oy = SUN_DY * 34;
      for (var l2 = 0; l2 < 3; l2++) {
        var grow = (2 - l2) * 5;
        ctx.fillStyle = 'rgba(' + SHADOW_RGB + ',' + (0.10 + l2 * 0.10) + ')';
        ctx.beginPath();
        ctx.moveTo(s.x - grow, s.y - grow);
        ctx.lineTo(s.x + s.w + grow, s.y - grow);
        ctx.lineTo(s.x + s.w + ox + grow, s.y + s.h + oy + grow);
        ctx.lineTo(s.x + ox - grow, s.y + s.h + oy + grow);
        ctx.closePath(); ctx.fill();
      }
      if (s.kind === 'arcade') {
        // Column shadows striping the arcade shade.
        ctx.fillStyle = 'rgba(' + SHADOW_RGB + ',0.28)';
        for (var col = 0; col * 64 < s.w; col++) {
          var px = s.x + 18 + col * 64;
          ctx.beginPath();
          ctx.moveTo(px, s.y);
          ctx.lineTo(px + 13, s.y);
          ctx.lineTo(px + 13 + ox * 1.6, s.y + s.h + oy * 1.6);
          ctx.lineTo(px + ox * 1.6, s.y + s.h + oy * 1.6);
          ctx.closePath(); ctx.fill();
        }
      }
      // Dapple + bright spill line at the SW edge.
      ctx.fillStyle = 'rgba(255,238,185,0.30)';
      for (var d2 = 0; d2 < s.w * s.h / 2400; d2++) {
        ctx.beginPath();
        ctx.ellipse(s.x + 14 + rand() * (s.w - 28), s.y + 10 + rand() * (s.h - 18),
          8 + rand() * 12, 4 + rand() * 5, rand() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(255,244,205,0.45)'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(s.x + ox, s.y + s.h + oy);
      ctx.lineTo(s.x + s.w + ox, s.y + s.h + oy);
      ctx.stroke();
    }
  }
}

// ---- canopies, awnings, arcades ---------------------------------------
function drawStripedCanopy(ctx, x, y, w, h, colorA, colorB, time, seed) {
  // Pitched canopy: sunlit back slope, shaded front slope, scalloped
  // valance fluttering at the edge. Stripes follow the pitch.
  var ridgeY = y - h * 0.42;
  var stripe = 24;
  for (var i = 0; i * stripe < w; i++) {
    var sx = x + i * stripe, sw = Math.min(stripe, w - i * stripe);
    ctx.fillStyle = i % 2 ? shadeHex(colorA, 1.12) : '#fff8ea';
    ctx.beginPath();
    ctx.moveTo(sx, y); ctx.lineTo(sx + sw, y);
    ctx.lineTo(sx + sw - 7, ridgeY); ctx.lineTo(sx - 7, ridgeY);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = i % 2 ? shadeHex(colorA, 0.82) : '#f3e3c8';
    ctx.fillRect(sx, y, sw, h);
  }
  ctx.fillStyle = 'rgba(90,40,15,0.35)';
  ctx.fillRect(x, y + h - 4, w, 4);
  // Scalloped valance with a gentle flutter.
  for (var s = 0; s * stripe < w; s++) {
    var wave = Math.sin((time || 0) * 3.2 + s * 1.1 + (seed || 0)) * 2.2;
    ctx.fillStyle = s % 2 ? colorA : '#fff8ea';
    ctx.beginPath();
    ctx.arc(x + s * stripe + stripe / 2, y + h + wave * 0.4, stripe / 2, 0, Math.PI);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(90,45,20,0.45)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x - 7, ridgeY); ctx.lineTo(x + w - 7, ridgeY); ctx.stroke();
}

function drawAwningsAndArcades(ctx, level, time) {
  for (var i = 0; i < level.shades.length; i++) {
    var s = level.shades[i];
    if (s.kind === 'awning') {
      // Striped shop awning on the facade, poles at the corners.
      ctx.strokeStyle = '#5e4630'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s.x + 8, s.y + 16); ctx.lineTo(s.x + 2, s.y + s.h - 2);
      ctx.moveTo(s.x + s.w - 8, s.y + 16); ctx.lineTo(s.x + s.w - 2, s.y + s.h - 2);
      ctx.stroke();
      drawStripedCanopy(ctx, s.x - 4, s.y - 6, s.w + 8, 24, '#0e7a72', '#fff8ea', time, i * 2);
    } else if (s.kind === 'arcade') {
      // Stone arcade: entablature, arches, columns with capitals.
      var topY = s.y - 30;
      ctx.fillStyle = '#e8cf9f';
      ctx.fillRect(s.x - 4, topY, s.w + 8, 15);
      ctx.fillStyle = '#f6e3ba';
      ctx.fillRect(s.x - 4, topY, s.w + 8, 5);
      ctx.fillStyle = 'rgba(120,80,40,0.5)';
      ctx.fillRect(s.x - 4, topY + 13, s.w + 8, 3);
      var archW = 72;
      for (var a = 0; a * archW < s.w; a++) {
        var ax = s.x + a * archW;
        // Arch opening (dark inside, warm rim).
        ctx.fillStyle = 'rgba(46,32,22,0.55)';
        ctx.beginPath();
        ctx.moveTo(ax + 12, s.y + s.h - 4);
        ctx.lineTo(ax + 12, topY + 30);
        ctx.arc(ax + archW / 2, topY + 30, archW / 2 - 12, Math.PI, 0);
        ctx.lineTo(ax + archW - 12, s.y + s.h - 4);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#d9b878'; ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(ax + archW / 2, topY + 30, archW / 2 - 9, Math.PI, 0);
        ctx.stroke();
        // Column.
        ctx.fillStyle = '#efdcb2';
        ctx.fillRect(ax + 2, topY + 26, 13, s.h + 2);
        ctx.fillStyle = '#d9b878';
        ctx.fillRect(ax, topY + 22, 17, 7);
        ctx.fillRect(ax, s.y + s.h - 9, 17, 7);
        ctx.fillStyle = 'rgba(150,105,55,0.45)';
        ctx.fillRect(ax + 10, topY + 26, 5, s.h + 2);
      }
    }
  }
}

// ---- market stalls ------------------------------------------------------
var STALL_STYLES = [
  { canopy: '#d94f3d', goods: ['#f28c28', '#f6a93b', '#e86a1f'], kind: 'oranges' },
  { canopy: '#1f7a6d', goods: ['#7fb069', '#a7c957', '#386641'], kind: 'greens' },
  { canopy: '#2e6fb7', goods: ['#e8b96a', '#d99a4e', '#f4d9a0'], kind: 'bread' },
  { canopy: '#e86a8a', goods: ['#f28bb4', '#f6d365', '#a87fd0'], kind: 'flowers' },
  { canopy: '#7a4a9e', goods: ['#9b5de5', '#f15bb5', '#fee440'], kind: 'cloth' }
];
function drawMarketStall(ctx, house, index, time) {
  var style = STALL_STYLES[index % STALL_STYLES.length];
  var x = house.x, y = house.y, w = house.w, h = house.h;
  castRectShadow(ctx, x, y, w, h, 46, 0.30);
  // Counter front: warm planks, darker at the base, chalk price board.
  var counterY = y + h * 0.54;
  var plankGrad = ctx.createLinearGradient(0, counterY, 0, y + h);
  plankGrad.addColorStop(0, '#9c6a3c'); plankGrad.addColorStop(1, '#7c5228');
  ctx.fillStyle = plankGrad;
  drawRoundedRect(ctx, x, counterY, w, h * 0.54, 5); ctx.fill();
  ctx.strokeStyle = 'rgba(70,40,18,0.5)'; ctx.lineWidth = 2;
  for (var px = x + 22; px < x + w - 6; px += 26) {
    ctx.beginPath(); ctx.moveTo(px, counterY + 4); ctx.lineTo(px, y + h - 5); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,230,190,0.20)';
  ctx.fillRect(x + 3, counterY + 2, w - 6, 4);
  // Back shelf in shadow under the canopy.
  ctx.fillStyle = 'rgba(60,36,18,0.55)';
  ctx.fillRect(x + 6, y + h * 0.24, w - 12, h * 0.24);
  drawStripedCanopy(ctx, x - 8, y - 14, w + 16, 27, style.canopy, '#fff8ea', time, index * 3);
  // Crates of goods, each stall selling something different.
  var rand = seededRandom(house.x * 5 + house.y);
  var crates = Math.max(2, Math.floor(w / 54));
  for (var c = 0; c < crates; c++) {
    var cx = x + 9 + c * (w - 18) / crates;
    var cw = (w - 18) / crates - 7;
    var cy = counterY - 17;
    ctx.fillStyle = '#b07c44';
    ctx.fillRect(cx, cy, cw, 22);
    ctx.strokeStyle = 'rgba(70,40,18,0.75)'; ctx.lineWidth = 1.8;
    ctx.strokeRect(cx, cy, cw, 22);
    ctx.beginPath(); ctx.moveTo(cx, cy + 11); ctx.lineTo(cx + cw, cy + 11); ctx.stroke();
    if (style.kind === 'cloth') {
      for (var bolt = 0; bolt < 3; bolt++) {
        ctx.fillStyle = style.goods[bolt % 3];
        drawRoundedRect(ctx, cx + 4 + bolt * (cw - 8) / 3, cy - 13, (cw - 12) / 3, 15, 3);
        ctx.fill();
      }
    } else if (style.kind === 'flowers') {
      for (var fl = 0; fl < 6; fl++) {
        var fx = cx + 6 + rand() * (cw - 12), fy = cy - 4 - rand() * 12;
        ctx.strokeStyle = '#4a7a3e'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(fx, cy + 4); ctx.lineTo(fx, fy + 4); ctx.stroke();
        ctx.fillStyle = style.goods[fl % 3];
        for (var pt = 0; pt < 5; pt++) {
          var pa = pt * Math.PI * 2 / 5;
          ctx.beginPath();
          ctx.arc(fx + Math.cos(pa) * 3.6, fy + Math.sin(pa) * 3.6, 3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#fff2c8';
        ctx.beginPath(); ctx.arc(fx, fy, 2.2, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      // Pyramid of round goods with specular dots.
      for (var row = 0; row < 3; row++) {
        var count = 5 - row;
        for (var g = 0; g < count; g++) {
          var gx = cx + cw / 2 + (g - (count - 1) / 2) * 11;
          var gy = cy + 2 - row * 8;
          var gr = style.kind === 'bread' ? 7.5 : 6.2;
          ctx.fillStyle = 'rgba(80,40,15,0.35)';
          ctx.beginPath(); ctx.arc(gx + 1.6, gy + 2, gr, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = style.goods[(g + row) % 3];
          ctx.beginPath();
          if (style.kind === 'bread') ctx.ellipse(gx, gy, gr + 2.5, gr * 0.72, -0.3, 0, Math.PI * 2);
          else ctx.arc(gx, gy, gr, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,246,220,0.8)';
          ctx.beginPath(); ctx.arc(gx - 2.2, gy - 2.4, 1.9, 0, Math.PI * 2); ctx.fill();
          if (style.kind === 'oranges') {
            ctx.fillStyle = '#4a7a3e';
            ctx.beginPath(); ctx.ellipse(gx + 2, gy - gr + 1, 3.4, 1.8, 0.6, 0, Math.PI * 2); ctx.fill();
          }
        }
      }
    }
  }
  // Posts, hanging lantern, pitched striped canopy.
  ctx.fillStyle = '#6e4526';
  ctx.fillRect(x + 5, y + 10, 7, h * 0.44);
  ctx.fillRect(x + w - 12, y + 10, 7, h * 0.44);
  ctx.fillStyle = 'rgba(255,220,150,0.95)';
  ctx.beginPath(); ctx.arc(x + w / 2, y + h * 0.30 + Math.sin(time * 2 + index) * 1.6, 5.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5e4630'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 12); ctx.lineTo(x + w / 2, y + h * 0.30 - 6); ctx.stroke();
  ctx.strokeStyle = 'rgba(80,42,16,0.55)'; ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, x, counterY, w, h * 0.54, 5); ctx.stroke();
  // Stacked crates + a barrel at the stall's side (street clutter).
  var crateX = x + w + 4, crateY = y + h - 26;
  shadowEllipse(ctx, crateX + 8, crateY + 27, 24, 7, 0.30);
  ctx.fillStyle = '#a9743f';
  ctx.fillRect(crateX, crateY, 30, 26);
  ctx.fillRect(crateX + 4, crateY - 24, 26, 24);
  ctx.strokeStyle = 'rgba(70,40,18,0.8)'; ctx.lineWidth = 2;
  ctx.strokeRect(crateX, crateY, 30, 26);
  ctx.strokeRect(crateX + 4, crateY - 24, 26, 24);
  ctx.beginPath();
  ctx.moveTo(crateX, crateY); ctx.lineTo(crateX + 30, crateY + 26);
  ctx.moveTo(crateX + 30, crateY); ctx.lineTo(crateX, crateY + 26);
  ctx.stroke();
  ctx.fillStyle = style.goods[0];
  for (var cg = 0; cg < 5; cg++) {
    ctx.beginPath();
    ctx.arc(crateX + 10 + cg * 5.5, crateY - 27 - (cg % 2) * 4, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ---- houses: hip roof over a plaster facade -----------------------------
function drawHouseBlock(ctx, house, index, time) {
  if (house.label === 'STALL') { drawMarketStall(ctx, house, index, time); return; }
  var x = house.x, y = house.y, w = house.w, h = house.h;
  var isChurch = house.label === 'CHIESA';
  castRectShadow(ctx, x, y, w, h, 58, 0.30);
  var facadeH = Math.max(36, Math.min(66, h * 0.40));
  var roofBottom = y + h - facadeH;
  // Facade: plaster gradient (sunlit top), stone base, azulejos band.
  var plaster = ctx.createLinearGradient(0, roofBottom, 0, y + h);
  plaster.addColorStop(0, shadeHex(house.wall, 1.05));
  plaster.addColorStop(1, shadeHex(house.wall, 0.88));
  ctx.fillStyle = plaster;
  ctx.fillRect(x, roofBottom, w, facadeH);
  ctx.fillStyle = 'rgba(150,110,75,0.55)';
  ctx.fillRect(x, y + h - 10, w, 10);
  ctx.fillStyle = '#2e6f8e';   // blue tile band
  ctx.fillRect(x, roofBottom + 3, w, 7);
  ctx.fillStyle = 'rgba(255,246,227,0.85)';
  for (var tz = x + 8; tz < x + w - 6; tz += 18) {
    ctx.save(); ctx.translate(tz, roofBottom + 6.5); ctx.rotate(Math.PI / 4);
    ctx.fillRect(-2.6, -2.6, 5.2, 5.2); ctx.restore();
  }
  // Plaster wear: soft patches.
  var wear = seededRandom(house.x + house.y * 11);
  ctx.fillStyle = 'rgba(180,130,85,0.16)';
  for (var wp = 0; wp < 5; wp++) {
    ctx.beginPath();
    ctx.ellipse(x + wear() * w, roofBottom + 14 + wear() * (facadeH - 24),
      16 + wear() * 26, 7 + wear() * 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Arched door with step, or church portal.
  var doorW = isChurch ? 54 : 38, doorH = facadeH - 14;
  var doorX = x + w / 2 - doorW / 2, doorY = y + h - doorH;
  ctx.fillStyle = 'rgba(120,85,50,0.8)';
  ctx.fillRect(doorX - 7, y + h - 6, doorW + 14, 6);
  ctx.fillStyle = isChurch ? '#5e3a24' : '#7a4a2c';
  ctx.beginPath();
  ctx.moveTo(doorX, y + h);
  ctx.lineTo(doorX, doorY + doorW / 2);
  ctx.arc(x + w / 2, doorY + doorW / 2, doorW / 2, Math.PI, 0);
  ctx.lineTo(doorX + doorW, y + h);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(50,28,12,0.65)'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,225,180,0.35)'; ctx.lineWidth = 2;
  for (var plank = 1; plank < 4; plank++) {
    ctx.beginPath();
    ctx.moveTo(doorX + plank * doorW / 4, doorY + 12);
    ctx.lineTo(doorX + plank * doorW / 4, y + h - 3);
    ctx.stroke();
  }
  ctx.fillStyle = '#e8c46a';
  ctx.beginPath(); ctx.arc(x + w / 2 + doorW / 4, y + h - doorH * 0.42, 3.4, 0, Math.PI * 2); ctx.fill();
  if (isChurch) {
    // Rose window above the portal.
    var roseX = x + w / 2, roseY = roofBottom - 6;
    ctx.fillStyle = '#fbf3e2';
    ctx.beginPath(); ctx.arc(roseX, roseY, 21, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7a4a9e';
    ctx.beginPath(); ctx.arc(roseX, roseY, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e86a8a';
    for (var rp = 0; rp < 8; rp++) {
      var ra = rp * Math.PI / 4;
      ctx.beginPath();
      ctx.arc(roseX + Math.cos(ra) * 9.5, roseY + Math.sin(ra) * 9.5, 4.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffd644';
    ctx.beginPath(); ctx.arc(roseX, roseY, 4.6, 0, Math.PI * 2); ctx.fill();
  }
  // Shuttered windows with flower boxes, closed for siesta.
  var wins = Math.max(2, Math.floor(w / 118));
  for (var wi = 0; wi < wins; wi++) {
    var wx = x + (wi + 0.5) * w / wins;
    if (Math.abs(wx - (x + w / 2)) < doorW * 0.85) continue;
    var wy = roofBottom + 16, ww = 30, wh = Math.min(34, facadeH - 22);
    ctx.fillStyle = 'rgba(60,40,25,0.35)';
    ctx.fillRect(wx - ww / 2 + 3, wy + 3, ww, wh);
    ctx.fillStyle = '#3a2c20';
    ctx.fillRect(wx - ww / 2, wy, ww, wh);
    ctx.fillStyle = 'rgba(190,225,235,0.55)';   // glass glint NE
    ctx.beginPath();
    ctx.moveTo(wx - ww / 2 + 4, wy + wh - 4);
    ctx.lineTo(wx + 2, wy + 4); ctx.lineTo(wx + 10, wy + 4);
    ctx.lineTo(wx - ww / 2 + 12, wy + wh - 4);
    ctx.closePath(); ctx.fill();
    // Teal shutters, one ajar.
    ctx.fillStyle = '#17616b';
    ctx.fillRect(wx - ww / 2 - 13, wy - 2, 12, wh + 4);
    ctx.fillRect(wx + ww / 2 + 1, wy - 2, 12, wh + 4);
    ctx.strokeStyle = 'rgba(8,50,58,0.8)'; ctx.lineWidth = 1.6;
    for (var sl = 0; sl < 5; sl++) {
      ctx.beginPath();
      ctx.moveTo(wx - ww / 2 - 12, wy + 4 + sl * wh / 5);
      ctx.lineTo(wx - ww / 2 - 2, wy + 4 + sl * wh / 5);
      ctx.moveTo(wx + ww / 2 + 2, wy + 4 + sl * wh / 5);
      ctx.lineTo(wx + ww / 2 + 12, wy + 4 + sl * wh / 5);
      ctx.stroke();
    }
    ctx.strokeStyle = '#f6e3c2'; ctx.lineWidth = 3;
    ctx.strokeRect(wx - ww / 2, wy, ww, wh);
    // Flower box: geraniums spilling over.
    ctx.fillStyle = '#8a5a34';
    ctx.fillRect(wx - ww / 2 - 4, wy + wh + 2, ww + 8, 8);
    var bloom = seededRandom(house.x + wi * 31);
    for (var fb = 0; fb < 9; fb++) {
      ctx.fillStyle = fb % 3 ? '#d94f6a' : '#e86a8a';
      ctx.beginPath();
      ctx.arc(wx - ww / 2 + bloom() * ww, wy + wh - 1 + bloom() * 7, 3.6 + bloom() * 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(70,130,70,0.9)';
      ctx.beginPath();
      ctx.ellipse(wx - ww / 2 + bloom() * ww, wy + wh + 3 + bloom() * 6, 4.4, 2.6, bloom() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Terracotta pots flanking the door.
  [-1, 1].forEach(function (side) {
    var potX = x + w / 2 + side * (doorW / 2 + 17), potY = y + h - 4;
    shadowEllipse(ctx, potX - 7, potY + 3, 15, 5, 0.30);
    ctx.fillStyle = '#b45a38';
    ctx.beginPath();
    ctx.moveTo(potX - 11, potY - 15); ctx.lineTo(potX + 11, potY - 15);
    ctx.lineTo(potX + 8, potY); ctx.lineTo(potX - 8, potY);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c96a42';
    ctx.fillRect(potX - 12, potY - 19, 24, 6);
    var prand = seededRandom(house.x + side * 7);
    for (var pb = 0; pb < 8; pb++) {
      ctx.fillStyle = pb % 2 ? '#3e7d3a' : '#57984c';
      ctx.beginPath();
      ctx.ellipse(potX + (prand() - 0.5) * 22, potY - 23 - prand() * 9, 6.5, 4.4, prand() * 3, 0, Math.PI * 2);
      ctx.fill();
      if (pb % 2) {
        ctx.fillStyle = '#d94f6a';
        ctx.beginPath();
        ctx.arc(potX + (prand() - 0.5) * 20, potY - 26 - prand() * 8, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });
  if (house.label && !isChurch) {
    drawLabelPill(ctx, x + w / 2, roofBottom + 20, house.label,
      'rgba(255,246,227,0.95)', '#7a3b1e', 17);
  }
  // Hip roof: sunlit NE slope, shaded SW slope, curved tile rows.
  var inset = Math.min(30, h * 0.20);
  var ridgeY = y + inset * 0.72;
  var ridgeX1 = x + inset + 16, ridgeX2 = x + w - inset - 16;
  // SW slope (darker).
  ctx.fillStyle = shadeHex(house.roof, 0.80);
  ctx.beginPath();
  ctx.moveTo(x - 4, roofBottom + 4);
  ctx.lineTo(x + w + 4, roofBottom + 4);
  ctx.lineTo(ridgeX2, ridgeY);
  ctx.lineTo(ridgeX1, ridgeY);
  ctx.closePath(); ctx.fill();
  // NE slope (sunlit) above the ridge.
  ctx.fillStyle = shadeHex(house.roof, 1.14);
  ctx.beginPath();
  ctx.moveTo(x - 4, y - 2);
  ctx.lineTo(x + w + 4, y - 2);
  ctx.lineTo(ridgeX2, ridgeY);
  ctx.lineTo(ridgeX1, ridgeY);
  ctx.closePath(); ctx.fill();
  // Tile rows clipped to the roof.
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - 4, y - 2, w + 8, roofBottom - y + 6);
  ctx.clip();
  var tileRand = seededRandom(house.x + house.y * 7);
  for (var ty = y + 4; ty < roofBottom; ty += 13) {
    var lit = ty < ridgeY;
    for (var tx = x - 2; tx < x + w; tx += 16) {
      var warm = tileRand();
      ctx.fillStyle = lit
        ? (warm > 0.6 ? 'rgba(238,150,96,0.9)' : 'rgba(220,118,70,0.9)')
        : (warm > 0.6 ? 'rgba(196,96,58,0.9)' : 'rgba(168,74,44,0.9)');
      ctx.beginPath(); ctx.arc(tx + 8, ty + 7, 8, Math.PI, 0); ctx.fill();
      ctx.fillStyle = lit ? 'rgba(255,228,185,0.55)' : 'rgba(255,210,170,0.28)';
      ctx.beginPath(); ctx.arc(tx + 5.5, ty + 4.6, 4.2, Math.PI, 0); ctx.fill();
    }
    ctx.fillStyle = 'rgba(90,32,14,0.32)';
    ctx.fillRect(x - 4, ty + 7, w + 8, 2.4);
  }
  ctx.restore();
  // Ridge caps + eaves shadow line.
  ctx.strokeStyle = 'rgba(255,226,185,0.85)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ridgeX1, ridgeY); ctx.lineTo(ridgeX2, ridgeY); ctx.stroke();
  ctx.strokeStyle = 'rgba(90,35,15,0.55)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x - 4, roofBottom + 4); ctx.lineTo(x + w + 4, roofBottom + 4); ctx.stroke();
  // Chimney with a lazy smoke wisp (ambient).
  var chX = x + w * (0.24 + (index % 3) * 0.22), chY = y + (roofBottom - y) * 0.30;
  ctx.fillStyle = '#a5664c'; ctx.fillRect(chX, chY - 16, 21, 24);
  ctx.fillStyle = '#7c4a34'; ctx.fillRect(chX - 3, chY - 21, 27, 7);
  ctx.fillStyle = 'rgba(60,35,25,0.8)'; ctx.fillRect(chX + 4, chY - 19, 13, 4);
  for (var sm = 0; sm < 4; sm++) {
    var phase = (time * 0.22 + sm * 0.25 + index * 0.13) % 1;
    ctx.fillStyle = 'rgba(255,250,240,' + (0.34 * (1 - phase)) + ')';
    ctx.beginPath();
    ctx.arc(chX + 10 - phase * 26, chY - 26 - phase * 34, 5 + phase * 11, 0, Math.PI * 2);
    ctx.fill();
  }
  // Bougainvillea spilling over the SW corner of the roof.
  var bx = x + 14, by = roofBottom - 4;
  var bloom2 = seededRandom(house.x * 11 + index);
  for (var b = 0; b < 26; b++) {
    ctx.fillStyle = b % 3 ? '#e0508c' : '#c93a72';
    ctx.beginPath();
    ctx.arc(bx + (bloom2() - 0.4) * 58, by - bloom2() * 30, 4.2 + bloom2() * 3.6, 0, Math.PI * 2);
    ctx.fill();
    if (b % 2) {
      ctx.fillStyle = 'rgba(56,110,62,0.9)';
      ctx.beginPath();
      ctx.ellipse(bx + (bloom2() - 0.4) * 62, by - bloom2() * 30, 6, 3.4, bloom2() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // A cat asleep on some roofs (siesta is for everyone).
  if (index % 3 === 1 && w > 200) {
    var catX = x + w * 0.72, catY = ridgeY + 16;
    ctx.fillStyle = '#3c3c44';
    ctx.beginPath(); ctx.ellipse(catX, catY, 17, 8.5, 0.15, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(catX + 14, catY - 3, 7.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(catX + 9, catY - 9); ctx.lineTo(catX + 11, catY - 16); ctx.lineTo(catX + 15, catY - 9);
    ctx.moveTo(catX + 16, catY - 9); ctx.lineTo(catX + 20, catY - 15); ctx.lineTo(catX + 22, catY - 8);
    ctx.fill();
    ctx.strokeStyle = '#3c3c44'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(catX - 13, catY + 3, 9, Math.PI * 0.3, Math.PI * 1.5);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(90,45,20,0.5)'; ctx.lineWidth = 2.5;
  ctx.strokeRect(x, roofBottom, w, facadeH);
}

// ---- orange trees -------------------------------------------------------
function drawOrangeTree(ctx, shade, time) {
  var sway = Math.sin(time * 0.9 + shade.x * 0.05) * 2.6;
  var tx = shade.x + 14, ty = shade.y - 12;   // canopy NE of its shadow
  var rand = seededRandom(shade.x * 3 + shade.y);
  // Trunk + branches, visible below the canopy.
  ctx.strokeStyle = '#6e4526'; ctx.lineCap = 'round';
  ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(tx - 4, ty + shade.r * 0.78); ctx.lineTo(tx, ty + shade.r * 0.18); ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(tx, ty + shade.r * 0.30); ctx.lineTo(tx - shade.r * 0.42, ty - shade.r * 0.10);
  ctx.moveTo(tx, ty + shade.r * 0.26); ctx.lineTo(tx + shade.r * 0.46, ty - shade.r * 0.16);
  ctx.moveTo(tx, ty + shade.r * 0.20); ctx.lineTo(tx + shade.r * 0.08, ty - shade.r * 0.52);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,230,190,0.35)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(tx + 3, ty + shade.r * 0.72); ctx.lineTo(tx + 5, ty + shade.r * 0.24); ctx.stroke();
  // Terracotta planter ring at the base.
  ctx.fillStyle = '#b45a38';
  ctx.beginPath(); ctx.ellipse(tx - 4, ty + shade.r * 0.82, 26, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a4526';
  ctx.beginPath(); ctx.ellipse(tx - 4, ty + shade.r * 0.80, 20, 7, 0, 0, Math.PI * 2); ctx.fill();
  // Layered canopy: dark SW base, mid leaf, sunlit NE crown.
  var blobs = [];
  for (var i = 0; i < 19; i++) {
    var a = rand() * Math.PI * 2, d = rand() * shade.r * 0.62;
    blobs.push({ x: tx + Math.cos(a) * d, y: ty + Math.sin(a) * d * 0.86, r: 20 + rand() * 17 });
  }
  var layers = [
    { dx: -6, dy: 8, f: 1.0, color: '#26522f' },
    { dx: 0, dy: 0, f: 0.95, color: '#35703c' },
    { dx: 7, dy: -8, f: 0.62, color: '#4c8f47' },
    { dx: 13, dy: -14, f: 0.36, color: '#6fae54' }
  ];
  for (var L = 0; L < layers.length; L++) {
    ctx.fillStyle = layers[L].color;
    for (var b = 0; b < blobs.length; b++) {
      if (L > 1 && b % 2) continue;
      ctx.beginPath();
      ctx.arc(blobs[b].x + layers[L].dx + sway * (0.4 + L * 0.25),
        blobs[b].y + layers[L].dy, blobs[b].r * layers[L].f, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Leaf speckle: tiny lit leaves on the crown.
  ctx.fillStyle = 'rgba(190,230,150,0.65)';
  for (var sp = 0; sp < 26; sp++) {
    var sa = rand() * Math.PI * 2, sd = rand() * shade.r * 0.72;
    ctx.beginPath();
    ctx.ellipse(tx + 8 + Math.cos(sa) * sd + sway, ty - 10 + Math.sin(sa) * sd * 0.8,
      4.4, 2.4, sa, 0, Math.PI * 2);
    ctx.fill();
  }
  // Oranges with shadow side + specular.
  for (var o = 0; o < 13; o++) {
    var oa = rand() * Math.PI * 2, od = 14 + rand() * shade.r * 0.78;
    var ox = tx + Math.cos(oa) * od + sway * 0.8, oy = ty + Math.sin(oa) * od * 0.86;
    ctx.fillStyle = '#c95f10';
    ctx.beginPath(); ctx.arc(ox + 1.6, oy + 2, 6.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f58a1f';
    ctx.beginPath(); ctx.arc(ox, oy, 6.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,244,205,0.95)';
    ctx.beginPath(); ctx.arc(ox - 2.2, oy - 2.6, 2.1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3e7d3a';
    ctx.beginPath(); ctx.ellipse(ox + 3, oy - 6, 3.8, 2, 0.6, 0, Math.PI * 2); ctx.fill();
  }
}

// ---- laundry lines: cloth that actually flutters ------------------------
function drawLaundryLines(ctx, level, time) {
  var palettes = [
    ['#fff8ea', '#e86a8a', '#4aa3a2', '#f4c542', '#7a9cc6'],
    ['#f6e3c2', '#d94f3d', '#fff8ea', '#5e8f5a', '#e8a2c0']
  ];
  for (var i = 0; i < level.laundry.length; i++) {
    var L = level.laundry[i];
    var midX = (L[0] + L[2]) / 2, midY = (L[1] + L[3]) / 2 + 14;
    // Soft cloth shadows on the ground, cast SW.
    ctx.fillStyle = 'rgba(' + SHADOW_RGB + ',0.16)';
    for (var sh = 0; sh < 5; sh++) {
      var st = (sh + 0.7) / 5.4;
      ctx.beginPath();
      ctx.ellipse(lerpValue(L[0], L[2], st) - 22, lerpValue(L[1], L[3], st) + 44, 17, 7, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(70,48,28,0.85)'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(L[0], L[1]);
    ctx.quadraticCurveTo(midX, midY, L[2], L[3]);
    ctx.stroke();
    var colors = palettes[i % palettes.length];
    var pieces = 5;
    for (var p = 0; p < pieces; p++) {
      var t = (p + 0.7) / (pieces + 0.4);
      var px = lerpValue(L[0], L[2], t);
      var py = lerpValue(L[1], L[3], t) + Math.sin(t * Math.PI) * 12;
      var pw = 30, ph = 36 + (p % 2) * 10;
      var flutter = Math.sin(time * 2.6 + p * 1.4 + i * 2) * 5;
      var lift = Math.sin(time * 1.9 + p * 2.1 + i) * 3.5;
      // Cloth body with a waving bottom edge.
      ctx.fillStyle = colors[p % colors.length];
      ctx.beginPath();
      ctx.moveTo(px - pw / 2, py);
      ctx.lineTo(px + pw / 2, py);
      ctx.quadraticCurveTo(px + pw / 2 + flutter, py + ph * 0.6,
        px + pw / 2 - 3 + flutter * 1.3, py + ph + lift);
      ctx.quadraticCurveTo(px + flutter * 0.6, py + ph - 5 - lift,
        px - pw / 2 + 3 + flutter * 0.8, py + ph + lift * 0.6);
      ctx.quadraticCurveTo(px - pw / 2 - flutter * 0.4, py + ph * 0.55, px - pw / 2, py);
      ctx.closePath(); ctx.fill();
      // Fold shading + pattern stripe.
      ctx.fillStyle = 'rgba(90,50,20,0.16)';
      ctx.beginPath();
      ctx.moveTo(px - 3, py);
      ctx.quadraticCurveTo(px - 1 + flutter * 0.5, py + ph * 0.55, px - 4 + flutter, py + ph + lift * 0.7);
      ctx.lineTo(px + 4 + flutter, py + ph + lift * 0.7);
      ctx.quadraticCurveTo(px + 5 + flutter * 0.5, py + ph * 0.55, px + 5, py);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.fillRect(px - pw / 2 + 2, py + 5, pw - 4, 4);
      // Clothespins.
      ctx.fillStyle = '#c98d4e';
      ctx.fillRect(px - pw / 2 + 3, py - 5, 4, 8);
      ctx.fillRect(px + pw / 2 - 7, py - 5, 4, 8);
    }
  }
}

// ---- fountain -----------------------------------------------------------
function drawFountain(ctx, fountain, time) {
  if (!fountain) return;
  var x = fountain.x, y = fountain.y, r = fountain.r;
  shadowEllipse(ctx, x - r * 0.4, y + r * 0.72, r * 1.02, r * 0.34, 0.30);
  // Stone basin: outer wall, rim, inner water.
  ctx.fillStyle = '#c9ae82';
  ctx.beginPath(); ctx.ellipse(x, y + 6, r, r * 0.80, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e3cda0';
  ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.80, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(130,95,55,0.6)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.80, 0, 0, Math.PI * 2); ctx.stroke();
  var water = ctx.createRadialGradient(x + r * 0.3, y - r * 0.3, 6, x, y, r);
  water.addColorStop(0, '#8fd8e8');
  water.addColorStop(0.6, '#3fa7c4');
  water.addColorStop(1, '#257d9c');
  ctx.fillStyle = water;
  ctx.beginPath(); ctx.ellipse(x, y, r - 9, (r - 9) * 0.80, 0, 0, Math.PI * 2); ctx.fill();
  // Ripples + sparkles.
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2.2;
  for (var i = 0; i < 3; i++) {
    var rr = 9 + ((time * 20 + i * 13) % Math.max(12, r - 20));
    ctx.globalAlpha = Math.max(0, 0.75 - rr / r * 0.55);
    ctx.beginPath(); ctx.ellipse(x, y, rr, rr * 0.8, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  var spark = seededRandom(55);
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (var s2 = 0; s2 < 14; s2++) {
    var sx = x + (spark() - 0.5) * (r - 16) * 1.7;
    var sy = y + (spark() - 0.5) * (r - 16) * 1.3;
    if (Math.sin(time * 3 + s2 * 2.2) > 0.25) {
      ctx.beginPath(); ctx.arc(sx, sy, 1.8, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Central column + arcing jets.
  ctx.fillStyle = '#e9dcc0';
  ctx.fillRect(x - 6, y - 30, 12, 32);
  ctx.beginPath(); ctx.ellipse(x, y - 30, 15, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c9ae82';
  ctx.beginPath(); ctx.ellipse(x, y + 2, 13, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(220,245,255,0.9)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  for (var j = 0; j < 6; j++) {
    var ja = j * Math.PI / 3 + 0.4;
    var jx = x + Math.cos(ja) * (r - 16), jy = y + Math.sin(ja) * (r - 16) * 0.8;
    ctx.beginPath();
    ctx.moveTo(x, y - 36);
    ctx.quadraticCurveTo(x + Math.cos(ja) * r * 0.42, y - 44, jx, jy);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.beginPath(); ctx.arc(jx, jy - 2, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.beginPath(); ctx.arc(x, y - 40, 4.5, 0, Math.PI * 2); ctx.fill();
  // Pigeons drinking on the rim.
  drawPigeon(ctx, x - r + 12, y + 4, 1, time, 1.3, true);
  drawPigeon(ctx, x + r - 14, y - 6, -1, time, 4.1, true);
}
function drawPigeon(ctx, x, y, dir, time, phase, pecking) {
  var peck = pecking ? Math.max(0, Math.sin(time * 2.6 + phase)) * 0.55 : 0;
  shadowEllipse(ctx, x - 5, y + 8, 13, 4.5, 0.28);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  // Tail, body, wing, iridescent neck, head.
  ctx.fillStyle = '#5a6577';
  ctx.beginPath();
  ctx.moveTo(-8, 0); ctx.lineTo(-19, -4); ctx.lineTo(-18, 3); ctx.lineTo(-8, 4);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8b96a8';
  ctx.beginPath(); ctx.ellipse(0, 0, 12.5, 8.5, -0.15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6e7a8f';
  ctx.beginPath(); ctx.ellipse(-2, -1, 9, 5.6, -0.35, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(40,48,64,0.6)'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(-9, 1); ctx.quadraticCurveTo(-2, -3, 5, -2); ctx.stroke();
  ctx.save();
  ctx.translate(9, -5);
  ctx.rotate(peck);
  ctx.fillStyle = '#3f8f7a';
  ctx.beginPath(); ctx.ellipse(0, 2, 4.6, 6, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7d8aa0';
  ctx.beginPath(); ctx.arc(3, -3, 5.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8a13a';
  ctx.beginPath();
  ctx.moveTo(7.5, -3.6); ctx.lineTo(12, -2.2); ctx.lineTo(7.5, -0.8);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1c2430';
  ctx.beginPath(); ctx.arc(4.4, -4.2, 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#c95f6a'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-2, 7); ctx.lineTo(-2, 11);
  ctx.moveTo(4, 7); ctx.lineTo(4, 11);
  ctx.stroke();
  ctx.restore();
}

// ---- vision cones, noise rings ------------------------------------------
function drawVisionCones(ctx, state) {
  for (var i = 0; i < state.guards.length; i++) {
    var guard = state.guards[i];
    var poly = buildVisionConePolygon(guard, state.level);
    var hot = guard.detection;
    ctx.beginPath();
    ctx.moveTo(poly[0].x, poly[0].y);
    for (var p = 1; p < poly.length; p++) ctx.lineTo(poly[p].x, poly[p].y);
    ctx.closePath();
    var grad = ctx.createRadialGradient(guard.x, guard.y, 10, guard.x, guard.y, guard.coneRange);
    if (hot > 0.55) {
      grad.addColorStop(0, 'rgba(255,64,26,0.58)');
      grad.addColorStop(1, 'rgba(255,64,26,0.13)');
    } else if (hot > 0.25) {
      grad.addColorStop(0, 'rgba(255,148,36,0.55)');
      grad.addColorStop(1, 'rgba(255,148,36,0.12)');
    } else {
      grad.addColorStop(0, 'rgba(255,216,64,0.52)');
      grad.addColorStop(1, 'rgba(255,216,64,0.11)');
    }
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = hot > 0.25 ? 'rgba(216,64,20,0.85)' : 'rgba(232,164,20,0.8)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    // Dust motes glittering inside the cone of attention.
    var rand = seededRandom(i * 91 + 7);
    ctx.fillStyle = 'rgba(255,250,220,0.75)';
    for (var m = 0; m < 12; m++) {
      var ma = guard.angle + (rand() - 0.5) * guard.coneHalf * 1.7;
      var md = 40 + rand() * (guard.coneRange - 70);
      var mx = guard.x + Math.cos(ma) * md;
      var my = guard.y + Math.sin(ma) * md + Math.sin(state.time * 2 + m * 2.4) * 3;
      ctx.beginPath(); ctx.arc(mx, my, 1.7, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawNoiseRings(ctx, state) {
  for (var i = 0; i < state.noiseRings.length; i++) {
    var ring = state.noiseRings[i];
    var t = ring.age / ring.life;
    var ease = 1 - Math.pow(1 - t, 3);
    ctx.strokeStyle = ring.kind === 'meow' ? 'rgba(217,43,31,' + (0.9 * (1 - t)) + ')'
      : ring.kind === 'olive' ? 'rgba(90,140,40,' + (0.9 * (1 - t)) + ')'
      : 'rgba(255,250,235,' + (0.95 * (1 - t)) + ')';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(ring.x, ring.y, ring.radius * ease, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(ring.x, ring.y, ring.radius * ease * 0.7, 0, Math.PI * 2); ctx.stroke();
    // Gravel chips kicked up at the ring's edge.
    if (ring.kind === 'steps') {
      ctx.fillStyle = 'rgba(140,105,70,' + (0.8 * (1 - t)) + ')';
      for (var c = 0; c < 7; c++) {
        var ca = c * 0.9 + ring.x;
        ctx.beginPath();
        ctx.arc(ring.x + Math.cos(ca) * ring.radius * ease * 0.92,
          ring.y + Math.sin(ca) * ring.radius * ease * 0.92 - Math.sin(t * Math.PI) * 7,
          2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  for (var o = 0; o < state.landedOlives.length; o++) {
    shadowEllipse(ctx, state.landedOlives[o].x - 3, state.landedOlives[o].y + 4, 6, 2.6, 0.3);
    ctx.fillStyle = '#5a7d2a';
    ctx.beginPath(); ctx.arc(state.landedOlives[o].x, state.landedOlives[o].y, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,246,220,0.8)';
    ctx.beginPath(); ctx.arc(state.landedOlives[o].x - 1.8, state.landedOlives[o].y - 2, 1.7, 0, Math.PI * 2); ctx.fill();
  }
  for (var f = 0; f < state.olivesInFlight.length; f++) {
    var olive = state.olivesInFlight[f];
    var gx = lerpValue(olive.fromX, olive.toX, olive.t);
    var gy = lerpValue(olive.fromY, olive.toY, olive.t);
    shadowEllipse(ctx, gx - 4, gy + 3, 6, 2.6, 0.32);
    var oy = gy - Math.sin(olive.t * Math.PI) * 52;
    ctx.fillStyle = '#6d9c33';
    ctx.beginPath(); ctx.arc(gx, oy, 6.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,246,220,0.85)';
    ctx.beginPath(); ctx.arc(gx - 2, oy - 2.4, 2, 0, Math.PI * 2); ctx.fill();
  }
}

// ---- gelato cart exit -----------------------------------------------------
function drawGelatoCartExit(ctx, exit, time, hideArrow) {
  var pulse = 1 + Math.sin(time * 3.2) * 0.06;
  // Warm glow: the goal is the brightest thing on the street.
  var glow = ctx.createRadialGradient(exit.x, exit.y - 16, 8, exit.x, exit.y - 16, 118);
  glow.addColorStop(0, 'rgba(255,214,120,0.55)');
  glow.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(exit.x, exit.y - 16, 118, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.95)';
  ctx.lineWidth = 4;
  ctx.setLineDash([13, 9]);
  ctx.lineDashOffset = -time * 26;
  ctx.beginPath(); ctx.arc(exit.x, exit.y, TUNING.exitRadius * pulse, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  castRectShadow(ctx, exit.x - 56, exit.y - 22, 112, 62, 52, 0.32);
  // Cart body: cream panels, pink trim, glass case with gelato tubs.
  ctx.fillStyle = '#fff8ea';
  drawRoundedRect(ctx, exit.x - 56, exit.y - 22, 112, 58, 10); ctx.fill();
  ctx.strokeStyle = '#c65a35'; ctx.lineWidth = 3;
  drawRoundedRect(ctx, exit.x - 56, exit.y - 22, 112, 58, 10); ctx.stroke();
  ctx.fillStyle = '#e86a8a';
  drawRoundedRect(ctx, exit.x - 56, exit.y + 18, 112, 18, 9); ctx.fill();
  ctx.fillStyle = 'rgba(190,230,240,0.55)';
  drawRoundedRect(ctx, exit.x - 48, exit.y - 16, 96, 30, 6); ctx.fill();
  var tubColors = ['#f28bb4', '#8fd0a8', '#f6d365', '#a87fd0'];
  for (var i = 0; i < 4; i++) {
    var tx = exit.x - 36 + i * 24;
    ctx.fillStyle = '#e8dcc4';
    ctx.beginPath(); ctx.ellipse(tx, exit.y + 6, 11, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = tubColors[i];
    ctx.beginPath(); ctx.arc(tx, exit.y - 2, 9.5, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.arc(tx - 5, exit.y - 6, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(tx + 5, exit.y - 7, 5.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.arc(tx - 3, exit.y - 9, 2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath();
  ctx.moveTo(exit.x - 40, exit.y + 12); ctx.lineTo(exit.x - 14, exit.y - 14);
  ctx.lineTo(exit.x - 2, exit.y - 14); ctx.lineTo(exit.x - 28, exit.y + 12);
  ctx.closePath(); ctx.fill();
  // Spoked wheels + push handle.
  var wheelXs = [exit.x - 36, exit.x + 36];
  for (var wi = 0; wi < 2; wi++) {
    ctx.fillStyle = '#3c2a1a';
    ctx.beginPath(); ctx.arc(wheelXs[wi], exit.y + 42, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8dcc4';
    ctx.beginPath(); ctx.arc(wheelXs[wi], exit.y + 42, 9.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 2.2;
    for (var sp = 0; sp < 4; sp++) {
      var sa = sp * Math.PI / 4;
      ctx.beginPath();
      ctx.moveTo(wheelXs[wi] - Math.cos(sa) * 9, exit.y + 42 - Math.sin(sa) * 9);
      ctx.lineTo(wheelXs[wi] + Math.cos(sa) * 9, exit.y + 42 + Math.sin(sa) * 9);
      ctx.stroke();
    }
  }
  ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(exit.x - 56, exit.y + 4); ctx.lineTo(exit.x - 74, exit.y - 8);
  ctx.stroke();
  // Posts + pitched striped canopy + cone sign.
  ctx.fillStyle = '#8a6a4a';
  ctx.fillRect(exit.x - 58, exit.y - 66, 6, 48);
  ctx.fillRect(exit.x + 52, exit.y - 66, 6, 48);
  drawStripedCanopy(ctx, exit.x - 66, exit.y - 72, 132, 26, '#e86a8a', '#fff8ea', time, 5);
  var signBob = Math.sin(time * 2.4) * 2;
  ctx.fillStyle = '#f6d365';
  ctx.beginPath();
  ctx.moveTo(exit.x + 44, exit.y - 88 + signBob);
  ctx.lineTo(exit.x + 62, exit.y - 88 + signBob);
  ctx.lineTo(exit.x + 53, exit.y - 62 + signBob);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(160,100,30,0.7)'; ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(exit.x + 48, exit.y - 80 + signBob); ctx.lineTo(exit.x + 58, exit.y - 80 + signBob);
  ctx.moveTo(exit.x + 50, exit.y - 72 + signBob); ctx.lineTo(exit.x + 56, exit.y - 72 + signBob);
  ctx.stroke();
  ctx.fillStyle = '#f28bb4';
  ctx.beginPath(); ctx.arc(exit.x + 53, exit.y - 94 + signBob, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.beginPath(); ctx.arc(exit.x + 49, exit.y - 98 + signBob, 3.4, 0, Math.PI * 2); ctx.fill();
  if (hideArrow) { /* win card: no label */ }
  else if (exit.y < 240) drawLabelPill(ctx, exit.x - 122, exit.y + 48, 'GELATO · EXIT ★', '#e86a8a', '#ffffff', 17);
  else drawLabelPill(ctx, Math.min(exit.x - 8, 1128), exit.y - 102, 'GELATO · EXIT ★', '#e86a8a', '#ffffff', 17);
  if (hideArrow) return;
  var bob = Math.sin(time * 4) * 6;
  ctx.fillStyle = '#e33e1f';
  ctx.strokeStyle = 'rgba(255,246,227,0.9)'; ctx.lineWidth = 2.5;
  ctx.beginPath();
  if (exit.y < 300) {
    ctx.moveTo(exit.x - 86 + bob, exit.y);
    ctx.lineTo(exit.x - 114 + bob, exit.y - 17);
    ctx.lineTo(exit.x - 114 + bob, exit.y + 17);
  } else {
    ctx.moveTo(exit.x, exit.y - 128 + bob);
    ctx.lineTo(exit.x - 16, exit.y - 154 + bob);
    ctx.lineTo(exit.x + 16, exit.y - 154 + bob);
  }
  ctx.closePath(); ctx.fill(); ctx.stroke();
}

// ---- sleeping cat ---------------------------------------------------------
function drawSleepingCat(ctx, cat, time) {
  var breathe = cat.awake ? 0 : Math.sin(cat.breathPhase) * 1.8;
  var tailFlick = Math.sin(time * 1.8 + cat.breathPhase * 3) * 4;
  shadowEllipse(ctx, cat.x - 8, cat.y + 13, 30, 11, 0.30);
  ctx.save();
  ctx.translate(cat.x, cat.y);
  if (cat.awake) {
    // Sitting up, offended.
    ctx.fillStyle = cat.color;
    ctx.beginPath(); ctx.ellipse(0, 2, 17, 19, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(2, -20, 13, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-8, -29); ctx.lineTo(-6, -41); ctx.lineTo(1, -31);
    ctx.moveTo(7, -31); ctx.lineTo(13, -41); ctx.lineTo(14, -28);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,200,210,0.9)';
    ctx.beginPath();
    ctx.moveTo(-5.5, -32); ctx.lineTo(-4.5, -38); ctx.lineTo(-0.5, -32);
    ctx.moveTo(9.5, -32); ctx.lineTo(12, -37.5); ctx.lineTo(12.5, -30.5);
    ctx.fill();
    ctx.strokeStyle = 'rgba(60,35,15,0.5)'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    for (var s = 0; s < 3; s++) {
      ctx.beginPath();
      ctx.moveTo(-13 + s * 3, -6 + s * 9);
      ctx.quadraticCurveTo(0, -2 + s * 9, 13 - s * 3, -6 + s * 9);
      ctx.stroke();
    }
    ctx.fillStyle = '#2c1c10';
    ctx.beginPath(); ctx.arc(-2, -21, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(8, -21, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e86a8a';
    ctx.beginPath(); ctx.arc(3, -15.5, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = cat.color; ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(-15, 12, 13, Math.PI * 0.2, Math.PI * 1.35);
    ctx.stroke();
    ctx.restore();
    if (cat.meowTimer > 0) {
      drawLabelPill(ctx, cat.x + 8, cat.y - 62, 'MEOW!', '#d92b1f', '#ffffff', 17);
    }
    return;
  }
  // Curled asleep: body, tucked head, paws, tail wrapped round.
  ctx.fillStyle = cat.color;
  ctx.beginPath(); ctx.ellipse(0, 0, 27, 16.5 + breathe, 0.22, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = shadeHex(cat.color.charAt(0) === '#' ? cat.color : '#e08a3c', 0.88);
  ctx.beginPath(); ctx.ellipse(-6, 5, 21, 11.5, 0.22, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(60,35,15,0.45)'; ctx.lineWidth = 3.6; ctx.lineCap = 'round';
  for (var s2 = 0; s2 < 3; s2++) {
    ctx.beginPath();
    ctx.moveTo(-16 + s2 * 11, -12 + breathe * 0.4);
    ctx.quadraticCurveTo(-12 + s2 * 11, 0, -15 + s2 * 11, 11);
    ctx.stroke();
  }
  // Tail wrapping the body, tip flicking in a dream.
  ctx.strokeStyle = cat.color; ctx.lineWidth = 7.5;
  ctx.beginPath();
  ctx.arc(-4, 3, 24, Math.PI * 0.55, Math.PI * 1.62);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(60,35,15,0.5)'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-26, -6 + tailFlick * 0.4); ctx.lineTo(-21, -2 + tailFlick * 0.4);
  ctx.stroke();
  // Head tucked on paws.
  ctx.fillStyle = cat.color;
  ctx.beginPath(); ctx.arc(20, -6 + breathe * 0.5, 13, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(11, -16); ctx.lineTo(14, -27); ctx.lineTo(20, -17);
  ctx.moveTo(23, -17); ctx.lineTo(29, -26); ctx.lineTo(31, -14);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,200,210,0.9)';
  ctx.beginPath();
  ctx.moveTo(14.5, -18.5); ctx.lineTo(15.5, -24); ctx.lineTo(18.5, -18.5);
  ctx.moveTo(25, -18.5); ctx.lineTo(28, -23); ctx.lineTo(29, -16.5);
  ctx.fill();
  // Closed eye, nose, whiskers, front paw.
  ctx.strokeStyle = 'rgba(44,28,16,0.85)'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(24, -8 + breathe * 0.5, 4, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  ctx.fillStyle = '#e86a8a';
  ctx.beginPath(); ctx.arc(31, -3 + breathe * 0.5, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,250,240,0.8)'; ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(30, -2); ctx.lineTo(40, -4);
  ctx.moveTo(30, 0); ctx.lineTo(40, 1);
  ctx.stroke();
  ctx.fillStyle = shadeHex(cat.color.charAt(0) === '#' ? cat.color : '#e08a3c', 1.08);
  ctx.beginPath(); ctx.ellipse(18, 11, 10, 5, 0.1, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  var zFloat = (time * 0.55 + cat.breathPhase * 0.3) % 1;
  ctx.fillStyle = 'rgba(44,28,16,' + (0.9 - zFloat * 0.65) + ')';
  ctx.font = 'bold ' + (16 + zFloat * 9) + 'px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('z', cat.x + 38, cat.y - 28 - zFloat * 24);
  ctx.fillText('Z', cat.x + 52, cat.y - 44 - zFloat * 24);
}

// ---- grandmother guard: layered character sprite --------------------------
// ~82px upright. Identity: grey bun, round spectacles, fringed shawl,
// patterned dress, lace apron, cane tapping ahead, fan in the other hand.
function drawGrandmother(ctx, guard, time) {
  var moving = guard.speedNow > 0;
  var bob = moving ? Math.abs(Math.sin(guard.walkPhase)) * 3.2 : Math.sin(time * 1.6 + guard.index * 2) * 0.9;
  var sway = moving ? Math.sin(guard.walkPhase) * 0.045 : Math.sin(time * 0.9 + guard.index) * 0.02;
  var dir = Math.cos(guard.angle) >= 0 ? 1 : -1;
  var lookX = Math.cos(guard.angle), lookY = Math.sin(guard.angle);
  var feetY = guard.y + 24;
  // Long cast shadow SW + contact shadow.
  ctx.fillStyle = 'rgba(' + SHADOW_RGB + ',0.30)';
  ctx.beginPath();
  ctx.ellipse(guard.x - 22, feetY + 7, 34, 10, 0.24, 0, Math.PI * 2);
  ctx.fill();
  shadowEllipse(ctx, guard.x - 3, feetY + 3, 21, 7, 0.34);
  ctx.save();
  ctx.translate(guard.x, feetY - bob);
  ctx.rotate(sway);
  ctx.scale(dir, 1);
  // Shoes peeking under the hem, alternating when she walks.
  var stepA = moving ? Math.sin(guard.walkPhase) * 7 : 0;
  ctx.fillStyle = '#2c1c14';
  ctx.beginPath(); ctx.ellipse(-9 + stepA, -2, 8.5, 4.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(10 - stepA, -2, 8.5, 4.6, 0, 0, Math.PI * 2); ctx.fill();
  // Dress: A-line with shaded SW side, sunlit NE rim, hem trim, pattern.
  var dressGrad = ctx.createLinearGradient(-24, 0, 24, 0);
  dressGrad.addColorStop(0, shadeHex(guard.dress, 0.72));
  dressGrad.addColorStop(0.55, guard.dress);
  dressGrad.addColorStop(1, shadeHex(guard.dress, 1.28));
  ctx.fillStyle = dressGrad;
  ctx.beginPath();
  ctx.moveTo(-25, -2);
  ctx.quadraticCurveTo(-22, -34, -13, -52);
  ctx.quadraticCurveTo(0, -58, 13, -52);
  ctx.quadraticCurveTo(22, -34, 25, -2);
  ctx.quadraticCurveTo(0, 3, -25, -2);
  ctx.closePath(); ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = 'rgba(255,240,210,0.5)';
  var dotRand = seededRandom(guard.index * 47 + 3);
  for (var dot = 0; dot < 26; dot++) {
    ctx.beginPath();
    ctx.arc(-20 + dotRand() * 40, -50 + dotRand() * 46, 1.9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,214,120,0.85)';
  ctx.fillRect(-26, -8, 52, 3.4);
  ctx.restore();
  // Apron with lace edge and pocket.
  ctx.fillStyle = '#fff6e3';
  ctx.beginPath();
  ctx.moveTo(-12, -3);
  ctx.lineTo(-9, -38);
  ctx.quadraticCurveTo(0, -42, 9, -38);
  ctx.lineTo(12, -3);
  ctx.quadraticCurveTo(0, 1, -12, -3);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(190,150,110,0.35)';
  ctx.beginPath();
  ctx.moveTo(2, -3); ctx.lineTo(4, -38); ctx.lineTo(9, -38); ctx.lineTo(12, -3);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(200,160,120,0.8)'; ctx.lineWidth = 1.8;
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.moveTo(-11, -6); ctx.quadraticCurveTo(0, -2, 11, -6);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = 'rgba(200,160,120,0.9)';
  ctx.strokeRect(-6, -20, 12, 10);
  // Back arm holding a fan, waving slowly (siesta heat).
  var fanWave = Math.sin(time * 2.2 + guard.index * 1.8) * 0.35;
  ctx.strokeStyle = shadeHex(guard.dress, 0.9); ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-12, -48); ctx.lineTo(-21, -30); ctx.stroke();
  ctx.save();
  ctx.translate(-22, -29);
  ctx.rotate(-0.7 + fanWave);
  ctx.fillStyle = '#e86a8a';
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.arc(0, 0, 17, -Math.PI * 0.85, -Math.PI * 0.15);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(140,50,80,0.7)'; ctx.lineWidth = 1.6;
  for (var fr = 0; fr < 5; fr++) {
    var fa = -Math.PI * (0.85 - fr * 0.175);
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(fa) * 17, Math.sin(fa) * 17);
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = PALETTE.skin;
  ctx.beginPath(); ctx.arc(-22, -29, 5, 0, Math.PI * 2); ctx.fill();
  // Front arm + cane tapping ahead in the facing direction.
  var caneTap = moving ? Math.sin(guard.walkPhase * 1.0) * 5 : Math.sin(time * 1.4 + guard.index) * 1.5;
  ctx.strokeStyle = shadeHex(guard.dress, 1.05); ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(12, -48); ctx.lineTo(21, -32); ctx.stroke();
  ctx.fillStyle = PALETTE.skin;
  ctx.beginPath(); ctx.arc(22, -31, 5.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#6e4526'; ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(22, -34);
  ctx.quadraticCurveTo(30 + caneTap * 0.4, -16, 31 + caneTap, 0);
  ctx.stroke();
  ctx.strokeStyle = '#8a5f36'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(19, -36, 5, Math.PI * 0.9, Math.PI * 2.05); ctx.stroke();
  // Fringed shawl over the shoulders.
  ctx.fillStyle = PALETTE.grandmotherShawl;
  ctx.beginPath();
  ctx.moveTo(-17, -44);
  ctx.quadraticCurveTo(-15, -60, 0, -61);
  ctx.quadraticCurveTo(15, -60, 17, -44);
  ctx.quadraticCurveTo(8, -38, 0, -40);
  ctx.quadraticCurveTo(-8, -38, -17, -44);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = shadeHex(PALETTE.grandmotherShawl, 0.75); ctx.lineWidth = 2;
  for (var fringe = 0; fringe < 7; fringe++) {
    var fx = -14 + fringe * 4.6;
    ctx.beginPath();
    ctx.moveTo(fx, -42 + Math.abs(fringe - 3) * 1.1);
    ctx.lineTo(fx + Math.sin(time * 3 + fringe) * 1.6, -35 + Math.abs(fringe - 3) * 1.1);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,220,190,0.35)';
  ctx.beginPath(); ctx.ellipse(9, -55, 8, 5, -0.5, 0, Math.PI * 2); ctx.fill();
  // Head: face, nose, smile lines, spectacles, grey bun, earring.
  var headX = lookX * dir * 2.5, headY = -70 + lookY * 2;
  ctx.fillStyle = PALETTE.skin;
  ctx.beginPath(); ctx.arc(headX, headY, 13.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(190,120,80,0.35)';
  ctx.beginPath(); ctx.arc(headX - 8, headY + 4, 7, 0, Math.PI * 2); ctx.fill();
  // Hair: swept back into a bun, sunlit top.
  ctx.fillStyle = '#e9e4da';
  ctx.beginPath(); ctx.arc(headX - 11, headY - 9, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(headX - 2, headY - 8, 12.5, Math.PI * 1.02, Math.PI * 2.02); ctx.fill();
  ctx.fillStyle = '#fbf8f1';
  ctx.beginPath(); ctx.arc(headX + 2, headY - 13, 8.5, Math.PI, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(headX - 13, headY - 12, 4.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(170,160,150,0.8)'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(headX - 11, headY - 9, 5.5, Math.PI * 0.3, Math.PI * 1.5); ctx.stroke();
  // Face details toward facing.
  var eyeX = headX + 4.5 + lookX * dir * 2, eyeY = headY - 1 + lookY * 2.4;
  ctx.strokeStyle = '#2c1c10'; ctx.lineWidth = 2.1;
  ctx.beginPath(); ctx.arc(eyeX - 6.5, eyeY, 5.4, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(eyeX + 6.5, eyeY, 5.4, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(eyeX - 1.1, eyeY - 1); ctx.lineTo(eyeX + 1.1, eyeY - 1);
  ctx.moveTo(eyeX - 11.9, eyeY - 1); ctx.lineTo(headX - 13, eyeY - 2.5);
  ctx.stroke();
  ctx.fillStyle = '#2c1c10';
  ctx.beginPath(); ctx.arc(eyeX - 6.5 + lookX * dir * 1.8, eyeY + lookY * 1.6, 1.9, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(eyeX + 6.5 + lookX * dir * 1.8, eyeY + lookY * 1.6, 1.9, 0, Math.PI * 2); ctx.fill();
  // Brows rise with suspicion.
  var browLift = guard.detection * 3;
  ctx.strokeStyle = 'rgba(120,110,100,0.95)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(eyeX - 11, eyeY - 7.5 - browLift); ctx.lineTo(eyeX - 2.5, eyeY - 8.5 - browLift);
  ctx.moveTo(eyeX + 2.5, eyeY - 8.5 - browLift); ctx.lineTo(eyeX + 11, eyeY - 7.5 - browLift);
  ctx.stroke();
  // Nose, cheeks, mouth.
  ctx.strokeStyle = 'rgba(170,100,64,0.85)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(headX + 3, headY + 2);
  ctx.quadraticCurveTo(headX + 6.5, headY + 5.5, headX + 3, headY + 7);
  ctx.stroke();
  ctx.fillStyle = 'rgba(232,120,110,0.4)';
  ctx.beginPath(); ctx.ellipse(headX - 7.5, headY + 6, 4.4, 3, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(headX + 10.5, headY + 6, 4.4, 3, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(150,70,60,0.9)'; ctx.lineWidth = 2.2;
  ctx.beginPath();
  if (guard.detection > 0.55) ctx.arc(headX + 3, headY + 11, 3.2, 0, Math.PI * 2);
  else ctx.arc(headX + 3, headY + 8.5, 4.6, Math.PI * 0.15, Math.PI * 0.8);
  ctx.stroke();
  ctx.fillStyle = '#e8c46a';
  ctx.beginPath(); ctx.arc(headX - 12.5, headY + 4, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Detection meter + ? / ! bubble with pop easing.
  if (guard.detection > 0.12 && !guardAlertSymbol(guard)) {
    ctx.fillStyle = 'rgba(44,28,16,0.78)';
    drawRoundedRect(ctx, guard.x - 26, guard.y - 82, 52, 10, 5); ctx.fill();
    ctx.fillStyle = guard.detection > 0.55 ? '#e33e1f' : '#f4c542';
    drawRoundedRect(ctx, guard.x - 24, guard.y - 80, 48 * guard.detection, 6, 3); ctx.fill();
  }
  var symbol = guardAlertSymbol(guard);
  if (symbol) {
    var pop = 1 + Math.sin(time * (symbol === '!' ? 11 : 5)) * 0.10;
    shadowEllipse(ctx, guard.x - 4, guard.y - 92, 16, 6, 0.25);
    ctx.fillStyle = symbol === '!' ? '#d92b1f' : '#f4c542';
    ctx.beginPath(); ctx.arc(guard.x, guard.y - 102, 17.5 * pop, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff6e3'; ctx.lineWidth = 3.2; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(guard.x - 5, guard.y - 88);
    ctx.lineTo(guard.x + 4, guard.y - 88);
    ctx.lineTo(guard.x - 1, guard.y - 78);
    ctx.closePath();
    ctx.fillStyle = symbol === '!' ? '#d92b1f' : '#f4c542';
    ctx.fill();
    ctx.fillStyle = symbol === '!' ? '#ffffff' : '#2c1c10';
    ctx.font = 'bold 27px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(symbol, guard.x, guard.y - 101);
  }
}

// ---- courier: layered character sprite ------------------------------------
// ~76px upright. Identity: yellow cap, fluttering red scarf, teal shirt,
// gelato parcel on the back with strap, stride animation, sweat in sun.
function drawCourier(ctx, player, time) {
  var moving = player.moving;
  var bob = moving ? Math.abs(Math.sin(player.walkPhase)) * 4 : Math.sin(time * 2) * 1.1;
  var crouch = player.sneaking ? 7 : 0;
  var dir = Math.cos(player.facing) >= 0 ? 1 : -1;
  var feetY = player.y + 24;
  // Shade ring: teal = hidden, dashed white = exposed.
  ctx.strokeStyle = player.inShade ? 'rgba(13,110,118,0.95)' : 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 3.6;
  ctx.setLineDash(player.inShade ? [] : [7, 6]);
  ctx.lineDashOffset = -time * 18;
  ctx.beginPath(); ctx.ellipse(player.x, feetY + 2, 27, 10, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(' + SHADOW_RGB + ',0.30)';
  ctx.beginPath();
  ctx.ellipse(player.x - 20, feetY + 7, 32, 9.5, 0.24, 0, Math.PI * 2);
  ctx.fill();
  shadowEllipse(ctx, player.x - 2, feetY + 3, 19, 6.5, 0.34);
  ctx.save();
  ctx.translate(player.x, feetY - bob + crouch * 0.4);
  ctx.scale(1.13, 1.13);
  ctx.rotate(moving ? Math.sin(player.walkPhase) * 0.05 + dir * 0.04 : 0);
  ctx.scale(dir, 1);
  // Legs with stride + shoes.
  var stride = moving ? Math.sin(player.walkPhase) * 13 : 3;
  var liftA = moving ? Math.max(0, Math.cos(player.walkPhase)) * 7 : 0;
  var liftB = moving ? Math.max(0, -Math.cos(player.walkPhase)) * 7 : 0;
  ctx.strokeStyle = '#d99a68'; ctx.lineWidth = 8.5; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -26 + crouch); ctx.lineTo(-6 + stride, -8 - liftA);
  ctx.moveTo(7, -26 + crouch); ctx.lineTo(7 - stride, -8 - liftB);
  ctx.stroke();
  ctx.fillStyle = '#33415e';   // shorts
  ctx.beginPath();
  ctx.moveTo(-13, -40 + crouch); ctx.lineTo(14, -40 + crouch);
  ctx.lineTo(12, -22 + crouch); ctx.lineTo(2, -22 + crouch);
  ctx.lineTo(0, -30 + crouch); ctx.lineTo(-3, -22 + crouch);
  ctx.lineTo(-12, -22 + crouch);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c94f3d';   // shoes
  ctx.beginPath(); ctx.ellipse(-4 + stride, -4 - liftA, 9, 4.8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(9 - stride, -4 - liftB, 9, 4.8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff6e3';
  ctx.fillRect(-12 + stride, -6.5 - liftA, 16, 3);
  ctx.fillRect(1 - stride, -6.5 - liftB, 16, 3);
  // Fluttering scarf behind the neck (motion you can feel).
  var scarfWave = Math.sin(time * 8 + player.walkPhase * 1.6) * 5;
  var scarfLen = moving ? 40 : 28;
  ctx.fillStyle = '#d94f3d';
  ctx.beginPath();
  ctx.moveTo(-4, -58 + crouch);
  ctx.quadraticCurveTo(-scarfLen * 0.6, -62 + crouch + scarfWave,
    -scarfLen, -50 + crouch + scarfWave * 1.5);
  ctx.quadraticCurveTo(-scarfLen * 0.55, -46 + crouch + scarfWave * 0.6,
    -5, -47 + crouch);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f28c28';
  ctx.beginPath();
  ctx.moveTo(-scarfLen + 2, -52 + crouch + scarfWave * 1.4);
  ctx.lineTo(-scarfLen + 10, -50 + crouch + scarfWave * 1.2);
  ctx.lineTo(-scarfLen + 4, -44 + crouch + scarfWave * 1.4);
  ctx.closePath(); ctx.fill();
  // Torso: teal shirt, shaded SW, lit NE.
  var shirtGrad = ctx.createLinearGradient(-16, 0, 16, 0);
  shirtGrad.addColorStop(0, '#0b5f68');
  shirtGrad.addColorStop(0.55, '#12808a');
  shirtGrad.addColorStop(1, '#1da0a8');
  ctx.fillStyle = shirtGrad;
  ctx.beginPath();
  ctx.moveTo(-14, -38 + crouch);
  ctx.quadraticCurveTo(-16, -56 + crouch, -8, -60 + crouch);
  ctx.lineTo(10, -60 + crouch);
  ctx.quadraticCurveTo(16, -52 + crouch, 14, -38 + crouch);
  ctx.closePath(); ctx.fill();
  // Arms swinging opposite the legs.
  var armSwing = moving ? Math.sin(player.walkPhase) * 10 : Math.sin(time * 2) * 2;
  ctx.strokeStyle = '#0e6e76'; ctx.lineWidth = 8.5;
  ctx.beginPath(); ctx.moveTo(-11, -55 + crouch); ctx.lineTo(-16 + armSwing * 0.7, -36 + crouch); ctx.stroke();
  ctx.strokeStyle = '#15909a';
  ctx.beginPath(); ctx.moveTo(12, -55 + crouch); ctx.lineTo(17 - armSwing * 0.7, -36 + crouch); ctx.stroke();
  ctx.fillStyle = PALETTE.skin;
  ctx.beginPath(); ctx.arc(-16 + armSwing * 0.7, -34 + crouch, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(17 - armSwing * 0.7, -34 + crouch, 5, 0, Math.PI * 2); ctx.fill();
  // Gelato parcel on the back: box, lid, strap, cone emblem.
  ctx.fillStyle = 'rgba(90,45,20,0.30)';
  drawRoundedRect(ctx, -21, -64 + crouch, 34, 30, 5); ctx.fill();
  ctx.fillStyle = '#fff8ea';
  drawRoundedRect(ctx, -24, -68 + crouch, 34, 30, 5); ctx.fill();
  ctx.fillStyle = '#e86a8a';
  drawRoundedRect(ctx, -24, -68 + crouch, 34, 10, 5); ctx.fill();
  ctx.strokeStyle = '#c65a35'; ctx.lineWidth = 2.2;
  drawRoundedRect(ctx, -24, -68 + crouch, 34, 30, 5); ctx.stroke();
  ctx.strokeStyle = 'rgba(122,74,44,0.85)'; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-7, -68 + crouch); ctx.lineTo(-7, -38 + crouch);
  ctx.stroke();
  ctx.fillStyle = '#f6d365';
  ctx.beginPath();
  ctx.moveTo(-17, -50 + crouch); ctx.lineTo(-7, -50 + crouch); ctx.lineTo(-12, -40 + crouch);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f28bb4';
  ctx.beginPath(); ctx.arc(-12, -53 + crouch, 5.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath(); ctx.arc(-14, -55 + crouch, 1.9, 0, Math.PI * 2); ctx.fill();
  // Head: face, hair tuft, cap with brim toward facing.
  var headX = 4, headY = -72 + crouch;
  ctx.fillStyle = PALETTE.skin;
  ctx.beginPath(); ctx.arc(headX, headY, 12.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(190,120,80,0.32)';
  ctx.beginPath(); ctx.arc(headX - 7, headY + 4, 6.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2a1c';
  ctx.beginPath(); ctx.arc(headX - 9, headY - 6, 6, 0, Math.PI * 2); ctx.fill();
  var lookX = Math.cos(player.facing) * dir, lookY = Math.sin(player.facing);
  ctx.fillStyle = '#2c1c10';
  ctx.beginPath(); ctx.arc(headX + 5 + lookX * 1.6, headY - 1 + lookY * 2, 2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(150,70,60,0.9)'; ctx.lineWidth = 2.1; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(headX + 5, headY + 4, 4.4, Math.PI * 0.1, Math.PI * 0.75); ctx.stroke();
  ctx.fillStyle = 'rgba(232,120,110,0.42)';
  ctx.beginPath(); ctx.ellipse(headX + 9.5, headY + 4.5, 4, 2.8, 0, 0, Math.PI * 2); ctx.fill();
  // Cap.
  ctx.fillStyle = '#e8b13a';
  ctx.beginPath(); ctx.arc(headX, headY - 3, 13, Math.PI * 1.02, Math.PI * 2.05); ctx.fill();
  ctx.fillStyle = '#f6c95c';
  ctx.beginPath(); ctx.arc(headX + 3, headY - 8, 8, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d99a26';
  ctx.beginPath();
  ctx.ellipse(headX + 14, headY - 5, 10.5, 4.2, 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c94f3d';
  ctx.beginPath(); ctx.arc(headX, headY - 16, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (player.parasolOpen) {
    // Striped portable shade: cools you, announces you.
    ctx.fillStyle = 'rgba(' + SHADOW_RGB + ',0.34)';
    ctx.beginPath(); ctx.ellipse(player.x - 14, feetY + 4, 46, 15, 0, 0, Math.PI * 2); ctx.fill();
    var px = player.x + 6, py = player.y - 58 - bob;
    for (var i = 0; i < 10; i++) {
      ctx.fillStyle = i % 2 ? '#e86a8a' : '#fff8ea';
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.arc(px, py, 50, i * Math.PI / 5, (i + 1) * Math.PI / 5);
      ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(140,50,80,0.6)'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(px, py, 50, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#e86a8a';
    for (var sc = 0; sc < 10; sc++) {
      var sa = sc * Math.PI / 5 + Math.PI / 10;
      ctx.beginPath();
      ctx.arc(px + Math.cos(sa) * 50, py + Math.sin(sa) * 50, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#6e4526'; ctx.lineWidth = 4.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(px, py - 4); ctx.lineTo(player.x + 14, player.y - 8); ctx.stroke();
    ctx.fillStyle = '#c94f3d';
    ctx.beginPath(); ctx.arc(px, py - 7, 4, 0, Math.PI * 2); ctx.fill();
  }
  if (player.heat > 62) {
    // Sweat drops flying off in the sun.
    ctx.fillStyle = 'rgba(140,210,240,0.95)';
    for (var sd = 0; sd < 3; sd++) {
      var phase = (time * 1.6 + sd * 0.37) % 1;
      ctx.beginPath();
      ctx.arc(player.x + 14 + phase * 16, player.y - 66 - phase * 12 + phase * phase * 22,
        2.6 - phase, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (player.heat > 78) {
    drawLabelPill(ctx, player.x, player.y - 92, 'TOO HOT!', 'rgba(227,62,31,0.95)', '#ffffff', 15);
  }
}

function drawParasolPickup(ctx, spot, time) {
  if (!spot) return;
  var bob = Math.sin(time * 2.6) * 4;
  shadowEllipse(ctx, spot.x - 10, spot.y + 22, 34, 10, 0.30);
  ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  ctx.lineDashOffset = -time * 20;
  ctx.beginPath(); ctx.ellipse(spot.x, spot.y + 20, 38, 13, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = '#6e4526'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(spot.x, spot.y - 16 + bob); ctx.lineTo(spot.x + 8, spot.y + 22); ctx.stroke();
  for (var i = 0; i < 10; i++) {
    ctx.fillStyle = i % 2 ? '#e86a8a' : '#fff8ea';
    ctx.beginPath();
    ctx.moveTo(spot.x, spot.y - 18 + bob);
    ctx.arc(spot.x, spot.y - 18 + bob, 40, i * Math.PI / 5, (i + 1) * Math.PI / 5);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(140,50,80,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(spot.x, spot.y - 18 + bob, 40, 0, Math.PI * 2); ctx.stroke();
  drawLabelPill(ctx, spot.x, spot.y + 48, 'PARASOL · F', 'rgba(232,106,138,0.95)', '#ffffff', 13);
}

function drawOliveAim(ctx, state) {
  var player = state.player;
  if (player.olives <= 0 || state.screen !== 'playing') return;
  var dx = Input.mouseX - player.x, dy = Input.mouseY - player.y;
  var dist = Math.sqrt(dx * dx + dy * dy);
  if (dist < 20) return;
  var reach = Math.min(dist, TUNING.oliveRange);
  var tx = player.x + dx / dist * reach, ty = player.y + dy / dist * reach;
  ctx.strokeStyle = 'rgba(90,140,40,0.8)';
  ctx.lineWidth = 2.6;
  ctx.setLineDash([4, 8]);
  ctx.lineDashOffset = -state.time * 30;
  ctx.beginPath();
  ctx.moveTo(player.x, player.y - 30);
  ctx.quadraticCurveTo((player.x + tx) / 2, (player.y + ty) / 2 - 56, tx, ty);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = 'rgba(90,140,40,0.95)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(tx, ty, 15, 7, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#6d9c33';
  ctx.beginPath(); ctx.arc(tx, ty, 5.5, 0, Math.PI * 2); ctx.fill();
}

// ---- particles + ambient life (Dani: jangan kaku, jangan sepi) -----------
function updateDustParticles(state, dt) {
  if (Math.random() < 0.4) {
    state.particles.push({
      x: STREET.x + Math.random() * STREET.w, y: STREET.y + Math.random() * STREET.h,
      vx: 10 + Math.random() * 16, vy: -3 + Math.random() * 6,
      life: 2.8, age: 0, size: 1.6 + Math.random() * 2.8
    });
  }
  if (state.player && state.player.heat > 55 && Math.random() < 0.5) {
    state.particles.push({
      x: state.player.x + (Math.random() - 0.5) * 26, y: state.player.y - 34,
      vx: 0, vy: -36, life: 0.8, age: 0, size: 3.4, heat: true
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
      : 'rgba(255,242,208,' + 0.55 * fade + ')';
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
}

// Deterministic from time so staged screenshots stay reproducible.
function drawAmbientLife(ctx, state) {
  var time = state.time;
  // Pigeons pecking around the plaza (ground life, not just flybys).
  var peckSpots = [[330, 640, 1], [920, 660, -1], [520, 250, 1], [1120, 560, -1]];
  for (var ps = 0; ps < peckSpots.length; ps++) {
    var wander = Math.sin(time * 0.35 + ps * 2.2) * 26;
    drawPigeon(ctx, peckSpots[ps][0] + wander, peckSpots[ps][1] + Math.cos(time * 0.5 + ps) * 6,
      wander > 0 ? 1 : -1, time, ps * 1.9, true);
  }
  // A pair circling overhead, wings flapping, shadows racing below.
  for (var b = 0; b < 3; b++) {
    var phase = time * 0.16 + b * 2.1;
    var bx = 640 + Math.cos(phase) * (360 + b * 60);
    var by = 380 + Math.sin(phase * 1.3) * 170 - 90;
    var flap = Math.sin(time * 11 + b * 2.1) * 9;
    shadowEllipse(ctx, bx - 42, by + 118, 16, 6, 0.20);
    ctx.save();
    ctx.translate(bx, by);
    ctx.fillStyle = '#5a6577';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-16, -8 - flap, -27, -2 - flap * 1.5);
    ctx.quadraticCurveTo(-13, 3, 0, 3);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(16, -8 - flap, 27, -2 - flap * 1.5);
    ctx.quadraticCurveTo(13, 3, 0, 3);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8b96a8';
    ctx.beginPath(); ctx.ellipse(0, 1, 10, 5.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3f8f7a';
    ctx.beginPath(); ctx.arc(8, -2, 4.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8a13a';
    ctx.beginPath();
    ctx.moveTo(12, -2.6); ctx.lineTo(16.5, -1.2); ctx.lineTo(12, 0.4);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // Butterflies wandering between flower spots.
  var spots = [[210, 640], [1080, 300], [760, 660], [330, 250], [640, 520]];
  for (var f = 0; f < spots.length; f++) {
    var fx = spots[f][0] + Math.sin(time * 0.8 + f * 2.4) * 38;
    var fy = spots[f][1] + Math.cos(time * 1.1 + f * 1.9) * 22;
    var wing = Math.abs(Math.sin(time * 14 + f)) * 8 + 2.5;
    shadowEllipse(ctx, fx - 9, fy + 26, 9, 3.6, 0.18);
    ctx.fillStyle = f % 2 ? 'rgba(242,139,180,0.95)' : 'rgba(244,197,66,0.95)';
    ctx.beginPath(); ctx.ellipse(fx - wing * 0.72, fy - 2, wing, 6.4, -0.55, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(fx + wing * 0.72, fy - 2, wing, 6.4, 0.55, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.arc(fx - wing * 0.8, fy - 4, 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(fx + wing * 0.8, fy - 4, 2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2c1c10';
    ctx.beginPath(); ctx.ellipse(fx, fy, 2.2, 6, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Golden pollen drifting through the sunbeams.
  var rand = seededRandom(4242);
  for (var p = 0; p < 60; p++) {
    var px = STREET.x + ((rand() * STREET.w + time * (8 + rand() * 10)) % STREET.w);
    var py = STREET.y + rand() * STREET.h + Math.sin(time * 1.4 + p * 1.7) * 8;
    ctx.fillStyle = 'rgba(255,232,165,' + (0.30 + 0.34 * Math.abs(Math.sin(time * 2 + p))) + ')';
    ctx.beginPath(); ctx.arc(px, py, 2.1, 0, Math.PI * 2); ctx.fill();
  }
  // Leaves spiralling down from the orange trees.
  var trees = state.level.shades.filter(function (s) { return s.kind === 'tree'; });
  for (var t = 0; t < trees.length; t++) {
    for (var lf = 0; lf < 3; lf++) {
      var fall = (time * 0.14 + lf * 0.37 + t * 0.21) % 1;
      var lx = trees[t].x + Math.sin(fall * 9 + lf * 2) * 30 + fall * 22;
      var ly = trees[t].y - 34 + fall * 96;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(fall * 7 + lf);
      ctx.fillStyle = lf % 2 ? 'rgba(110,170,80,0.9)' : 'rgba(232,150,60,0.9)';
      ctx.beginPath(); ctx.ellipse(0, 0, 6.5, 3.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }
  // Bunting strung across the plaza corners, flags fluttering.
  drawBunting(ctx, 36, 104, 400, 82, time, 0);
  drawBunting(ctx, 880, 82, 1244, 106, time, 2.4);
}
function drawBunting(ctx, x1, y1, x2, y2, time, seed) {
  var midX = (x1 + x2) / 2, midY = (y1 + y2) / 2 + 34;
  ctx.strokeStyle = 'rgba(70,48,28,0.8)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(midX, midY, x2, y2);
  ctx.stroke();
  var colors = ['#d94f3d', '#f4c542', '#1f7a6d', '#e86a8a', '#2e6fb7', '#f28c28'];
  var flags = 11;
  for (var i = 0; i < flags; i++) {
    var t = (i + 0.5) / flags;
    var px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * midX + t * t * x2;
    var py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * midY + t * t * y2;
    var flutter = Math.sin(time * 4.2 + i * 1.3 + seed) * 4;
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.moveTo(px - 11, py);
    ctx.lineTo(px + 11, py);
    ctx.quadraticCurveTo(px + flutter, py + 15, px + flutter * 1.4, py + 24);
    ctx.quadraticCurveTo(px - 5 + flutter * 0.5, py + 13, px - 11, py);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath();
    ctx.moveTo(px - 11, py); ctx.lineTo(px, py); ctx.lineTo(px + flutter, py + 22);
    ctx.closePath(); ctx.fill();
  }
}

// ---- near layer: foreground framing ---------------------------------------
function drawForegroundFrame(ctx, state) {
  var time = state.time;
  var sway = Math.sin(time * 0.8) * 3.5;
  // Overhanging orange branch, top-left: big leaves, oranges, dapple.
  ctx.save();
  ctx.translate(-36 + sway * 0.4, HUD_H - 44);
  ctx.strokeStyle = '#5e3d22'; ctx.lineWidth = 17; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-30, -16);
  ctx.quadraticCurveTo(120, 26 + sway, 268, 6 + sway * 1.4);
  ctx.stroke();
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(96, 14 + sway);
  ctx.quadraticCurveTo(150, 58 + sway, 214, 66 + sway * 1.2);
  ctx.stroke();
  var rand = seededRandom(123);
  var leafLayers = ['#26522f', '#35703c', '#4c8f47'];
  for (var L = 0; L < 3; L++) {
    ctx.fillStyle = leafLayers[L];
    for (var i = 0; i < 17; i++) {
      var lx = rand() * 300 - 24 + sway * (0.5 + L * 0.4);
      var ly = rand() * 96 - 26 + L * 7;
      if (lx + ly * 1.7 > 330) continue;
      ctx.beginPath();
      ctx.ellipse(lx, ly, 27 - L * 5 + rand() * 15, 17 - L * 3 + rand() * 8, rand() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  for (var o = 0; o < 8; o++) {
    var ox = 24 + rand() * 240, oy = 6 + rand() * 74;
    if (ox + oy * 1.7 > 330) continue;
    ctx.fillStyle = '#c95f10';
    ctx.beginPath(); ctx.arc(ox + 2, oy + 2.6, 10.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f58a1f';
    ctx.beginPath(); ctx.arc(ox, oy, 10.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,244,205,0.95)';
    ctx.beginPath(); ctx.arc(ox - 3.6, oy - 4, 3.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  // Bougainvillea + terracotta pots, bottom-right corner.
  ctx.save();
  ctx.translate(VIEW_W + 26, VIEW_H + 18);
  var rand2 = seededRandom(456);
  for (var b = 0; b < 20; b++) {
    var bx = -rand2() * 196 + sway * rand2();
    var by = -rand2() * 104;
    if (-bx + -by * 1.55 > 300) continue;
    ctx.fillStyle = b % 3 ? 'rgba(46,104,58,0.96)' : 'rgba(72,140,74,0.96)';
    ctx.beginPath();
    ctx.ellipse(bx, by, 25 + rand2() * 16, 16 + rand2() * 9, rand2() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  for (var bl = 0; bl < 30; bl++) {
    var fx = -rand2() * 200, fy = -rand2() * 108;
    if (-fx + -fy * 1.55 > 300) continue;
    ctx.fillStyle = bl % 3 ? '#e0508c' : '#f28bb4';
    ctx.beginPath(); ctx.arc(fx, fy, 6.5 + rand2() * 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,205,0.9)';
    ctx.beginPath(); ctx.arc(fx - 2, fy - 2, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  // Warm grade + vignette: centre pops at thumbnail size.
  var vig = ctx.createRadialGradient(660, 430, 360, 660, 430, 880);
  vig.addColorStop(0, 'rgba(255,196,100,0.05)');
  vig.addColorStop(1, 'rgba(74,32,10,0.30)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, HUD_H, VIEW_W, VIEW_H - HUD_H);
}

// ---- one full street frame, back to front with y-sorted actors ------------
function drawLevelScene(ctx, state) {
  var level = state.level, time = state.time;
  drawBackdrop(ctx, time);
  drawStreetGround(ctx, level, time);
  drawSurfaces(ctx, level);
  drawShadeZones(ctx, level, time);
  drawVisionCones(ctx, state);
  drawNoiseRings(ctx, state);
  drawFountain(ctx, level.fountain, time);
  // Y-sorted drawables: houses, stalls, trees, cart, cats, people.
  var drawables = [];
  level.houses.forEach(function (house, i) {
    drawables.push({ y: house.y + house.h, draw: function () { drawHouseBlock(ctx, house, i, time); } });
  });
  level.shades.forEach(function (s) {
    if (s.kind === 'tree') {
      drawables.push({ y: s.y + s.r * 0.72, draw: function () { drawOrangeTree(ctx, s, time); } });
    }
  });
  drawables.push({ y: level.exit.y + 46, draw: function () { drawGelatoCartExit(ctx, level.exit, time); } });
  if (!state.player.hasParasol && level.parasol) {
    drawables.push({ y: level.parasol.y + 24, draw: function () { drawParasolPickup(ctx, level.parasol, time); } });
  }
  state.cats.forEach(function (cat) {
    drawables.push({ y: cat.y + 14, draw: function () { drawSleepingCat(ctx, cat, time); } });
  });
  state.guards.forEach(function (guard) {
    drawables.push({ y: guard.y + 24, draw: function () { drawGrandmother(ctx, guard, time); } });
  });
  drawables.push({ y: state.player.y + 24, draw: function () { drawCourier(ctx, state.player, time); } });
  drawables.sort(function (a, b) { return a.y - b.y; });
  drawables.forEach(function (d) { d.draw(); });
  drawAwningsAndArcades(ctx, level, time);
  drawLaundryLines(ctx, level, time);
  drawOliveAim(ctx, state);
  drawDustParticles(ctx, state);
  drawAmbientLife(ctx, state);
  drawForegroundFrame(ctx, state);
  if (level.hints && state.screen === 'playing' && state.levelTime < 14) {
    for (var h = 0; h < level.hints.length; h++) {
      drawLabelPill(ctx, level.hints[h].x, level.hints[h].y, level.hints[h].text,
        'rgba(8,63,71,0.88)', '#fff6e3', 14);
    }
  }
}
