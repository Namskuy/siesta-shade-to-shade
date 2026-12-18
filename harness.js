// Node harness: loads the real PRESSRUN logic (no DOM) and checks
// reachability, cone clipping, steam/roar masking, AI states, dog scent,
// decoy, gate/key, breaker, vent, ghost rank, patrol stability.
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path');
const srcDir = path.join(__dirname, 'game', 'src');
const code = ['levels.js', 'engine.js']
  .map(f => fs.readFileSync(path.join(srcDir, f), 'utf8')).join('\n') +
  '\n;module.exports = { game, loadLevel, LEVELS, castRay, lineOfSight,' +
  ' blockers, solidFeet, openValve, playerNoiseRadius, pressMasked,' +
  ' emitNoise, update, throwDecoy, inkSmoke, interact, ghostRank, seenBy };';
const m = { exports: {} };
vm.runInNewContext(code, { module: m, console, Math });
const G = m.exports;
let pass = 0, fail = 0;
const ok = (name, cond) => { cond ? pass++ : fail++;
  console.log((cond ? 'PASS ' : 'FAIL ') + name); };

// 1. every level reachable: start -> each plate -> exit (grid BFS, gate open)
for (let i = 0; i < G.LEVELS.length; i++) {
  G.loadLevel(i); G.game.gateOpen = true;
  const solids = G.solidFeet();
  const blocked = (x, y) => solids.some(s =>
    x > s.x - 14 && x < s.x + s.w + 14 && y > s.y - 14 && y < s.y + s.h + 14);
  const reach = (a, b) => {
    const key = (x, y) => x + ',' + y, seen = new Set([key(a[0], a[1])]);
    const q = [a];
    while (q.length) {
      const [x, y] = q.pop();
      if (Math.hypot(x - b[0], y - b[1]) < 46) return true;
      for (const [dx, dy] of [[24,0],[-24,0],[0,24],[0,-24]]) {
        const nx = x + dx, ny = y + dy;
        if (nx < 50 || ny < 125 || nx > 1230 || ny > 690) continue;
        if (blocked(nx, ny) || seen.has(key(nx, ny))) continue;
        seen.add(key(nx, ny)); q.push([nx, ny]);
      }
    }
    return false;
  };
  const def = G.LEVELS[i];
  ok(`L${i + 1} start->plates->exit reachable`,
     def.plates.every(pl => reach(def.start, pl)) && reach(def.start, def.exit));
}
ok('6 levels', G.LEVELS.length === 6);

// 2. cone ray clipped by cover prop
G.loadLevel(0);
const crate = G.blockers()[1];
const dThrough = G.castRay(crate.x - 220, crate.y + 30, 0, 600, G.blockers());
ok('ray east stops at crate cover', dThrough < 240);

// 3. steam slices LOS + masks footsteps
G.loadLevel(0);
const v = G.game.valves[0];
G.game.player.x = v.x + 130; G.game.player.y = v.y;
G.game.player.moving = true; G.game.player.sneaking = false;
const noiseBefore = G.playerNoiseRadius();
ok('valve opens', G.openValve(v) === true);
for (let i = 0; i < 30; i++) G.update(1 / 60, {});
ok('steam clouds exist', G.game.steam.length >= 5);
ok('steam masks footsteps (noise 0)', G.pressMasked() && G.playerNoiseRadius() === 0 &&
   noiseBefore > 100);
const c = G.game.steam[3];
ok('LOS through steam blocked',
   !G.lineOfSight(c.x - 220, c.y, c.x + 220, c.y, [], G.game.steam));

// 4. press roar masks noise
G.loadLevel(0);
G.game.player.moving = true; G.game.player.sneaking = false;
G.game.pressT = G.game.level.pressPeriod + 0.1;
G.update(1 / 60, {});
ok('press roar active + masks steps', G.game.roaring && G.playerNoiseRadius() === 0);

// 5. AI: noise -> suspicious; cone fills detection; hidden drains
G.loadLevel(0);
const g0 = G.game.guards[0];
G.emitNoise(g0.x + 70, g0.y, 220, 'clink');
ok('noise makes guard suspicious', g0.state === 'suspicious');
G.loadLevel(0);
G.game.player.x = 400; G.game.player.y = 620;
G.game.guards[0].x = 620; G.game.guards[0].y = 620; G.game.guards[0].face = Math.PI;
G.game.guards[0].path = [[620, 620]];
let detPeak = 0;
for (let i = 0; i < 110; i++) { G.update(1 / 60, {});
  detPeak = Math.max(detPeak, G.game.guards[0].detect); }
ok('standing in cone raises detection', detPeak > 0.35);
G.game.player.x = 110; G.game.player.y = 640;
const peak = G.game.guards[0].detect;
for (let i = 0; i < 300; i++) G.update(1 / 60, {});
ok('detection drains when hidden (recoverable)', G.game.guards[0].detect < peak);

// 6. dog scent through cover + bark alerts guard; steam breaks scent
G.loadLevel(1);
const dog = G.game.dogs[0];
dog.x = 800; dog.y = 500;
G.game.player.x = 700; G.game.player.y = 500; G.game.player.sneaking = false;
for (let i = 0; i < 42; i++) G.update(1 / 60, {});
ok('dog scents player + tracks/barks', dog.scent > 0.4);
G.inkSmoke();
ok('ink smoke breaks scent + spends charge', dog.scent === 0 && G.game.inks === 1);

// 7. decoy throw spends + lands with clink noise
G.loadLevel(0);
const before = G.game.decoys;
G.throwDecoy(G.game.player.x + 180, G.game.player.y - 60);
for (let i = 0; i < 70; i++) G.update(1 / 60, {});
ok('decoy thrown and spent', G.game.decoys === before - 1 && !G.game.decoyFly);

// 8. gate locked without key, opens with key (L5)
G.loadLevel(4);
G.game.player.x = 560; G.game.player.y = 450;
ok('gate locked without key', G.interact() === 'locked' && !G.game.gateOpen);
G.game.hasKey = true;
ok('gate opens with master key', G.interact() === 'gate' && G.game.gateOpen);

// 9. breaker dims lights; vent teleports (L4)
G.loadLevel(3);
G.game.player.x = 1110; G.game.player.y = 640;
ok('breaker kills lights', G.interact() === 'breaker' && G.game.lightsOff > 0);
G.game.player.x = 170; G.game.player.y = 640;
ok('vent slips across hall', G.interact() === 'vent' && G.game.player.x > 1000);

// 10. ghost rank
G.loadLevel(0); G.game.alarms = 0; G.game.time = 80;
ok('clean fast run = GHOST 3 stars', G.ghostRank().rank === 'GHOST' && G.ghostRank().stars === 3);
G.game.alarms = 4;
ok('many alarms drop rank', G.ghostRank().stars === 1);

// 11. 30s patrol sim x6, finite + no NaN detection
let finite = true;
for (let i = 0; i < 6; i++) {
  G.loadLevel(i);
  for (let s = 0; s < 1800; s++) G.update(1 / 60, {});
  for (const e of [...G.game.guards, ...G.game.dogs])
    if (!isFinite(e.x) || !isFinite(e.y)) finite = false;
  if (!isFinite(G.game.detection)) finite = false;
}
ok('30s patrol sim x6 levels finite', finite);

console.log(`\n${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
