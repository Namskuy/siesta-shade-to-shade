'use strict';
/* Layered illustrative characters, drawn facing +x and flipped by dir:
   silhouette, base, shading, highlight, ink outline, identity details,
   contact shadow. Big enough to read at judge thumbnail size. */
LT.drawFoxCourier = function (c, p, t, carry) {
  const crouch = p.crouch, bob = p.moving && p.onGround ? Math.abs(Math.sin(p.phase)) * (crouch ? 3 : 6) : Math.sin(t * 2.2) * 1.6;
  const squash = p.landT > 0 ? 0.88 : 1;
  LT.shadow(c, p.x, p.y, crouch ? 44 : 38);
  c.save(); c.translate(p.x, p.y - bob); c.scale(p.dir, squash);
  const hipY = crouch ? -46 : -58, lean = crouch ? 0.38 : (p.moving ? 0.14 : 0.04);
  /* tail: big plume with cream tip, swaying */
  const sway = Math.sin(t * 3.1 + p.phase * 0.4) * 9;
  c.fillStyle = LT.PAL.foxDark;
  c.beginPath(); c.moveTo(-14, hipY + 4);
  c.bezierCurveTo(-58, hipY - 6 + sway * 0.4, -74, hipY - 44 + sway, -52, hipY - 66 + sway);
  c.bezierCurveTo(-34, hipY - 52 + sway, -22, hipY - 30, -8, hipY - 8); c.closePath(); c.fill(); LT.outline(c, 3.5);
  c.fillStyle = LT.PAL.cream;
  c.beginPath(); c.moveTo(-52, hipY - 66 + sway);
  c.bezierCurveTo(-64, hipY - 52 + sway, -58, hipY - 38 + sway, -44, hipY - 40 + sway);
  c.bezierCurveTo(-40, hipY - 52 + sway, -44, hipY - 60 + sway, -52, hipY - 66 + sway); c.fill();
  /* legs */
  const swing = p.moving && p.onGround ? Math.sin(p.phase) * (crouch ? 13 : 20) : 0;
  [[-7, swing, '#5d3a52'], [9, -swing, '#6e4460']].forEach(L => {
    c.strokeStyle = L[2]; c.lineWidth = 13; c.lineCap = 'round';
    c.beginPath(); c.moveTo(L[0], hipY + 6); c.lineTo(L[0] + L[1] * 0.6, -22); c.lineTo(L[0] + L[1], -4); c.stroke();
    c.fillStyle = '#3a2418'; LT.ell(c, L[0] + L[1] + 6, -3, 11, 5.5); c.fill(); LT.outline(c, 2.5);
  });
  c.save(); c.translate(0, hipY); c.rotate(lean);
  /* coat */
  const coatGrad = c.createLinearGradient(-20, -58, 24, 8);
  coatGrad.addColorStop(0, '#1d918a'); coatGrad.addColorStop(1, LT.PAL.coatDark);
  c.fillStyle = coatGrad;
  c.beginPath(); c.moveTo(-19, 8); c.bezierCurveTo(-23, -30, -16, -52, -4, -60);
  c.lineTo(15, -58); c.bezierCurveTo(24, -34, 22, -8, 17, 8);
  c.bezierCurveTo(4, 14, -10, 13, -19, 8); c.closePath(); c.fill(); LT.outline(c, 3.5);
  c.fillStyle = LT.PAL.cream; c.beginPath(); c.moveTo(2, -58); c.lineTo(14, -56); c.lineTo(12, -18); c.lineTo(3, -30); c.closePath(); c.fill();
  c.fillStyle = LT.PAL.brass; [-44, -32, -20].forEach(y => { LT.ell(c, 8, y, 3, 3); c.fill(); });
  c.fillStyle = '#5d3620'; c.fillRect(-18, -12, 36, 8); c.fillStyle = LT.PAL.brass; c.fillRect(2, -11, 9, 6);
  /* satchel with the dawn letter */
  c.strokeStyle = '#5d3620'; c.lineWidth = 5; c.beginPath(); c.moveTo(12, -56); c.lineTo(-16, -16); c.stroke();
  c.fillStyle = '#a86a38'; LT.rr(c, -30, -24, 30, 26, 6); c.fill(); LT.outline(c, 3);
  c.fillStyle = '#c98548'; LT.rr(c, -30, -24, 30, 12, 6); c.fill(); LT.outline(c, 2.5);
  c.fillStyle = '#fff6dd'; c.save(); c.translate(-15, -27); c.rotate(-0.18); c.fillRect(-9, -7, 18, 12); LT.outline(c, 2);
  c.fillStyle = LT.PAL.danger; LT.ell(c, 0, -1, 3.4, 3.4); c.fill(); c.restore();
  /* arm: swing, or raised to throw */
  const throwA = p.throwT > 0 ? -2.2 : (p.moving ? Math.sin(p.phase) * 0.7 - 0.3 : -0.25);
  c.save(); c.translate(12, -50); c.rotate(throwA);
  c.strokeStyle = LT.PAL.coatDark; c.lineWidth = 12; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, 0); c.lineTo(4, 26); c.stroke();
  c.fillStyle = LT.PAL.fox; LT.ell(c, 5, 30, 7.5, 7.5); c.fill(); LT.outline(c, 2.5);
  c.restore();
  /* scarf flowing behind */
  c.fillStyle = LT.PAL.scarf;
  const w1 = Math.sin(t * 6) * 6, w2 = Math.sin(t * 6 - 1.2) * 9;
  c.beginPath(); c.moveTo(-6, -58);
  c.bezierCurveTo(-34, -62 + w1, -52, -52 + w2, -66, -40 + w2);
  c.bezierCurveTo(-50, -36 + w2, -30, -42 + w1, -8, -46); c.closePath(); c.fill(); LT.outline(c, 3);
  LT.rr(c, -13, -64, 30, 13, 6); c.fill(); LT.outline(c, 3);
  c.fillStyle = '#e05236'; c.fillRect(-13, -55, 30, 4);
  /* head */
  c.save(); c.translate(8, -76);
  [[-13, -16, -0.25], [7, -20, 0.18]].forEach(E => {
    c.save(); c.translate(E[0], E[1]); c.rotate(E[2]);
    c.fillStyle = LT.PAL.fox; LT.poly(c, [[-10, 8], [0, -26], [12, 6]]); c.fill(); LT.outline(c, 3.5);
    c.fillStyle = '#ffb3a0'; LT.poly(c, [[-4, 2], [0, -16], [6, 1]]); c.fill(); c.restore();
  });
  const headGrad = c.createRadialGradient(8, -12, 6, 0, 0, 34);
  headGrad.addColorStop(0, '#f59a54'); headGrad.addColorStop(1, LT.PAL.fox);
  c.fillStyle = headGrad;
  c.beginPath(); c.moveTo(-24, -8); c.bezierCurveTo(-26, -30, -8, -40, 8, -36);
  c.bezierCurveTo(24, -32, 30, -18, 27, -4); c.bezierCurveTo(34, 2, 32, 10, 22, 12);
  c.bezierCurveTo(16, 22, -2, 24, -12, 16); c.bezierCurveTo(-22, 10, -24, 2, -24, -8);
  c.closePath(); c.fill(); LT.outline(c, 3.5);
  /* cream muzzle + cheek */
  c.fillStyle = LT.PAL.cream;
  c.beginPath(); c.moveTo(8, 2); c.bezierCurveTo(20, -2, 32, 2, 30, 9);
  c.bezierCurveTo(24, 18, 8, 20, 0, 13); c.bezierCurveTo(0, 6, 3, 3, 8, 2); c.closePath(); c.fill();
  c.fillStyle = '#33231c'; LT.ell(c, 29, 6, 5, 4.2); c.fill();
  c.strokeStyle = '#8a4a26'; c.lineWidth = 2.4; c.beginPath(); c.arc(18, 10, 7, 0.15, 1.5); c.stroke();
  /* eye, determined */
  c.fillStyle = '#fff'; LT.ell(c, 12, -13, 7.5, 8.5); c.fill(); LT.outline(c, 2.5);
  c.fillStyle = '#26324a'; LT.ell(c, 15, -12, 3.8, 4.6); c.fill();
  c.fillStyle = '#fff'; LT.ell(c, 16.4, -14.4, 1.5, 1.5); c.fill();
  c.strokeStyle = '#8a4a26'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(3, -24); c.lineTo(19, -21); c.stroke();
  c.fillStyle = 'rgba(255,120,90,0.5)'; LT.ell(c, -2, 2, 7, 4.6); c.fill();
  /* flat cap */
  c.fillStyle = LT.PAL.navy;
  c.beginPath(); c.moveTo(-24, -26); c.bezierCurveTo(-14, -42, 14, -44, 24, -30);
  c.bezierCurveTo(10, -24, -12, -23, -24, -26); c.closePath(); c.fill(); LT.outline(c, 3);
  c.beginPath(); c.ellipse(26, -27, 13, 4.6, 0.12, 0, Math.PI * 2); c.fill(); LT.outline(c, 2.5);
  c.fillStyle = LT.PAL.brass; LT.ell(c, 1, -38, 3.4, 3.4); c.fill();
  c.restore(); /* head */
  if (carry) { /* objective held high */
    c.save(); c.translate(26, -34 + Math.sin(t * 4) * 2); c.rotate(0.12);
    c.fillStyle = '#ffd166'; LT.rr(c, -15, -10, 30, 20, 4); c.fill(); LT.outline(c, 3);
    c.strokeStyle = '#b87a1e'; c.lineWidth = 2; c.beginPath(); c.moveTo(-15, -10); c.lineTo(0, 2); c.lineTo(15, -10); c.stroke();
    c.fillStyle = LT.PAL.danger; LT.ell(c, 0, 2, 4, 4); c.fill(); c.restore();
  }
  c.restore(); c.restore();
};
LT.GUARD_LOOKS = {
  inspector: { coat: '#2c3e63', coat2: '#1e2c4a', skin: '#e8b08a', hat: 'cap', hair: '#4a3428', prop: 'lantern' },
  conductor: { coat: '#6e2f3a', coat2: '#52222b', skin: '#c98a5e', hat: 'cap', hair: '#2a1a12', prop: 'punch' },
  waiter:    { coat: '#f3ead8', coat2: '#d9cbae', skin: '#f0c096', hat: 'hair', hair: '#33231c', prop: 'tray' },
  chef:      { coat: '#fbf6ea', coat2: '#e3d9c2', skin: '#e8a878', hat: 'chef', hair: '#6e4a2b', prop: 'ladle' },
  porter:    { coat: '#3c5a4a', coat2: '#2c4438', skin: '#a86a44', hat: 'flat', hair: '#1e140e', prop: 'parcel' }
};
LT.drawGuard = function (c, g, t) {
  const L = LT.GUARD_LOOKS[g.kind];
  const moving = g.pauseT <= 0 && !(g.suspicion > 0.25);
  const bob = moving ? Math.abs(Math.sin(g.phase)) * 4 : Math.sin(t * 1.8 + g.phase) * 1.2;
  LT.shadow(c, g.x, g.y, 40);
  c.save(); c.translate(g.x, g.y - bob); c.scale(g.dir, 1);
  const swing = moving ? Math.sin(g.phase) * 17 : 0;
  [[-8, swing], [10, -swing]].forEach(Lg => {
    c.strokeStyle = '#33304e'; c.lineWidth = 15; c.lineCap = 'round';
    c.beginPath(); c.moveTo(Lg[0], -62); c.lineTo(Lg[0] + Lg[1] * 0.55, -30); c.lineTo(Lg[0] + Lg[1], -5); c.stroke();
    c.fillStyle = '#241610'; LT.ell(c, Lg[0] + Lg[1] + 7, -3.5, 12, 5.5); c.fill(); LT.outline(c, 2.5);
  });
  /* coat with shading + skirt */
  const grad = c.createLinearGradient(-22, -128, 26, -50);
  grad.addColorStop(0, L.coat); grad.addColorStop(1, L.coat2);
  c.fillStyle = grad;
  c.beginPath(); c.moveTo(-20, -48); c.bezierCurveTo(-24, -92, -18, -118, -6, -126);
  c.lineTo(16, -124); c.bezierCurveTo(26, -96, 24, -66, 19, -48);
  c.bezierCurveTo(6, -42, -9, -42, -20, -48); c.closePath(); c.fill(); LT.outline(c, 3.5);
  c.fillStyle = 'rgba(255,255,255,0.16)'; c.beginPath(); c.moveTo(-16, -120); c.lineTo(-4, -124); c.lineTo(-6, -52); c.lineTo(-17, -54); c.closePath(); c.fill();
  if (g.kind === 'porter') { c.fillStyle = '#d9cbae'; LT.rr(c, -13, -104, 30, 52, 5); c.fill(); LT.outline(c, 2.5); c.fillStyle = '#b8a888'; c.fillRect(-13, -78, 30, 5); }
  if (g.kind === 'waiter' || g.kind === 'chef') { c.fillStyle = '#26324a'; [-108, -94, -80].forEach(y => { LT.ell(c, 7, y, 3, 3); c.fill(); }); }
  else { c.fillStyle = LT.PAL.brass; [-110, -96, -82, -68].forEach(y => { LT.ell(c, 9, y, 3.2, 3.2); c.fill(); });
    c.fillStyle = '#1e140e'; c.fillRect(-19, -62, 39, 8); c.fillStyle = LT.PAL.brass; c.fillRect(3, -61, 10, 6); }
  if (g.kind === 'waiter') { c.fillStyle = LT.PAL.danger; LT.poly(c, [[2, -122], [14, -116], [2, -110]]); c.fill(); LT.poly(c, [[26, -122], [14, -116], [26, -110]]); c.fill(); }
  /* back arm */
  c.strokeStyle = L.coat2; c.lineWidth = 13; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-10, -114); c.lineTo(-16 + (moving ? -swing * 0.5 : 0), -76); c.stroke();
  c.fillStyle = L.skin; LT.ell(c, -16 + (moving ? -swing * 0.5 : 0), -72, 7, 7); c.fill(); LT.outline(c, 2.5);
  /* front arm + prop */
  c.strokeStyle = L.coat; c.lineWidth = 13;
  if (L.prop === 'lantern') {
    c.beginPath(); c.moveTo(14, -114); c.lineTo(38, -96); c.stroke();
    c.fillStyle = L.skin; LT.ell(c, 40, -94, 7, 7); c.fill(); LT.outline(c, 2.5);
    const flick = 0.9 + Math.sin(t * 13 + g.phase) * 0.1;
    const lg = c.createRadialGradient(52, -78, 4, 52, -78, 62 * flick);
    lg.addColorStop(0, 'rgba(255,230,160,0.85)'); lg.addColorStop(1, 'rgba(255,190,80,0)');
    c.fillStyle = lg; LT.ell(c, 52, -78, 62 * flick, 62 * flick); c.fill();
    c.strokeStyle = '#3a2a18'; c.lineWidth = 3; c.beginPath(); c.moveTo(40, -94); c.lineTo(52, -96); c.stroke();
    c.fillStyle = '#3a2a18'; LT.rr(c, 41, -96, 22, 8, 3); c.fill();
    c.fillStyle = '#ffe9a8'; LT.rr(c, 43, -88, 18, 24, 5); c.fill(); LT.outline(c, 3);
    c.fillStyle = '#ff9a3d'; LT.ell(c, 52, -76, 5.5, 8.5 * flick); c.fill();
    c.fillStyle = '#3a2a18'; LT.rr(c, 41, -64, 22, 7, 3); c.fill();
  } else if (L.prop === 'tray') {
    c.beginPath(); c.moveTo(14, -114); c.lineTo(34, -104); c.lineTo(44, -122); c.stroke();
    c.fillStyle = L.skin; LT.ell(c, 45, -124, 6.5, 6.5); c.fill(); LT.outline(c, 2.5);
    c.fillStyle = '#c9ccd4'; LT.ell(c, 48, -130, 30, 6); c.fill(); LT.outline(c, 2.5);
    const dg = c.createLinearGradient(28, -158, 68, -130); dg.addColorStop(0, '#eef1f6'); dg.addColorStop(1, '#9aa2b2');
    c.fillStyle = dg; c.beginPath(); c.arc(48, -131, 21, Math.PI, 0); c.closePath(); c.fill(); LT.outline(c, 3);
    c.fillStyle = LT.PAL.brass; LT.ell(c, 48, -154, 4.5, 4.5); c.fill(); LT.outline(c, 2);
    c.fillStyle = '#7ab648'; LT.ell(c, 22, -134, 6, 5); c.fill();
  } else if (L.prop === 'parcel') {
    c.beginPath(); c.moveTo(14, -114); c.lineTo(30, -84); c.stroke();
    c.fillStyle = '#c9a86a'; LT.rr(c, 16, -104, 36, 30, 4); c.fill(); LT.outline(c, 3);
    c.strokeStyle = '#8a6a38'; c.lineWidth = 3; c.beginPath(); c.moveTo(34, -104); c.lineTo(34, -74); c.moveTo(16, -89); c.lineTo(52, -89); c.stroke();
    c.fillStyle = L.skin; LT.ell(c, 31, -80, 7, 7); c.fill(); LT.outline(c, 2.5);
  } else {
    c.beginPath(); c.moveTo(14, -114); c.lineTo(30, -82 + (moving ? swing * 0.4 : 0)); c.stroke();
    c.fillStyle = L.skin; LT.ell(c, 31, -78 + (moving ? swing * 0.4 : 0), 7, 7); c.fill(); LT.outline(c, 2.5);
    if (L.prop === 'punch') { c.fillStyle = '#c9ccd4'; LT.rr(c, 26, -92 + (moving ? swing * 0.4 : 0), 16, 9, 3); c.fill(); LT.outline(c, 2.5); }
    if (L.prop === 'ladle') { c.strokeStyle = '#8a8f9a'; c.lineWidth = 4; c.beginPath(); c.moveTo(31, -80); c.lineTo(48, -104); c.stroke();
      c.fillStyle = '#c9ccd4'; LT.ell(c, 51, -108, 9, 6, 0.6); c.fill(); LT.outline(c, 2.5); }
  }
  /* head */
  c.save(); c.translate(4, -140);
  c.fillStyle = L.skin;
  c.beginPath(); c.moveTo(-17, -4); c.bezierCurveTo(-19, -24, -6, -34, 7, -32);
  c.bezierCurveTo(20, -30, 25, -18, 22, -6); c.bezierCurveTo(27, 0, 24, 7, 17, 8);
  c.bezierCurveTo(14, 18, -4, 20, -11, 12); c.bezierCurveTo(-16, 6, -17, 2, -17, -4);
  c.closePath(); c.fill(); LT.outline(c, 3.5);
  c.fillStyle = 'rgba(255,255,255,0.25)'; LT.ell(c, -6, -18, 8, 11, 0.4); c.fill();
  /* nose + moustache/beard */
  c.fillStyle = L.skin; LT.poly(c, [[20, -8], [30, -2], [20, 3]]); c.fill(); LT.outline(c, 2.5);
  if (g.kind === 'inspector' || g.kind === 'chef') {
    c.fillStyle = L.hair;
    c.beginPath(); c.moveTo(2, 6); c.bezierCurveTo(12, 0, 26, 2, 28, 8);
    c.bezierCurveTo(20, 13, 8, 13, 2, 10); c.closePath(); c.fill();
  }
  if (g.kind === 'porter') { c.fillStyle = L.hair; c.beginPath(); c.arc(6, 8, 15, 0.1, Math.PI * 0.95); c.bezierCurveTo(0, 22, -8, 14, -8, 4); c.closePath(); c.fill(); }
  /* eye looking along cone */
  c.fillStyle = '#fff'; LT.ell(c, 11, -14, 6.5, 7.5); c.fill(); LT.outline(c, 2.5);
  c.fillStyle = '#26324a'; LT.ell(c, 14, -13.5, 3.4, 4.2); c.fill();
  c.fillStyle = '#fff'; LT.ell(c, 15.2, -15.6, 1.3, 1.3); c.fill();
  c.strokeStyle = L.hair; c.lineWidth = 3.6; c.beginPath(); c.moveTo(3, -24); c.lineTo(18, -22.5); c.stroke();
  c.fillStyle = L.skin; LT.ell(c, -9, -8, 5.5, 7); c.fill(); LT.outline(c, 2.5);
  /* hats */
  if (L.hat === 'cap') {
    c.fillStyle = L.coat2; c.beginPath(); c.moveTo(-19, -24); c.bezierCurveTo(-12, -42, 16, -44, 23, -28);
    c.bezierCurveTo(8, -22, -10, -21, -19, -24); c.closePath(); c.fill(); LT.outline(c, 3);
    c.fillStyle = '#1e140e'; c.beginPath(); c.ellipse(25, -25, 14, 4.6, 0.1, 0, Math.PI * 2); c.fill(); LT.outline(c, 2.5);
    c.fillStyle = LT.PAL.brass; c.fillRect(-18, -28, 40, 5); LT.ell(c, 3, -34, 4.4, 4.4); c.fill(); LT.outline(c, 2);
  } else if (L.hat === 'chef') {
    c.fillStyle = '#fffdf4';
    [[-12, -34, 13], [2, -42, 15], [15, -33, 12]].forEach(b => { LT.ell(c, b[0], b[1], b[2], b[2] * 0.85); c.fill(); LT.outline(c, 3); });
    LT.rr(c, -17, -32, 40, 13, 4); c.fill(); LT.outline(c, 3);
  } else if (L.hat === 'flat') {
    c.fillStyle = '#5d4a38'; c.beginPath(); c.moveTo(-19, -22); c.bezierCurveTo(-10, -38, 16, -38, 22, -25);
    c.bezierCurveTo(6, -19, -12, -19, -19, -22); c.closePath(); c.fill(); LT.outline(c, 3);
    c.beginPath(); c.ellipse(24, -23, 12, 4.2, 0.1, 0, Math.PI * 2); c.fill(); LT.outline(c, 2.5);
  } else {
    c.fillStyle = L.hair; c.beginPath(); c.moveTo(-18, -16); c.bezierCurveTo(-16, -36, 14, -40, 22, -24);
    c.bezierCurveTo(10, -30, -8, -29, -14, -12); c.closePath(); c.fill(); LT.outline(c, 3);
  }
  c.restore(); c.restore();
};
LT.drawDog = function (c, dog, t) {
  const wag = Math.sin(t * 9) * 0.5, trot = Math.sin(dog.phase) * 10;
  LT.shadow(c, dog.x, dog.y, 42);
  c.save(); c.translate(dog.x, dog.y); c.scale(dog.dir, 1);
  c.strokeStyle = '#8a5a34'; c.lineWidth = 9; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-38, -44); c.quadraticCurveTo(-58, -58 + wag * 14, -54, -78 + wag * 18); c.stroke();
  [[-26, trot], [-14, -trot], [22, -trot], [33, trot]].forEach(Lg => {
    c.strokeStyle = '#a86a3c'; c.lineWidth = 10;
    c.beginPath(); c.moveTo(Lg[0], -34); c.lineTo(Lg[0] + Lg[1] * 0.7, -4); c.stroke();
    c.fillStyle = '#fff1d6'; LT.ell(c, Lg[0] + Lg[1] * 0.7 + 4, -3, 8, 4.5); c.fill(); LT.outline(c, 2);
  });
  const bg = c.createLinearGradient(-42, -66, 42, -28); bg.addColorStop(0, '#c98548'); bg.addColorStop(1, '#a86a3c');
  c.fillStyle = bg; LT.ell(c, 0, -46, 44, 23); c.fill(); LT.outline(c, 3.5);
  c.fillStyle = '#fff1d6'; LT.ell(c, 8, -34, 30, 13); c.fill();
  c.fillStyle = '#8a5a34'; LT.ell(c, -18, -56, 15, 10, 0.4); c.fill();
  c.save(); c.translate(42, -62);
  c.fillStyle = '#c98548'; LT.ell(c, 0, 0, 21, 18); c.fill(); LT.outline(c, 3.5);
  c.fillStyle = '#fff1d6'; LT.ell(c, 16, 6, 15, 10); c.fill(); LT.outline(c, 2.5);
  c.fillStyle = '#33231c'; LT.ell(c, 29, 2, 5.5, 4.5); c.fill();
  c.fillStyle = '#ff8fa0'; LT.ell(c, 18, 15 + Math.sin(t * 7) * 2, 6, 9, 0.3); c.fill(); LT.outline(c, 2);
  c.fillStyle = '#6e4426'; c.beginPath(); c.moveTo(-8, -16); c.bezierCurveTo(4, -20, 8, -2, 0, 12);
  c.bezierCurveTo(-10, 8, -14, -6, -8, -16); c.closePath(); c.fill(); LT.outline(c, 3);
  c.fillStyle = '#fff'; LT.ell(c, 8, -7, 6, 7); c.fill(); LT.outline(c, 2.5);
  c.fillStyle = '#26324a'; LT.ell(c, 10.5, -6.5, 3.2, 4); c.fill();
  c.fillStyle = '#fff'; LT.ell(c, 11.6, -8.6, 1.2, 1.2); c.fill();
  c.restore();
  c.strokeStyle = LT.PAL.danger; c.lineWidth = 7; c.beginPath(); c.arc(30, -56, 17, 0.4, 2.4); c.stroke();
  c.fillStyle = LT.PAL.brass; LT.ell(c, 40, -42, 4.5, 4.5); c.fill(); LT.outline(c, 2);
  c.restore();
  if (dog.scent > 0.05) { /* scent ring closing in */
    c.save(); c.strokeStyle = 'rgba(255,120,90,' + (0.35 + dog.scent * 0.5) + ')'; c.lineWidth = 3;
    c.setLineDash([8, 7]); LT.ell(c, dog.x, dog.y - 34, 190 - dog.scent * 70, 58 - dog.scent * 16); c.stroke(); c.restore();
  }
};
LT.drawSleepingCat = function (c, x, y, t, wake) {
  const br = 1 + Math.sin(t * 1.7) * 0.035;
  LT.shadow(c, x, y, 40);
  c.save(); c.translate(x, y); c.scale(br, 2 - br);
  c.fillStyle = '#e8975a'; LT.ell(c, 0, -17, 42, 19); c.fill(); LT.outline(c, 3.5);
  c.strokeStyle = '#c96f3a'; c.lineWidth = 4;
  [-22, -8, 8].forEach(sx => { c.beginPath(); c.arc(sx, -24, 12, 3.4, 5.6); c.stroke(); });
  c.fillStyle = '#f2a868'; LT.ell(c, 34, -24, 19, 16); c.fill(); LT.outline(c, 3.5);
  [[22, -38], [42, -39]].forEach(E => { c.fillStyle = '#e8975a'; LT.poly(c, [[E[0] - 7, E[1] + 8], [E[0], E[1] - 9], [E[0] + 8, E[1] + 7]]); c.fill(); LT.outline(c, 3);
    c.fillStyle = '#ffb3a0'; LT.poly(c, [[E[0] - 3, E[1] + 4], [E[0], E[1] - 4], [E[0] + 4, E[1] + 4]]); c.fill(); });
  c.strokeStyle = '#8a4a26'; c.lineWidth = 2.6; c.lineCap = 'round';
  if (wake > 0.6) { c.fillStyle = '#26324a'; LT.ell(c, 38, -26, 3.4, 4.4); c.fill(); }
  else { c.beginPath(); c.arc(38, -28, 5, 0.2, Math.PI - 0.2); c.stroke(); }
  c.fillStyle = '#ff8fa0'; LT.ell(c, 51, -19, 3.4, 2.8); c.fill();
  c.strokeStyle = '#e8975a'; c.lineWidth = 10;
  c.beginPath(); c.moveTo(-38, -12); c.bezierCurveTo(-56, -8, -54, -30 + Math.sin(t * 2.4) * 4, -40, -34); c.stroke();
  c.strokeStyle = '#c96f3a'; c.lineWidth = 3.4;
  c.beginPath(); c.moveTo(-48, -26 + Math.sin(t * 2.4) * 3); c.lineTo(-42, -18); c.stroke();
  c.fillStyle = '#fff1d6'; LT.ell(c, 26, -6, 13, 6.5); c.fill(); LT.outline(c, 2.5);
  c.restore();
};
LT.drawSleepingPassenger = function (c, x, y, t, seed) {
  const br = Math.sin(t * 1.3 + seed * 2) * 2.2;
  c.save(); c.translate(x, y);
  c.fillStyle = ['#7a9e7e', '#b87a9e', '#7a8eb8'][seed % 3];
  LT.rr(c, -52, -34 + br * 0.4, 108, 40, 16); c.fill(); LT.outline(c, 3);
  c.fillStyle = 'rgba(255,255,255,0.22)';
  for (let i = 0; i < 4; i++) { LT.ell(c, -34 + i * 24, -16 + br * 0.4, 6, 6); c.fill(); }
  c.fillStyle = '#f3ead8'; LT.rr(c, -62, -52, 44, 30, 12); c.fill(); LT.outline(c, 3);
  c.fillStyle = ['#e8b08a', '#c98a5e', '#f0c096'][seed % 3];
  LT.ell(c, -38, -44 + br * 0.5, 17, 15); c.fill(); LT.outline(c, 3);
  c.fillStyle = ['#4a3428', '#d9d3c8', '#33231c'][seed % 3];
  c.beginPath(); c.arc(-40, -50 + br * 0.5, 16, Math.PI * 0.95, Math.PI * 2.05); c.closePath(); c.fill();
  c.strokeStyle = '#8a5a44'; c.lineWidth = 2.4; c.beginPath(); c.arc(-30, -46 + br * 0.5, 4.6, 0.2, Math.PI - 0.2); c.stroke();
  c.fillStyle = '#ff8fa0'; LT.ell(c, -24, -38 + br * 0.5, 4.6, 3.4); c.fill();
  c.restore();
};
