// guards.js — the grandmothers. Each patrols a fixed, learnable route,
// pauses at the ends to scan her street, investigates noises (gravel
// footsteps, a woken cat, a thrown olive), and only chases once she is
// sure. Village alarm makes every grandmother faster with a wider cone.

function createGrandmother(spec, index) {
  var first = spec.route[0], second = spec.route[1] || spec.route[0];
  return {
    x: first[0], y: first[1], index: index,
    angle: Math.atan2(second[1] - first[1], second[0] - first[0]),
    route: spec.route, waypoint: 1 % spec.route.length, direction: 1,
    pauseSeconds: spec.pause, pauseTimer: 0, scanPhase: index * 1.7,
    dress: spec.dress, state: 'patrol',          // patrol | pause | investigate | chase | return
    detection: 0, wasSuspicious: false, nearMissArmed: false,
    investigateX: 0, investigateY: 0, lookTimer: 0,
    coneRange: TUNING.coneRange, coneHalf: TUNING.coneHalfAngle,
    stepTimer: 0, walkPhase: index * 2.3, speedNow: 0
  };
}

function createAllGrandmothers(level) {
  var guards = [];
  for (var i = 0; i < level.guards.length; i++) guards.push(createGrandmother(level.guards[i], i));
  return guards;
}

function applyVillageAlarmToGuards(guards, alarmLevel) {
  for (var i = 0; i < guards.length; i++) {
    guards[i].coneRange = TUNING.coneRange + alarmLevel * 16;
    guards[i].coneHalf = TUNING.coneHalfAngle + alarmLevel * 0.045;
  }
}

function sendGuardToInvestigate(guard, x, y) {
  if (guard.state === 'chase') return;
  guard.state = 'investigate';
  guard.investigateX = x; guard.investigateY = y; guard.lookTimer = 0;
}

function moveGuardToward(guard, tx, ty, speed, dt, level) {
  var dist = distanceBetween(guard.x, guard.y, tx, ty);
  if (dist < 4) { guard.speedNow = 0; return true; }
  var targetAngle = Math.atan2(ty - guard.y, tx - guard.x);
  guard.angle = turnTowardAngle(guard.angle, targetAngle, TUNING.guardTurnRate * dt);
  var step = Math.min(dist, speed * dt);
  var nx = guard.x + Math.cos(targetAngle) * step;
  var ny = guard.y + Math.sin(targetAngle) * step;
  if (!circleHitsAnyWall(nx, guard.y, TUNING.guardRadius, level)) guard.x = nx;
  if (!circleHitsAnyWall(guard.x, ny, TUNING.guardRadius, level)) guard.y = ny;
  guard.speedNow = speed;
  guard.walkPhase += dt * speed * 0.09;
  guard.stepTimer -= dt;
  if (guard.stepTimer <= 0) {
    guard.stepTimer = 0.42;
    playFootstep(surfaceKindAt(level, guard.x, guard.y), 0.35);
  }
  return distanceBetween(guard.x, guard.y, tx, ty) < 8;
}

function circleHitsAnyWall(x, y, radius, level) {
  if (x < STREET.x + radius || x > STREET.x + STREET.w - radius ||
      y < STREET.y + radius || y > STREET.y + STREET.h - radius) return true;
  for (var i = 0; i < level.houses.length; i++) {
    if (circleHitsRect(x, y, radius, level.houses[i])) return true;
  }
  if (level.fountain && distanceBetween(x, y, level.fountain.x, level.fountain.y) < level.fountain.r + radius - 6) return true;
  return false;
}

function updateGrandmotherPatrol(guard, dt, level, alarmLevel) {
  var speedBoost = 1 + alarmLevel * 0.09;
  if (guard.state === 'pause') {
    guard.speedNow = 0;
    guard.pauseTimer -= dt;
    guard.scanPhase += dt;
    // She sweeps her gaze across the street while she pauses: the cone
    // swings, so timing a crossing behind her back is a learnable skill.
    guard.angle += Math.sin(guard.scanPhase * 1.6) * 0.55 * dt;
    if (guard.pauseTimer <= 0) guard.state = 'patrol';
    return;
  }
  if (guard.state === 'investigate') {
    var arrived = moveGuardToward(guard, guard.investigateX, guard.investigateY,
      TUNING.guardInvestigateSpeed * speedBoost, dt, level);
    if (arrived) {
      guard.lookTimer += dt;
      guard.angle += Math.sin(guard.lookTimer * 2.4) * 1.1 * dt;
      if (guard.lookTimer > 1.6) guard.state = 'return';
    }
    return;
  }
  if (guard.state === 'return') {
    var home = guard.route[guard.waypoint];
    if (moveGuardToward(guard, home[0], home[1], TUNING.guardPatrolSpeed * speedBoost, dt, level)) {
      guard.state = 'patrol';
    }
    return;
  }
  // Plain patrol: walk the route, ping-pong at the ends, pause and scan.
  var target = guard.route[guard.waypoint];
  if (moveGuardToward(guard, target[0], target[1], TUNING.guardPatrolSpeed * speedBoost, dt, level)) {
    var next = guard.waypoint + guard.direction;
    if (next >= guard.route.length || next < 0) {
      guard.direction *= -1;
      next = guard.waypoint + guard.direction;
      guard.state = 'pause';
      guard.pauseTimer = guard.pauseSeconds;
    }
    guard.waypoint = clampValue(next, 0, guard.route.length - 1);
  }
}

function updateGrandmotherChase(guard, player, dt, level) {
  moveGuardToward(guard, player.x, player.y, TUNING.guardChaseSpeed, dt, level);
}
