// shade-zones.js — shade is cover. Awnings, arcades, market stalls and
// orange trees paint teal zones on the hot street; inside one the courier
// cools down and is hard to see, outside one the HEAT meter climbs toward
// a faint. The portable parasol is a shade zone that walks with you —
// slower, and conspicuous enough that grandmothers notice it sooner.

function isPointInShade(level, x, y) {
  for (var i = 0; i < level.shades.length; i++) {
    var s = level.shades[i];
    if (s.kind === 'tree') {
      if (distanceBetween(x, y, s.x, s.y) <= s.r) return true;
    } else if (pointInRect(x, y, s)) return true;
  }
  return false;
}

function shadeKindAt(level, x, y) {
  for (var i = 0; i < level.shades.length; i++) {
    var s = level.shades[i];
    if (s.kind === 'tree') {
      if (distanceBetween(x, y, s.x, s.y) <= s.r) return 'tree';
    } else if (pointInRect(x, y, s)) return s.kind;
  }
  return null;
}

// How visible the courier is right now, 0..1. Deep shade nearly erases
// you; open sun makes you a dark silhouette on bright stone; an open
// parasol cools you but waves a striped flag at every grandmother.
function courierVisibility(player, level) {
  if (player.parasolOpen) return TUNING.parasolVisibility;
  if (isPointInShade(level, player.x, player.y)) return TUNING.shadeVisibility;
  return TUNING.sunVisibility;
}

function updateHeatMeter(player, level, dt) {
  var sheltered = player.parasolOpen || isPointInShade(level, player.x, player.y);
  player.inShade = sheltered;
  if (sheltered) {
    player.heat = Math.max(0, player.heat - TUNING.heatFallInShade * dt);
  } else {
    var rate = player.sneaking ? TUNING.heatRiseSneaking : TUNING.heatRiseInSun;
    player.heat = Math.min(100, player.heat + rate * dt);
  }
  return player.heat >= 100;   // true = fainted in the sun, street failed
}

function heatDangerLevel(heat) {
  if (heat >= 85) return 'critical';
  if (heat >= 60) return 'hot';
  if (heat >= 30) return 'warm';
  return 'cool';
}
