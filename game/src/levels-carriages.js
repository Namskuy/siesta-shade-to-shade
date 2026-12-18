'use strict';
/* Four carriages, each a single-screen stealth diorama: patrol routes,
   foreground cover, hiding spots, noisy floor surfaces, lamps that can
   be snuffed, one objective to lift and a dawn-lit exit door. */
LT.LEVELS = [
  {
    name: '1 · The Sleeping Car', short: 'Sleeping Car',
    objective: 'Golden Ticket', objX: 392, objY: 448, startX: 105, exitX: 1196,
    wall: '#4a2c3a', wall2: '#5e3748', uphol: '#8e3b46', uphol2: '#a84a56',
    curtain: '#c96f4a', carpet: '#6e2f3a', trim: '#e8a94c',
    hint: 'Crouch behind seat-backs. Carpet is silent — bare boards creak.',
    platforms: [{ x: 170, y: 448, w: 380, type: 'rack' }, { x: 880, y: 462, w: 240, type: 'rack' }],
    covers: [
      { x: 292, w: 118, h: 112, type: 'seat' }, { x: 556, w: 118, h: 112, type: 'seat' },
      { x: 816, w: 118, h: 112, type: 'seat' }, { x: 1028, w: 92, h: 96, type: 'suitcases' }],
    hides: [{ x: 1028, w: 92, type: 'suitcase' }],
    guards: [
      { kind: 'inspector', x: 700, min: 452, max: 1010, speed: 52, dir: -1 },
      { kind: 'conductor', x: 1085, min: 960, max: 1130, speed: 34, dir: -1 }],
    passengers: [472, 738, 992], cat: { x: 735 }, dog: null,
    lamps: [350, 760, 1060],
    surfaces: [{ x: 620, w: 150, type: 'wood' }, { x: 1075, w: 95, type: 'metal' }],
    coins: [[240, 420], [330, 420], [960, 434], [1040, 434], [660, 560]]
  },
  {
    name: '2 · The Dining Car', short: 'Dining Car',
    objective: 'Brass Key', objX: 592, objY: 512, startX: 105, exitX: 1196,
    wall: '#1e4038', wall2: '#2a554a', uphol: '#2e6e5e', uphol2: '#3c8a74',
    curtain: '#e8a94c', carpet: '#274e42', trim: '#ffd166',
    hint: 'The waiter hears trays, not footsteps. A thrown coin turns heads.',
    platforms: [{ x: 430, y: 512, w: 440, type: 'table' }, { x: 150, y: 452, w: 220, type: 'rack' }],
    covers: [
      { x: 318, w: 124, h: 116, type: 'booth' }, { x: 700, w: 124, h: 116, type: 'booth' },
      { x: 968, w: 118, h: 112, type: 'seat' }],
    hides: [{ x: 968, w: 118, type: 'curtain' }],
    guards: [
      { kind: 'waiter', x: 520, min: 300, max: 760, speed: 58, dir: 1 },
      { kind: 'inspector', x: 1010, min: 850, max: 1120, speed: 48, dir: -1 },
      { kind: 'chef', x: 205, min: 150, max: 300, speed: 30, dir: 1 }],
    passengers: [], cat: { x: 590 }, dog: null,
    lamps: [300, 640, 980],
    surfaces: [{ x: 455, w: 180, type: 'wood' }, { x: 880, w: 120, type: 'metal' }],
    coins: [[500, 482], [760, 482], [250, 560], [1020, 560], [380, 560]]
  },
  {
    name: '3 · Mail & Luggage', short: 'Mail Car',
    objective: 'Sealed Parcel', objX: 905, objY: 438, startX: 105, exitX: 1196,
    wall: '#33304e', wall2: '#454168', uphol: '#5e446e', uphol2: '#75588a',
    curtain: '#8e6aa8', carpet: '#3c3858', trim: '#c9a86a',
    hint: 'Biscuit the dog smells you. Hide in the suitcase, or smoke (Q).',
    platforms: [{ x: 760, y: 438, w: 330, type: 'rack' }, { x: 240, y: 470, w: 260, type: 'crates' }],
    covers: [
      { x: 300, w: 116, h: 128, type: 'crates' }, { x: 560, w: 110, h: 104, type: 'sacks' },
      { x: 820, w: 104, h: 118, type: 'suitcases' }, { x: 1035, w: 96, h: 96, type: 'crates' }],
    hides: [{ x: 820, w: 104, type: 'suitcase' }, { x: 560, w: 110, type: 'sacks' }],
    guards: [
      { kind: 'porter', x: 620, min: 440, max: 800, speed: 56, dir: 1 },
      { kind: 'inspector', x: 300, min: 190, max: 430, speed: 44, dir: 1 }],
    passengers: [], cat: null, dog: { x: 980, min: 860, max: 1105, speed: 62, dir: -1 },
    lamps: [260, 640, 1020],
    surfaces: [{ x: 470, w: 170, type: 'metal' }, { x: 900, w: 150, type: 'wood' }],
    coins: [[820, 408], [1010, 408], [330, 440], [640, 560], [1100, 560]]
  },
  {
    name: '4 · The Observation Car', short: 'Observation',
    objective: 'Star Compass', objX: 640, objY: 500, startX: 105, exitX: 1196,
    wall: '#274b5e', wall2: '#35647c', uphol: '#b85c38', uphol2: '#d1744a',
    curtain: '#ffd9a0', carpet: '#31586b', trim: '#ffb37a',
    hint: 'Dawn is coming. Everyone is awake — be a ghost, little courier.',
    platforms: [{ x: 520, y: 500, w: 300, type: 'piano' }, { x: 150, y: 448, w: 240, type: 'rack' }],
    covers: [
      { x: 330, w: 118, h: 112, type: 'seat' }, { x: 860, w: 124, h: 116, type: 'booth' },
      { x: 1040, w: 92, h: 100, type: 'plant' }],
    hides: [{ x: 1040, w: 92, type: 'plant' }],
    guards: [
      { kind: 'inspector', x: 760, min: 480, max: 1010, speed: 64, dir: -1 },
      { kind: 'conductor', x: 420, min: 260, max: 560, speed: 52, dir: 1 },
      { kind: 'waiter', x: 1080, min: 950, max: 1135, speed: 46, dir: -1 }],
    passengers: [390], cat: { x: 930 }, dog: { x: 600, min: 470, max: 760, speed: 70, dir: 1 },
    lamps: [360, 700, 1040],
    surfaces: [{ x: 560, w: 220, type: 'wood' }, { x: 1020, w: 130, type: 'metal' }],
    coins: [[580, 470], [720, 470], [230, 420], [920, 560], [460, 560]]
  }
];
LT.GUARD_KINDS = {
  inspector: { cone: 318, spread: 0.44, hear: 150, label: 'Inspector' },
  conductor: { cone: 255, spread: 0.46, hear: 230, label: 'Conductor' },
  waiter:    { cone: 240, spread: 0.48, hear: 120, label: 'Waiter' },
  chef:      { cone: 235, spread: 0.46, hear: 170, label: 'Chef' },
  porter:    { cone: 262, spread: 0.46, hear: 150, label: 'Porter' }
};
