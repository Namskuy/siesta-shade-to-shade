'use strict';
/* Vision cones raycast against foreground cover, so a seat-back or a
   crate stack visibly cuts the cone. Detection is gradual: suspicion
   fills by distance, lamplight and movement, and drains in shadow,
   giving the player a chance to recover from a near-miss. */
LT.rayRect = function (ox, oy, dx, dy, r) {
  let tmin = 0, tmax = 1e9;
  if (Math.abs(dx) < 1e-6) { if (ox < r.x || ox > r.x + r.w) return 1e9; }
  else { let t1 = (r.x - ox) / dx, t2 = (r.x + r.w - ox) / dx; if (t1 > t2) { const t = t1; t1 = t2; t2 = t; } tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2); }
  if (Math.abs(dy) < 1e-6) { if (oy < r.y || oy > r.y + r.h) return 1e9; }
  else { let t1 = (r.y - oy) / dy, t2 = (r.y + r.h - oy) / dy; if (t1 > t2) { const t = t1; t1 = t2; t2 = t; } tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2); }
  return tmax >= tmin ? tmin : 1e9;
};
LT.coneBlockers = function (G) {
  const rects = G.level.covers.map(cv => ({ x: cv.x, y: LT.FLOOR - cv.h, w: cv.w, h: cv.h }));
  G.level.platforms.forEach(pf => { if (pf.type === 'table' || pf.type === 'piano') rects.push({ x: pf.x, y: pf.y, w: pf.w, h: LT.FLOOR - pf.y }); });
  return rects;
};
LT.drawVisionCone = function (c, g, G) {
  const eye = LT.guardEye(g);
  const base = (g.dir > 0 ? 0 : Math.PI) + g.look * g.dir;
  const blockers = LT.coneBlockers(G), steps = 26, pts = [];
  for (let i = 0; i <= steps; i++) {
    const a = base - g.spread + (2 * g.spread * i) / steps;
    const dx = Math.cos(a), dy = Math.sin(a);
    let len = g.coneLen;
    blockers.forEach(r => { const t = LT.rayRect(eye.x, eye.y, dx, dy, r); if (t > 6 && t < len) len = t; });
    if (dx > 0.01) len = Math.min(len, (1252 - eye.x) / dx);
    if (dx < -0.01) len = Math.min(len, (28 - eye.x) / dx);
    if (dy > 0.01) len = Math.min(len, (LT.FLOOR + 6 - eye.y) / dy);
    pts.push([eye.x + dx * len, eye.y + dy * len]);
  }
  const hot = g.suspicion;
  const grad = c.createRadialGradient(eye.x, eye.y, 10, eye.x, eye.y, g.coneLen);
  grad.addColorStop(0, hot > 0.25 ? 'rgba(255,120,70,0.66)' : 'rgba(255,205,95,0.64)');
  grad.addColorStop(0.7, hot > 0.25 ? 'rgba(255,110,60,0.46)' : 'rgba(255,190,80,0.44)');
  grad.addColorStop(1, 'rgba(255,180,70,0.10)');
  c.save(); LT.poly(c, [[eye.x, eye.y]].concat(pts)); c.fillStyle = grad; c.fill();
  c.strokeStyle = hot > 0.25 ? 'rgba(255,90,77,0.95)' : LT.PAL.coneEdge; c.lineWidth = 3;
  c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke();
  c.strokeStyle = 'rgba(255,230,170,0.55)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(eye.x, eye.y); c.lineTo(pts[0][0], pts[0][1]);
  c.moveTo(eye.x, eye.y); c.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]); c.stroke();
  /* lantern core */
  c.fillStyle = 'rgba(255,240,190,0.9)'; LT.ell(c, eye.x, eye.y, 7, 7); c.fill();
  c.restore();
};
LT.coverOccludes = function (G, gx, px) {
  /* crouched/hidden player behind a foreground cover between guard and player */
  if (!G.player.crouch && !G.hidden) return false;
  return G.level.covers.some(cv => {
    const cx = cv.x + cv.w / 2;
    return px > cv.x - 26 && px < cv.x + cv.w + 26 && ((gx < cx && px >= cx - cv.w / 2) || (gx > cx && px <= cx + cv.w / 2)) && Math.abs(px - cx) < cv.w / 2 + 30;
  });
};
LT.lampLightAt = function (G, x) {
  let best = 0;
  G.level.lamps.forEach((lx, i) => { if (G.lampsOn[i]) best = Math.max(best, 1 - Math.abs(x - lx) / 260); });
  return LT.clamp(best, 0, 1);
};
LT.updateDetection = function (dt, G) {
  const p = G.player; let maxSusp = 0;
  G.guards.forEach(g => {
    const eye = LT.guardEye(g);
    const pcx = p.x, pcy = p.y - (p.crouch ? 40 : 66);
    const d = LT.dist(eye.x, eye.y, pcx, pcy);
    const base = (g.dir > 0 ? 0 : Math.PI) + g.look * g.dir;
    let ang = Math.atan2(pcy - eye.y, pcx - eye.x) - base;
    while (ang > Math.PI) ang -= Math.PI * 2; while (ang < -Math.PI) ang += Math.PI * 2;
    const inCone = d < g.coneLen && Math.abs(ang) < g.spread + 0.06;
    const occluded = LT.coverOccludes(G, g.x, p.x) || G.hidden || G.smokeT > 0;
    const above = p.y < LT.FLOOR - 110 && p.crouch;
    g.seen = inCone && !occluded && !above;
    if (g.seen) {
      const light = 0.55 + LT.lampLightAt(G, p.x) * 0.8;
      const move = p.moving ? (p.crouch ? 0.55 : 1.15) : 0.7;
      const rate = (1.5 - d / g.coneLen) * light * move;
      const before = g.suspicion;
      g.suspicion = LT.clamp(g.suspicion + rate * dt * 0.85, 0, 1);
      if (before < 0.25 && g.suspicion >= 0.25) LT.Audio.suspicious();
      if (g.suspicion >= 1) G.caught('Caught by the ' + LT.GUARD_KINDS[g.kind].label.toLowerCase() + '!');
    } else {
      g.suspicion = LT.clamp(g.suspicion - dt * (G.hidden || G.smokeT > 0 ? 0.55 : 0.30), 0, 1);
    }
    maxSusp = Math.max(maxSusp, g.suspicion);
  });
  if (G.dog) maxSusp = Math.max(maxSusp, G.dog.scent);
  G.detection = maxSusp;
};
LT.drawSuspicion = function (c, x, y, v, t) {
  if (v <= 0.03) return;
  const bounce = Math.sin(t * 10) * 3 * v;
  c.save();
  c.fillStyle = v >= 0.85 ? LT.PAL.danger : '#fff6dd';
  LT.ell(c, x, y + bounce, 17, 17); c.fill(); LT.outline(c, 3);
  LT.text(c, v >= 0.85 ? '!' : '?', x, y + bounce + 1, 24, v >= 0.85 ? '#fff' : '#8a5a12', 'center', 900);
  c.strokeStyle = LT.PAL.danger; c.lineWidth = 4;
  c.beginPath(); c.arc(x, y + bounce, 21, -Math.PI / 2, -Math.PI / 2 + v * Math.PI * 2); c.stroke();
  c.restore();
};
