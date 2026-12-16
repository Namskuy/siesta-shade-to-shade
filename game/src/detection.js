// detection.js — being seen is gradual, never instant. A grandmother who
// glimpses you in bright sun fills her meter fast; a shape in teal shade
// barely registers. Break line of sight and the meter drains — recovery
// is always possible. A near miss (meter high, then you escape) rings
// the village alarm: every cone widens and every patrol quickens.

function detectionFillRate(guard, dist, visibility, player) {
  var closeness = 1 - clampValue(dist / guard.coneRange, 0, 1);
  var rate = lerpValue(TUNING.detectionRiseFar, TUNING.detectionRiseNear, closeness * closeness);
  rate *= visibility;
  if (player.sneaking) rate *= 0.72;
  if (dist < 52) rate = Math.max(rate, 1.9);   // point blank is point blank
  return rate;
}

function guardAlertSymbol(guard) {
  if (guard.detection >= 0.98) return '!';
  if (guard.detection >= TUNING.suspiciousThreshold) return '?';
  if (guard.state === 'investigate') return '?';
  return '';
}

// Returns 'caught' when any grandmother is certain, else null. Events
// (near miss, first suspicion) are reported through the callbacks object.
function updateDetectionForAllGuards(guards, player, level, dt, events) {
  var visibility = courierVisibility(player, level);
  var caught = null;
  for (var i = 0; i < guards.length; i++) {
    var guard = guards[i];
    var seen = isCourierInCone(guard, player, level);
    if (seen.inside) {
      guard.detection = Math.min(1, guard.detection +
        detectionFillRate(guard, seen.dist, visibility, player) * dt);
      if (guard.detection >= TUNING.suspiciousThreshold && guard.state !== 'chase') {
        // She turns toward the shape she half-saw.
        var toPlayer = Math.atan2(player.y - guard.y, player.x - guard.x);
        guard.angle = turnTowardAngle(guard.angle, toPlayer, 1.9 * dt);
        if (!guard.wasSuspicious) { guard.wasSuspicious = true; events.onSuspicion(guard); }
      }
      if (guard.detection >= TUNING.nearMissThreshold) guard.nearMissArmed = true;
    } else {
      guard.detection = Math.max(0, guard.detection - TUNING.detectionFall * dt);
      if (guard.nearMissArmed && guard.detection < 0.18) {
        guard.nearMissArmed = false;
        events.onNearMiss(guard);       // she tells the street about you
      }
      if (guard.detection < 0.08) guard.wasSuspicious = false;
    }
    if (guard.detection >= 1) {
      guard.state = 'chase';
      caught = guard;
    }
  }
  return caught;
}

function highestDetection(guards) {
  var best = 0;
  for (var i = 0; i < guards.length; i++) best = Math.max(best, guards[i].detection);
  return best;
}
function anyGuardSuspicious(guards) {
  for (var i = 0; i < guards.length; i++) {
    if (guards[i].detection >= TUNING.suspiciousThreshold || guards[i].state === 'investigate') return true;
  }
  return false;
}
