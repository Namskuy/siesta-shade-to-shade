'use strict';
/* LAST TRAIN TO DAWN — config, palette, drawing helpers.
   A thimble-sized fox courier sneaks four sleeping-car carriages
   before dawn. Everything is drawn in code; no external assets. */
const LT = {};
LT.W = 1280; LT.H = 720; LT.FLOOR = 612; LT.HUD = 62;
LT.PAL = {
  ink: '#2a1a12', night: '#10222f', teal: '#17384a', teal2: '#1f4a5e',
  dawn: '#ffb37a', dawn2: '#ffd9a0', brass: '#e8a94c', lamp: '#ffd166',
  cone: 'rgba(255,190,80,0.30)', coneEdge: 'rgba(255,190,80,0.85)',
  danger: '#ff5a4d', fox: '#e87a3d', foxDark: '#c85a26', cream: '#fff1d6',
  coat: '#177e7a', coatDark: '#0f5f5c', scarf: '#ff6b4a',
  wood: '#7a4a2b', wood2: '#96633a', woodDark: '#5d3620',
  burgundy: '#8e3b46', emerald: '#2e6e5e', plum: '#5e446e', navy: '#2c3e63'
};
LT.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
LT.lerp = (a, b, t) => a + (b - a) * t;
LT.dist = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);
/* deterministic pseudo-random for texture speckles (stable screenshots) */
LT.rng = seed => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
LT.rr = function (c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2); c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
};
LT.ell = function (c, x, y, rx, ry, rot) { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2); };
LT.poly = function (c, pts) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); };
LT.outline = function (c, w) { c.strokeStyle = LT.PAL.ink; c.lineWidth = w || 3; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); };
LT.shadow = function (c, x, y, rx) { c.save(); c.fillStyle = 'rgba(16,20,40,0.35)'; LT.ell(c, x - 6, y + 4, rx, rx * 0.22); c.fill(); c.restore(); };
LT.text = function (c, s, x, y, size, color, align, weight) {
  c.save(); c.font = (weight || 700) + ' ' + size + 'px Georgia, "Times New Roman", serif';
  c.textAlign = align || 'left'; c.textBaseline = 'middle'; c.fillStyle = color; c.fillText(s, x, y); c.restore();
};
