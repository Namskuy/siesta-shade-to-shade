'use strict';
/* PRESSRUN renderer — cut reference sprites on graded press-hall
   backgrounds, raycast cones under the actors, steam over them. */
const IMG = {};
const IMG_NAMES = ['menu','bg1','bg2','bg3','bg4','bg5','bg6','player_idle',
  'player_sneak','player_plate','player_throw','guard_walk','guard_susp',
  'guard_alert','guard_chase','dog_idle','dog_sniff','dog_alert','dog_bark',
  'captain','spotter','editor','camera','rolls','desk','press','valve',
  'crates','pillar','plate','exit','gold_r','rings','footprints','cloud',
  'qmark','bang','pallet','gate','ink','breaker','bomb','key','vent','lamp'];
let imagesReady = 0;
function loadImages(done) {
  for (const n of IMG_NAMES) {
    const im = new Image();
    im.onload = () => { if (++imagesReady >= IMG_NAMES.length && done) done(); };
    im.onerror = () => { if (++imagesReady >= IMG_NAMES.length && done) done(); };
    im.src = 'assets/' + n + (n === 'menu' || n.startsWith('bg') ? '.jpg' : '.png');
    IMG[n] = im;
  }
}
function drawSprite(ctx, name, cx, baseY, h, flip, alpha) {
  const im = IMG[name]; if (!im || !im.width) return;
  const w = h * im.width / im.height;
  ctx.save();
  if (alpha !== undefined) ctx.globalAlpha = alpha;
  if (flip) { ctx.translate(cx, 0); ctx.scale(-1, 1); ctx.translate(-cx, 0); }
  ctx.drawImage(im, cx - w / 2, baseY - h, w, h);
  ctx.restore();
}
function shadow(ctx, x, y, rx) {
  ctx.save(); ctx.fillStyle = 'rgba(8,10,16,0.42)';
  ctx.beginPath(); ctx.ellipse(x, y + 4, rx, rx * 0.3, 0, 0, 7); ctx.fill(); ctx.restore();
}
function conePath(ctx, ox, oy, face, range, fov, rects) {
  const rays = 42;
  ctx.beginPath(); ctx.moveTo(ox, oy);
  for (let i = 0; i <= rays; i++) {
    const a = face - fov / 2 + fov * i / rays;
    const d = castRay(ox, oy, a, range, rects);
    ctx.lineTo(ox + Math.cos(a) * d, oy + Math.sin(a) * d);
  }
  ctx.closePath();
}
function drawCone(ctx, e, rects, t) {
  const spec = GUARD_TYPES[e.type];
  const range = spec.range * (game.lightsOff > 0 ? 0.66 : 1);
  const oy = e.y - (e.type === 'camera' ? 0 : 56);
  const alert = e.state === 'alert' || e.detect > 0.75;
  const susp = e.state === 'suspicious' || e.detect > 0.3;
  const col = alert ? '227,63,54' : susp ? '255,166,60' : '255,215,106';
  const grad = ctx.createRadialGradient(e.x, oy, 12, e.x, oy, range);
  grad.addColorStop(0, `rgba(${col},0.42)`);
  grad.addColorStop(0.75, `rgba(${col},0.20)`);
  grad.addColorStop(1, `rgba(${col},0.03)`);
  conePath(ctx, e.x, oy, e.face, range, spec.fov, rects);
  ctx.fillStyle = grad; ctx.fill();
  ctx.save(); ctx.setLineDash([7, 7]); ctx.lineWidth = 1.6;
  ctx.strokeStyle = `rgba(${col},0.55)`; ctx.stroke(); ctx.restore();
}
function drawWorld(ctx, t) {
  const def = game.level, p = game.player;
  const shake = game.roaring ? Math.sin(t * 47) * 1.6 : 0;
  ctx.save(); ctx.translate(shake, shake * 0.5);
  const bg = IMG['bg' + def.bg];
  if (bg && bg.width) ctx.drawImage(bg, 0, 0, W, H);
  else { ctx.fillStyle = '#16202e'; ctx.fillRect(0, 0, W, H); }
  // night grade + lamp pools
  ctx.fillStyle = game.lightsOff > 0 ? 'rgba(6,10,22,0.52)' : 'rgba(10,16,28,0.30)';
  ctx.fillRect(0, 0, W, H);
  if (game.lightsOff <= 0) for (const l of def.lamps) {
    const g = ctx.createRadialGradient(l.x, l.y, 8, l.x, l.y, 150);
    g.addColorStop(0, 'rgba(255,196,96,0.34)'); g.addColorStop(1, 'rgba(255,196,96,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(l.x, l.y, 150, 0, 7); ctx.fill();
    drawSprite(ctx, 'lamp', l.x + 58, l.y - 58, 104, true);
  }
  // floor zones: creaky pallets + ink spills (flat sprites)
  for (const z of def.pallets) {
    ctx.save(); ctx.globalAlpha = 0.95;
    const im = IMG.pallet;
    if (im && im.width) ctx.drawImage(im, z.x - z.w / 2, z.y - z.h / 2, z.w, z.h * 1.35);
    ctx.restore();
  }
  for (const z of def.inksAt) {
    const im = IMG.ink;
    if (im && im.width) ctx.drawImage(im, z.x - z.w / 2, z.y - z.h / 2 - 14, z.w, z.h * 1.5);
  }
  // footprints in ink
  for (const pr of game.prints) {
    ctx.save(); ctx.globalAlpha = Math.min(0.7, pr.life / 6);
    ctx.fillStyle = '#0c1220';
    ctx.beginPath(); ctx.ellipse(pr.x, pr.y, 7, 4, 0.6, 0, 7); ctx.fill(); ctx.restore();
  }
  // exit door + objective glow
  const ready = game.platesGot >= game.plates.length;
  const pulse = 0.55 + Math.sin(t * 3.2) * 0.25;
  const eg = ctx.createRadialGradient(def.exit[0], def.exit[1] - 50, 6,
                                      def.exit[0], def.exit[1] - 50, 110);
  eg.addColorStop(0, ready ? `rgba(55,214,122,${pulse})` : 'rgba(55,214,122,0.16)');
  eg.addColorStop(1, 'rgba(55,214,122,0)');
  ctx.fillStyle = eg; ctx.beginPath();
  ctx.arc(def.exit[0], def.exit[1] - 50, 110, 0, 7); ctx.fill();
  drawSprite(ctx, 'exit', def.exit[0], def.exit[1] + 8, 132, false);
  if (ready) { ctx.save(); ctx.font = 'bold 17px Georgia'; ctx.textAlign = 'center';
    ctx.fillStyle = '#b8ffd2'; ctx.shadowColor = '#000'; ctx.shadowBlur = 6;
    ctx.fillText('EXIT', def.exit[0], def.exit[1] - 138); ctx.restore(); }
  // pickups
  const bob = Math.sin(t * 2.6) * 5;
  for (const pl of game.plates) if (!pl.got) {
    const g = ctx.createRadialGradient(pl.x, pl.y - 26, 4, pl.x, pl.y - 26, 62);
    g.addColorStop(0, 'rgba(255,232,160,0.55)'); g.addColorStop(1, 'rgba(255,232,160,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(pl.x, pl.y - 26, 62, 0, 7); ctx.fill();
    drawSprite(ctx, 'plate', pl.x, pl.y + bob, 62, false);
  }
  for (const g of game.golds) if (!g.got)
    drawSprite(ctx, 'gold_r', g.x, g.y + bob * 0.7, 52, false);
  if (game.key && !game.key.got)
    drawSprite(ctx, 'key', game.key.x, game.key.y + bob, 58, false);
  // vision cones (raycast, clipped by cover)
  const rects = blockers();
  for (const c of game.cameras) if (game.lightsOff <= 0) drawCone(ctx, { ...c, type: 'camera' }, rects, t);
  for (const g of game.guards) drawCone(ctx, g, rects, t);
  for (const d of game.dogs) { // scent ring
    ctx.save(); ctx.setLineDash([4, 8]); ctx.lineWidth = 1.4;
    ctx.strokeStyle = d.scent > 0.3 ? 'rgba(255,140,80,0.6)' : 'rgba(255,220,170,0.28)';
    ctx.beginPath(); ctx.ellipse(d.x, d.y - 6, 118, 62, 0, 0, 7); ctx.stroke(); ctx.restore();
  }
  // noise ripples
  for (const r of game.ripples) {
    ctx.save(); ctx.globalAlpha = r.a * (1 - r.r / r.max);
    ctx.strokeStyle = r.kind === 'masked' ? '#7fe6c8' :
                      r.kind === 'clink' ? '#ffd76a' :
                      r.kind === 'creak' ? '#ff9a5c' : '#cfe4ff';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.52, 0, 0, 7); ctx.stroke();
    ctx.restore();
  }
  // depth-sorted entities
  const ents = [];
  for (const pr of def.props) ents.push({ y: pr.by, draw: () => {
    shadow(ctx, pr.cx, pr.by, pr.w * 0.42);
    drawSprite(ctx, pr.img, pr.cx, pr.by, pr.h, false); } });
  for (const v of game.valves) ents.push({ y: v.y, draw: () => {
    shadow(ctx, v.x, v.y, 40);
    drawSprite(ctx, 'valve', v.x, v.y, 96, false);
    if (v.cool <= 0) { ctx.save(); ctx.font = 'bold 13px Georgia'; ctx.textAlign = 'center';
      ctx.fillStyle = '#aef3ff'; ctx.shadowColor = '#000'; ctx.shadowBlur = 5;
      ctx.fillText('E · STEAM', v.x, v.y - 104); ctx.restore(); }
  } });
  if (def.breaker) ents.push({ y: def.breaker.y, draw: () => {
    drawSprite(ctx, 'breaker', def.breaker.x, def.breaker.y, 92, false);
    ctx.save(); ctx.font = 'bold 12px Georgia'; ctx.textAlign = 'center';
    ctx.fillStyle = '#ffc98a'; ctx.shadowColor = '#000'; ctx.shadowBlur = 5;
    ctx.fillText('E · LIGHTS', def.breaker.x, def.breaker.y - 98); ctx.restore(); } });
  if (def.gate && !game.gateOpen) ents.push({ y: def.gate.y, draw: () => {
    shadow(ctx, def.gate.x, def.gate.y, 62);
    drawSprite(ctx, 'gate', def.gate.x, def.gate.y, 158, false); } });
  for (const v of def.vents) ents.push({ y: v.y, draw: () => {
    const im = IMG.vent;
    if (im && im.width) ctx.drawImage(im, v.x - 52, v.y - 30, 104, 64);
    ctx.save(); ctx.font = 'bold 12px Georgia'; ctx.textAlign = 'center';
    ctx.fillStyle = '#cfd8e6'; ctx.shadowColor = '#000'; ctx.shadowBlur = 5;
    ctx.fillText('E · VENT', v.x, v.y - 40); ctx.restore(); } });
  for (const c of game.cameras) ents.push({ y: c.y + 40, draw: () => {
    drawSprite(ctx, 'camera', c.x, c.y + 34, 86, Math.cos(c.face) < 0);
    if (c.detect > 0.05) drawMeter(ctx, c.x, c.y - 62, c.detect); } });
  for (const d of game.dogs) ents.push({ y: d.y, draw: () => {
    shadow(ctx, d.x, d.y, 36);
    const img = d.barkT > 1.9 ? 'dog_bark' : d.scent > 0.35 ? 'dog_alert' :
                d.state === 'track' ? 'dog_sniff' : 'dog_idle';
    const hop = d.state === 'track' ? Math.abs(Math.sin(t * 11)) * 5 : Math.sin(t * 2.4) * 1.6;
    drawSprite(ctx, img, d.x, d.y - hop, 86, Math.cos(d.face) < 0);
    if (d.scent > 0.12) drawMeter(ctx, d.x, d.y - 92, d.scent);
  } });
  for (const g of game.guards) ents.push({ y: g.y, draw: () => {
    shadow(ctx, g.x, g.y, 34);
    let img = 'guard_walk';
    if (g.type === 'captain') img = 'captain';
    else if (g.type === 'spotter') img = 'spotter';
    else if (g.type === 'editor') img = 'editor';
    else if (g.state === 'alert') img = 'guard_chase';
    else if (g.state === 'suspicious' || g.detect > 0.3) img = 'guard_alert';
    const moving = g.state !== 'patrol' || g.type !== 'editor';
    const bobY = moving ? Math.abs(Math.sin(t * 8 + g.scanPh)) * 4 : Math.sin(t * 2) * 1.5;
    const h = g.type === 'captain' ? 116 : 108;
    drawSprite(ctx, img, g.x, g.y - bobY, h, Math.cos(g.face) < 0);
    // lantern glow
    const lg = ctx.createRadialGradient(g.x, g.y - 42, 4, g.x, g.y - 42, 74);
    lg.addColorStop(0, 'rgba(255,205,110,0.30)'); lg.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(g.x, g.y - 42, 74, 0, 7); ctx.fill();
    if (g.state === 'alert') drawSprite(ctx, 'bang', g.x + 26, g.y - h - 6, 44, false);
    else if (g.state === 'suspicious' || g.detect > 0.3)
      drawSprite(ctx, 'qmark', g.x + 26, g.y - h - 2, 42, false);
    if (g.detect > 0.04 && g.state !== 'alert') drawMeter(ctx, g.x, g.y - h - 14, g.detect);
  } });
  ents.push({ y: p.y, draw: () => {
    shadow(ctx, p.x, p.y, 30);
    const img = p.pickupT > 0 ? 'player_plate' : p.throwT > 0 ? 'player_throw' :
                p.sneaking ? 'player_sneak' : 'player_idle';
    const bobY = p.moving ? Math.abs(Math.sin(t * (p.sneaking ? 7 : 10.5))) * 5
                           : Math.sin(t * 2.2) * 1.8;
    ctx.save();
    if (p.sneaking) { ctx.translate(p.x, p.y); ctx.scale(1.04, 0.9); ctx.translate(-p.x, -p.y); }
    drawSprite(ctx, img, p.x, p.y - bobY, 104, Math.cos(p.face) < 0);
    ctx.restore();
    if (pressMasked() && p.moving) {
      ctx.save(); ctx.font = 'bold 13px Georgia'; ctx.textAlign = 'center';
      ctx.fillStyle = '#7fe6c8'; ctx.shadowColor = '#000'; ctx.shadowBlur = 6;
      ctx.fillText('MASKED', p.x, p.y - 118); ctx.restore();
    }
  } });
  ents.sort((a, b) => a.y - b.y).forEach(e => e.draw());
  // decoy in flight
  if (game.decoyFly) drawSprite(ctx, 'gold_r', game.decoyFly.x, game.decoyFly.y + 26, 44, false);
  // steam clouds over actors — they slice the cones visually too
  for (const c of game.steam) {
    const a = clamp(c.life / c.maxLife, 0, 1) * 0.88;
    ctx.save(); if (c.ink) ctx.filter = 'brightness(0.55) saturate(1.6)';
    drawSprite(ctx, 'cloud', c.x, c.y + c.r * 0.72, c.r * 1.5, Math.sin(c.ph) > 0, a);
    ctx.restore();
  }
  // paper particles during roar + ambient dust
  for (const pt of game.particles) {
    ctx.save(); ctx.translate(pt.x, pt.y); ctx.rotate(pt.rot);
    ctx.globalAlpha = clamp(pt.life, 0, 0.9); ctx.fillStyle = '#f3e5c3';
    ctx.fillRect(-7, -4, 14, 9); ctx.restore();
  }
  ctx.save(); ctx.fillStyle = 'rgba(255,236,190,0.5)';
  for (let i = 0; i < 36; i++) {
    const x = (i * 173 + t * (6 + i % 5)) % W, y = 110 + (i * 97 + Math.sin(t * 0.7 + i) * 14) % 560;
    ctx.globalAlpha = 0.10 + (i % 4) * 0.05; ctx.fillRect(x, y, 2.2, 2.2);
  }
  ctx.restore();
  // vignette
  const vg = ctx.createRadialGradient(W/2, H/2, 330, W/2, H/2, 780);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(4,6,12,0.55)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  if (game.caughtT > 0) {
    ctx.fillStyle = `rgba(190,30,24,${game.caughtT * 0.28})`; ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}
function drawMeter(ctx, x, y, v) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,14,22,0.72)';
  ctx.beginPath(); ctx.roundRect(x - 27, y - 6, 54, 10, 5); ctx.fill();
  ctx.fillStyle = v > 0.72 ? '#e33f36' : v > 0.38 ? '#ffa63c' : '#ffd76a';
  ctx.beginPath(); ctx.roundRect(x - 25, y - 4, 50 * clamp(v, 0, 1), 6, 3); ctx.fill();
  ctx.restore();
}
