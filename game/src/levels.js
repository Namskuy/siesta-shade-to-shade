// levels.js — the six streets of the sleeping village, hand-laid-out.
// Each street is one screen: houses are walls, teal shade is cover, gravel
// is loud, carpets and grass are quiet, grandmothers patrol learnable
// routes, cats sleep where you least want them, and the gelato cart is
// always the exit. Later streets add guards, narrower shade and longer
// sun crossings; the parasol appears from the market onward.

function houseBlock(x, y, w, h, wall, roof, label) {
  return { x: x, y: y, w: w, h: h, wall: wall || PALETTE.wallCream, roof: roof || PALETTE.roofRed, label: label || '' };
}
function awningShade(x, y, w, h) { return { kind: 'awning', x: x, y: y, w: w, h: h }; }
function arcadeShade(x, y, w, h) { return { kind: 'arcade', x: x, y: y, w: w, h: h }; }
function stallShade(x, y, w, h) { return { kind: 'stall', x: x, y: y, w: w, h: h }; }
function orangeTreeShade(x, y, r) { return { kind: 'tree', x: x, y: y, r: r || 62 }; }
function gravelPatch(x, y, w, h) { return { kind: 'gravel', x: x, y: y, w: w, h: h }; }
function grassPatch(x, y, w, h) { return { kind: 'grass', x: x, y: y, w: w, h: h }; }
function carpetRunner(x, y, w, h) { return { kind: 'carpet', x: x, y: y, w: w, h: h }; }
function sleepingCat(x, y, color) { return { x: x, y: y, color: color || '#e08a3c' }; }
function grandmotherPatrol(route, pauseSeconds, dress) {
  return { route: route, pause: pauseSeconds || 1.4, dress: dress || PALETTE.grandmotherDress };
}

