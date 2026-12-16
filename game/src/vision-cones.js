// vision-cones.js — grandmother vision. Each cone is a fan of rays cast
// against house walls, so cover really does cut the cone: step behind a
// stall and the yellow shape stops at the wall, exactly as a player
// expects. The same line-of-sight test drives detection.

function raycastAgainstWalls(ox, oy, angle, maxDist, walls) {
  var dx = Math.cos(angle), dy = Math.sin(angle);
  var nearest = maxDist;
  // Street bounds.
  var bounds = [
    { x: STREET.x - 40, y: STREET.y - 40, w: STREET.w + 80, h: 40 },
    { x: STREET.x - 40, y: STREET.y + STREET.h, w: STREET.w + 80, h: 40 },
    { x: STREET.x - 40, y: STREET.y, w: 40, h: STREET.h },
    { x: STREET.x + STREET.w, y: STREET.y, w: 40, h: STREET.h }
  ];
  var all = walls.concat(bounds);
  for (var i = 0; i < all.length; i++) {
    var r = all[i];
    var tMin = 0, tMax = nearest;
    if (Math.abs(dx) < 1e-9) {
      if (ox < r.x || ox > r.x + r.w) continue;
    } else {
      var tx1 = (r.x - ox) / dx, tx2 = (r.x + r.w - ox) / dx;
      tMin = Math.max(tMin, Math.min(tx1, tx2));
      tMax = Math.min(tMax, Math.max(tx1, tx2));
    }
    if (Math.abs(dy) < 1e-9) {
      if (oy < r.y || oy > r.y + r.h) continue;
    } else {
      var ty1 = (r.y - oy) / dy, ty2 = (r.y + r.h - oy) / dy;
      tMin = Math.max(tMin, Math.min(ty1, ty2));
      tMax = Math.min(tMax, Math.max(ty1, ty2));
    }
    if (tMax >= tMin && tMin > 0 && tMin < nearest) nearest = tMin;
  }
  return nearest;
}

// The visible cone as a polygon, for drawing. 25 rays is smooth and cheap.
function buildVisionConePolygon(guard, level) {
  var points = [{ x: guard.x, y: guard.y }];
  var rays = 25;
  for (var i = 0; i < rays; i++) {
    var a = guard.angle - guard.coneHalf + (2 * guard.coneHalf) * i / (rays - 1);
    var d = raycastAgainstWalls(guard.x, guard.y, a, guard.coneRange, level.houses);
    points.push({ x: guard.x + Math.cos(a) * d, y: guard.y + Math.sin(a) * d });
  }
  return points;
}

function hasLineOfSight(level, ax, ay, bx, by) {
  var dist = distanceBetween(ax, ay, bx, by);
  if (dist < 1) return true;
  var angle = Math.atan2(by - ay, bx - ax);
  var blockedAt = raycastAgainstWalls(ax, ay, angle, dist, level.houses);
  return blockedAt >= dist - 2;
}

// Is the courier inside this guard's cone right now (angle, range, walls)?
function isCourierInCone(guard, player, level) {
  var dist = distanceBetween(guard.x, guard.y, player.x, player.y);
  if (dist > guard.coneRange) return { inside: false, dist: dist };
  var toPlayer = Math.atan2(player.y - guard.y, player.x - guard.x);
  if (Math.abs(angleDifference(toPlayer, guard.angle)) > guard.coneHalf && dist > 34) {
    return { inside: false, dist: dist };
  }
  if (!hasLineOfSight(level, guard.x, guard.y, player.x, player.y)) {
    return { inside: false, dist: dist };
  }
  return { inside: true, dist: dist };
}