var LEVELS = [
  {
    name: '1 · Via del Sole', subtitle: 'First street. Everyone is asleep. Almost.',
    par: 45, olives: 3, start: { x: 84, y: 440 }, exit: { x: 1178, y: 440 }, parasol: null,
    houses: [
      houseBlock(56, 84, 360, 118, PALETTE.wallCream, PALETTE.roofRed),
      houseBlock(512, 84, 360, 118, PALETTE.wallRose, PALETTE.roofOrange),
      houseBlock(968, 84, 238, 118, PALETTE.wallYellow, PALETTE.roofRed),
      houseBlock(120, 628, 400, 124, PALETTE.wallPink, PALETTE.roofOrange),
      houseBlock(700, 628, 380, 124, PALETTE.wallCream, PALETTE.roofRed)
    ],
    shades: [
      awningShade(56, 202, 360, 58), awningShade(512, 202, 360, 58),
      awningShade(120, 570, 400, 58), awningShade(700, 570, 380, 58),
      orangeTreeShade(84, 440, 66), orangeTreeShade(462, 416, 60),
      orangeTreeShade(918, 416, 60), orangeTreeShade(1178, 330, 58)
    ],
    surfaces: [gravelPatch(540, 360, 220, 150), grassPatch(150, 300, 190, 120), carpetRunner(960, 470, 190, 90)],
    cats: [sleepingCat(650, 500, '#e08a3c')],
    guards: [grandmotherPatrol([[640, 282], [640, 548]], 1.8)],
    laundry: [[416, 120, 512, 120], [520, 660, 700, 660]],
    fountain: null,
    hints: [
      { x: 84, y: 356, text: 'WASD move · SHIFT sneak' },
      { x: 236, y: 238, text: 'TEAL SHADE = SAFE + COOL' },
      { x: 650, y: 330, text: 'gravel is LOUD' },
      { x: 1046, y: 238, text: 'reach the GELATO cart →' }
    ]
  },
  {
    name: '2 · Orange Grove Lane', subtitle: 'Tree shade hops. Mind the cat in the gravel.',
    par: 55, olives: 3, start: { x: 80, y: 150 }, exit: { x: 1186, y: 690 }, parasol: null,
    houses: [
      houseBlock(240, 84, 330, 150, PALETTE.wallYellow, PALETTE.roofOrange),
      houseBlock(700, 84, 330, 150, PALETTE.wallCream, PALETTE.roofRed),
      houseBlock(56, 330, 300, 150, PALETTE.wallRose, PALETTE.roofRed),
      houseBlock(500, 330, 300, 150, PALETTE.wallPink, PALETTE.roofOrange),
      houseBlock(944, 330, 262, 150, PALETTE.wallCream, PALETTE.roofRed),
      houseBlock(240, 586, 330, 150, PALETTE.wallCream, PALETTE.roofOrange),
      houseBlock(700, 586, 300, 150, PALETTE.wallYellow, PALETTE.roofRed)
    ],
    shades: [
      orangeTreeShade(120, 150, 64), orangeTreeShade(640, 300, 66),
      orangeTreeShade(1100, 150, 62), orangeTreeShade(428, 540, 64),
      orangeTreeShade(872, 540, 64), orangeTreeShade(1186, 690, 60),
      orangeTreeShade(120, 690, 62), awningShade(56, 480, 300, 52),
      awningShade(944, 480, 262, 52), awningShade(240, 234, 330, 50)
    ],
    surfaces: [gravelPatch(380, 470, 240, 110), gravelPatch(820, 240, 220, 80), grassPatch(60, 540, 180, 190), carpetRunner(1020, 586, 200, 90)],
    cats: [sleepingCat(500, 520, '#8a8f98'), sleepingCat(930, 282, '#3c3c44')],
    guards: [
      grandmotherPatrol([[430, 292], [950, 292]], 1.2),
      grandmotherPatrol([[180, 540], [1080, 540]], 1.0, '#274156')
    ],
    laundry: [[570, 120, 700, 120], [356, 430, 500, 430], [800, 430, 944, 430]],
    fountain: null, hints: [{ x: 640, y: 224, text: 'hop shade to shade — HEAT rises in sun' }]
  },
  {
    name: '3 · Market at Noon', subtitle: 'Stalls, arcades, three grandmothers. Take the parasol.',
    par: 70, olives: 4, start: { x: 78, y: 430 }, exit: { x: 1184, y: 168 }, parasol: { x: 150, y: 560 },
    houses: [
      houseBlock(56, 84, 420, 104, PALETTE.wallCream, PALETTE.roofRed),
      houseBlock(560, 84, 330, 104, PALETTE.wallRose, PALETTE.roofOrange),
      houseBlock(300, 300, 150, 70, PALETTE.wallYellow, PALETTE.roofOrange, 'STALL'),
      houseBlock(560, 300, 150, 70, PALETTE.wallPink, PALETTE.roofRed, 'STALL'),
      houseBlock(820, 300, 150, 70, PALETTE.wallCream, PALETTE.roofOrange, 'STALL'),
      houseBlock(300, 520, 150, 70, PALETTE.wallPink, PALETTE.roofRed, 'STALL'),
      houseBlock(700, 520, 150, 70, PALETTE.wallYellow, PALETTE.roofOrange, 'STALL'),
      houseBlock(980, 520, 226, 110, PALETTE.wallCream, PALETTE.roofRed),
      houseBlock(56, 640, 180, 112, PALETTE.wallRose, PALETTE.roofOrange)
    ],
    shades: [
      arcadeShade(56, 188, 834, 54), awningShade(980, 466, 226, 54),
      stallShade(300, 370, 150, 48), stallShade(560, 370, 150, 48),
      stallShade(820, 370, 150, 48), stallShade(300, 590, 150, 48),
      stallShade(700, 590, 150, 48), orangeTreeShade(150, 430, 64),
      orangeTreeShade(1080, 330, 62), orangeTreeShade(560, 688, 64),
      orangeTreeShade(1184, 262, 58)
    ],
    surfaces: [gravelPatch(470, 420, 330, 90), gravelPatch(120, 250, 160, 120), grassPatch(880, 620, 120, 120), carpetRunner(960, 200, 240, 70)],
    cats: [sleepingCat(635, 462, '#e08a3c'), sleepingCat(1040, 452, '#f2ead8')],
    guards: [
      grandmotherPatrol([[250, 262], [920, 262]], 1.1),
      grandmotherPatrol([[640, 452], [640, 660], [240, 660]], 1.3, '#274156'),
      grandmotherPatrol([[1040, 262], [1040, 452]], 1.5, '#5e2b3b')
    ],
    laundry: [[476, 110, 560, 110], [450, 330, 560, 330], [710, 330, 820, 330]],
    fountain: { x: 150, y: 300, r: 44 },
    hints: [{ x: 150, y: 522, text: 'F = parasol: moving shade, slow + obvious' }]
  },
  {
    name: '4 · Laundry Alley', subtitle: 'Carpets are silent. The alley is not wide.',
    par: 65, olives: 4, start: { x: 78, y: 430 }, exit: { x: 1188, y: 430 }, parasol: { x: 640, y: 150 },
    houses: [
      houseBlock(220, 84, 130, 300, PALETTE.wallRose, PALETTE.roofRed),
      houseBlock(220, 500, 130, 252, PALETTE.wallCream, PALETTE.roofOrange),
      houseBlock(520, 84, 130, 210, PALETTE.wallYellow, PALETTE.roofOrange),
      houseBlock(520, 410, 130, 342, PALETTE.wallPink, PALETTE.roofRed),
      houseBlock(820, 84, 130, 300, PALETTE.wallCream, PALETTE.roofRed),
      houseBlock(820, 500, 130, 252, PALETTE.wallRose, PALETTE.roofOrange),
      houseBlock(1080, 84, 150, 170, PALETTE.wallYellow, PALETTE.roofOrange),
      houseBlock(1080, 560, 150, 192, PALETTE.wallCream, PALETTE.roofRed)
    ],
    shades: [
      awningShade(350, 150, 54, 234), awningShade(466, 330, 54, 220),
      awningShade(650, 150, 54, 234), awningShade(766, 430, 54, 220),
      awningShade(950, 150, 54, 234), orangeTreeShade(78, 430, 62),
      orangeTreeShade(435, 700, 58), orangeTreeShade(735, 150, 58),
      orangeTreeShade(1188, 430, 60)
    ],
    surfaces: [
      carpetRunner(356, 404, 160, 70), carpetRunner(656, 300, 160, 70),
      carpetRunner(956, 404, 124, 70), gravelPatch(356, 560, 160, 150),
      gravelPatch(956, 120, 124, 160), grassPatch(60, 620, 150, 130)
    ],
    cats: [sleepingCat(436, 442, '#3c3c44'), sleepingCat(1018, 200, '#e08a3c'), sleepingCat(736, 560, '#8a8f98')],
    guards: [
      grandmotherPatrol([[436, 150], [436, 700]], 0.9),
      grandmotherPatrol([[736, 700], [736, 220]], 0.9, '#274156'),
      grandmotherPatrol([[1018, 640], [1018, 300]], 1.1, '#5e2b3b')
    ],
    laundry: [[350, 200, 520, 200], [650, 480, 820, 480], [950, 260, 1080, 260], [350, 620, 520, 620]],
    fountain: null, hints: [{ x: 436, y: 372, text: 'red carpet = silent feet' }]
  },
  {
    name: '5 · Church Steps', subtitle: 'The bell watches. So do four grandmothers.',
    par: 80, olives: 5, start: { x: 80, y: 700 }, exit: { x: 1170, y: 310 }, parasol: { x: 180, y: 300 },
    houses: [
      houseBlock(440, 84, 400, 190, PALETTE.wallWhite, PALETTE.roofRed, 'CHIESA'),
      houseBlock(56, 84, 260, 130, PALETTE.wallRose, PALETTE.roofOrange),
      houseBlock(964, 84, 242, 130, PALETTE.wallYellow, PALETTE.roofOrange),
      houseBlock(56, 400, 280, 140, PALETTE.wallCream, PALETTE.roofRed),
      houseBlock(944, 400, 262, 140, PALETTE.wallPink, PALETTE.roofOrange),
      houseBlock(440, 600, 400, 140, PALETTE.wallCream, PALETTE.roofRed)
    ],
    shades: [
      arcadeShade(440, 274, 400, 56), awningShade(56, 214, 260, 52),
      awningShade(964, 214, 242, 52), awningShade(56, 540, 280, 52),
      awningShade(944, 540, 262, 52), orangeTreeShade(180, 330, 62),
      orangeTreeShade(1100, 330, 62), orangeTreeShade(640, 470, 68),
      orangeTreeShade(1188, 240, 56)
    ],
    surfaces: [
      carpetRunner(560, 330, 160, 130), gravelPatch(380, 440, 180, 130),
      gravelPatch(720, 440, 180, 130), grassPatch(80, 600, 220, 150),
      grassPatch(980, 600, 220, 150)
    ],
    cats: [sleepingCat(640, 400, '#f2ead8'), sleepingCat(470, 505, '#e08a3c'), sleepingCat(810, 505, '#3c3c44')],
    guards: [
      grandmotherPatrol([[300, 300], [980, 300]], 1.0),
      grandmotherPatrol([[640, 360], [640, 560]], 1.2, '#274156'),
      grandmotherPatrol([[180, 560], [180, 300]], 1.0, '#5e2b3b'),
      grandmotherPatrol([[1100, 560], [1100, 300]], 1.0, '#2b4f3a')
    ],
    laundry: [[316, 140, 440, 140], [840, 140, 964, 140], [336, 470, 440, 470]],
    fountain: { x: 640, y: 470, r: 40 },
    hints: [{ x: 640, y: 352, text: 'near miss = village alarm ↑' }]
  },
  {
    name: '6 · Piazza Gelato', subtitle: 'The whole village. The cart. Noon. Go.',
    par: 95, olives: 6, start: { x: 80, y: 430 }, exit: { x: 1160, y: 430 }, parasol: { x: 640, y: 700 },
    houses: [
      houseBlock(56, 84, 330, 120, PALETTE.wallCream, PALETTE.roofRed),
      houseBlock(476, 84, 330, 120, PALETTE.wallRose, PALETTE.roofOrange, 'CAFFÈ'),
      houseBlock(896, 84, 310, 120, PALETTE.wallYellow, PALETTE.roofRed),
      houseBlock(56, 640, 330, 112, PALETTE.wallPink, PALETTE.roofOrange),
      houseBlock(476, 640, 330, 112, PALETTE.wallCream, PALETTE.roofRed),
      houseBlock(896, 640, 310, 112, PALETTE.wallRose, PALETTE.roofOrange),
      houseBlock(300, 330, 120, 190, PALETTE.wallYellow, PALETTE.roofOrange, 'STALL'),
      houseBlock(860, 330, 120, 190, PALETTE.wallCream, PALETTE.roofRed, 'STALL')
    ],
    shades: [
      arcadeShade(56, 204, 1150, 52), arcadeShade(56, 588, 1150, 52),
      orangeTreeShade(80, 430, 64), orangeTreeShade(640, 300, 70),
      orangeTreeShade(640, 560, 70), orangeTreeShade(1160, 430, 64),
      stallShade(420, 370, 52, 120), stallShade(808, 370, 52, 120)
    ],
    surfaces: [
      gravelPatch(470, 360, 340, 140), grassPatch(120, 300, 160, 260),
      grassPatch(1000, 300, 160, 260), carpetRunner(560, 256, 160, 60),
      carpetRunner(560, 540, 160, 60)
    ],
    cats: [sleepingCat(640, 430, '#e08a3c'), sleepingCat(200, 430, '#3c3c44'), sleepingCat(1080, 430, '#f2ead8')],
    guards: [
      grandmotherPatrol([[240, 282], [1040, 282]], 0.8),
      grandmotherPatrol([[1040, 562], [240, 562]], 0.8, '#274156'),
      grandmotherPatrol([[640, 300], [640, 560]], 1.0, '#5e2b3b'),
      grandmotherPatrol([[200, 300], [200, 560]], 1.0, '#2b4f3a'),
      grandmotherPatrol([[1080, 560], [1080, 300]], 1.0, '#4f3a2b')
    ],
    laundry: [[386, 120, 476, 120], [806, 120, 896, 120], [386, 690, 476, 690], [806, 690, 896, 690]],
    fountain: { x: 640, y: 430, r: 52 },
    hints: [{ x: 640, y: 240, text: 'final street — stay cool, stay unseen' }]
  }
];

function levelCount() { return LEVELS.length; }
function getLevel(index) { return LEVELS[clampValue(index, 0, LEVELS.length - 1)]; }
