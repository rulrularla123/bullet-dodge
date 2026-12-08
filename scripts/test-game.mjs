import fs from 'node:fs';
import zlib from 'node:zlib';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
const source = fs.readFileSync(fileURLToPath(new URL('../game.js', import.meta.url)), 'utf8');
const transforms = [];
const imageDraws = [];
const rectDraws = [];
const paintOrder = [];
const draw = new Proxy({}, { get: (_, key) => (...args) => { if (key === 'scale') transforms.push(args); if (key === 'drawImage') {imageDraws.push(args);paintOrder.push({kind:'image',args});} if(key==='lineTo'&&args[0]===2200)paintOrder.push({kind:'ray-end',args}); if(key==='fillRect') rectDraws.push(args); } });
const nodes = new Map();
const document = {
  hidden: false, addEventListener() {}, createElement: () => ({ getContext: () => draw }),
  getElementById(id) {
    if (!nodes.has(id)) nodes.set(id, { style: {}, classList: { add() {}, remove() {}, toggle() {} },
      addEventListener() {}, clientWidth: 1300, clientHeight: 800, getContext: () => draw, textContent: '', innerHTML: '' });
    return nodes.get(id);
  }
};
class Image {
  set src(value) { this._src = value; queueMicrotask(() => this.onload?.()); }
  get src() { return this._src; }
}
const windowListeners = new Map();
const window = { location: { search: '' }, addEventListener(name,handler) {windowListeners.set(name,handler);} };
const context = vm.createContext({ window, document, Image, console, URLSearchParams,
  requestAnimationFrame() {}, setTimeout, clearTimeout });
vm.runInContext(fs.readFileSync(fileURLToPath(new URL('../error-hands.js',import.meta.url)),'utf8'),context);
vm.runInContext(fs.readFileSync(fileURLToPath(new URL('../error-phase3.js',import.meta.url)),'utf8'),context);
vm.runInContext(source, context);
await new Promise(resolve => setTimeout(resolve, 0));
const g = window.__GAME_DEBUG__, s = g.state;
const configuredSupplyDropChance=g.CONFIG.SUPPLY_DROP_CHANCE;
function fresh() {
  g.resetGame(); g.CONFIG.SUPPLY_DROP_CHANCE=0; s.phase = 'TEST'; s.player.fireCooldown = 1e6;
  s.player.invulnTimer = 1e6; s.meteorSpawnTimer = 1e6;
}
function tick(seconds, fps = 60) { for (let i = 0; i < seconds * fps; i++) g.updateGame(1 / fps); }
function finishErrorHandsForTest() {
 const b=s.boss;if(!b?.errorP3)g.enterErrorPhase3(b);
 b.errorP3.age=6;
 for(const h of b.errorP3.hands)g.errorPhase3.hit(b.errorP3,h,h.maxHp);
 g.updateErrorPhase3(b,0.01);g.updateErrorPhase3(b,1.9);
}
const results = [];
function test(name, callback) { callback(); results.push(name); console.log(`PASS ${name}`); }
test('Lethal projectile triggers Tier 6 suicide, while other tiers die normally', () => {
 for (const tier of [5, 6, 7]) {
  fresh(); const e = g.spawnWaveEnemy(tier, { enemyIdx: 2 });
  e.x = e.homeX; e.entering = false;
  s.playerBullets.push({ x: e.x, y: e.y, vx: 0, vy: 0, radius: 6, damage: e.hp + 1 });
  g.updatePlayerBullets(0);
  if (tier === 6) {
   assert.equal(e.specialState, 'SUICIDE_APPROACH'); assert.ok(s.enemies.includes(e));
  } else assert.ok(!s.enemies.includes(e));
 }
});
for (const fps of [30, 60]) {
 test(`Tier 6 random salvo threatens stationary player; four unique targets (${fps}fps)`, () => {
  fresh(); g.startTierBoss(6); const b = s.boss;
  b.entering = false; b.x = b.homeX; b.missileStateTimer = 100;
  s.player.invulnTimer = 0; s.player.hp = s.player.maxHp = 50;
  for (let j = 0; j < 20; j++) {
    g.prepareTier6SalvoTargets(b);
    assert.equal(b.salvoTargets.length, 4);
    assert.ok(Math.hypot(b.salvoTargets[0].x - s.player.x, b.salvoTargets[0].y - s.player.y) < 30);
    assert.equal(new Set(b.salvoTargets.map(p => `${p.x},${p.y}`)).size, 4);
  }
  for (let i = 0; i < 4; i++) g.fireSingleTier6WingMissile(b, i);
  assert.equal(s.missiles.length, 4); assert.equal(s.missiles[0].speed, 875);
  const muzzles = g.getWorldMuzzles(b.x, b.y, b.spec, false, b.scale);
  s.missiles.forEach((m, i) => {
    assert.equal(m.x, muzzles[i].x); assert.equal(m.y, muzzles[i].y);
    assert.equal(m.blastRadius, 112); assert.ok(m.flightRemaining > 0.5);
  });
  tick(2, fps); assert.ok(s.player.hp < 50); assert.ok(s.player.hp >= 48);
 });
 test(`Tier 6 death approach, immediate explosion and single score (${fps}fps)`, () => {
  for (let stage = 1; stage <= 4; stage++) {
    fresh(); const e = g.spawnWaveEnemy(6, { enemyIdx: stage });
    e.entering = false; e.x = 950; e.hp = 0;
    const score = s.score; g.beginEnemySuicide(e); g.beginEnemySuicide(e);
    assert.equal(s.score - score, 600 + stage * 25);
    assert.equal(e.blastRadius, [72, 88, 104, 120][stage - 1]);
    let armed = false;
    for (let i = 0; i < 5 * fps && s.enemies.includes(e); i++) {
      g.updateGame(1 / fps); if (e.specialState === 'SUICIDE_APPROACH') armed = true;
    }
    assert.ok(armed); assert.ok(!s.enemies.includes(e));
    assert.equal(s.score - score, 600 + stage * 25);
  }
 });
 test(`Tier 7 summons cap at six; vacancies replenish (${fps}fps)`, () => {
  fresh(); g.startTierBoss(7); s.boss.entering = false; s.boss.x = s.boss.homeX;
  tick(18, fps); assert.equal(s.enemies.length, 6);
  assert.ok(s.enemies.every(e => e.tier === 7 && e.enemyIdx === 3 && e.summonedBy === s.boss.id));
  assert.ok(s.lasers.filter(b => b.followEnemyId).length <= 2);
  s.enemies.pop(); tick(3, fps); assert.equal(s.enemies.length, 6);
  g.handleBossDefeated(); assert.equal(s.enemies.length, 0);
  assert.equal(s.lasers.filter(b => b.followEnemyId).length, 0);
 });
 test(`Tier 8 stages 1-4 fly through then settle without cloning (${fps}fps)`, () => {
  for (let stage = 1; stage <= 4; stage++) {
    fresh(); const e = g.spawnWaveEnemy(8, { enemyIdx: stage });
    assert.equal(e.specialState, 'FLYBY_WARN');
    tick(7, fps);
    assert.equal(s.enemies.length, 1); assert.equal(s.enemies[0], e);
    assert.equal(e.specialState, 'NORMAL'); assert.equal(e.exemptFromRightThird, false);
    assert.ok(g.getRotatedBounds(e.x, e.y, e.spec, false, e.scale).left >= 856);
  }
 });
}
test('Tier 5 traverses left wall then reappears beyond right wall', () => {
 fresh(); const e = g.spawnWaveEnemy(5, { enemyIdx: 3 }); e.x = e.homeX; e.entering = false;
 g.startEnemyDash(e); assert.equal(e.specialState, 'DASH_WARN');
 assert.equal(Math.round(Math.hypot(e.specialVx, e.specialVy)), 540);
 const y = e.y; let leftExit = false, rightEntry = false;
 for (let i = 0; i < 360; i++) {
  const oldX = e.x; g.updateGame(1 / 60);
  if (e.specialState === 'DASH') { assert.equal(e.y, y); assert.ok(e.x <= oldX); }
  if (e.specialState === 'RETURN' && e.x <= -65) leftExit = true;
  if (leftExit && e.x > g.CONFIG.CANVAS_WIDTH) rightEntry = true;
 }
 assert.ok(leftExit && rightEntry); assert.equal(e.specialState, 'NORMAL');
 assert.equal(e.exemptFromRightThird, false); assert.equal(e.returnPrepared, false);
});
test('Suicide detonates on the exact arrival update without an arming wait', () => {
 fresh(); const e = g.spawnWaveEnemy(6, { enemyIdx: 4 }); g.beginEnemySuicide(e);
 e.x = e.targetX - 4; e.y = e.targetY;
 g.updateEnemySpecial(e, 1 / 60);
 assert.ok(!s.enemies.includes(e)); assert.equal(s.explosions.length, 1);
 assert.equal(s.explosions[0].radius, 120);
});
test('Small lasers stay attached, capped at two, disappear with owner', () => {
 fresh();
 const enemies = [3,4,3].map(enemyIdx => g.spawnWaveEnemy(7, { enemyIdx }));
 for (const e of enemies) { e.x = e.homeX; e.entering = false; }
 for (const e of enemies) g.fireSmallEnemyLaser(e);
 assert.equal(s.lasers.length, 2); assert.ok(s.lasers.every(b => b.damage === 1));
 assert.ok(g.getLaserStageThicknessPx(s.lasers[0], 3) < 12);
 s.enemies = []; tick(0.1); assert.equal(s.lasers.length, 0);
});
test('Wave transition cancels suicide rather than detonating', () => {
 fresh(); const e = g.spawnWaveEnemy(6, { enemyIdx: 4 }); g.beginEnemySuicide(e);
 g.startTierBoss(6); assert.ok(!s.enemies.includes(e)); assert.equal(s.explosions.length, 0);
});
test('Laser texture mirrored horizontally without changing world ray', () => {
 fresh(); const e = g.spawnWaveEnemy(7, { enemyIdx: 3 }); g.fireSmallEnemyLaser(e);
 const beam = s.lasers[0], angle = beam.angle; transforms.length = 0;
 g.renderLaserBeam(beam);
 assert.ok(transforms.some(([x,y]) => x === -1 && y === 1)); assert.equal(beam.angle, angle);
});
test('Pause and rewards freeze special states; restart clears everything', () => {
 fresh(); const e = g.spawnWaveEnemy(8); const timer = e.specialTimer;
 s.mode = 'REWARD'; tick(2); assert.equal(e.specialTimer, timer);
 g.resetGame(); assert.equal(s.enemies.length, 0); assert.equal(s.lasers.length, 0);
});
test('Standard bosses heal +1 HP while Fleet (Tier 8/11), Error (Tier 12), Singularity (Tier 13), and Chronos (Tier 14) bosses heal +2 HP without increasing max', () => {
 for (let tier = 1; tier <= 8; tier++) {
  fresh(); s.player.hp = 2;
  g.startTierBoss(tier); const defeated=s.boss; g.handleBossDefeated();
  const expectedHp = tier === 8 ? 4 : 3;
  assert.equal(s.player.hp, expectedHp); assert.equal(s.player.maxHp, 5);
  if(s.boss===defeated) g.handleBossDefeated(); assert.equal(s.player.hp, expectedHp);
 }
 for (const [t, flag] of [[12, 'errorP3Complete'], [13, 'tier13P3Complete'], [14, 'tier14P3Complete']]) {
  fresh(); s.player.hp = 2;
  g.startTierBoss(t); s.boss[flag] = true; g.handleBossDefeated();
  assert.equal(s.player.hp, 4); assert.equal(s.player.maxHp, 5);
 }
 for (const start of [g.startShadowBoss, g.startRevealedFinalBoss]) {
  fresh(); s.player.hp = 2; start(); g.handleBossDefeated();
  assert.equal(s.player.hp, 3); assert.equal(s.player.maxHp, 5);
 }
 fresh(); g.startTierBoss(1); g.handleBossDefeated();
 assert.equal(s.player.hp, 5); assert.equal(s.player.maxHp, 5);
});
test('Vitality reward adds one max HP and one current HP; boss heal remains separate', () => {
 fresh(); s.player.hp = 2; g.startTierBoss(2); g.handleBossDefeated();
 assert.equal(s.player.hp, 3); assert.equal(s.mode, 'REWARD');
 assert.match(nodes.get('reward-stat-vitality').textContent, /3\/5.*4\/6/);
 g.applyRewardChoice('vitality');
 assert.equal(s.player.hp, 4); assert.equal(s.player.maxHp, 6);
 g.applyRewardChoice('vitality'); assert.equal(s.player.maxHp, 6);
});
for (const fps of [30,60]) {
 test(`Final boss descends firing four synchronized rainbow beams from the selected ports (${fps}fps)`, () => {
  fresh(); g.startRevealedFinalBoss(); const boss = s.boss;
  boss.entering = false; boss.revealTimer = 0;
  const ports = boss.spec.muzzles;
  assert.equal(ports.length, 4);
  assert.equal(JSON.stringify(ports.map(p => [p.x,p.y])), JSON.stringify([[59.5,29],[43.5,12],[26.5,12],[10.5,29]]));
  const sweep = g.startFinalSweep(boss);
  let fired = false, minTip = Infinity, maxBottom = 0, firstFiringY;
  for (let i = 0; i < 15 * fps; i++) {
   const oldY = boss.y; g.updateGame(1 / fps);
   assert.ok(Math.abs(boss.y - oldY) <= 180 / fps + 0.01, 'No boss teleport');
   const beams = s.lasers.filter(b => sweep.beamIds.includes(b.id));
   if (beams.length) {
    assert.equal(beams.length, 4);
    assert.equal(new Set(beams.map(b => b.color)).size, 4);
    assert.equal(new Set(beams.map(b => b.stage)).size, 1, 'Charge and fire together');
    const muzzles = g.getWorldMuzzles(boss.x, boss.y, boss.spec, false, boss.scale);
    beams.forEach((beam,index) => {
     assert.equal(beam.kind, 'FINAL_VOLLEY');
     assert.equal(beam.followBossMuzzleIndex, index);
     assert.ok(Math.abs(beam.ox - muzzles[index].x) < 0.001);
     assert.ok(Math.abs(beam.oy - muzzles[index].y) < 0.001);
     minTip = Math.min(minTip, beam.ox - beam.length);
     maxBottom = Math.max(maxBottom, beam.oy + g.getLaserStageThicknessPx(beam, 3) / 2);
     assert.ok(Math.abs(beam.ox - beam.length + 16) < 0.001, 'Every ray covers the left screen edge with 16px overscan');
     assert.equal(g.getLaserStageThicknessPx(beam, 3), 24, 'Basic width, no big laser');
     if (beam.stage === 3) {
      fired = true; firstFiringY ??= boss.y;
      assert.ok(boss.y >= firstFiringY);
      assert.equal(g.checkLaserHitsPlayer(beam, { x: 65, y: beam.oy, hitboxRadius: 8 }), true);
      assert.equal(g.checkLaserHitsPlayer(beam, { x: 500, y: beam.oy, hitboxRadius: 8 }), true);
      assert.equal(g.checkLaserHitsPlayer(beam, { x: 500, y: 680, hitboxRadius: 8 }), false);
     }
    });
   }
   if (fired && !boss.finalSweep) break;
  }
  assert.ok(fired); assert.ok(Math.abs(minTip + 16) < 0.001); assert.ok(maxBottom < 550);
  assert.equal(boss.finalSweep, null); assert.equal(boss.y, boss.homeY);
 });
 test(`Final escorts only shoot lasers and wander independently (${fps}fps)`, () => {
  fresh(); g.startRevealedFinalBoss(); s.boss.entering = false; s.boss.revealTimer = 0;
  s.boss.bulletTimer = s.boss.normalLaserTimer = s.boss.overdriveTimer = 1e6;
  const ranges = s.escorts.map(() => ({ min: Infinity, max: -Infinity }));
  for (const e of s.escorts) { e.laserCooldown = 0.1; g.fireEscortMinionPattern(e); }
  for (let i = 0; i < 20 * fps; i++) {
   g.updateGame(1 / fps);
   s.escorts.forEach((e,j) => {
    ranges[j].min = Math.min(ranges[j].min, e.y); ranges[j].max = Math.max(ranges[j].max, e.y);
    assert.ok(e.invulnerable);
   });
   assert.equal(s.enemyBullets.length, 0);
  }
  assert.ok(ranges.every(r => r.max - r.min > 150));
  assert.ok(Object.values(s.telemetry.escortLasersByIdx).every(n => n > 0));
  g.handleBossDefeated(); assert.equal(s.lasers.length, 0); assert.equal(s.escorts.length, 0);
 });
}
test('Tier 5 boss dash fires rapid 1-per-side perpendicular bullets in both Phase 1 and Phase 2', () => {
 fresh(); g.startTierBoss(5); const b = s.boss;
 b.entering = false; b.dashState = 'DASH'; b.x = 700; b.y = b.dashY = 350;
 b.dashSideShotTimer = 0; g.updateGame(1 / 60);
 assert.equal(s.enemyBullets.length, 2);
 assert.equal(s.enemyBullets.filter(eb => eb.vy > 0 && Math.abs(eb.vx) < 1e-4).length, 1);
 assert.equal(s.enemyBullets.filter(eb => eb.vy < 0 && Math.abs(eb.vx) < 1e-4).length, 1);
 assert.ok(Math.abs(b.dashSideShotTimer - (g.CONFIG.TIER5_DASH_SIDE_INTERVAL - 1 / 60)) < 1e-6);
 // Stepping through 0.45s of dash produces multiple rapid single-per-side volleys
 for (let i = 0; i < 27; i++) g.updateGame(1 / 60);
 assert.ok(s.enemyBullets.length >= 10 && s.enemyBullets.length % 2 === 0);
});


for (const fps of [30, 60]) {
 test(`Final body mixes bullets and one sustained sweeping primary laser before overdrive (${fps}fps)`, () => {
  fresh(); g.startRevealedFinalBoss(); const b = s.boss; b.entering = false;
  let bullets = false, primary = false, overdrive = false;
  const angles = new Map();
  for (let i = 0; i < 12 * fps; i++) {
   g.updateGame(1 / fps);
   bullets ||= s.enemyBullets.length > 0;
   const beams = s.lasers.filter(x => x.kind === 'FINAL_PRIMARY');
   if (beams.length) {
    primary = true; assert.equal(beams.length, 1);
    assert.equal(beams[0].stage3Time, 2.4);
    assert.ok(Math.abs(beams[0].angle - Math.PI) <= 0.27);
    assert.ok(beams.every(x => x.stage1Time + x.stage2Time >= 1.2));
    assert.ok(beams.every(x => Math.cos(x.angle) < 0));
    const beam = beams[0];
    if (angles.has(beam.id)) assert.ok(Math.abs(Math.abs(beam.angle - angles.get(beam.id)) - 0.14 / fps) < 1e-6, 'Steady sweep without angular jumps');
    angles.set(beam.id, beam.angle);
   }
   if (b.finalSweep) {
    overdrive = true;
    assert.equal(beams.length, 0, 'Do not overlap primary lasers with overdrive');
   }
  }
  assert.ok(bullets && primary && overdrive);
 });
 test(`Final overdrive alternates directions with a harmless warning and direction-specific escape lane (${fps}fps)`, () => {
  fresh(); g.startRevealedFinalBoss(); const b = s.boss; b.entering = false;
  for (let pass = 0; pass < 2; pass++) {
   const sweep = g.startFinalSweep(b);
   assert.ok(pass === 0 ? sweep.endY > sweep.startY : sweep.endY < sweep.startY);
   if (pass === 1) {
    const bounds = g.getRotatedBounds(b.homeX, sweep.startY, b.spec, false, b.scale);
    assert.ok(Math.abs(bounds.bottom - g.CONFIG.CANVAS_HEIGHT) < 0.001, 'Start flush with bottom edge');
   }
   let warned = 0, fired = false, lastY;
   for (let i = 0; i < 18 * fps; i++) {
    g.updateGame(1 / fps);
    if (sweep.phase === 'WARNING') { warned += 1 / fps; assert.equal(sweep.beamIds.length, 0); }
    if (sweep.activeElapsed > 0 && sweep.phase === 'FIRING') {
     fired = true;
     if (lastY !== undefined) assert.ok(pass === 0 ? b.y >= lastY : b.y <= lastY);
     lastY = b.y;
     const beams = s.lasers.filter(x => sweep.beamIds.includes(x.id));
     assert.ok(beams.every(x => !g.checkLaserHitsPlayer(x, {x:200,y:pass === 0 ? 680 : g.CONFIG.CANVAS_HEIGHT / 4,hitboxRadius:8.5})));
     if (pass === 1) assert.ok(beams.every(x => x.oy - g.getLaserStageThicknessPx(x, 3) / 2 > g.CONFIG.CANVAS_HEIGHT / 4));
    }
    if (!b.finalSweep) break;
   }
   assert.ok(warned >= 1 && fired); assert.equal(b.finalSweep, null);
  }
 });
}

for (const fps of [30, 60]) {
 test(`Final escort stays still throughout laser charge and fire, deals one damage, then resumes (${fps}fps)`, () => {
  fresh(); g.startRevealedFinalBoss(); const boss = s.boss; boss.entering = false;
  boss.bulletTimer = boss.normalLaserTimer = boss.overdriveTimer = 1e6;
  const escort = s.escorts[0]; s.escorts = [escort];
  escort.x = 1050; escort.y = 350; escort.laserCooldown = 1e6;
  escort.freeTargetX = 1180; escort.freeTargetY = 550; escort.freeTargetTimer = 10;
  const beam = g.spawnEscortLaser(escort); const stages = new Set();
  assert.equal(beam.damage, 1);
  while (s.lasers.includes(beam)) {
   stages.add(beam.stage); g.updateGame(1 / fps);
   assert.equal(escort.x, 1050); assert.equal(escort.y, 350);
   if (beam.stage === 3 && !beam.checkedDamage) {
    s.player.x = 250; s.player.y = beam.oy; s.player.invulnTimer = 0;
    const hp = s.player.hp; g.updateGame(1 / fps);
    assert.equal(s.player.hp, hp - 1); beam.checkedDamage = true;
   }
  }
  assert.equal(stages.size, 3); assert.ok(beam.checkedDamage);
  g.updateGame(1 / fps);
  assert.ok(escort.x !== 1050 || escort.y !== 350, 'Movement resumes after laser expires');
 });
}

test('All 8 weapon forms (Lv0..Lv7) match sketch compositions, parallel twin diagonals, EnergyBolt, and piercing EnergyWave', () => {
 fresh(); s.player.weaponLevel = 0; g.firePlayerWeapon(s.player);
 assert.equal(s.playerBullets.length, 1);
 assert.ok(!s.playerBullets[0].piercing && s.playerBullets[0].path === 'bullets/Colors/Cyan/Needle.png');

 fresh(); s.player.weaponLevel = 1; g.firePlayerWeapon(s.player);
 assert.equal(s.playerBullets.length, 2);
 assert.ok(s.playerBullets.every(b => !b.piercing && b.path === 'bullets/Colors/Cyan/Needle.png' && b.vy === 0));
 assert.notEqual(s.playerBullets[0].y, s.playerBullets[1].y);

 fresh(); s.player.weaponLevel = 2; g.firePlayerWeapon(s.player);
 assert.equal(s.playerBullets.length, 1);
 assert.equal(s.playerBullets[0].path, 'bullets/Player_Energy_Bolt_Sheet.png');
 assert.equal(s.playerBullets[0].frameCount, 6);
 assert.equal(s.playerBullets[0].piercing, false);

 fresh(); s.player.weaponLevel = 3; g.firePlayerWeapon(s.player);
 assert.equal(s.playerBullets.length, 5);
 const lv3Bolts = s.playerBullets.filter(b => b.path === 'bullets/Player_Energy_Bolt_Sheet.png');
 const lv3Needles = s.playerBullets.filter(b => b.path === 'bullets/Colors/Cyan/Needle.png');
 assert.equal(lv3Bolts.length, 1);
 assert.equal(lv3Needles.length, 4);
 const upPair3 = lv3Needles.filter(b => b.vy < 0);
 const dnPair3 = lv3Needles.filter(b => b.vy > 0);
 assert.equal(upPair3.length, 2); assert.equal(dnPair3.length, 2);
 assert.equal(upPair3[0].vx, upPair3[1].vx); assert.equal(upPair3[0].vy, upPair3[1].vy);
 assert.notEqual(upPair3[0].y, upPair3[1].y);

 fresh(); s.player.weaponLevel = 4; g.firePlayerWeapon(s.player);
 assert.equal(s.playerBullets.length, 1);
 assert.equal(s.playerBullets[0].path, 'bullets/Player_Energy_Wave_Sheet.png');
 assert.equal(s.playerBullets[0].frameCount, 6);
 assert.equal(s.playerBullets[0].piercing, true);

 fresh(); s.player.weaponLevel = 5; g.firePlayerWeapon(s.player);
 assert.equal(s.playerBullets.length, 5);
 assert.equal(s.playerBullets.filter(b => b.path === 'bullets/Player_Energy_Wave_Sheet.png' && b.piercing).length, 1);
 assert.equal(s.playerBullets.filter(b => b.path === 'bullets/Colors/Cyan/Needle.png' && !b.piercing).length, 4);

 fresh(); s.player.weaponLevel = 6; g.firePlayerWeapon(s.player);
 assert.equal(s.playerBullets.length, 3);
 assert.equal(s.playerBullets.filter(b => b.path === 'bullets/Player_Energy_Wave_Sheet.png' && b.piercing && b.vy === 0).length, 1);
 const lv6Bolts = s.playerBullets.filter(b => b.path === 'bullets/Player_Energy_Bolt_Sheet.png' && !b.piercing);
 assert.equal(lv6Bolts.length, 2);
 assert.ok(lv6Bolts.some(b => b.vy < 0) && lv6Bolts.some(b => b.vy > 0));

 fresh(); s.player.weaponLevel = 7; g.firePlayerWeapon(s.player);
 assert.equal(s.playerBullets.length, 3);
 assert.ok(s.playerBullets.every(b => b.path === 'bullets/Player_Energy_Wave_Sheet.png' && b.piercing));
 assert.ok(s.playerBullets[0].vy < 0 && s.playerBullets[1].vy === 0 && s.playerBullets[2].vy > 0);
 assert.equal(s.playerBullets[0].vx, s.playerBullets[2].vx);
});
test('One EnergyWave passes through successive enemies and damages each only once', () => {
 fresh(); s.player.weaponLevel = 4; g.firePlayerWeapon(s.player);
 const shot = s.playerBullets[0]; shot.vx = shot.vy = 0;
 const a = g.spawnWaveEnemy(3, { enemyIdx: 2 }), b = g.spawnWaveEnemy(3, { enemyIdx: 2 });
 a.x = 950; b.x = 1100; a.y = b.y = 350; a.hp = b.hp = 1000;
 for (const target of [a, b]) {
  const box = g.getRotatedBounds(target.x, target.y, target.spec, false, target.scale);
  shot.x = (box.left + box.right) / 2; shot.y = (box.top + box.bottom) / 2;
  g.updatePlayerBullets(0); g.updatePlayerBullets(0);
  assert.equal(target.hp, 1000 - shot.damage); assert.ok(s.playerBullets.includes(shot));
 }
 assert.equal(shot.hitTargets.size, 2);
 shot.x = 1400; g.updatePlayerBullets(0); assert.equal(s.playerBullets.length, 0);
});
test('Piercing EnergyWave hits a boss once and passes through invulnerable escorts without damaging them', () => {
 fresh(); g.startRevealedFinalBoss(); const boss = s.boss; boss.entering = false;
 s.player.weaponLevel = 4; g.firePlayerWeapon(s.player); const shot = s.playerBullets[0]; shot.vx = shot.vy = 0;
 const escort = s.escorts[0];
 for (const target of [escort, boss]) {
  const box = g.getRotatedBounds(target.x, target.y, target.spec, false, target.scale);
  shot.x = (box.left + box.right) / 2; shot.y = (box.top + box.bottom) / 2;
  const hp = target.hp;
  g.updatePlayerBullets(0); g.updatePlayerBullets(0);
  assert.equal(target.hp, target === boss ? hp - shot.damage : hp);
  assert.ok(s.playerBullets.includes(shot));
 }
});

test('Waves allow twice the former population and stop at the new cap', () => {
 for (const tier of [1, 3, 6, 8]) {
  fresh(); s.phase = 'WAVE'; s.currentTier = tier;
  const cap = 2 * (3 + Math.floor(tier / 3));
  for (let i = 0; i < cap - 1; i++) g.spawnWaveEnemy(tier);
  s.enemySpawnTimer = 0; g.updateGame(0);
  assert.equal(s.enemies.length, cap);
  s.enemySpawnTimer = 0; g.updateGame(0);
  assert.equal(s.enemies.length, cap);
 }
});
test('Wave spawn interval is halved while retaining the tier speed and random spread', () => {
 for (const tier of [1, 3, 6, 8]) {
  fresh(); s.phase = 'WAVE'; s.currentTier = tier; s.enemySpawnTimer = 0;
  g.updateGame(0);
  const base = (1.65 - tier * 0.06) * 0.5;
  assert.ok(s.enemySpawnTimer >= base * 0.85 && s.enemySpawnTimer <= base * 1.2);
  assert.equal(s.enemies.length, 1);
 }
});

test('Tier 5 Phase 2 triggers at <=30% HP (810/2700), executes 5 omnidirectional dashes without post-dash waits, and returns to home', () => {
 fresh(); g.startTierBoss(5); const b = s.boss;
 b.entering = false; b.x = b.homeX; b.y = b.homeY;
 b.hp = 810; // exact 30% of 2700
 assert.ok(g.checkAndTriggerBossPhase2(b));
 assert.equal(b.phase2Triggered, true);
 assert.equal(b.phase2Active, true);
 assert.equal(b.dashState, 'P2_WARN');
 assert.equal(b.p2TotalDashes, 5);
 // Cannot re-trigger a second time
 assert.equal(g.checkAndTriggerBossPhase2(b), false);

 const seenAngles = [];
 let waitSeenCount = 0;
 for (let step = 0; step < 30 * 60; step++) {
  const prevState = b.dashState;
  g.updateGame(1 / 60);
  if (prevState !== 'P2_DASH' && b.dashState === 'P2_DASH') {
   seenAngles.push(Number(b.p2DashAngle.toFixed(3)));
  }
  if (prevState !== 'P2_WAIT' && b.dashState === 'P2_WAIT') {
   waitSeenCount += 1;
   assert.ok(b.dashTimer === 0, 'Next warning starts without a 2s rest');
  }
  if (b.dashState === 'NORMAL' && !b.phase2Active) break;
 }
 assert.equal(seenAngles.length, 5, 'Executed all 5 omnidirectional dashes');
 assert.equal(waitSeenCount, 5, 'All five dashes finish without a rest delay');
 assert.ok(new Set(seenAngles).size >= 4, 'Omnidirectional dashes use distinct angles');
 assert.equal(b.phase2Active, false);
 assert.equal(b.dashState, 'NORMAL');
 assert.ok(Math.abs(b.x - b.homeX) < 1 && Math.abs(b.y - b.homeY) < 1, 'Returned to home position');
 assert.ok(s.telemetry.tier5Phase2Dashes >= 5);
});

for (const fps of [30, 60]) {
 test(`Tier 6 full-map burst detonates three times one second apart with shake and 2 damage (${fps}fps)`, () => {
  fresh(); g.startTierBoss(6); const boss = s.boss; boss.entering = false;
  boss.x = boss.homeX; boss.hp = 1520; g.checkAndTriggerBossPhase2(boss);
  const first = s.globalBlastWaves[0];
  assert.ok(first.safeZones.length >= 1 && first.blasts.length >= 16);
  for (const zone of first.safeZones) assert.ok(first.blasts.every(b => Math.hypot(b.x-zone.x,b.y-zone.y) >= b.radius + zone.radius));
  const times = []; let shakes = s.telemetry.cameraShakesTriggered;
  for (let i = 1; i <= 4 * fps; i++) {
   g.updateGame(1 / fps);
   if (s.telemetry.cameraShakesTriggered > shakes) {
    times.push(i / fps); shakes = s.telemetry.cameraShakesTriggered;
   }
  }
  assert.equal(times.length, 3);
  assert.ok(Math.abs(times[1]-times[0]-1) < 2/fps);
  assert.ok(Math.abs(times[2]-times[1]-1) < 2/fps);
  assert.equal(s.telemetry.tier6GlobalBlastWaves, 3);
  while (boss.age < 18.1) g.updateGame(1 / fps);
  assert.equal(s.telemetry.tier6GlobalBlastWaves, 4, 'Next triple burst starts at 18 seconds');
  const wave = s.globalBlastWaves[0], blast = wave.blasts[0];
  s.player.x = blast.x; s.player.y = blast.y; s.player.invulnTimer = 0;
  const hp = s.player.hp; wave.blasts.push({...blast});
  g.detonateGlobalBlastWave(wave); g.detonateGlobalBlastWave(wave);
  assert.equal(s.player.hp, hp-2, 'Overlapping circles and repeated calls still only deal 2');
 });
 test(`Tier 7 blink is rapid, faces its laser, protects the boss before firing, and damages only in Stage 3 (${fps}fps)`, () => {
  fresh(); g.startTierBoss(7); const b = s.boss; b.entering = false; b.x = b.homeX; b.hp = 520;
  g.spawnWaveEnemy(7, { enemyIdx:3 });
  g.checkAndTriggerBossPhase2(b);
  assert.equal(s.enemies.length, 0); assert.ok(s.afterimages.length > 0);
  const beam = s.lasers.find(l => l.kind === 'TIER7_PHASE2_LASER');
  assert.equal(beam.stage1Time, 0.175); assert.equal(beam.stage2Time, 0.10);
  assert.equal(beam.stage3Time, 0.25); assert.equal(beam.damage, 1);
  assert.ok(Math.abs(Math.sin(b.rotation - Math.PI/2 - beam.angle)) < 1e-9);
  const muzzle = g.getFacingBossMuzzles(b)[0];
  assert.ok(Math.hypot(muzzle.x-beam.ox,muzzle.y-beam.oy) < 1e-6);
  const box = b.spec.visibleBounds;
  const lx=(box[0]+box[2]/2-b.spec.size[0]/2)*b.scale;
  const ly=(box[1]+box[3]/2-b.spec.size[1]/2)*b.scale;
  const shot={x:b.x+lx*Math.cos(b.rotation)-ly*Math.sin(b.rotation),
   y:b.y+lx*Math.sin(b.rotation)+ly*Math.cos(b.rotation), vx:0,vy:0,radius:5,damage:5};
  s.playerBullets.push(shot); const bossHp=b.hp;
  g.updatePlayerBullets(0); assert.equal(b.hp,bossHp);
  let stage3=false; const x=b.x,y=b.y;
  while(s.lasers.includes(beam)) {
   g.updateGame(1/fps);
   assert.equal(b.x,x); assert.equal(b.y,y);
   assert.equal(s.enemies.length,0); assert.equal(s.enemyBullets.length,0);
   if (beam.stage < 3) {
    assert.equal(b.hp,bossHp);
    assert.equal(g.checkLaserHitsPlayer(beam,{x:beam.ox-100,y:beam.oy,hitboxRadius:8}),false);
   }
   if (beam.stage===3 && !stage3) {
    stage3=true; assert.ok(s.cameraShake.timer>0);
    g.updatePlayerBullets(0); assert.equal(b.hp,bossHp-5, 'Boss is vulnerable only during firing');
    s.player.x=beam.ox+Math.cos(beam.angle)*300;
    s.player.y=beam.oy+Math.sin(beam.angle)*300;
    s.player.invulnTimer=0; const hp=s.player.hp;
    g.updateGame(1/fps); assert.equal(s.player.hp,hp-1);
   }
  }
  assert.ok(stage3); const count=b.p2BlinkCount;
  for(let i=0;i<Math.floor(0.3*fps);i++) g.updateGame(1/fps);
  assert.equal(b.p2BlinkCount,count,'A 0.4s pause separates shots');
  for(let i=0;i<Math.ceil(0.15*fps);i++) g.updateGame(1/fps);
  assert.ok(b.p2BlinkCount>count, 'Next blink follows the 0.4s recovery');
 });
 test(`Tier 8 launches seven original-size enemies with one killable Lv1 ship and six Lv4 ships, six times (${fps}fps)`, () => {
  fresh(); g.startTierBoss(8); const b=s.boss; b.entering=false; b.x=b.homeX; b.hp=1400;
  g.checkAndTriggerBossPhase2(b);
  let rounds=0,lastWave=0,moved=false; const initialShakes=s.telemetry.cameraShakesTriggered;
  for(let i=0;i<20*fps && b.phase2Active;i++) {
   g.updateGame(1/fps);
   assert.equal(s.lasers.length,0,'No phase-2 lasers remain');
   const units=s.enemies.filter(e=>e.isTier8Phase2Raider);
   if(units.some(e=>e.specialState==='RAID_DASH') && lastWave!==b.p2WaveCount) {
    rounds++; lastWave=b.p2WaveCount;
    assert.equal(units.length,7);
    assert.equal(units.filter(e=>e.enemyIdx===1).length,1);
    assert.equal(units.filter(e=>e.enemyIdx===4).length,6);
    assert.ok(units.every(e=>e.scale===g.CONFIG.SHIP_SCALE));
    assert.ok(units.every(e=>!e.invulnerable));
    assert.ok(units.filter(e=>e.enemyIdx===1).every(e=>e.hp===68 && e.path.endsWith('Enemy_01.png')));
    assert.ok(units.filter(e=>e.enemyIdx===4).every(e=>e.hp===g.getEnemyMaxHp(8,4)));
   }
   moved ||= units.some(e=>e.specialState==='RAID_DASH' && e.x<856);
  }
  assert.equal(rounds,6); assert.ok(moved); assert.equal(b.phase2Active,false);
  assert.equal(s.enemies.filter(e=>e.isTier8Phase2Raider).length,0);
  assert.equal(s.telemetry.cameraShakesTriggered-initialShakes,6);
 });
 test(`Shooting the Lv1 raider opens a safe path; leaving it alive still causes contact damage (${fps}fps)`, () => {
  for(const destroy of [false,true]) {
   fresh(); g.startTierBoss(8); const b=s.boss; b.entering=false;b.x=b.homeX;b.hp=1400;
   g.checkAndTriggerBossPhase2(b);
   while(b.p2FormationPending) g.updateGame(1/fps);
   const weak=s.enemies.find(e=>e.isWeakRaider); s.player.x=220;s.player.y=weak.homeY;
   weak.x=300;weak.prevX=300;weak.y=weak.homeY;
   s.player.invulnTimer=0; const hp=s.player.hp;
   if(destroy) {
    const box=g.getRotatedBounds(weak.x,weak.y,weak.spec,false,weak.scale);
    s.playerBullets.push({x:(box.left+box.right)/2,y:(box.top+box.bottom)/2,vx:0,vy:0,radius:5,damage:68});
    g.updatePlayerBullets(0);
    assert.ok(!s.enemies.includes(weak),'Weak ship can be shot down before contact');
   }
   g.updateGame(0.1);
   assert.equal(s.player.hp,destroy?hp:hp-2);
  }
 });
}

test('Fast raiders can be hit by moving bullets even when their endpoints cross between frames', () => {
 fresh();g.startTierBoss(8);s.boss.entering=false;s.boss.hp=1400;g.checkAndTriggerBossPhase2(s.boss);
 const weak=s.enemies.find(e=>e.isWeakRaider);s.enemies=[weak];
 weak.x=650;weak.prevX=900;weak.y=weak.prevY=350;
 s.playerBullets.push({x:620,y:350,vx:790,vy:0,radius:5,damage:68});
 g.updatePlayerBullets(0.1);
 assert.equal(s.enemies.length,0,'Relative swept hit detection prevents high-speed misses');
});

test('Phase 2 lifecycle: lethal hit skips Phase 2, pause freezes Phase 2 timers, and boss defeat cleans up all Phase 2 hazards', () => {
 // 1. Lethal hit from above threshold straight to 0 HP does NOT trigger Phase 2
 fresh(); g.startTierBoss(6); const b6 = s.boss; b6.entering = false;
 b6.hp = 0;
 assert.equal(g.checkAndTriggerBossPhase2(b6), false);
 assert.equal(s.globalBlastWaves.length, 0);

 // 2. Pause freezes Phase 2 timers
 fresh(); g.startTierBoss(6); const bPause = s.boss; bPause.entering = false;
 bPause.hp = 1000; g.checkAndTriggerBossPhase2(bPause);
 const timerBeforePause = s.globalBlastWaves[0].timer;
 s.mode = 'PAUSED';
 g.updateGame(0.5);
 assert.equal(s.globalBlastWaves[0].timer, timerBeforePause, 'Paused mode freezes Phase 2 hazard timers');
 s.mode = 'PLAYING';

 // 3. Boss defeat cleans up all Phase 2 hazards, afterimages, and emitters
 g.handleBossDefeated();
 assert.equal(s.globalBlastWaves.length, 0);
 assert.equal(s.afterimages.length, 0);
 assert.equal(s.enemies.length, 0);
});

test('Laser art is precomposed into one seamless native-height strip with a bounded reusable cache', () => {
 fresh();
 const strip=g.getLaserStrip('Blue',3,1200.4,2);
 assert.equal(strip.width,1201); assert.equal(strip.height,32);
 assert.equal(g.getLaserStrip('Blue',3,1200.4,2),strip);
 imageDraws.length=0;
 g.renderLaserBeam({stage:3,color:'Blue',scale:2,widthMultiplier:64/24,ox:1200.4,oy:350,
  angle:Math.PI,length:1200.4,kind:'STANDARD',followEnemyId:'test'});
 const world=imageDraws.filter(args=>args[0]===strip);
 assert.equal(world.length,1,'Draw one composed strip in the world, rather than three adjacent sections');
 for(let i=0;i<60;i++) g.getLaserStrip('Blue',3,500+i,2);
 assert.notEqual(g.getLaserStrip('Blue',3,1200.4,2),strip,'Old strips are evicted');
});

test('Restart clears debug invincibility and resets the visible toggle', () => {
 s.debugInvincible=true;g.resetGame();
 assert.equal(s.debugInvincible,false);
 assert.equal(nodes.get('btn-invincible').textContent,'무적: OFF');
});
test('Original-size level 4 raid ships deal two damage on high-speed contact', () => {
 fresh();g.startTierBoss(8);s.boss.entering=false;s.boss.hp=1400;g.checkAndTriggerBossPhase2(s.boss);
 while(s.boss.p2FormationPending) g.updateGame(1/60);
 const unit=s.enemies.find(e=>e.enemyIdx===4);
 unit.x=300;unit.prevX=300;unit.y=unit.homeY;
 s.player.x=220;s.player.y=unit.homeY;s.player.invulnTimer=0;
 const hp=s.player.hp;g.updateGame(0.1);
 assert.equal(s.player.hp,hp-2);
});

test('Tier 8 boss is protected during the raid and vulnerable again after the six waves', () => {
 fresh();g.startTierBoss(8);const b=s.boss;b.entering=false;b.hp=1400;g.checkAndTriggerBossPhase2(b);
 const addShot=()=>{
  const bounds=g.getRotatedBounds(b.x,b.y,b.spec,false,b.scale);
  s.playerBullets.push({x:(bounds.left+bounds.right)/2,y:(bounds.top+bounds.bottom)/2,vx:0,vy:0,radius:5,damage:100});
 };
 addShot();const hp=b.hp;g.updatePlayerBullets(0);assert.equal(b.hp,hp);
 s.playerBullets=[];
 while(b.phase2Active) g.updateGame(1/60);
 addShot();g.updatePlayerBullets(0);assert.equal(b.hp,hp-100);
});
for(const fps of [30,60]) {
 test(`Tier 5 and Tier 8 awakenings repeat after a long cooldown without re-triggering the HP transition (${fps}fps)`,()=>{
  for(const tier of [5,8]) {
   fresh();g.startTierBoss(tier);const b=s.boss;b.entering=false;b.x=b.homeX;
   b.hp=b.maxHp*g.CONFIG.BOSS_PHASE2_THRESHOLDS[tier];g.checkAndTriggerBossPhase2(b);
   let elapsed=0;
   while(b.phase2Active && elapsed<30) {g.updateGame(1/fps);elapsed+=1/fps;}
   assert.equal(b.phase2Active,false);assert.equal(b.p2RepeatCooldown,20);
   const before=b.p2RepeatCooldown;s.mode='PAUSED';g.updateGame(5);assert.equal(b.p2RepeatCooldown,before);s.mode='PLAYING';
   for(let i=0;i<19*fps;i++) {g.updateGame(1/fps);assert.equal(b.phase2Active,false);}
   let repeated=false;
   for(let i=0;i<7*fps;i++) {g.updateGame(1/fps);if(b.phase2Active) {repeated=true;break;}}
   assert.ok(repeated);assert.equal(s.telemetry.bossPhase2Triggered[tier],1);
   g.handleBossDefeated();assert.ok(!s.boss || s.boss.hp<=0 || s.mode==='REWARD' || s.phase==='FINAL_SHADOW');
  }
 });
}

for(const fps of [30,60]) {
 test(`Player laser deals 120 ticks of base-level 5 damage over six seconds and pierces aligned targets (${fps}fps)`,()=>{
  fresh(); const targets=[];
  for(const [x,y] of [[960,s.player.y],[1150,s.player.y],[1050,580]]) {
   const enemy=g.spawnWaveEnemy(1,{enemyIdx:1});
   enemy.entering=false;enemy.x=enemy.homeX=x;enemy.y=enemy.homeY=y;
   enemy.moveAmpX=enemy.moveAmpY=0;enemy.fireCooldown=1e6;enemy.hp=10000;
   targets.push(enemy);
  }
  assert.ok(g.usePlayerSkill('laser'));assert.equal(s.player.skills.laser.cooldown,120);
  assert.equal(g.usePlayerSkill('laser'),false);
  tick(6,fps);
  assert.equal(targets[0].hp,9400);assert.equal(targets[1].hp,9400);assert.equal(targets[2].hp,10000);
  assert.equal(s.player.skills.laser.remaining,0);assert.equal(s.player.skills.laser.pendingTicks,0);
  assert.ok(Math.abs(s.player.skills.laser.cooldown-114)<1e-7);
  tick(0.5,fps);assert.equal(targets[0].hp,9400,'Beam stops damaging after six seconds');
 });
}
test('Base heal restores one HP capped at maximum; full-HP use does not waste its cooldown',()=>{
 fresh();assert.equal(g.usePlayerSkill('heal'),false);assert.equal(s.player.skills.heal.cooldown,0);
 s.player.hp=2;assert.ok(g.usePlayerSkill('heal'));assert.equal(s.player.hp,3);assert.equal(s.player.maxHp,5);
 assert.equal(g.usePlayerSkill('heal'),false);
 fresh();s.player.hp=4;g.usePlayerSkill('heal');assert.equal(s.player.hp,5);
});
test('Base shield prevents all routed damage for four seconds, then normal damage resumes',()=>{
 fresh();s.player.invulnTimer=0;assert.ok(g.usePlayerSkill('shield'));
 for(const source of ['BULLET','LASER','MISSILE','BOSS DASH','RAID SHIP','FULL-MAP BLAST','METEOR']) g.damagePlayer(2,source);
 assert.equal(s.player.hp,5);
 g.advancePlayerSkills(3.9);g.damagePlayer(2,'LASER');assert.equal(s.player.hp,5);
 g.advancePlayerSkills(0.1);assert.equal(s.player.skills.shield.remaining,0);
 g.damagePlayer(2,'LASER');assert.equal(s.player.hp,3);
});
test('Skills have independent cooldowns, freeze in pause/rewards, survive wave transitions, and reset on restart',()=>{
 fresh();s.player.hp=2;g.usePlayerSkill('laser');g.usePlayerSkill('heal');g.usePlayerSkill('shield');
 for(const mode of ['PAUSED','REWARD','GAMEOVER','CLEAR']) {
  s.mode=mode;g.updateGame(5);assert.equal(s.player.skills.laser.remaining,6);
  assert.equal(s.player.skills.shield.remaining,4);assert.equal(s.player.skills.heal.cooldown,180);
 }
 s.mode='PLAYING';g.clearAllCombatHazards();assert.equal(s.player.skills.laser.remaining,6);
 g.advancePlayerSkills(180);for(const skill of Object.values(s.player.skills)) assert.equal(skill.cooldown,0);
 g.resetGame();assert.equal(s.player.skills.laser.remaining,0);assert.equal(s.player.skills.shield.remaining,0);
 g.updatePlayerSkillUI();assert.equal(nodes.get('skill-laser').disabled,false);
 assert.equal(nodes.get('skill-heal').disabled,true);
});
test('Skill laser respects T8 formation protection and invulnerable final escorts',()=>{
 fresh();g.startTierBoss(8);s.boss.entering=false;s.boss.hp=1400;g.checkAndTriggerBossPhase2(s.boss);
 s.player.y=s.boss.y;const hp=s.boss.hp;g.applyPlayerSkillLaserTick();assert.equal(s.boss.hp,hp);
 fresh();g.startRevealedFinalBoss();s.boss.entering=false;
 const escort=s.escorts[0],escortHp=escort.hp;s.player.y=escort.y;
 g.applyPlayerSkillLaserTick();assert.equal(escort.hp,escortHp);
});
test('E/R/T activate skills without restarting; number keys remain reward controls',()=>{
 fresh();const key=code=>({code,repeat:false,preventDefault(){}});
 windowListeners.get('keydown')(key('KeyE'));assert.equal(s.player.skills.laser.cooldown,120);
 s.player.hp=2;windowListeners.get('keydown')(key('KeyR'));assert.equal(s.player.hp,3);
 assert.equal(s.player.skills.laser.cooldown,120,'R does not restart the game');
 windowListeners.get('keydown')(key('KeyT'));assert.equal(s.player.skills.shield.remaining,4);
 windowListeners.get('keydown')(key('KeyN'));assert.equal(s.player.skills.laser.cooldown,0);
 windowListeners.get('keydown')(key('Digit1'));assert.equal(s.player.skills.laser.cooldown,0);
 fresh();s.player.hp=2;g.openRewardSelection(2);
 windowListeners.get('keydown')(key('Digit1'));
 assert.equal(s.player.skills.laser.cooldown,0);assert.equal(s.player.maxHp,6);
});

test('Player laser starts at the forward muzzle with a small activation shake and a brief flash',()=>{
 fresh();const m=g.getPlayerSkillLaserOrigin();assert.ok(m.x>s.player.x);
 const shakes=s.telemetry.cameraShakesTriggered;g.usePlayerSkill('laser');
 assert.equal(s.telemetry.cameraShakesTriggered,shakes+1);assert.equal(s.cameraShake.magnitude,2.5);
 assert.equal(s.player.skills.laser.flashTimer,0.14);
 g.advancePlayerSkills(0.2);assert.equal(s.player.skills.laser.flashTimer,0);
 assert.ok(s.player.skills.laser.remaining>0);
});

for(const fps of [30,60]) {
 test(`Laser clears existing shots, suppresses all eight weapon forms for six seconds, and resumes after ending (${fps}fps)`,()=>{
  for(const level of [0,1,2,3,4,5,6,7]) {
   fresh();s.player.weaponLevel=level;g.firePlayerWeapon(s.player);
   assert.ok(s.playerBullets.length>0);const count=s.player.shotCounter;
   g.usePlayerSkill('laser');assert.equal(s.playerBullets.length,0);
   for(let i=0;i<6*fps;i++) {
    g.updateGame(1/fps);assert.equal(s.playerBullets.length,0);assert.equal(s.player.shotCounter,count);
   }
   assert.equal(s.player.skills.laser.remaining,0);
   g.updateGame(1/fps);assert.equal(s.player.shotCounter,count+1);assert.ok(s.playerBullets.length>0);
  }
 });
}

test('All five skill ranks match the requested damage, cooldowns, heal and shield durations',()=>{
 const expected=[
  [600,120,1,180,4,120], [1300,120,2,180,6,120], [1300,100,2,120,7,120],
  [2700,100,3,120,10,120], [20000/3,80,3,90,10,100]
 ];
 for(let level=0;level<=4;level++) {
  fresh();s.player.skillLevel=level;s.player.maxHp=10;s.player.hp=1;
  const [total,laserCd,heal,healCd,shield,shieldCd]=expected[level];
  g.usePlayerSkill('laser');g.usePlayerSkill('heal');g.usePlayerSkill('shield');
  assert.equal(s.player.skills.laser.damagePerTick,total/120);
  assert.equal(s.player.skills.laser.cooldown,laserCd);
  assert.equal(s.player.hp,1+heal);assert.equal(s.player.skills.heal.cooldown,healCd);
  assert.equal(s.player.skills.shield.remaining,shield);assert.equal(s.player.skills.shield.cooldown,shieldCd);
 }
});
for(const fps of [30,60]) {
 test(`Every laser rank deals its exact six-second total to each pierced target (${fps}fps)`,()=>{
  const totals=[600,1300,1300,2700,20000/3];
  for(let level=0;level<=4;level++) {
   fresh();s.player.skillLevel=level;
   const enemy=g.spawnWaveEnemy(1,{enemyIdx:1});enemy.entering=false;
   enemy.x=enemy.homeX=1050;enemy.y=enemy.homeY=s.player.y;
   enemy.moveAmpX=enemy.moveAmpY=0;enemy.fireCooldown=1e6;enemy.hp=100000;
   g.usePlayerSkill('laser');tick(6,fps);
   assert.ok(Math.abs((100000-enemy.hp)-totals[level])<1e-6);
  }
 });
}
test('Base and +1 lasers can finish Tier 1 and Tier 3 HP exactly despite fractional tick damage',()=>{
 for(const [level,tier] of [[0,1],[1,3]]) {
  fresh();s.player.skillLevel=level;g.startTierBoss(tier);const b=s.boss;
  b.entering=false;b.x=b.homeX;s.player.y=b.y;g.usePlayerSkill('laser');
  for(let i=0;i<120;i++) g.applyPlayerSkillLaserTick();
  assert.equal(b.hp,0);assert.ok(b.defeatedHandled);
 }
});
test('Four even-boss skill rewards advance all three skills together to +4',()=>{
 fresh();
 for(const [index,tier] of [2,4,6,8].entries()) {
  g.openRewardSelection(tier);assert.equal(nodes.get('reward-card-3').hidden,false);
  g.applyRewardChoice('skills');assert.equal(s.player.skillLevel,index+1);
  assert.equal(s.player.weaponLevel,0);assert.equal(s.player.vitalityLevel,0);assert.equal(s.player.mobilityLevel,0);
 }
 assert.equal(s.rewardsChosenHistory.length,4);assert.equal(s.player.skillLevel,4);
});
test('Mobility and skill rewards cap at +4 while vitality stacks infinitely and equipment is auto-upgraded every 3 bosses',()=>{
 for(const [choice,field,id] of [['mobility','mobilityLevel',2],['skills','skillLevel',3]]) {
  fresh();s.player[field]=4;g.openRewardSelection(2);
  assert.equal(nodes.get(`reward-card-${id}`).hidden,true);
  assert.equal(nodes.get(`reward-card-${id}`).disabled,true);
  g.applyRewardChoice(choice);assert.equal(s.mode,'REWARD');assert.equal(s.rewardKeyLock,false);
  assert.equal(s.rewardsChosenHistory.length,0);assert.equal(s.player[field],4);
 }
 fresh();assert.equal(g.canChooseReward('equipment'),false);
 s.player.vitalityLevel=4;s.player.maxHp=9;s.player.hp=9;s.player.mobilityLevel=4;s.player.skillLevel=4;
 g.openRewardSelection(2);
 assert.equal(nodes.get('reward-card-1').hidden,false,'Vitality card stays open infinitely');
 assert.equal(nodes.get('reward-card-2').hidden,true);
 assert.equal(nodes.get('reward-card-3').hidden,true);
 g.applyRewardChoice('vitality');
 assert.equal(s.mode,'PLAYING');assert.equal(s.player.vitalityLevel,5);assert.equal(s.player.maxHp,10);assert.equal(s.player.hp,10);
});
test('Skill upgrade shortens existing cooldowns proportionally without refilling or changing an active cast',()=>{
 fresh();s.player.hp=1;g.usePlayerSkill('laser');g.usePlayerSkill('heal');g.usePlayerSkill('shield');
 const damage=s.player.skills.laser.damagePerTick;
 g.openRewardSelection(2);g.applyRewardChoice('skills');
 assert.equal(s.player.skillLevel,1);assert.equal(s.player.skills.laser.damagePerTick,damage);
 assert.equal(s.player.skills.shield.remaining,4);
 g.openRewardSelection(4);g.applyRewardChoice('skills');
 assert.equal(s.player.skills.laser.cooldown,100);assert.equal(s.player.skills.heal.cooldown,120);
 assert.equal(s.player.skills.shield.cooldown,120);
 g.updatePlayerSkillUI();assert.equal(nodes.get('skill-heal-shade').style.height,'100.00%');
});
test('Infinite vitality lets maxed mobility/skill players keep stacking +1 HP indefinitely',()=>{
 fresh();s.player.vitalityLevel=10;s.player.maxHp=15;s.player.hp=15;s.player.mobilityLevel=4;s.player.skillLevel=4;
 g.openRewardSelection(2);assert.equal(nodes.get('reward-card-1').hidden,false);
 assert.equal(nodes.get('reward-continue').hidden,true);
 g.applyRewardChoice('vitality');assert.equal(s.mode,'PLAYING');assert.equal(s.currentTier,3);
 assert.equal(s.player.maxHp,16);assert.equal(s.player.hp,16);assert.equal(s.player.vitalityLevel,11);
});
test('Reward key 3 upgrades skills while E/R/T remain inactive during the reward screen',()=>{
 fresh();g.openRewardSelection(2);
 const event=code=>({code,repeat:false,preventDefault(){}});
 windowListeners.get('keydown')(event('KeyE'));assert.equal(s.player.skills.laser.cooldown,0);
 windowListeners.get('keydown')(event('Digit3'));assert.equal(s.player.skillLevel,1);
 assert.equal(s.mode,'PLAYING');assert.equal(s.rewardsChosenHistory[0].choice,'skills');
});

test('Electric tier preserves all four original craft, increasing HP, and three boss ports',()=>{
 fresh();let hp=0;
 for(let i=1;i<=4;i++) {
  const e=g.spawnWaveEnemy(9,{enemyIdx:i});assert.ok(e.path.endsWith(`Enemy_0${i}.png`));
  assert.ok(e.hp>hp);hp=e.hp;assert.equal(e.scale,3);
 }
 g.startTierBoss(9);assert.equal(s.boss.maxHp,9500);
 assert.equal(s.boss.spec.muzzles.length,3);assert.equal(s.boss.barId,'Tier_09');
});
for(const fps of [30,60]) test(`Electric volley launches at the three ports, diverges, and detaches from the boss (${fps}fps)`,()=>{
 fresh();g.startTierBoss(9);const b=s.boss;b.entering=false;b.x=b.homeX;
 const ports=g.getWorldMuzzles(b.x,b.y,b.spec,false,b.scale).sort((a,b)=>a.y-b.y);
 const v=g.spawnElectricVolley(b);assert.equal(v.orbs.length,3);
 v.orbs.forEach((o,i)=>{assert.equal(o.x,ports[i].x);assert.equal(o.y,ports[i].y);});
 g.updateElectricVolleys(0.66);assert.equal(v.active,true);
 g.updateElectricVolleys(1.5);
 const first=v.orbs[0],x=first.x,gap=v.orbs[2].y-v.orbs[0].y;b.x+=30;
 for(let i=0;i<fps;i++) g.updateElectricVolleys(1/fps);
 assert.ok(Math.abs(first.x-(x+first.vx))<1e-7);
 assert.ok(v.orbs.every(o=>o.launched));
 assert.ok(v.orbs[2].y-v.orbs[0].y>gap+60);
 assert.equal(g.getElectricLinks(v.orbs).length,3);
});
test('Electric warning is harmless; live orb and finite links hurt, shield blocks, outside links stay safe',()=>{
 fresh();g.startTierBoss(9);s.boss.entering=false;s.boss.x=s.boss.homeX;
 const v=g.spawnElectricVolley(s.boss),p=s.player;p.invulnTimer=0;
 p.x=v.orbs[1].x;p.y=v.orbs[1].y;
 g.updateElectricVolleys(0.1);assert.equal(p.hp,5);
 v.active=true;v.orbs=[{x:300,y:180},{x:260,y:300},{x:300,y:420}].map(o=>({...o,prevX:o.x,prevY:o.y,vx:0,vy:0,launched:true}));
 p.x=280;p.y=240;g.updateElectricVolleys(0);assert.equal(p.hp,4);
 p.invulnTimer=0;p.skills.shield.remaining=1;g.updateElectricVolleys(0);assert.equal(p.hp,4);
 p.skills.shield.remaining=0;p.x=350;p.y=30;g.updateElectricVolleys(0);assert.equal(p.hp,4);
 p.x=260;p.y=300;p.invulnTimer=0;g.updateElectricVolleys(0);assert.equal(p.hp,3);
});
test('Electric volleys freeze while paused, expire offscreen, and clear on restart or boss death',()=>{
 fresh();g.startTierBoss(9);s.boss.entering=false;s.boss.x=s.boss.homeX;
 const v=g.spawnElectricVolley(s.boss);s.mode='PAUSED';g.updateGame(1);assert.equal(v.warning,0.65);
 s.mode='PLAYING';v.active=true;v.orbs.forEach(o=>{o.x=-200;o.launched=true;});g.updateElectricVolleys(0.01);assert.equal(s.electricVolleys.length,0);
 g.spawnElectricVolley(s.boss);g.resetGame();assert.equal(s.electricVolleys.length,0);
 g.startTierBoss(9);g.spawnElectricVolley(s.boss);g.handleBossDefeated();
 assert.equal(s.phase,'WAVE');assert.equal(s.currentTier,8);assert.equal(s.electricVolleys.length,0);
});
test('Electricity and rush-fleet stages lead to error stage 13, singularity stage 14, and chronos stage 15 before the final boss',()=>{
 fresh();g.startTierBoss(9);g.handleBossDefeated();assert.equal(s.phase,'WAVE');assert.equal(s.currentTier,8);assert.equal(g.getStageNumber(s.currentTier),12);
 g.startTierBoss(8);g.handleBossDefeated();assert.equal(s.mode,'REWARD');assert.equal(s.rewardPendingTier,12);
 g.applyRewardChoice('skills');assert.equal(s.phase,'WAVE');assert.equal(s.currentTier,12);
 g.startTierBoss(12);g.handleBossDefeated();finishErrorHandsForTest();assert.equal(s.phase,'WAVE');assert.equal(s.currentTier,13);
 g.startTierBoss(13);s.boss.tier13P3Complete=true;g.handleBossDefeated();assert.equal(s.mode,'REWARD');assert.equal(s.rewardPendingTier,14);
 g.applyRewardChoice('skills');assert.equal(s.phase,'WAVE');assert.equal(s.currentTier,14);
 g.startTierBoss(14);s.boss.tier14P3Complete=true;g.handleBossDefeated();assert.equal(s.phase,'WAVE');assert.equal(s.currentTier,16);
 g.startTierBoss(16,{mainBossOnly:true});g.handleBossDefeated();assert.equal(s.mode,'REWARD');assert.equal(s.rewardPendingTier,16);
 g.applyRewardChoice('skills');assert.equal(s.mode,'CLEAR');
 g.jumpToTierWave(g.getPatternTier(10));assert.equal(s.currentTier,11);assert.equal(s.boss.kind,'CHAIN_BOSS');
});

test('Electric shots reroll independent bounded speeds and progressively form one point, line, triangle',()=>{
 fresh();g.startTierBoss(9);const b=s.boss;b.entering=false;b.x=b.homeX;
 const v=g.spawnElectricVolley(b),other=g.spawnElectricVolley(b);
 for(const o of [...v.orbs,...other.orbs]) {
  assert.ok(o.speed>=215&&o.speed<=285);assert.ok(Math.abs(Math.hypot(o.vx,o.vy)-o.speed)<1e-7);
 }
 assert.notEqual(v.orbs[0].speed,v.orbs[1].speed);
 assert.notEqual(v.orbs[0].speed,other.orbs[0].speed);
 g.updateElectricVolleys(0.66);g.updateElectricVolleys(0.05);
 assert.equal(v.orbs.filter(o=>o.launched).length,1);assert.equal(g.getElectricLinks(v.orbs).length,0);
 g.updateElectricVolleys(0.70);assert.equal(g.getElectricLinks(v.orbs).length,1);
 g.updateElectricVolleys(0.70);assert.equal(g.getElectricLinks(v.orbs).length,3);
 assert.ok(g.getElectricLinks(v.orbs).some(([a,b])=>a===v.orbs[2]&&b===v.orbs[0]));
});
test('Closed third edge causes boss stun while warning, shield and invulnerability cannot restun',()=>{
 fresh();g.startTierBoss(9);const v=g.spawnElectricVolley(s.boss),p=s.player;
 p.invulnTimer=0;v.active=true;
 v.orbs=[{x:300,y:180},{x:150,y:300},{x:300,y:420}].map(o=>({...o,vx:0,vy:0,launched:true}));
 p.x=300;p.y=300;g.updateElectricVolleys(0);assert.equal(p.hp,4);assert.equal(p.stunRemaining,0.3);assert.equal(p.electrocutionRemaining,0.3);
 p.stunRemaining=0.1;g.updateElectricVolleys(0);assert.equal(p.stunRemaining,0.1);
 p.invulnTimer=0;p.skills.shield.remaining=1;p.stunRemaining=0;
 g.updateElectricVolleys(0);assert.equal(p.stunRemaining,0);
});
test('Stun blocks movement for its actual remaining time, freezes in pause, and resets',()=>{
 fresh();const p=s.player;p.invulnTimer=0;g.damagePlayer(1,'ELECTRIC',0.5);
 const x=p.x;windowListeners.get('keydown')({code:'KeyD',repeat:false,preventDefault(){}});
 g.updateGame(0.2);assert.equal(p.x,x);assert.ok(Math.abs(p.stunRemaining-0.3)<1e-7);
 s.mode='PAUSED';g.updateGame(1);assert.ok(Math.abs(p.stunRemaining-0.3)<1e-7);
 s.mode='PLAYING';g.updateGame(0.4);assert.ok(Math.abs(p.x-x-35)<1e-7);
 windowListeners.get('keyup')({code:'KeyD'});g.resetGame();assert.equal(s.player.stunRemaining,0);
});
test('Electric stages 1/2 only shoot stun bullets; stage 3 charges slowly and turns at most 0.2 rad/sec',()=>{
 for(const stage of [1,2]) {
  fresh();const e=g.spawnWaveEnemy(9,{enemyIdx:stage});g.fireEnemyPattern(e);
  assert.ok(s.enemyBullets.length>0);assert.equal(s.lasers.length,0);assert.equal(s.electricVolleys.length,0);
  assert.ok(s.enemyBullets.every(b=>b.stunDuration===0.3));
  s.player.invulnTimer=0;const bullet=s.enemyBullets[0];bullet.x=s.player.x;bullet.y=s.player.y;bullet.vx=bullet.vy=0;
  g.updateGame(0);assert.equal(s.player.stunRemaining,0.3);assert.equal(s.player.electrocutionRemaining,0.3);
 }
 fresh();const e=g.spawnWaveEnemy(9,{enemyIdx:3});e.entering=false;e.x=e.homeX;
 g.fireEnemyPattern(e);assert.equal(s.enemyBullets.length,0);assert.equal(s.lasers.length,2);
 const b=s.lasers[0];assert.equal(b.stage1Time,2.4);assert.equal(b.stunDuration,0.3);
 const angle=b.angle;s.player.y=690;b.updateFn(b,0.1);assert.ok(Math.abs(b.angle-angle)<=0.02000001);
 assert.equal(g.checkLaserHitsPlayer(b,{x:b.ox,y:b.oy,hitboxRadius:8}),false);
 b.stage=3;b.angle=Math.PI;b.stageTimer=1;s.player.x=b.ox-100;s.player.y=b.oy;s.player.invulnTimer=0;
 g.updateGame(0);assert.equal(s.player.stunRemaining,0.3);assert.equal(s.player.electrocutionRemaining,0.3);
});
test('Electric stage 4 launches just two independently moving linked orbs with 0.3-second stun',()=>{
 fresh();const e=g.spawnWaveEnemy(9,{enemyIdx:4});e.entering=false;e.x=e.homeX;
 g.fireEnemyPattern(e);assert.equal(s.lasers.length,0);assert.equal(s.enemyBullets.length,0);
 const v=s.electricVolleys[0];assert.equal(v.orbs.length,2);assert.equal(v.stunDuration,0.3);
 g.updateElectricVolleys(0.66);g.updateElectricVolleys(0.7);
 assert.equal(g.getElectricLinks(v.orbs).length,1);assert.notEqual(v.orbs[0].vx,v.orbs[1].vx);
 const [a,b]=v.orbs;s.player.x=(a.x+b.x)/2;s.player.y=(a.y+b.y)/2;s.player.invulnTimer=0;
 g.updateElectricVolleys(0);assert.equal(s.player.stunRemaining,0.3);assert.equal(s.player.electrocutionRemaining,0.3);
});

test('Central boss gun is always first or last, rear order varies and every gun charges separately',()=>{
 fresh();g.startTierBoss(9);const b=s.boss;b.entering=false;b.x=b.homeX;
 const variants=new Set();
 for(let i=0;i<64;i++) {
  const v=g.spawnElectricVolley(b);variants.add(v.order.join(','));
  assert.ok(v.order[0]===1||v.order[2]===1);
  const guns=[...v.orbs].sort((a,b)=>a.launchDelay-b.launchDelay);
  assert.equal(guns[1].launchDelay-guns[0].launchDelay,0.7);
  assert.equal(guns[2].launchDelay-guns[1].launchDelay,0.7);
  v.active=true;v.age=0.1;guns[0].launched=true;
  assert.equal(g.getElectricOrbCharge(v,guns[1]),null);
  assert.equal(g.getElectricOrbCharge(v,guns[2]),null);
  v.age=0.3;assert.ok(g.getElectricOrbCharge(v,guns[1])>0);
  assert.equal(g.getElectricOrbCharge(v,guns[2]),null);
  v.age=1;guns[1].launched=true;assert.ok(g.getElectricOrbCharge(v,guns[2])>0);
 }
 assert.equal(variants.size,4);
});
test('Electric minion charging and beams attach to actual gun tips, not the old middle or wing positions',()=>{
 fresh();const third=g.spawnWaveEnemy(9,{enemyIdx:3});third.entering=false;third.x=third.homeX;
 assert.equal(third.spec.muzzles.length,2);
 assert.equal(third.spec.muzzles[0].x,10);assert.equal(third.spec.muzzles[1].x,22);
 g.fireElectricEnemyLaser(third);assert.equal(s.lasers.length,2);
 third.homeX+=15;g.updateGame(0);
 const ports=g.getWorldMuzzles(third.x,third.y,third.spec,false,third.scale);
 s.lasers.forEach((b,i)=>{assert.equal(b.ox,ports[i].x);assert.equal(b.oy,ports[i].y);});
 const fourth=g.spawnWaveEnemy(9,{enemyIdx:4});fourth.entering=false;fourth.x=fourth.homeX;
 assert.equal(fourth.spec.muzzles.length,2);assert.ok(fourth.spec.muzzles.every(m=>m.y===2));
 const v=g.spawnElectricVolley(fourth,false);fourth.x+=15;g.updateElectricVolleys(0.01);
 const tips=g.getWorldMuzzles(fourth.x,fourth.y,fourth.spec,false,fourth.scale).sort((a,b)=>a.y-b.y);
 v.orbs.forEach((o,i)=>{assert.equal(o.x,tips[i].x);assert.equal(o.y,tips[i].y);});
});
for(const fps of [30,60]) test(`Two electric lasers finish the long muzzle charge together and immediately use live electric art (${fps}fps)`,()=>{
 fresh();const e=g.spawnWaveEnemy(9,{enemyIdx:3});e.entering=false;e.x=e.homeX=920;e.y=e.homeY=362;e.fireCooldown=100;
 g.fireElectricEnemyLaser(e);const [a,b]=s.lasers;
 const sheet=g.assets.images.get('effects/Electric_Laser/Electric_Laser_Spritesheet.png');
 let index=imageDraws.length;g.step(0);
 assert.equal(imageDraws.slice(index).filter(d=>d[0]===sheet).length,0);
 let elapsed=0;
 while(a.stage!==3&&elapsed<4){g.updateGame(1/fps);elapsed+=1/fps;assert.equal(a.stage,b.stage);}
 assert.ok(elapsed>=3.15-1e-7&&elapsed<3.15+2/fps);
 index=imageDraws.length;g.step(0);
 assert.equal(imageDraws.slice(index).filter(d=>d[0]===sheet).length,2);
 s.player.invulnTimer=0;s.player.x=a.ox+Math.cos(a.angle)*120;s.player.y=a.oy+Math.sin(a.angle)*120;
 g.updateGame(0);assert.equal(s.player.hp,4);assert.equal(s.player.stunRemaining,0.3);
});
test('Stage 9 leads to chain survival, chain boss, then electricity at stage 11',()=>{
 fresh();g.startTierBoss(7);g.handleBossDefeated();assert.equal(s.rewardPendingTier,8);
 g.applyRewardChoice('skills');assert.equal(s.currentTier,15);assert.equal(g.getStageNumber(s.currentTier),9);
 g.startTierBoss(15);g.handleBossDefeated();assert.equal(s.currentTier,11);assert.equal(s.boss.kind,'CHAIN_BOSS');assert.equal(s.boss.combat,false);
 const chain=s.boss;s.tierWaveElapsed=59.99;g.updateGame(0.02);
 assert.equal(s.boss,chain);assert.equal(chain.combat,true);assert.equal(s.phase,'BOSS');
 g.handleBossDefeated();assert.equal(s.currentTier,9);assert.equal(g.getStageNumber(s.currentTier),11);
 s.enemySpawnTimer=100;s.tierWaveElapsed=59.99;g.updateGame(0.02);assert.equal(s.boss.path,'bosses/Tier_09/Boss.png');
 assert.equal(nodes.get('stage-label').textContent,'TIER 11 BOSS');
});

for(const fps of [30,60]) test(`Electric boss fires five slow-turning beams for five seconds, with impact effects and no triangle overlap (${fps}fps)`,()=>{
 fresh();g.startTierBoss(9);const boss=s.boss;boss.entering=false;boss.x=boss.homeX;
 g.spawnElectricVolley(boss);assert.ok(s.electricVolleys.length);
 assert.equal(g.startElectricBossLasers(boss),true);assert.equal(s.electricVolleys.length,0);
 assert.equal(s.lasers.length,5);assert.equal(g.spawnElectricVolley(boss),null);
 assert.equal(g.startElectricBossLasers(boss),false);
 const beams=[...s.lasers],x=boss.x,y=boss.y;
 assert.equal(new Set(beams.map(b=>b.angle)).size,5);
 beams.forEach(b=>{assert.equal(b.stage3Time,5);assert.equal(b.stunDuration,0.3);});
 const angle=beams[0].angle;s.player.y=680;beams[0].updateFn(beams[0],0.1);
 assert.ok(Math.abs(beams[0].angle-angle)<=0.00350001);
 let elapsed=0;
 while(beams[0].stage!==3&&elapsed<4) {g.updateGame(1/fps);elapsed+=1/fps;assert.equal(s.electricVolleys.length,0);}
 assert.ok(elapsed>=3.15-1e-7);assert.notEqual(boss.x,x);assert.notEqual(boss.y,y);
 const fireX=boss.x,fireY=boss.y;
 assert.ok(beams.every(b=>b.stage===3));assert.ok(boss.electricFlashTimer>0);assert.ok(s.cameraShake.timer>0);
 const e=beams[0].elapsed;s.mode='PAUSED';g.updateGame(1);assert.equal(beams[0].elapsed,e);s.mode='PLAYING';
 let duration=0;
 while(s.lasers.length&&duration<6){g.updateGame(1/fps);duration+=1/fps;assert.equal(s.electricVolleys.length,0);assert.equal(boss.x,fireX);assert.equal(boss.y,fireY);}
 assert.ok(duration>=5-2/fps&&duration<=5+2/fps);
 g.updateGame(1/fps);assert.equal(boss.electricMode,'TRIANGLE');
 tick(1.6,fps);assert.ok(s.electricVolleys.length>0);
 g.startElectricBossLasers(boss);g.handleBossDefeated();assert.equal(s.lasers.length,0);
});
test('Electric boss naturally alternates two triangle volleys and five-beam attacks',()=>{
 fresh();g.startTierBoss(9);const boss=s.boss;boss.entering=false;boss.x=boss.homeX;
 tick(7.8);assert.equal(boss.electricMode,'LASER');assert.equal(s.lasers.length,5);assert.equal(s.electricVolleys.length,0);
 tick(8.2);assert.equal(boss.electricMode,'TRIANGLE');
 tick(8.1);assert.equal(boss.electricMode,'LASER');assert.equal(s.lasers.length,5);
});

for(const fps of [30,60]) test(`Electric boss shows five harmless full-range warning lanes and moves at 30% speed while charging (${fps}fps)`,()=>{
 fresh();g.startTierBoss(9);const b=s.boss;b.entering=false;b.x=b.homeX;
 g.startElectricBossLasers(b);const phaseX=b.phaseX,phaseY=b.phaseY;
 tick(1,fps);
 assert.ok(Math.abs(b.phaseX-phaseX-0.24)<1e-7);
 assert.ok(Math.abs(b.phaseY-phaseY-0.195)<1e-7);
 const ports=g.getElectricBossLaserMuzzles(b);
 for(const beam of s.lasers) {
  const m=ports[beam.followBossMuzzleIndex];assert.equal(beam.ox,m.x);assert.equal(beam.oy,m.y);
  assert.equal(g.checkLaserHitsPlayer(beam,{x:beam.ox-50,y:beam.oy,hitboxRadius:8}),false);
 }
 const before=rectDraws.length;g.step(0);
 assert.equal(rectDraws.slice(before).filter(([x,y,w,h])=>x===0&&y===-5&&w>100&&h===10).length,5);
 s.mode='PAUSED';const x=b.x,y=b.y;g.updateGame(1);assert.equal(b.x,x);assert.equal(b.y,y);
});

test('Five boss lasers fire once from each of three front guns and two yellow end orbs',()=>{
 fresh();g.startTierBoss(9);const b=s.boss;b.entering=false;b.x=b.homeX;
 assert.equal(b.spec.muzzles.length,3);assert.equal(b.spec.laserMuzzles.length,2);
 assert.equal(b.spec.laserMuzzles[0].x,28);assert.equal(b.spec.laserMuzzles[1].x,4);
 assert.ok(b.spec.laserMuzzles.every(m=>m.y===24));
 g.startElectricBossLasers(b);
 for(let i=0;i<5;i++) assert.equal(s.lasers.filter(l=>l.followBossMuzzleIndex===i).length,1);
 assert.equal(new Set(s.lasers.map(l=>`${l.ox},${l.oy}`)).size,5);
 const fanY=s.lasers.map(l=>l.oy+Math.sin(l.angle)*300);
 for(let i=1;i<fanY.length;i++) assert.ok(fanY[i]-fanY[i-1]>60);
 tick(1);
 const tips=g.getElectricBossLaserMuzzles(b);
 s.lasers.forEach(l=>{const p=tips[l.followBossMuzzleIndex];assert.equal(l.ox,p.x);assert.equal(l.oy,p.y);});
 assert.equal(tips[3].x,Math.round(b.x+8*b.scale));
 assert.equal(tips[3].y,Math.round(b.y-12*b.scale));
 assert.equal(tips[4].y,Math.round(b.y+12*b.scale));
 const front=g.getWorldMuzzles(b.x,b.y,b.spec,false,b.scale);
 for(let i=0;i<3;i++) {assert.equal(tips[i].x,front[i].x);assert.equal(tips[i].y,front[i].y);}
 tick(2.3);
 assert.ok(s.lasers.every(l=>l.stage===3));
 const live=g.getElectricBossLaserMuzzles(b);
 s.lasers.forEach(l=>{assert.equal(l.ox,live[l.followBossMuzzleIndex].x);assert.equal(l.oy,live[l.followBossMuzzleIndex].y);});
});

test('Electric phase 2 places eight even perimeter nodes and seven random interior nodes with at most five links each',()=>{
 fresh();g.startTierBoss(9);const b=s.boss;b.entering=false;b.x=b.homeX;
 b.hp=b.maxHp*0.5+1;assert.equal(g.checkAndTriggerBossPhase2(b),false);
 b.hp=b.maxHp*0.5;assert.equal(g.checkAndTriggerBossPhase2(b),true);
 const f=b.electricField;assert.equal(f.nodes.length,15);assert.ok(f.edges.length>=15&&f.edges.length<=37);
 const degrees=Array(15).fill(0),unique=new Set();
 for(const [a,c] of f.edges) {assert.notEqual(a,c);degrees[a]++;degrees[c]++;unique.add(`${Math.min(a,c)},${Math.max(a,c)}`);}
 assert.equal(unique.size,f.edges.length);assert.ok(degrees.every(n=>n>=2&&n<=5));
 assert.equal(f.nodes.filter(n=>n.perimeter).length,8);
 assert.equal(f.nodes.filter(n=>!n.perimeter).length,7);
 const W=g.CONFIG.CANVAS_WIDTH,H=g.CONFIG.CANVAS_HEIGHT;
 for(const [x,y] of [[12,12],[W/2,12],[W-12,12],[W-12,H/2],[W-12,H-12],[W/2,H-12],[12,H-12],[12,H/2]]) assert.ok(f.nodes.some(n=>n.perimeter&&n.tx===x&&n.ty===y));
 assert.ok(f.nodes.filter(n=>!n.perimeter).every(n=>n.tx>=W*0.18&&n.tx<=W*0.82&&n.ty>=H*0.18&&n.ty<=H*0.82));
 const reached=new Set([0]),pending=[0];
 while(pending.length) {
  const n=pending.pop();
  for(const [a,c] of f.edges) {
   const next=a===n?c:c===n?a:null;
   if(next!==null&&!reached.has(next)) {reached.add(next);pending.push(next);}
  }
 }
 assert.equal(reached.size,15);
 assert.equal(Math.min(...f.nodes.map(n=>n.tx)),12);
 assert.equal(Math.max(...f.nodes.map(n=>n.tx)),g.CONFIG.CANVAS_WIDTH-12);
 assert.equal(Math.min(...f.nodes.map(n=>n.ty)),12);
 assert.equal(Math.max(...f.nodes.map(n=>n.ty)),g.CONFIG.CANVAS_HEIGHT-12);
 assert.ok(Math.min(...f.nodes.map(n=>n.tx))<300);assert.ok(Math.max(...f.nodes.map(n=>n.tx))>900);
 assert.ok(Math.min(...f.nodes.map(n=>n.ty))<250);assert.ok(Math.max(...f.nodes.map(n=>n.ty))>500);
 assert.equal(s.enemyBullets.length,0);assert.equal(g.spawnElectricVolley(b),null);assert.equal(g.startElectricBossLasers(b),false);
 assert.equal(g.checkAndTriggerBossPhase2(b),false);
});
for(const fps of [30,60]) test(`Electric network flies out, warns without damage, then damages only links and repeats after cooldown (${fps}fps)`,()=>{
 fresh();g.startTierBoss(9);const b=s.boss;b.entering=false;b.x=b.homeX;
 g.spawnElectricVolley(b);g.startElectricBossLasers(b);b.hp=b.maxHp*0.5;g.checkAndTriggerBossPhase2(b);
 assert.equal(s.lasers.length,0);assert.equal(s.electricVolleys.length,0);
 b.electricSweepsUnlocked=true;b.electricSweepCooldowns={Blue:1e6,Red:1e6};
 const f=b.electricField,p=s.player;p.invulnTimer=0;
 let elapsed=0;
 while(f.stage==='DEPLOY'&&elapsed<4) {g.updateGame(1/fps);elapsed+=1/fps;}
 assert.equal(f.stage,'WARNING');assert.ok(f.nodes.every(n=>n.arrived));assert.equal(p.hp,5);
 const safeEdge=f.edges.find(([i,j])=>{const x=(f.nodes[i].x+f.nodes[j].x)/2,y=(f.nodes[i].y+f.nodes[j].y)/2;return x>100&&x<880&&y>130&&y<600;});
 const [a,c]=safeEdge.map(i=>f.nodes[i]);p.x=(a.x+c.x)/2;p.y=(a.y+c.y)/2;
 tick(1,fps);assert.equal(p.hp,5);
 while(f.stage!=='ACTIVE') g.updateGame(1/fps);
 g.updateGame(1/fps);assert.equal(p.hp,4);assert.ok(p.stunRemaining>0);assert.ok(p.electrocutionRemaining>0);
 // Occupying an isolated orb never causes contact damage.
 f.edges=[];p.invulnTimer=0;p.x=f.nodes[0].x;p.y=f.nodes[0].y;g.updateGame(1/fps);assert.equal(p.hp,4);
 const age=f.age;s.mode='PAUSED';g.updateGame(1);assert.equal(f.age,age);s.mode='PLAYING';p.invulnTimer=1e6;
 while(b.electricField) g.updateGame(1/fps);
 assert.equal(b.electricFieldCooldown,20);assert.equal(b.phase2Active,false);
 tick(20.1,fps);assert.ok(b.electricField);assert.equal(s.telemetry.bossPhase2Triggered[9],1);
 g.handleBossDefeated();assert.equal(s.boss,null);assert.equal(s.phase,'WAVE');assert.equal(s.currentTier,8);assert.equal(g.getStageNumber(s.currentTier),12);
 g.resetGame();assert.equal(s.boss,null);
});

test('Blue and red sweep cooldowns unlock at 60% and independently repeat every six to eight seconds',()=>{
 fresh();g.startTierBoss(9);const b=s.boss;b.entering=false;b.x=b.homeX;b.attackTimer=100;
 b.hp=b.maxHp*0.6+1;g.updateGame(0.01);assert.equal(s.electricSweeps.length,0);
 b.hp=b.maxHp*0.6;g.updateGame(0.01);assert.equal(s.electricSweeps.length,0);
 for(const c of ['Blue','Red']) assert.ok(b.electricSweepCooldowns[c]>=6&&b.electricSweepCooldowns[c]<=8);
 b.electricSweepCooldowns={Blue:0.01,Red:3};g.updateElectricSweepScheduler(b,0.02);
 assert.equal(s.electricSweeps.length,1);assert.equal(s.electricSweeps[0].color,'Blue');
 assert.ok(Math.abs(b.electricSweepCooldowns.Red-2.98)<1e-7);
 assert.ok(b.electricSweepCooldowns.Blue>=5.99&&b.electricSweepCooldowns.Blue<=8);
 const blue=b.electricSweepCooldowns.Blue;b.electricSweepCooldowns.Red=0.01;
 g.updateElectricSweepScheduler(b,0.02);assert.equal(s.electricSweeps.length,1);
 const spacing=b.electricSweepSpacing;assert.ok(spacing>=2.98&&spacing<=4);
 g.updateElectricSweepScheduler(b,spacing+0.01);assert.equal(s.electricSweeps[1].color,'Red');
 assert.ok(Math.abs(b.electricSweepCooldowns.Blue-(blue-0.02-spacing-0.01))<1e-7);
 b.hp=b.maxHp*0.5;g.updateGame(0.01);assert.ok(b.electricField);assert.ok(s.electricSweeps.length);
});
for(const fps of [30,60]) test(`Blue hurts only movement, red hurts only stillness, including high-speed crossing (${fps}fps)`,()=>{
 for(const direction of [1,-1]) for(const color of ['Blue','Red']) for(const moving of [false,true]) {
  fresh();g.startTierBoss(9);const b=s.boss;b.entering=false;b.x=b.homeX;
  const p=s.player;p.invulnTimer=0;p.x=300;p.y=350;p.prevX=moving?295:300;p.prevY=350;
  s.electricSweeps=[{ownerId:b.id,color,delay:0,active:true,age:0,x:300-direction*50,prevX:300-direction*50,tilt:0,speed:direction*6000,hitPlayer:false}];
  g.updateElectricSweeps(1/fps);
  const unsafe=color==='Blue'?moving:!moving;
  assert.equal(p.hp,unsafe?4:5);assert.equal(p.electrocutionRemaining,unsafe?0.3:0);
  assert.equal(p.stunRemaining,unsafe?0.3:0);
 }
});
test('Colored sweep warnings are harmless; actual wall-blocked movement counts as still, pause and cleanup work',()=>{
 fresh();g.startTierBoss(9);const b=s.boss;b.entering=false;b.x=b.homeX;
 const p=s.player;p.invulnTimer=0;g.spawnElectricSweep(b);
 const l=s.electricSweeps[0];l.color='Red';l.delay=0;l.warning=0.5;l.x=p.x;
 g.updateElectricSweeps(0.1);assert.equal(p.hp,5);assert.equal(l.active,false);
 s.mode='PAUSED';const warning=l.warning;g.updateGame(1);assert.equal(l.warning,warning);s.mode='PLAYING';
 // A held key at the wall produces no displacement and cannot evade red electricity.
 p.x=0;g.updateGame(0);l.active=true;l.x=p.x;l.speed=0;l.tilt=0;
 windowListeners.get('keydown')({code:'KeyA',repeat:false,preventDefault(){}});
 g.updateGame(1/60);assert.equal(p.hp,4);
 windowListeners.get('keyup')({code:'KeyA'});
 g.handleBossDefeated();assert.equal(s.electricSweeps.length,0);
 g.resetGame();assert.equal(s.electricSweeps.length,0);
});

test('Sweeps choose both sides and colors, stay vertical, flash and shake on release, and leave either edge',()=>{
 fresh();g.startTierBoss(9);const b=s.boss;
 const colors=new Set(),directions=new Set();
 for(let i=0;i<64;i++) {
  const l=g.spawnElectricSweep(b);colors.add(l.color);directions.add(l.direction);
  assert.equal(l.tilt,0);assert.equal(l.delay,0);assert.ok(Math.abs(l.speed)>=700&&Math.abs(l.speed)<=800);
  assert.equal(Math.sign(l.speed),l.direction);
  assert.equal(l.x,l.direction===1?-140:g.CONFIG.CANVAS_WIDTH+140);
 }
 assert.equal(colors.size,2);assert.equal(directions.size,2);
 for(const direction of [1,-1]) {
  s.electricSweeps=[];const l=g.spawnElectricSweep(b);l.direction=direction;
  l.x=direction===1?-140:g.CONFIG.CANVAS_WIDTH+140;l.speed=direction*750;l.warning=0;
  g.updateElectricSweeps(0.01);assert.equal(l.active,true);assert.ok(l.flashTimer>0);
  assert.ok(s.cameraShake.timer>0);assert.ok(s.cameraShake.magnitude>=5);
  g.updateElectricSweeps(4);assert.equal(s.electricSweeps.length,0);
 }
});

test('Boss electric laser applies the same 0.3-second shock and sparks as all other electric attacks',()=>{
 fresh();g.startTierBoss(9);const b=s.boss;b.entering=false;b.x=b.homeX;
 g.startElectricBossLasers(b);s.lasers.forEach(l=>{l.stage=3;l.stageTimer=5;});
 const l=s.lasers.find(l=>l.followBossMuzzleIndex===1),p=s.player;
 p.x=l.ox+Math.cos(l.angle)*150;p.y=l.oy+Math.sin(l.angle)*150;p.invulnTimer=0;
 g.updateGame(0);assert.equal(p.hp,4);assert.equal(p.stunRemaining,0.3);assert.equal(p.electrocutionRemaining,0.3);
 assert.ok(s.particles.some(p=>p.color==='#78d8ff'));
});
test('Electric shock lasts 0.3 seconds, freezes in pause, blocks movement and cannot refresh through shields or hit immunity',()=>{
 fresh();const p=s.player;p.invulnTimer=0;
 g.damagePlayer(1,'ELECTRIC',0.5,'Cyan');assert.equal(p.stunRemaining,0.3);assert.equal(p.electrocutionRemaining,0.3);
 const x=p.x;windowListeners.get('keydown')({code:'KeyD',repeat:false,preventDefault(){}});
 g.updateGame(0.1);assert.equal(p.x,x);assert.ok(Math.abs(p.electrocutionRemaining-0.2)<1e-7);
 g.damagePlayer(1,'ELECTRIC',0.3,'Red');assert.equal(p.electrocutionColor,'Cyan');
 s.mode='PAUSED';g.updateGame(1);assert.ok(Math.abs(p.electrocutionRemaining-0.2)<1e-7);
 s.mode='PLAYING';g.updateGame(0.25);assert.equal(p.electrocutionRemaining,0);assert.ok(p.x>x);
 windowListeners.get('keyup')({code:'KeyD'});
 p.invulnTimer=0;p.skills.shield.remaining=1;g.damagePlayer(1,'ELECTRIC',0.3,'Red');assert.equal(p.electrocutionRemaining,0);
 g.resetGame();assert.equal(s.player.electrocutionRemaining,0);
});
test('Non-electric damage does not add an electric stun or sparks',()=>{
 fresh();s.player.invulnTimer=0;g.damagePlayer(1,'METEOR');
 assert.equal(s.player.stunRemaining,0);assert.equal(s.player.electrocutionRemaining,0);
});

for(const fps of [30,60]) test(`Simultaneously ready colored sweeps wait three to four seconds between releases (${fps}fps)`,()=>{
 fresh();g.startTierBoss(9);const b=s.boss;b.electricSweepsUnlocked=true;b.electricSweepCooldowns={Blue:0,Red:0};
 g.updateElectricSweepScheduler(b,1/fps);assert.equal(s.electricSweeps.length,1);
 const gap=b.electricSweepSpacing;assert.ok(gap>=3&&gap<=4);
 let elapsed=0;
 while(s.electricSweeps.length===1&&elapsed<5) {
  g.updateElectricSweepScheduler(b,1/fps);elapsed+=1/fps;
  if(elapsed<gap-1e-7) assert.equal(s.electricSweeps.length,1);
 }
 assert.equal(s.electricSweeps.length,2);assert.ok(elapsed>=gap-1e-7&&elapsed<gap+2/fps);
 assert.notEqual(s.electricSweeps[0].color,s.electricSweeps[1].color);
});

test('Dash is stage 5, Purple EMP is stage 6, Missile is stage 7, Laser is stage 8, and Acid is stage 9 while preserving pattern IDs',()=>{
 fresh();assert.equal(g.getPatternTier(5),5);assert.equal(g.getPatternTier(6),10);assert.equal(g.getPatternTier(7),6);assert.equal(g.getPatternTier(8),7);assert.equal(g.getPatternTier(9),15);
 assert.equal(g.getStageNumber(5),5);assert.equal(g.getStageNumber(10),6);assert.equal(g.getStageNumber(6),7);assert.equal(g.getStageNumber(7),8);assert.equal(g.getStageNumber(15),9);
 assert.equal(g.getStageNumber(9),11);assert.equal(g.getStageNumber(8),12);
 for(let i=1;i<=4;i++) {const e=g.spawnWaveEnemy(10,{enemyIdx:i});assert.ok(e.path.endsWith(`Tier_10/Enemy_0${i}.png`));assert.equal(e.spec.muzzles[0].x,16);}
 g.startTierBoss(4);g.handleBossDefeated();g.applyRewardChoice('skills');assert.equal(s.currentTier,5);
 g.startTierBoss(5);g.handleBossDefeated();assert.equal(s.currentTier,10);
 s.enemySpawnTimer=100;s.tierWaveElapsed=59.99;g.updateGame(0.02);
 assert.equal(s.boss.path,'bosses/Tier_10/Boss.png');assert.equal(s.boss.maxHp,2300);
 g.handleBossDefeated();assert.equal(s.rewardPendingTier,6);g.applyRewardChoice('skills');
 assert.equal(s.phase,'FINAL_SHADOW');assert.equal(s.boss.maxHp,1200);
 g.handleBossDefeated();assert.equal(s.phase,'FINAL_REVEALED');assert.equal(s.boss.maxHp,3200);
 g.handleBossDefeated();tick(1.0);
 assert.equal(s.phase,'WAVE');assert.equal(s.currentTier,6);assert.equal(g.getStageNumber(s.currentTier),7);
});
test('Purple core currents originate at the core, are larger for the boss, and never cause electric stun',()=>{
 for(const isBoss of [false,true]) {
  fresh();let owner;
  if(isBoss) {g.startTierBoss(10);owner=s.boss;owner.empCooldown=100;owner.attackTimer=100;}
  else {owner=g.spawnWaveEnemy(10,{enemyIdx:4});owner.moveAmpX=owner.moveAmpY=0;owner.homeY=362;owner.fireCooldown=100;}
  owner.entering=false;owner.x=owner.homeX;owner.y=362;
  assert.equal(g.firePurpleCoreCurrent(owner,isBoss),true);const l=s.lasers[0];
  const core=g.getWorldMuzzles(owner.x,owner.y,owner.spec,false,owner.scale)[0];
  assert.equal(l.ox,core.x);assert.equal(l.oy,core.y);assert.equal(l.empLarge,isBoss);assert.equal(l.stunDuration,0);
  l.stage=3;l.stageTimer=1;l.angle=Math.PI;
  s.player.x=l.ox-100;s.player.y=l.oy;s.player.invulnTimer=0;g.updateGame(0);
  assert.equal(s.player.hp,4);assert.equal(s.player.stunRemaining,0);assert.equal(s.player.electrocutionRemaining,0);
 }
});
for(const fps of [30,60]) test(`EMP ring spreads quickly from the core, hits once without HP damage, and scrambles for eight seconds (${fps}fps)`,()=>{
 fresh();g.startTierBoss(10);const b=s.boss;b.entering=false;b.x=b.homeX;
 g.emitEmpWave(b);const w=s.empWaves[0];assert.equal(w.x,b.x);assert.equal(w.y,b.y);
 assert.ok(b.empFlashTimer>0);assert.ok(s.cameraShake.timer>0);
 let elapsed=0;
 while(!w.hitPlayer&&elapsed<2) {g.updateEmpWaves(1/fps);elapsed+=1/fps;}
 assert.ok(w.hitPlayer);assert.ok(elapsed<1.1);assert.equal(s.player.hp,5);
 assert.equal(s.player.empRemaining,8);assert.equal(new Set(s.player.empMap).size,4);
 assert.ok(s.player.empMap.every((v,i)=>v!==i));assert.equal(s.player.stunRemaining,0);
 const map=JSON.stringify(s.player.empMap);g.updateEmpWaves(0.1);assert.equal(JSON.stringify(s.player.empMap),map);
});
test('EMP remaps both WASD and arrow keys, freezes in pause and restores normal directions after eight seconds',()=>{
 fresh();const p=s.player;p.empRemaining=8;p.empMap=[1,2,3,0];const x=p.x,y=p.y;
 const key=code=>({code,repeat:false,preventDefault(){}});
 windowListeners.get('keydown')(key('KeyW'));g.updateGame(0.1);windowListeners.get('keyup')(key('KeyW'));
 assert.equal(p.x,x);assert.equal(p.y,y+35);
 windowListeners.get('keydown')(key('ArrowUp'));g.updateGame(0.1);windowListeners.get('keyup')(key('ArrowUp'));
 assert.equal(p.y,y+70);
 s.mode='PAUSED';const remaining=p.empRemaining;g.updateGame(4);assert.equal(p.empRemaining,remaining);
 s.mode='PLAYING';g.updateGame(8);assert.equal(p.empRemaining,0);assert.equal(p.empMap,null);
 windowListeners.get('keydown')(key('KeyW'));g.updateGame(0.1);windowListeners.get('keyup')(key('KeyW'));
 assert.equal(p.y,y+35);g.resetGame();assert.equal(s.player.empRemaining,0);
});
test('EMP uses a twelve-second cooldown and shields block the scramble',()=>{
 fresh();g.startTierBoss(10);const b=s.boss;b.entering=false;b.x=b.homeX;
 tick(11.8);assert.equal(s.empWaves.length,0);tick(0.4);assert.ok(s.empWaves.length);
 const first=s.empWaves[0];tick(11.4);assert.equal(s.empWaves.length,0);tick(0.6);assert.ok(s.empWaves.length);assert.notEqual(s.empWaves[0],first);
 s.player.empRemaining=0;s.player.empMap=null;s.player.skills.shield.remaining=1;
 assert.equal(g.applyEmpScramble(),false);assert.equal(s.player.empRemaining,0);
 s.player.skills.shield.remaining=0;assert.equal(g.applyEmpScramble(),true);assert.equal(s.player.empRemaining,8);
 g.handleBossDefeated();assert.equal(s.empWaves.length,0);g.resetGame();assert.equal(s.player.empMap,null);
});
test('Electric laser minions show two harmless full-range warning paths before firing',()=>{
 fresh();const e=g.spawnWaveEnemy(9,{enemyIdx:3});e.entering=false;e.x=e.homeX;
 g.fireElectricEnemyLaser(e);const before=rectDraws.length;g.step(0);
 assert.equal(rectDraws.slice(before).filter(([x,y,w,h])=>x===0&&y===-5&&w>100&&h===10).length,2);
 s.lasers.forEach(l=>assert.equal(g.checkLaserHitsPlayer(l,{x:l.ox-100,y:l.oy,hitboxRadius:8}),false));
});

for(const type of ['purple-minion','purple-boss','electric-minion','electric-boss']) test(`${type} adds a half-second dodge window and stops aiming during the final warning`,()=>{
 fresh();let owner;
 if(type.endsWith('boss')) {g.startTierBoss(type.startsWith('purple')?10:9);owner=s.boss;owner.entering=false;owner.x=owner.homeX;owner.attackTimer=100;}
 else {owner=g.spawnWaveEnemy(type.startsWith('purple')?10:9,{enemyIdx:3});owner.entering=false;owner.x=owner.homeX;owner.fireCooldown=100;owner.moveAmpX=owner.moveAmpY=0;}
 if(type==='purple-minion') g.firePurpleCoreCurrent(owner,false);
 if(type==='purple-boss') g.firePurpleCoreCurrent(owner,true);
 if(type==='electric-minion') g.fireElectricEnemyLaser(owner);
 if(type==='electric-boss') g.startElectricBossLasers(owner);
 const l=s.lasers[0],expected=type==='purple-minion'?1.55:type==='purple-boss'?1.85:3.15;
 assert.ok(Math.abs(l.stage1Time+l.stage2Time-expected)<1e-7);assert.equal(l.aimLockTime,0.5);
 l.stage=2;l.stageTimer=0.49;const angle=l.angle;s.player.y=610;
 g.updateGame(0.1);assert.equal(l.stage,2);assert.equal(l.angle,angle);
 g.updateGame(0.38);assert.equal(l.stage,2);assert.equal(l.angle,angle);
 g.updateGame(0.02);assert.equal(l.stage,3);
});

test('Every regular boss has a dedicated health bar, including EMP and electric', () => {
 const ids=new Set();
 for(let tier=1;tier<=10;tier++) {fresh();g.startTierBoss(tier);const id=s.boss.barId;
  assert.equal(id,`Tier_${String(tier).padStart(2,'0')}`);assert.ok(!ids.has(id));ids.add(id);
  for(const part of ['Full','Fill','Empty','Frame']) {
   const file=new URL(`../assets/ui/boss_bars/${id}_${part}.png`,import.meta.url);
   const b=fs.readFileSync(file);assert.equal(b.readUInt32BE(16),64);assert.equal(b.readUInt32BE(20),32);
  }
 }
});
test('All ordinary projectile paths use the new color-classified shapes', () => {
 for(const tier of [1,2,3,4,5,7,9]) {fresh();
  for(let stage=1;stage<=4;stage++) {const e=g.spawnWaveEnemy(tier,{enemyIdx:stage});e.entering=false;e.fireCooldown=0;}
  tick(0.1);
  for(const b of s.enemyBullets) {
   assert.match(b.path,/^bullets\/Colors\/(Red|Orange|Yellow|Lime|Cyan|Blue|Violet|Pink)\/(Orb|Needle)\.png$/);
   assert.ok(fs.existsSync(new URL(`../assets/${b.path}`,import.meta.url)));
  }
 }
});

for(const fps of [30,60]) test(`Chain boss follows a continuous 82-part trail across the map (${fps}fps)`,()=>{
 fresh();const b=g.startChainBoss({skipEntrance:true});assert.equal(b.segments.length,82);assert.equal(b.segments[0].kind,'HEAD');
 assert.equal(b.segments.filter(p=>p.kind==='GUN').length,41);assert.equal(b.segments.filter(p=>p.kind==='BLADE').length,40);
 let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
 for(let n=0;n<30*fps;n++) {
  g.updateGame(1/fps);minX=Math.min(minX,b.x);maxX=Math.max(maxX,b.x);minY=Math.min(minY,b.y);maxY=Math.max(maxY,b.y);
  for(let i=1;i<b.segments.length;i++) {const p=b.segments[i],q=b.segments[i-1],d=Math.hypot(p.x-q.x,p.y-q.y);assert.ok(Number.isFinite(d) && d>=0 && d<=42.01,`connected gap ${d}`);}
 }
 assert.ok(maxX-minX>750);assert.ok(maxY-minY>350);assert.equal(b.barId,'Chain_Boss');
 assert.ok(s.enemyBullets.every(b=>b.path==='bullets/Colors/Red/Orb.png'));
 assert.equal(g.getChainBladeCapsules(b).length,82);
});
test('Chain body takes shared HP damage once per piercing projectile',()=>{
 fresh();const b=g.startChainBoss({skipEntrance:true}),part=b.segments[10],hp=b.hp;b.segments.forEach(p=>{p.x=1000;p.y=600;});part.x=700;part.y=300;
 const shot={x:part.x,y:part.y,vx:0,vy:0,radius:6,damage:25,piercing:true,hitTargets:new Set()};
 s.playerBullets.push(shot);g.updatePlayerBullets(0);g.updatePlayerBullets(0);assert.equal(b.hp,hp-12.5);
});
test('Chain blades have contact damage and the encounter resets cleanly',()=>{
 fresh();const b=g.startChainBoss({skipEntrance:true}),blade=g.getChainBladeCapsules(b).find(c=>c.b.x>100&&c.b.x<1180&&c.b.y>100&&c.b.y<620);s.player.x=blade.b.x;s.player.y=blade.b.y;s.player.invulnTimer=0;
 g.updateGame(0);assert.equal(s.player.hp,3);g.resetGame();assert.equal(s.boss,null);assert.equal(s.enemyBullets.length,0);
});
test('Skill laser can damage a chain body independently of the head',()=>{
 fresh();const b=g.startChainBoss({skipEntrance:true}),part=b.segments[12];part.x=700;part.y=300;s.player.x=40;s.player.y=part.y;
 const hp=b.hp;g.applyPlayerSkillLaserTick();assert.ok(b.hp<hp);
});

test('Chain exits all four edges during survival, attacks at lower density, and remains invulnerable',()=>{
 fresh();const b=g.startChainBoss({skipEntrance:true,combat:false,campaign:true});let left=false,right=false,top=false,bottom=false,returned=false,wasOutside=false,sawOrb=false,sawHead=false,sawCurrent=false;
 for(let i=0;i<50*60;i++){g.updateGame(1/60);left ||= b.x<0;right ||= b.x>g.CONFIG.CANVAS_WIDTH;top ||= b.y<0;bottom ||= b.y>g.CONFIG.CANVAS_HEIGHT;
  sawOrb ||= s.enemyBullets.length>0;sawHead ||= s.lasers.some(l=>l.kind==='CHAIN_HEAD');sawCurrent ||= s.lasers.some(l=>l.kind==='CHAIN_CURRENT');assert.equal(new Set(s.lasers.filter(l=>l.kind==='CHAIN_CURRENT').map(l=>l.chainSegmentIndex)).size,s.lasers.filter(l=>l.kind==='CHAIN_CURRENT').length);
  const outside=b.x<0||b.x>g.CONFIG.CANVAS_WIDTH||b.y<0||b.y>g.CONFIG.CANVAS_HEIGHT;if(wasOutside&&!outside)returned=true;wasOutside=outside;
 }
 assert.ok(left&&right&&top&&bottom&&returned);assert.equal(s.enemies.length,0);assert.ok(sawOrb&&sawHead&&sawCurrent);
 const part=b.segments[4],hp=b.hp;s.playerBullets=[{x:part.x,y:part.y,vx:0,vy:0,radius:6,damage:100}];g.updatePlayerBullets(0);g.applyPlayerSkillLaserTick();assert.equal(b.hp,hp);
 s.tierWaveElapsed=59.99;g.updateGame(0.02);assert.equal(s.boss,b);assert.equal(s.phase,'BOSS');assert.equal(b.combat,true);
});
test('Chain head takes three times body damage for ordinary and skill attacks',()=>{
 for(const head of [false,true]) {
  fresh();const b=g.startChainBoss({skipEntrance:true});b.segments.forEach(p=>{p.x=1000;p.y=650;});const part=b.segments[head?0:5];part.x=700;part.y=300;
  s.playerBullets=[{x:700,y:300,vx:0,vy:0,radius:6,damage:20}];g.updatePlayerBullets(0);assert.equal(b.hp,12000-(head?30:10));
  b.hp=12000;s.player.x=100;s.player.y=300;s.player.skills.laser.damagePerTick=20;g.applyPlayerSkillLaserTick();assert.equal(b.hp,12000-(head?30:10));
 }
});
test('Chain forward head laser and thin red core currents follow their moving emitters',()=>{
 fresh();const b=g.startChainBoss({skipEntrance:true}),head=g.fireChainLaser(b,0),core=g.fireChainLaser(b,4),angle=head.angle,coreAngle=core.angle;
 assert.equal(head.kind,'CHAIN_HEAD');assert.equal(core.kind,'CHAIN_CURRENT');assert.equal(core.color,'Red');assert.equal(g.getLaserStageThicknessPx(core,3),2);
 assert.equal(core.stage,1);assert.equal(core.damage,1);assert.equal(core.stunDuration,0.3);assert.equal(core.length,2200);
 g.updateGame(0.1);assert.equal(core.ox,b.segments[4].x);assert.equal(core.oy,b.segments[4].y);assert.equal(head.angle,b.segments[0].angle);assert.equal(core.angle,coreAngle);
});
test('Chain saws sway side to side locally, and body bullets travel at 220 pixels per second',()=>{
 fresh();const b=g.startChainBoss({skipEntrance:true}),part=b.segments[0];part.x=800;part.y=300;part.angle=-Math.PI/2;
 b.age=0;const a=g.getChainSawPoses(b);b.age=0.2;const c=g.getChainSawPoses(b);
 assert.equal(a[0].y,c[0].y);assert.notEqual(a[0].x,c[0].x);assert.notEqual(a[0].rotation,c[0].rotation);
 b.segments[1].fireCooldown=0;g.updateGame(0);assert.ok(s.enemyBullets.length);assert.ok(s.enemyBullets.every(p=>Math.abs(Math.hypot(p.vx,p.vy)-220)<1e-6));
});

test('Aimed chain rays lock their launch direction while the player moves',()=>{
 fresh();const b=g.startChainBoss({skipEntrance:true});s.player.x=350;s.player.y=300;
 for(const index of [5]) {
  const l=g.fireChainLaser(b,index),angle=l.angle;
  assert.ok(Math.abs(angle-Math.atan2(s.player.y-l.oy,s.player.x-l.ox))<1e-9);
  s.player.x=650;s.player.y=600;g.updateGame(0.2);assert.equal(l.angle,angle);
  l.stage=3;g.updateGame(0.1);assert.equal(l.angle,angle);
 }
});
test('Chain rays render above the complete body and use the separate knife halves',()=>{
 fresh();const b=g.startChainBoss({skipEntrance:true}),l=g.fireChainLaser(b,5);l.stage=3;
 const offset=imageDraws.length,paintOffset=paintOrder.length;g.step(0);const draws=imageDraws.slice(offset);
 const body=g.assets.images.get('bosses/Chain_Boss/Parts/Body_Blade.png'),knife=g.assets.images.get('bosses/Chain_Boss/Parts/Blade.png');
 const ordered=paintOrder.slice(paintOffset);
 assert.ok(ordered.findIndex(d=>d.kind==='ray-end')>ordered.findLastIndex(d=>d.kind==='image'&&d.args[0]===body));
 const cuts=draws.filter(d=>d[0]===knife);assert.ok(cuts.length>0&&cuts.length%2===0);assert.ok(cuts.every(d=>d[1]===8||d[1]===17));assert.ok(cuts.every(d=>d[3]===8));
});

test('Head ray fires forward without aiming at the player; core rays alone aim at the player',()=>{
 fresh();const b=g.startChainBoss({skipEntrance:true});s.player.x=300;s.player.y=600;
 const head=g.fireChainLaser(b,0);assert.equal(head.angle,b.segments[0].angle);
 s.player.y=100;g.updateGame(0.1);assert.equal(head.angle,b.segments[0].angle);
});

test('Each chain body has independent cooldowns and a full-path harmless electric warning',()=>{
 fresh();const b=g.startChainBoss({skipEntrance:true});
 const parts=b.segments.slice(1);assert.equal(new Set(parts.map(p=>p.currentBossInterval)).size,81);
 assert.ok(parts.every(p=>p.currentBossInterval===p.currentWaveInterval&&p.currentWaveInterval>=24&&p.currentWaveInterval<=36));
 parts.forEach(p=>p.currentCooldown=100);parts[3].currentCooldown=0;g.updateGame(0);
 const beam=s.lasers.find(l=>l.chainSegmentIndex===4);assert.ok(beam);assert.equal(b.segments[4].currentCooldown,b.segments[4].currentBossInterval);assert.equal(b.segments[5].currentCooldown,100);
 assert.ok(beam.stage1Time+beam.stage2Time>=1.4-1e-8);assert.equal(beam.stage,1);
 const offset=rectDraws.length;g.renderLaserBeam(beam);assert.ok(rectDraws.slice(offset).some(r=>r[3]===14));assert.equal(g.getLaserStageThicknessPx(beam,3),2);
});

for(const combat of [false,true])for(const fps of [30,60]) test(`Chain charges start individually with a real gap and independent cooldowns (${combat?'boss':'wave'}, ${fps}fps)`,()=>{
 fresh();const b=g.startChainBoss({skipEntrance:true,combat});b.headLaserCooldown=100;
 b.segments.slice(1).forEach(p=>p.currentCooldown=100);b.segments[1].currentCooldown=-2;b.segments[2].currentCooldown=-3;
 g.updateGame(0);assert.equal(s.lasers.length,1);assert.equal(s.lasers[0].chainSegmentIndex,2);
 assert.equal(b.segments[2].currentCooldown,combat?b.segments[2].currentBossInterval:b.segments[2].currentWaveInterval);
 assert.equal(b.segments[1].currentCooldown,-2);const gap=b.laserStartGap;
 assert.ok(gap>=1.3&&gap<=1.7);
 let elapsed=0;while(elapsed+1/fps<gap-1e-9){g.updateGame(1/fps);elapsed+=1/fps;assert.ok(!s.lasers.some(l=>l.chainSegmentIndex===1));}
 g.updateGame(1/fps);assert.ok(s.lasers.some(l=>l.chainSegmentIndex===1));
 const cooldown=b.segments[1].currentCooldown,delay=b.laserStartGap;s.mode='PAUSED';g.updateGame(5);
 assert.equal(b.segments[1].currentCooldown,cooldown);assert.equal(b.laserStartGap,delay);
});

for(const fps of [30,60])test(`Chain first enters from the front, fully retreats, then re-enters for combat (${fps}fps)`,()=>{
 fresh();const b=g.startChainBoss({combat:false,campaign:true});
 assert.equal(b.pathState,'WAVE_ENTER');assert.ok(b.segments.every(p=>p.x>g.CONFIG.CANVAS_WIDTH));assert.equal(b.entering,true);
 tick(1.3,fps);assert.equal(b.pathState,'ROAM');assert.ok(b.segments.some(p=>p.x<g.CONFIG.CANVAS_WIDTH));
 s.tierWaveElapsed=59.99;g.updateGame(0.02);assert.equal(b.pathState,'RETREAT');assert.equal(b.entering,true);
 assert.equal(s.phase,'BOSS');assert.equal(s.lasers.length,0);const hp=b.hp;g.applyPlayerSkillLaserTick();assert.equal(b.hp,hp);
 let elapsed=0;while(b.pathState==='RETREAT'&&elapsed<12){g.updateGame(1/fps);elapsed+=1/fps;}
 assert.equal(b.pathState,'BOSS_ENTER');assert.ok(b.segments.every(p=>p.x>g.CONFIG.CANVAS_WIDTH));
 tick(1.3,fps);assert.equal(b.pathState,'ROAM');assert.equal(b.entering,false);assert.equal(b.combat,true);assert.equal(b.hp,hp);
});
for(const fps of [30,60])test(`Chain phase two retreats invulnerably at 40%, grows offscreen, and starts from the front (${fps}fps)`,()=>{
 fresh();const b=g.startChainBoss({skipEntrance:true});b.hp=b.maxHp*0.401;g.updateGame(0);assert.equal(b.phase2Triggered,false);
 b.hp=b.maxHp*0.4;g.updateGame(0);assert.equal(b.pathState,'P2_RETREAT');assert.equal(b.entering,true);assert.equal(b.segments.length,82);
 const hp=b.hp;s.player.x=b.x-100;s.player.y=b.y;g.applyPlayerSkillLaserTick();assert.equal(b.hp,hp);
 let time=0;while(!b.growthDone&&time<35){const x=b.x,y=b.y;g.updateGame(1/fps);time+=1/fps;
  if(!b.growthDone){assert.equal(b.segments.length,82);assert.ok(Math.hypot(b.x-x,b.y-y)<=420/fps+0.1);}
 }
 assert.equal(b.growthDone,true);assert.equal(b.segments.length,1400);assert.ok(b.segments.every(p=>p.x>g.CONFIG.CANVAS_WIDTH));
 assert.equal(b.pathState,'P2_TRANSIT');assert.equal(b.usedRushZones[0],1);assert.equal(b.entering,true);
 while(b.pathState!=='P2_AIM'&&time<45){g.updateGame(1/fps);time+=1/fps;}
 assert.equal(b.pathState,'P2_AIM');assert.equal(b.entering,false);assert.equal(b.rushSource.x,g.CONFIG.CANVAS_WIDTH+180);
});
for(const fps of [30,60])test(`Five continuous corridors survive the return, then the head starts lasers (${fps}fps)`,()=>{
 fresh();const b=g.startChainBoss({skipEntrance:true});b.hp=b.maxHp*0.4;g.updateGame(0);
 let elapsed=0;
 while(b.pathState!=='P2_LASER'&&elapsed<150){
  const x=b.x,y=b.y,phase=b.pathState,grown=b.growthDone;g.updateGame(1/fps);elapsed+=1/fps;
  if(phase!==b.pathState&&['P2_TRANSIT','P2_RETURN'].includes(b.pathState)&&b.rushCount>0){const end=b.travelCurve.at(-1);for(const point of b.travelCurve)if(point.x>0&&point.x<g.CONFIG.CANVAS_WIDTH&&point.y>0&&point.y<g.CONFIG.CANVAS_HEIGHT)assert.ok(Math.hypot(point.x-end.x,point.y-end.y)<280,'return crossed the arena');}
  if(grown===b.growthDone)assert.ok(Math.hypot(b.x-x,b.y-y)<=(['P2_DASH','P2_EXIT'].includes(phase)?1500:phase==='P2_RETREAT'?420:560)/fps+0.1,`head jumped during ${phase}`);
  for(let i=1;i<b.segments.length;i++) {
    const p=b.segments[i],a=b.segments[i-1],distance=Math.hypot(p.x-a.x,p.y-a.y);
    assert.ok(distance<=42.02&&distance>1,`offscreen bend collapsed at ${i}: ${distance}`);
    if(p.x>60&&p.x<g.CONFIG.CANVAS_WIDTH-60&&p.y>60&&p.y<g.CONFIG.CANVAS_HEIGHT-60)assert.ok(Math.abs(distance-42)<0.02,`straight corridor spacing changed at ${i}: ${distance}`);
  }
 }
 assert.equal(b.pathState,'P2_LASER');assert.equal(b.rushCount,5);assert.equal(b.corridors.length,5);assert.equal(new Set(b.usedRushZones).size,4);assert.equal(b.usedRushZones[0],1);
 for(const corridor of b.corridors){const dx=corridor.end.x-corridor.start.x,dy=corridor.end.y-corridor.start.y,len=dx*dx+dy*dy;
  const count=b.segments.slice(1).filter(p=>{const t=((p.x-corridor.start.x)*dx+(p.y-corridor.start.y)*dy)/len;return t>=0&&t<=1&&Math.hypot(p.x-corridor.start.x-t*dx,p.y-corridor.start.y-t*dy)<2;}).length;
  assert.ok(count>=4,`corridor disappeared: ${count} joints`);
 }
 assert.ok(s.enemyBullets.length<=16);assert.ok(s.lasers.filter(l=>l.kind==='CHAIN_CURRENT').length<=2);
 tick(4,fps);assert.equal(b.rushCount,5);assert.ok(s.lasers.some(l=>l.kind==='CHAIN_HEAD')||b.headLaserCooldown<10);
 g.handleBossDefeated();assert.equal(s.boss,null);assert.equal(s.lasers.length,0);
});
test('Phase two body corridors pass ordinary and piercing shots without damaging boss health',()=>{
 for(const piercing of [false,true]){
  fresh();const b=g.startChainBoss({skipEntrance:true});b.phase2Triggered=true;b.pathState='P2_LASER';
  b.segments.forEach(p=>{p.x=1100;p.y=650;});b.segments[0].x=900;b.segments[0].y=150;b.segments[1].x=700;b.segments[1].y=300;
  const hp=b.hp,shot={x:650,y:300,vx:100,vy:0,radius:6,damage:20,piercing,hitTargets:new Set()};s.playerBullets=[shot];
  g.updatePlayerBullets(0.5);assert.equal(b.hp,hp);assert.ok(s.playerBullets.includes(shot));assert.equal(shot.hitTargets.size,0);
  s.player.x=100;s.player.y=300;s.player.skills.laser.damagePerTick=20;g.applyPlayerSkillLaserTick();assert.equal(b.hp,hp);
  shot.x=900;shot.y=150;g.updatePlayerBullets(0);assert.equal(b.hp,hp-30);
 }
});
test('Chain normal movement replans different player-relative routes instead of repeating a fixed orbit',()=>{
 fresh();let b=g.startChainBoss({skipEntrance:true});g.updateGame(0);const first=JSON.stringify(b.travelCurve);
 fresh();b=g.startChainBoss({skipEntrance:true});g.updateGame(0);assert.notEqual(JSON.stringify(b.travelCurve),first);
 const routes=b.roamRoutes;tick(25);assert.ok(b.roamRoutes>routes);
});
test('Phase two aim locks before the rush and pauses without advancing',()=>{
 fresh();const b=g.startChainBoss({skipEntrance:true});b.hp=b.maxHp*0.4;g.updateGame(0);
 for(let t=0;t<45&&b.pathState!=='P2_AIM';t+=1/60)g.updateGame(1/60);
 while(b.pathState==='P2_AIM'&&!b.rushAimLocked)g.updateGame(1/60);
 assert.equal(b.pathState,'P2_AIM');const angle=b.segments[0].angle;s.player.y=650;g.updateGame(0.1);assert.equal(b.segments[0].angle,angle);
 const timer=b.rushTimer,x=b.x;s.mode='PAUSED';g.updateGame(5);assert.equal(b.rushTimer,timer);assert.equal(b.x,x);
});

test('Completed-corridor preview restores normal player damage and a safe playable starting point',()=>{
 fresh();const b=g.startChainBoss({skipEntrance:true});b.hp=b.maxHp*0.4;g.beginChainPhase2(b);g.previewChainCorridors(b);
 assert.equal(b.pathState,'P2_LASER');assert.equal(s.player.hp,s.player.maxHp);assert.equal(s.player.invulnTimer,0);assert.equal(s.debugInvincible,false);
 assert.ok(b.segments.every(part=>Math.hypot(s.player.x-part.x,s.player.y-part.y)>=42));assert.equal(s.player.fireCooldown,0.15);
});

test('Completed phase two has straight visible corridors and a long offscreen neck for vertical head movement',()=>{
 fresh();const b=g.startChainBoss({skipEntrance:true});b.hp=b.maxHp*0.4;g.beginChainPhase2(b);g.previewChainCorridors(b);s.player.invulnTimer=1e6;s.player.fireCooldown=1e6;
 assert.equal(b.pathState,'P2_LASER');b.frontStrikeCooldown=100;assert.ok(b.frontJoint.x>=g.CONFIG.CANVAS_WIDTH+1500);
 let minY=b.y,maxY=b.y;
 for(let frame=0;frame<12*60;frame++) {
  g.updateGame(1/60);minY=Math.min(minY,b.y);maxY=Math.max(maxY,b.y);
  for(let i=1;i<b.segments.length-1;i++) {
   const p=b.segments[i];if(p.x<0||p.x>g.CONFIG.CANVAS_WIDTH||p.y<0||p.y>g.CONFIG.CANVAS_HEIGHT)continue;
   const a=b.segments[i-1],c=b.segments[i+1],dot=((a.x-p.x)*(p.x-c.x)+(a.y-p.y)*(p.y-c.y))/(42*42);
   assert.ok(dot>0.9999,`visible bend at ${i}: ${dot}`);
  }
 }
 assert.ok(maxY-minY>150);assert.equal(b.corridors.length,5);
});
test('Phase two restores sparse visible-body bullets and independently charged thin currents',()=>{
 fresh();const b=g.startChainBoss({skipEntrance:true});b.hp=b.maxHp*0.4;g.beginChainPhase2(b);g.previewChainCorridors(b);s.player.invulnTimer=1e6;
 s.enemyBullets=[];s.lasers=[];b.headLaserCooldown=100;b.laserStartGap=0;b.p2BulletGap=0;b.p2BodyLaserGap=0;
 const gun=b.segments.find((p,i)=>p.kind==='GUN'&&p.x>50&&p.x<g.CONFIG.CANVAS_WIDTH-50&&p.y>50&&p.y<g.CONFIG.CANVAS_HEIGHT-50&&g.isChainCorridorPart(b,p,i));assert.ok(gun);
 b.segments.forEach(p=>{p.fireCooldown=100;p.currentCooldown=100;});gun.fireCooldown=0;gun.currentCooldown=0;
 g.updateGame(0);assert.equal(s.enemyBullets.length,2);assert.equal(s.lasers.filter(l=>l.kind==='CHAIN_CURRENT').length,1);
 assert.ok(b.p2BulletGap>=0.8&&b.p2BulletGap<=1.2);assert.ok(b.p2BodyLaserGap>=1.6&&b.p2BodyLaserGap<=2.2);
 const beam=s.lasers[0];assert.equal(beam.stage,1);assert.equal(beam.stunDuration,0.3);assert.equal(g.getLaserStageThicknessPx(beam,3),2);
 tick(0.6);assert.ok(s.enemyBullets.length<=2);assert.equal(s.lasers.filter(l=>l.kind==='CHAIN_CURRENT').length,1);
});

test('The front head continuously bobs between lunges while attacking, without target-wait pauses',()=>{
 fresh();const b=g.startChainBoss({skipEntrance:true});b.hp=b.maxHp*0.4;g.beginChainPhase2(b);g.previewChainCorridors(b);s.player.invulnTimer=1e6;s.player.fireCooldown=1e6;
 b.frontStrikeCooldown=100;
 let stalled=0,maxStalled=0,sign=0,reversals=0,movedDuringBeam=false;
 for(let i=0;i<13*60;i++){const y=b.y;g.updateGame(1/60);const dy=b.y-y;
  if(Math.abs(dy)<0.01){stalled++;maxStalled=Math.max(maxStalled,stalled);}else{stalled=0;const next=Math.sign(dy);if(sign&&next!==sign)reversals++;sign=next;}
  if(s.lasers.some(l=>l.kind==='CHAIN_HEAD'&&l.stage===3)&&Math.abs(dy)>0.05)movedDuringBeam=true;
 }
 assert.ok(maxStalled<=4);assert.ok(reversals>=2);assert.ok(movedDuringBeam);
});
test('Phase-two bullets and current originate from actual corridor hull ports, not spare neck segments',()=>{
 fresh();const b=g.startChainBoss({skipEntrance:true});b.hp=b.maxHp*0.4;g.beginChainPhase2(b);g.previewChainCorridors(b);s.player.invulnTimer=1e6;
 s.enemyBullets=[];s.lasers=[];b.headLaserCooldown=100;b.laserStartGap=0;b.p2BulletGap=0;b.p2BodyLaserGap=0;
 const visible=p=>p.x>30&&p.x<g.CONFIG.CANVAS_WIDTH-30&&p.y>30&&p.y<g.CONFIG.CANVAS_HEIGHT-30;
 const corridor=b.segments.find((p,i)=>p.kind==='GUN'&&visible(p)&&g.isChainCorridorPart(b,p,i));
 const neck=b.segments.find((p,i)=>i>0&&i<=b.frontNeckCount&&p.kind==='GUN'&&visible(p));assert.ok(corridor&&neck);
 b.segments.forEach(p=>{p.fireCooldown=100;p.currentCooldown=100;});neck.fireCooldown=-1000;neck.currentCooldown=-1000;corridor.fireCooldown=0;corridor.currentCooldown=0;
 g.updateGame(0);assert.equal(s.enemyBullets.length,2);
 const [a,c]=s.enemyBullets;assert.ok(Math.abs((a.x+c.x)/2-corridor.x)<1);assert.ok(Math.abs((a.y+c.y)/2-corridor.y)<1);
 for(const bullet of s.enemyBullets){assert.ok(Math.abs(Math.hypot(bullet.x-corridor.x,bullet.y-corridor.y)-30)<1);assert.ok((bullet.x-corridor.x)*bullet.vx+(bullet.y-corridor.y)*bullet.vy>0);}
 const beam=s.lasers.find(l=>l.kind==='CHAIN_CURRENT');assert.ok(beam);assert.equal(beam.chainSegmentIndex,b.segments.indexOf(corridor));assert.equal(beam.ox,corridor.x);assert.equal(beam.oy,corridor.y);
 assert.equal(neck.currentCooldown,-1000);
});
test('Post-rush spare neck prevents an aim-transition snap and dash speed eases down continuously',()=>{
 fresh();const b=g.startChainBoss({skipEntrance:true});b.hp=b.maxHp*0.4;g.beginChainPhase2(b);
 let aims=0,checkedSecondAim=false,exitFrames=0,previousSpeed=1501,firstSpeed=0,lastSpeed=0;
 for(let t=0;t<100&&!checkedSecondAim;t+=1/60){
  const phase=b.pathState,x=b.x,y=b.y,newAim=phase==='P2_AIM'&&b.rushTimer===0;
  const visible=(phase==='P2_TRANSIT'||newAim)?b.segments.map((p,i)=>({i,x:p.x,y:p.y})).filter(p=>p.x>0&&p.x<g.CONFIG.CANVAS_WIDTH&&p.y>0&&p.y<g.CONFIG.CANVAS_HEIGHT):[];
  g.updateGame(1/60);
  if(phase==='P2_EXIT'){const speed=Math.hypot(b.x-x,b.y-y)*60;if(!exitFrames)firstSpeed=speed;assert.ok(speed<=previousSpeed+0.01);previousSpeed=speed;lastSpeed=speed;exitFrames++;}
  if(phase==='P2_TRANSIT'&&b.pathState==='P2_AIM'){aims++;assert.ok(b.aimNeckCount>=12);assert.ok(Math.hypot(b.x-x,b.y-y)*60<120);if(aims===2)for(const p of visible)assert.ok(Math.hypot(b.segments[p.i].x-p.x,b.segments[p.i].y-p.y)<20,'corridor body snapped during aim entry');}
  if(newAim&&aims===2){for(const p of visible)assert.ok(Math.hypot(b.segments[p.i].x-p.x,b.segments[p.i].y-p.y)<20,'corridor body snapped when the spare neck engaged');checkedSecondAim=true;}
 }
 assert.equal(aims,2);assert.ok(checkedSecondAim);assert.ok(exitFrames>30);assert.ok(firstSpeed>1400&&lastSpeed<570);
});

for(const fps of [30,60])test(`Five-rush body motion stays continuous through returns and aiming (${fps}fps)`,()=>{
 vm.runInContext(`globalThis.motionSeed=${fps===30?1:8};globalThis.savedMotionRandom=Math.random;Math.random=()=>{motionSeed=(motionSeed*1664525+1013904223)>>>0;return motionSeed/4294967296}`,context);
 try {
  fresh();const b=g.startChainBoss({skipEntrance:true});b.hp=b.maxHp*0.4;g.beginChainPhase2(b);
  let frontFrames=0;
  for(let t=0;t<130&&frontFrames<fps*3;t+=1/fps) {
   const phase=b.pathState,old=b.growthDone?b.segments.map(p=>({x:p.x,y:p.y})):[];
   g.updateGame(1/fps);
   const maximum=['P2_DASH','P2_EXIT'].includes(phase)?1500:phase==='P2_AIM'?80:phase==='P2_LASER'?450:560;
   if(old.length&&b.growthDone)for(let i=1;i<old.length;i++) {
    const p=old[i];if(p.x<0||p.x>1284||p.y<0||p.y>724)continue;
    assert.ok(Math.hypot(b.segments[i].x-p.x,b.segments[i].y-p.y)<=maximum/fps+0.6,`visible hull jumped in ${phase} at ${i}`);
   }
   if(b.pathState==='P2_LASER')frontFrames++;
  }
  assert.equal(b.rushCount,5);assert.equal(b.corridors.length,5);assert.ok(frontFrames>=fps*3);
  assert.equal(new Set(b.usedRushZones.slice(0,4)).size,4);
  assert.notEqual(b.usedRushZones[3],b.usedRushZones[4]);
 } finally {vm.runInContext('Math.random=globalThis.savedMotionRandom',context);}
});
test('Completed corridors attack at a measured moderate rate with bullet limits and visible laser warnings',()=>{
 fresh();const b=g.startChainBoss({skipEntrance:true});b.hp=b.maxHp*0.4;g.beginChainPhase2(b);g.previewChainCorridors(b);
 s.player.invulnTimer=1e6;s.player.fireCooldown=1e6;s.enemyBullets=[];s.lasers=[];b.headLaserCooldown=100;
 b.segments.forEach(p=>{p.fireCooldown=0;p.currentCooldown=0;});b.p2BulletGap=b.p2BodyLaserGap=b.laserStartGap=0;
 b.frontStrikeCooldown=100;
 const shots=new Set(),beams=new Set();
 for(let i=0;i<20*30;i++) {
  g.updateGame(1/30);assert.ok(s.enemyBullets.length<=16);
  for(const shot of s.enemyBullets)shots.add(shot);
  for(const beam of s.lasers.filter(l=>l.kind==='CHAIN_CURRENT')){if(!beams.has(beam))assert.equal(beam.stage,1);beams.add(beam);}
 }
 assert.ok(shots.size>=28&&shots.size<=52,`20-second bullet count: ${shots.size}`);
 assert.ok(beams.size>=8&&beams.size<=14,`20-second current count: ${beams.size}`);
});

test('Chain current draws one uninterrupted full-length electric path without sprite seams',()=>{
 fresh();const points=g.getChainCurrentPoints(2200,1.4);
 assert.equal(points[0].x,0);assert.equal(points.at(-1).x,2200);
 for(let i=1;i<points.length;i++){assert.ok(points[i].x>points[i-1].x);assert.ok(points[i].x-points[i-1].x<=12);assert.ok(Math.abs(points[i].y)<=2);}
 assert.notEqual(JSON.stringify(points),JSON.stringify(g.getChainCurrentPoints(2200,1.6)));
 const before=imageDraws.length;g.renderLaserBeam({kind:'CHAIN_CURRENT',stage:3,length:2200,elapsed:1.4,ox:900,oy:300,angle:Math.PI});
 assert.equal(imageDraws.length,before,'thin current must not tile or squash sprite strips');
});
for(const fps of [30,60])test(`Front head telegraphs a locked short lunge, returns smoothly and repeats (${fps}fps)`,()=>{
 fresh();const b=g.startChainBoss({skipEntrance:true});b.hp=b.maxHp*0.4;g.beginChainPhase2(b);g.previewChainCorridors(b);
 s.player.invulnTimer=1e6;s.player.fireCooldown=1e6;s.enemyBullets=[];s.lasers=[];
 s.player.x=180;s.player.y=100;const x=b.x,y=b.y;
 g.fireChainLaser(b);assert.ok(s.lasers.some(l=>l.kind==='CHAIN_HEAD'));
 assert.equal(g.beginChainFrontStrike(b),true);assert.equal(g.beginChainFrontStrike(b),false);
 assert.equal(b.frontStrike.phase,'WARN');assert.ok(b.frontStrike.distance<=650);assert.equal(s.lasers.filter(l=>l.kind==='CHAIN_HEAD').length,0);
 const end={...b.frontStrike.end};s.player.y=650;
 tick(0.5,fps);assert.equal(b.x,x);assert.equal(b.y,y);assert.equal(b.frontStrike.end.y,end.y);
 const timer=b.frontStrike.timer;s.mode='PAUSED';g.updateGame(3);assert.equal(b.frontStrike.timer,timer);s.mode='PLAYING';
 let furthest=0,seenOut=false,seenRecoil=false,recoilSeconds=0,peakRecoil=0,peakOut=0,lastOut=0;
 for(let t=0;t<10&&b.frontStrike;t+=1/fps){
  const phase=b.frontStrike.phase,oldX=b.x,oldY=b.y;g.updateGame(1/fps);const speed=Math.hypot(b.x-oldX,b.y-oldY)*fps;
  if(phase==='RECOIL'){recoilSeconds+=1/fps;peakRecoil=Math.max(peakRecoil,speed);}
  if(phase==='OUT'){peakOut=Math.max(peakOut,speed);lastOut=speed;}
  furthest=Math.max(furthest,Math.hypot(b.x-x,b.y-y));
  assert.ok(Math.hypot(b.x-oldX,b.y-oldY)<=1100/fps+0.1);
  seenOut ||= b.frontStrike?.phase==='OUT';seenRecoil ||= b.frontStrike?.phase==='RECOIL';
  assert.equal(s.lasers.filter(l=>l.kind==='CHAIN_HEAD').length,0);
 }
 assert.ok(seenOut&&seenRecoil&&furthest>400);assert.equal(b.frontStrike,null);
 assert.ok(recoilSeconds>3&&peakRecoil<=340.1&&peakOut>700&&lastOut<peakOut*.5);
 assert.ok(Math.hypot(b.x-x,b.y-y)<0.01);assert.ok(b.frontStrikeCooldown>=11&&b.frontStrikeCooldown<=14);
 assert.equal(b.rushCount,5);assert.equal(b.corridors.length,5);
 b.frontStrikeCooldown=0;g.updateGame(1/fps);assert.equal(b.frontStrike.phase,'WARN');
});

for(const fps of [30,60])test(`Chain whip bends with inertia and sweeps both vertical edges around its hidden pivot (${fps}fps)`,()=>{
 fresh();const b=g.startChainBoss({skipEntrance:true});b.hp=b.maxHp*0.4;g.beginChainPhase2(b);g.previewChainCorridors(b);
 s.player.invulnTimer=1e6;s.player.fireCooldown=1e6;
 g.beginChainFrontStrike(b,'WHIP');assert.equal(b.frontStrike.type,'WHIP');assert.equal(b.frontStrike.phase,'WARN');
 tick(1.15,fps);assert.equal(b.frontStrike.phase,'SWING');
 const strike=b.frontStrike,index=strike.pivotIndex,pivot={...strike.pivot},tail=b.segments.slice(index).map(p=>({x:p.x,y:p.y}));
 assert.ok(pivot.x>g.CONFIG.CANVAS_WIDTH);assert.ok(index>3);
 let minY=b.y,maxY=b.y,maxLag=0,swingSeconds=0;
 while(b.frontStrike?.phase==='SWING') {
  swingSeconds+=1/fps;g.updateGame(1/fps);minY=Math.min(minY,b.y);maxY=Math.max(maxY,b.y);
  maxLag=Math.max(maxLag,Math.abs(strike.whipAngles[0]-strike.whipAngles.at(-1)));
  assert.ok(Math.hypot(b.segments[index].x-pivot.x,b.segments[index].y-pivot.y)<0.001);
  for(let i=0;i<tail.length;i++)assert.ok(Math.hypot(b.segments[index+i].x-tail[i].x,b.segments[index+i].y-tail[i].y)<0.001);
  for(let i=1;i<=index;i++)assert.ok(Math.abs(Math.hypot(b.segments[i].x-b.segments[i-1].x,b.segments[i].y-b.segments[i-1].y)-42)<0.05);
 }
 assert.ok(swingSeconds>2.7&&swingSeconds<3.3);
 assert.ok(minY<70&&maxY>g.CONFIG.CANVAS_HEIGHT-70,`vertical sweep ${minY}..${maxY}`);assert.ok(maxLag>0.15);assert.equal(b.rushCount,5);assert.equal(b.corridors.length,5);
 tick(9,fps);assert.equal(b.frontStrike,null);assert.equal(b.nextFrontAttack,'LUNGE');
});

for(const fps of [30,60])test(`Lunge and whip restore a straight canonical front neck without accumulating folds (${fps}fps)`,()=>{
 fresh();const b=g.startChainBoss({skipEntrance:true});b.hp=b.maxHp*.5;g.beginChainPhase2(b);g.previewChainCorridors(b);
 s.player.invulnTimer=1e6;s.player.fireCooldown=1e6;
 for(const type of ['LUNGE','WHIP','LUNGE']) {
  g.beginChainFrontStrike(b,type);const rest=b.frontNeck.rest.map(p=>({x:p.x,y:p.y})),n=b.frontNeck.count;
  let elapsed=0,lastReturnSpeed=0;
  while(b.frontStrike&&elapsed<14) {
   const phase=b.frontStrike.phase,x=b.x,y=b.y;g.updateGame(1/fps);elapsed+=1/fps;
   if(phase==='RECOIL') {const speed=Math.hypot(b.x-x,b.y-y)*fps;assert.ok(speed<=340.1);lastReturnSpeed=speed;}
   assert.notEqual(b.frontStrike?.phase,'RETURN');
  }
  assert.equal(b.frontStrike,null);assert.equal(b.frontNeck,null);assert.ok(lastReturnSpeed<100);
  for(let i=0;i<=n;i++)assert.ok(Math.hypot(b.segments[i].x-rest[i].x,b.segments[i].y-rest[i].y)<0.001,`neck did not restore at ${i}`);
  const head=b.segments[0],first=b.segments[1],dx=first.x-head.x,dy=first.y-head.y;
  for(let i=2;i<=b.frontNeckCount;i++)if(b.segments[i].x<g.CONFIG.CANVAS_WIDTH)assert.ok(Math.abs((b.segments[i].x-head.x)*dy-(b.segments[i].y-head.y)*dx)<0.01);
 }
});

test('Whip spring simulation is stable across frame rates, keeps link length, and dissipates recoil energy',()=>{
 const snapshots=[];
 for(const fps of [30,60]) {
  const segments=Array.from({length:17},(_,i)=>({x:900+i*42,y:362,angle:Math.PI}));
  const boss={segments},strike={pivotIndex:16,pivot:{x:segments[16].x,y:362},poses:segments.map(p=>({...p}))};
  g.initializeChainWhipPhysics(strike);
  let minY=362,maxY=362;
  for(let frame=0;frame<4.2*fps;frame++) {
   g.advanceChainWhipPhysics(boss,strike,1/fps);minY=Math.min(minY,segments[0].y);maxY=Math.max(maxY,segments[0].y);
   for(let i=1;i<segments.length;i++)assert.ok(Math.abs(Math.hypot(segments[i].x-segments[i-1].x,segments[i].y-segments[i-1].y)-42)<1e-7);
  }
  assert.ok(minY<70&&maxY>654);assert.ok(Math.abs(strike.whipAngles.at(-1))>0.01,'tip should retain inertia when the root stops');
  snapshots.push(segments.map(p=>({x:p.x,y:p.y})));
  const energy=()=>{
   let sum=0;for(let j=1;j<strike.whipAngles.length;j++){const mass=1+j/(strike.whipAngles.length-1);sum+=.5*mass*strike.whipVelocity[j]**2+600*(strike.whipAngles[j]-strike.whipAngles[j-1])**2;}return sum;
  };
  const before=energy();for(let i=0;i<2*fps;i++)g.advanceChainWhipPhysics(boss,strike,1/fps);
  assert.ok(energy()<before*.8,'damping should remove residual swing energy');
 }
 for(let i=0;i<snapshots[0].length;i++)assert.ok(Math.hypot(snapshots[0][i].x-snapshots[1][i].x,snapshots[0][i].y-snapshots[1][i].y)<0.1);
});

for(const fps of [30,60])test(`Whip settles in place without a turn-around and dash spare links stay hidden (${fps}fps)`,()=>{
 fresh();const b=g.startChainBoss({skipEntrance:true});b.hp=b.maxHp*.4;g.beginChainPhase2(b);g.previewChainCorridors(b);
 s.player.invulnTimer=1e6;s.player.fireCooldown=1e6;
 for(const type of ['WHIP','LUNGE']) {
  g.beginChainFrontStrike(b,type);let settled=false;
  for(let time=0;b.frontStrike&&time<14;time+=1/fps) {
   const phase=b.frontStrike.phase,old=b.segments.map(p=>({x:p.x,y:p.y}));
   g.updateGame(1/fps);assert.notEqual(b.frontStrike?.phase,'RETURN');
   if(type==='WHIP')settled ||= b.frontStrike?.phase==='SETTLE';
   if(type==='LUNGE'&&b.frontNeck&&['OUT','RECOIL'].includes(b.frontStrike?.phase)) {
    for(let i=b.frontNeck.visibleRootIndex+1;i<=b.frontNeck.count;i++)assert.ok(b.segments[i].x>=g.CONFIG.CANVAS_WIDTH+100,'offscreen reserve protruded into the arena');
   }
   if(phase==='RECOVER')for(let i=0;i<old.length;i++)if(old[i].x>0&&old[i].x<1284&&old[i].y>0&&old[i].y<724)assert.ok(Math.hypot(b.segments[i].x-old[i].x,b.segments[i].y-old[i].y)<1500/fps+1,'recovery visibly popped');
  }
  assert.equal(b.frontStrike,null);if(type==='WHIP')assert.ok(settled);
 }
});
test('Front patrol reaches both vertical ends quickly with changing speed, and pauses cleanly',()=>{
 fresh();const b=g.startChainBoss({skipEntrance:true});b.hp=b.maxHp*.4;g.beginChainPhase2(b);g.previewChainCorridors(b);
 s.player.invulnTimer=1e6;s.player.fireCooldown=1e6;b.frontStrikeCooldown=100;
 let min=b.y,max=b.y,peakSpeed=0;const speeds=new Set();
 for(let i=0;i<12*60;i++){const y=b.y,oldSpeed=b.frontPatrol.speed;g.updateGame(1/60);assert.ok(Math.abs(b.frontPatrol.speed-oldSpeed)<6,'patrol speed changed abruptly');min=Math.min(min,b.y);max=Math.max(max,b.y);peakSpeed=Math.max(peakSpeed,Math.abs(b.y-y)*60);speeds.add(Math.round(b.frontPatrol.speed));}
 assert.equal(min,76);assert.equal(max,648);assert.ok(peakSpeed>260&&peakSpeed<=380.1);assert.ok(speeds.size>4);
 const y=b.y,velocity=b.frontPatrol.velocity;s.mode='PAUSED';g.updateGame(3);assert.equal(b.y,y);assert.equal(b.frontPatrol.velocity,velocity);
});

function phase3Test(active=true) {
 fresh();s.currentTier=12;g.startTierBoss(12);const b=s.boss;b.entering=false;b.x=1000;b.y=362;
 g.enterErrorPhase3(b);s.player.x=420;s.player.y=362;
 if(active) {b.errorP3.age=6;g.updateErrorPhase3(b,0.001);}
 return b;
}
test('A lethal error-body hit starts phase three instead of healing, rewarding or advancing',()=>{
 fresh();s.currentTier=12;g.startTierBoss(12);const b=s.boss;b.entering=false;b.x=1000;b.y=300;b.hp=1;
 s.player.hp=2;g.spawnEnemyBullet(900,300,-100,0);g.createErrorNodes(b);
 g.spawnPlayerBullet({x:b.x,y:b.y,vx:0,vy:0,damage:100,radius:8});g.updatePlayerBullets(0);
 assert.equal(s.boss,b);assert.ok(b.errorP3);assert.equal(b.hp,1);assert.equal(s.mode,'PLAYING');assert.equal(s.phase,'BOSS');assert.equal(s.player.hp,2);
 assert.deepEqual(Array.from(b.errorP3.hands,h=>h.hp),[15000,15000]);
 for(const list of ['enemyBullets','lasers','errorNodes','errorClones','errorWaves','meteors','enemies'])assert.equal(s[list].length,0);
 assert.equal(g.canDamageBossWithPlayerAttack(b),false);
});
test('Hand emergence grants no hand damage, pauses, and holds the spawn source inside the aircraft',()=>{
 const b=phase3Test(false),p3=b.errorP3;
 assert.equal(g.errorPhase3.hit(p3,p3.hands[0],p3.hands[0].maxHp),false);
 for(const mode of ['PAUSED','REWARD','SUPPLY']) {s.mode=mode;g.updateGame(1);assert.equal(p3.age,0);}
 s.mode='PLAYING';g.updateGame(0.5);assert.ok(p3.age>0);
 for(const h of p3.hands)if(h.pose)assert.ok(Math.abs(h.pose.root.x-b.x)<10);
 assert.equal(p3.right-p3.left,g.CONFIG.CANVAS_WIDTH*0.8);
});
test('Ordinary and piercing shots damage each hand independently, once per piercing target, while keeping body HP separate',()=>{
 const b=phase3Test(),p3=b.errorP3,h=p3.hands[0],other=p3.hands[1],at=g.errorPhase3.palm(h.pose);
 g.spawnPlayerBullet({x:at.x,y:at.y,vx:0,vy:0,damage:123,radius:5});g.updatePlayerBullets(0);
 assert.equal(h.hp,h.maxHp-123);assert.equal(other.hp,other.maxHp);assert.equal(b.hp,1);assert.equal(s.playerBullets.length,0);
 g.spawnPlayerBullet({x:at.x,y:at.y,vx:0,vy:0,damage:200,radius:5,piercing:true});g.updatePlayerBullets(0);g.updatePlayerBullets(0);
 assert.equal(h.hp,h.maxHp-323);
 s.playerBullets=[];g.spawnPlayerBullet({x:b.x,y:b.y,vx:0,vy:0,damage:100000,radius:5});g.updatePlayerBullets(0);assert.equal(b.hp,1);
});
test('Skill laser keeps guaranteed ticks on hand targets and cannot damage the phase-three body',()=>{
 const b=phase3Test(),p3=b.errorP3,h=p3.hands[0];
 const m=g.getPlayerSkillLaserOrigin(),dy=m.y-g.errorPhase3.palm(h.pose).y;
 h.pose=g.errorPhase3.poseAt({x:900,y:m.y+10},{x:700,y:m.y},3.6);
 p3.hands[1].pose=g.errorPhase3.poseAt({x:900,y:50},{x:700,y:50},3.6);
 s.player.skills.laser.damagePerTick=200;g.applyPlayerSkillLaserTick();
 assert.equal(h.hp,h.maxHp-200);assert.equal(p3.hands[1].hp,p3.hands[1].maxHp);assert.equal(b.hp,1);
});
test('Glitch ground applies eight-second corruption with zero HP loss even through shield and invulnerability',()=>{
 const b=phase3Test(),p3=b.errorP3;
 for(const h of p3.hands)h.timer=100;
 g.errorPhase3.addPool(p3,{x:400,y:362},{x:460,y:362},22);
 s.player.hp=3;s.player.skills.shield.remaining=10;s.player.invulnTimer=100;
 g.updateErrorPhase3(b,0.45);assert.equal(s.player.hp,3);assert.equal(s.player.corruptionRemaining,8);
 s.player.x=300;s.player.corruptionRemaining=0;g.updateErrorPhase3(b,0.01);assert.equal(s.player.corruptionRemaining,0);
});
test('Boundary hands warn during entry and instantly kill after entry, including through shields and hit invulnerability',()=>{
 const b=phase3Test(false),p3=b.errorP3;s.player.x=80;s.player.skills.shield.remaining=10;s.player.invulnTimer=100;
 g.updateErrorPhase3(b,2);assert.equal(s.mode,'PLAYING');assert.equal(s.player.hp,5);
 p3.age=6;g.updateErrorPhase3(b,0.01);assert.equal(s.mode,'GAMEOVER');assert.equal(s.player.hp,0);
 const b2=phase3Test();s.player.x=b2.errorP3.right+20;g.updateErrorPhase3(b2,0.01);assert.equal(s.player.hp,0);
});
test('Hand lasers warn first, have a short fixed range, leave status-only ground, and stop immediately on down',()=>{
 const b=phase3Test(),p3=b.errorP3,h=p3.hands[0];
 h.origin=g.errorPhase3.palm(h.pose);h.aim=Math.PI;h.stage='LASER_WARN';h.timer=0.5;
 g.updateErrorPhase3(b,0.1);assert.equal(h.laser,null);assert.equal(p3.pools.length,0);
 g.updateErrorPhase3(b,0.41);assert.equal(h.stage,'LASER');assert.ok(h.laser);
 assert.ok(Math.abs(Math.hypot(h.laser.b.x-h.laser.a.x,h.laser.b.y-h.laser.a.y)-500)<1e-6);assert.ok(p3.pools.length>0);
 assert.equal(g.errorPhase3.hit(p3,h,h.maxHp),true);assert.equal(h.laser,null);
 g.updateErrorPhase3(b,0.1);assert.equal(h.stage,'DOWN');assert.equal(p3.hands[1].hp,p3.hands[1].maxHp);
});
test('Small top/bottom arms warn, scratch once, leave a ground trail and retract',()=>{
 const b=phase3Test(),p3=b.errorP3;s.debugInvincible=true;p3.miniTimer=0;
 g.updateErrorPhase3(b,0.02);assert.equal(p3.minis.length,1);assert.ok(p3.minis[0].age<1);assert.equal(p3.pools.length,0);
 const m=p3.minis[0];
 for(let i=0;i<120;i++)g.updateErrorPhase3(b,0.02);
 assert.ok(p3.pools.length>0);assert.ok(m.age>2);
 for(let i=0;i<100;i++)g.updateErrorPhase3(b,0.02);
 assert.ok(!p3.minis.includes(m));
});
test('Both hand deaths remove every hazard before deletion, reward only once and restore normal combat on the next stage',()=>{
 const b=phase3Test(),p3=b.errorP3;s.player.hp=2;
 g.errorPhase3.addPool(p3,{x:400,y:362},{x:500,y:362});
 g.errorPhase3.hit(p3,p3.hands[0],p3.hands[0].maxHp);g.updateErrorPhase3(b,0.01);assert.equal(s.phase,'BOSS');assert.equal(s.player.hp,2);
 g.errorPhase3.hit(p3,p3.hands[1],p3.hands[1].maxHp);s.player.x=80;
 g.updateErrorPhase3(b,0.01);assert.ok(p3.ending>0);assert.equal(p3.pools.length,0);assert.equal(p3.minis.length,0);assert.equal(s.player.hp,2);
 g.updateErrorPhase3(b,1.9);assert.equal(s.boss,null);assert.equal(s.player.hp,4);assert.equal(s.phase,'WAVE');assert.equal(s.currentTier,13);
 g.handleBossDefeated();assert.equal(s.player.hp,4);assert.equal(g.isErrorAttackContext(),false);
});
for(const fps of [30,60])test(`Phase-three patterns repeat with bounded trails, no old attacks and pure rendering (${fps}fps)`,()=>{
 const b=phase3Test();s.debugInvincible=true;let laser=false,mini=false,ground=false;
 for(let frame=0;frame<35*fps;frame++) {
  g.updateGame(1/fps);laser ||= b.errorP3.hands.some(h=>h.laser);mini ||= b.errorP3.minis.length>0;ground ||= b.errorP3.pools.length>0;
  assert.ok(b.errorP3.pools.length<=100);assert.ok(b.errorP3.minis.length<=2);
  for(const actor of [...b.errorP3.hands,...b.errorP3.minis])if(actor.pose)for(const piece of actor.pose.pieces)assert.ok([piece.start.x,piece.start.y,piece.end.x,piece.end.y,piece.rotation].every(Number.isFinite),'non-finite animated joint');
 }
 assert.ok(laser&&mini&&ground);
 for(const list of ['enemyBullets','lasers','errorNodes','errorClones','errorWaves','meteors'])assert.equal(s[list].length,0);
 const before=JSON.stringify(b.errorP3);g.renderGame();g.renderGame();assert.equal(JSON.stringify(b.errorP3),before);
 g.resetGame();assert.equal(s.boss,null);assert.equal(s.player.corruptionRemaining,0);
});

test('Fog consumes equal ten-percent edges while the boss patrol has independent bounds',()=>{
 const b=phase3Test(),p3=b.errorP3,r=p3.bossBounds,W=g.CONFIG.CANVAS_WIDTH;
 assert.equal(p3.left,W*0.1);assert.equal(p3.right,W*0.9);
 assert.ok(r.left>p3.left+32&&r.right<p3.right-32);
 s.debugInvincible=true;
 for(let frame=0;frame<25*30;frame++) {g.updateGame(1/30);assert.ok(b.x>=r.left-0.001&&b.x<=r.right+0.001);assert.ok(b.y>=r.top-0.001&&b.y<=r.bottom+0.001);}
 const age=p3.age;g.updateErrorPhase3(b,0);const x=b.x,y=b.y;p3.left=10;p3.right=W-10;
 g.updateErrorPhase3(b,0);assert.equal(b.x,x);assert.equal(b.y,y);assert.equal(p3.age,age);
});

test('Phase-three fog has no range outline until the verification range toggle is enabled',()=>{
 const b=phase3Test(),p3=b.errorP3,strokes=[];
 const painter=new Proxy({}, {get:(obj,key)=>key==='stroke'?()=>strokes.push(obj.strokeStyle):(obj[key]??(()=>{})),set:(obj,key,value)=>{obj[key]=value;return true;}});
 g.errorPhase3.render(p3,painter,g.assets.images,b);assert.ok(!strokes.includes('#ff489b'));
 g.errorPhase3.render(p3,painter,g.assets.images,b,{debugRanges:true});assert.equal(strokes.filter(c=>c==='#ff489b').length,2);
});

test('Main swings use mirrored joint arcs with constant links, extended elbows and continuous finger motion',()=>{
 const H=g.errorPhase3,upRoot={x:900,y:350},downRoot={x:900,y:374};
 const world=(pose,q)=>({x:q.x,y:pose.root.y+(q.y-pose.root.y)*pose.mirror});
 let previous=null,minY=Infinity,maxY=-Infinity;
 for(let frame=0;frame<=120;frame++) {
  const up=H.swingPose(upRoot,0,frame/120),down=H.swingPose(downRoot,1,frame/120);
  for(const key of ['arm1','arm2','palm']) {
   const a=world(up,up[key].end),b=world(down,down[key].end);
   assert.ok(Math.abs(a.x-b.x)<1e-7);assert.ok(Math.abs(a.y+b.y-724)<1e-7);
  }
  const tip=world(up,up.fingers[1].tip.end),lower=world(down,down.fingers[1].tip.end);
  assert.ok(Math.abs(tip.x-lower.x)<1e-7&&Math.abs(tip.y+lower.y-724)<1e-7);
  if(previous)assert.ok(Math.hypot(tip.x-previous.x,tip.y-previous.y)<15);
  previous=tip;minY=Math.min(minY,tip.y);maxY=Math.max(maxY,tip.y);
  const a1=Math.atan2(up.arm1.end.y-up.root.y,up.arm1.end.x-up.root.x),a2=Math.atan2(up.arm2.end.y-up.arm2.start.y,up.arm2.end.x-up.arm2.start.x);
  const flex=Math.atan2(Math.sin(a2-a1),Math.cos(a2-a1));assert.ok(flex<-0.07&&flex>-0.3);
  assert.ok(Math.abs(Math.hypot(up.arm1.end.x-up.root.x,up.arm1.end.y-up.root.y)-Math.hypot(4,44.4)*3.6)<1e-7);
 }
 assert.ok(maxY-minY>300);
});
test('Main arm contact is instant death through shields and damage invulnerability, while entry arms are harmless',()=>{
 const b=phase3Test(),h=b.errorP3.hands[0],pose=h.pose;
 const q={x:(pose.arm2.start.x+pose.arm2.end.x)/2,y:(pose.arm2.start.y+pose.arm2.end.y)/2};
 s.player.x=q.x;s.player.y=q.y;s.player.invulnTimer=100;s.player.skills.shield.remaining=10;
 g.updateErrorPhase3(b,0.001);assert.equal(s.player.hp,0);assert.ok(b.errorP3.capture);assert.equal(s.mode,'PLAYING');g.updateGame(2);assert.equal(s.mode,'GAMEOVER');
 const b2=phase3Test(false);g.updateErrorPhase3(b2,2);const p2=b2.errorP3.hands[0].pose;
 s.player.x=p2.arm1.end.x;s.player.y=p2.arm1.end.y;g.updateErrorPhase3(b2,0.01);assert.equal(s.player.hp,5);
});
test('Hand laser slowly sweeps the existing fixed-width model, follows the palm and paints ground',()=>{
 const b=phase3Test(),p3=b.errorP3,h=p3.hands[0];s.debugInvincible=true;p3.hands[1].timer=100;p3.miniTimer=100;
 h.stage='LASER_WARN';h.timer=0.05;h.aim=Math.PI;h.windupPose=h.pose;
 g.updateErrorPhase3(b,0.06);const angle=h.laser.angle,origin={...h.laser.a};
 for(let frame=0;frame<96;frame++) {
  g.updateErrorPhase3(b,1/60);
  if(h.laser) {
   const a=g.errorPhase3.palm(h.pose);assert.ok(Math.hypot(a.x-h.laser.a.x,a.y-h.laser.a.y)<1e-7);
   assert.ok(Math.abs(Math.atan2(Math.sin(h.pose.facing*h.pose.mirror-h.laser.angle),Math.cos(h.pose.facing*h.pose.mirror-h.laser.angle)))<1e-7);
  }
 }
 assert.ok(h.laser.angle-angle>0.1&&h.laser.angle-angle<0.23);assert.ok(Math.hypot(origin.x-h.laser.a.x,origin.y-h.laser.a.y)>5);assert.ok(p3.pools.length>10);
 const beam=h.laser,nx=-Math.sin(beam.angle),ny=Math.cos(beam.angle);
 assert.ok(g.errorPhase3.laserHits({x:beam.b.x+nx*10,y:beam.b.y+ny*10,hitboxRadius:2},beam));
 assert.equal(g.errorPhase3.laserHits({x:beam.b.x+nx*80,y:beam.b.y+ny*80,hitboxRadius:2},beam),false);
 for(let frame=0;frame<180;frame++)g.updateErrorPhase3(b,1/60);assert.equal(h.laser,null);
});
test('Top and bottom arms retain full size and make one long continuous rake before retracting',()=>{
 for(const top of [true,false]) {
  const b=phase3Test(),p3=b.errorP3;s.debugInvincible=true;for(const h of p3.hands)h.timer=100;p3.miniTimer=100;
  const m={x:500,top,direction:1,age:0,previous:null,pose:null};p3.minis.push(m);
  let firstX=null,lastX=null,activeFrames=0;
  for(let frame=0;frame<4.1*60;frame++) {
   g.updateErrorPhase3(b,1/60);
   if(m.age>=1.66&&m.age<=3.14) {
    const x=m.pose.arm2.end.x;firstX??=x;lastX=x;activeFrames++;
    assert.equal(m.pose.arm1.scale,3.6);assert.equal(m.pose.mirror,top?1:-1);
   }
  }
  assert.ok(lastX-firstX>290);assert.ok(activeFrames>85);assert.ok(!p3.minis.includes(m));assert.ok(p3.pools.length>0);
 }
});
test('Animation preview fires normally and cannot leave the long disabled-fire cooldown in any next encounter',()=>{
 for(const enter of [()=>g.startTierBoss(7),()=>g.jumpToTierWave(3),()=>g.startShadowBoss(),()=>g.startErrorPhase3Test()]) {
  fresh();g.startErrorHandPreview();g.updateGame(0.1);assert.ok(s.playerBullets.length>0);
  s.player.fireCooldown=1e6;enter();assert.equal(s.errorHandDemo,null);assert.ok(s.player.fireCooldown<1);
  s.playerBullets=[];s.player.fireCooldown=0;g.updateGame(0.1);assert.ok(s.playerBullets.length>0);
 }
});

test('Full-size top and bottom arm segments are lethal through shield and invulnerability',()=>{
 for(const top of [true,false]) {
  const b=phase3Test(),p3=b.errorP3;s.debugInvincible=true;for(const h of p3.hands)h.timer=100;p3.miniTimer=100;
  const m={x:500,top,direction:1,age:0,previous:null,pose:null};p3.minis.push(m);
  for(let i=0;i<125;i++)g.updateErrorPhase3(b,1/60);
  const pose=m.pose,q={x:(pose.arm2.start.x+pose.arm2.end.x)/2,y:(pose.arm2.start.y+pose.arm2.end.y)/2};
  s.player.x=q.x;s.player.y=pose.root.y+(q.y-pose.root.y)*pose.mirror;
  s.debugInvincible=false;s.player.invulnTimer=100;s.player.skills.shield.remaining=10;
  g.updateErrorPhase3(b,0.001);assert.equal(s.player.hp,0);assert.ok(b.errorP3.capture);assert.equal(s.mode,'PLAYING');g.updateGame(2);assert.equal(s.mode,'GAMEOVER');
 }
});
test('Verification attack replay resumes a paused scene and starts both mirrored hands',()=>{
 phase3Test();s.mode='PAUSED';g.previewErrorHandAttack('laser');assert.equal(s.mode,'PLAYING');
 assert.equal(s.boss.errorP3.hands.filter(h=>h.stage==='LASER_WARN').length,2);
 s.mode='PAUSED';g.previewErrorHandAttack('swing');assert.equal(s.mode,'PLAYING');assert.ok(s.boss.errorP3.hands.every(h=>h.stage==='SCRATCH_WARN'));
});

test('Hand lasers reuse the existing pixel model and keep a bounded mask cache',()=>{
 phase3Test();g.handLaserModelCache.clear();imageDraws.length=0;
 const beam={a:{x:600,y:300},b:{x:283,y:300},angle:Math.PI,stage:3,time:0};
 for(let i=0;i<20;i++)g.renderHandLaserModel({...beam,time:i/10,stage:1+i%3});
 assert.ok(g.handLaserModelCache.size<=6);
 assert.ok(imageDraws.some(args=>args[0]===g.assets.images.get('lasers/Cyan/Laser_Cyan_Stage_03_Body.png')));
 assert.ok(imageDraws.some(args=>args[0]===g.assets.images.get('lasers/Pink/Laser_Pink_Stage_03_Tip.png')));
});
test('Rake, laser and crush use distinct two-joint finger and opposing thumb poses',()=>{
 const H=g.errorPhase3,base=H.poseAt({x:900,y:350},{x:720,y:250});
 const rake=H.fingerPose(base,'rake',0.55),laser=H.fingerPose(base,'laser',0.55),grip=H.fingerPose(base,'crush',1);
 const geometry=p=>p.fingers.flatMap(f=>[f.base.end.x,f.base.end.y,f.tip.end.x,f.tip.end.y]);
 assert.notDeepEqual(geometry(rake),geometry(laser));assert.notDeepEqual(geometry(grip),geometry(laser));assert.notDeepEqual(geometry(grip),geometry(rake));
 assert.ok(Math.abs(rake.fingerAngles[0].tip-rake.fingerAngles[2].tip)>0.1);
 for(const p of [rake,laser,grip])for(const f of [...p.fingers,p.thumb]) {
  assert.equal(f.base.end.x,f.tip.start.x);assert.equal(f.base.end.y,f.tip.start.y);
 }
 assert.ok(Math.abs(grip.thumbAngles.tip-laser.thumbAngles.tip)>0.5);
});
test('Edge arms use random positions across the arena and varied rooted elbow/hand poses',()=>{
 const p=g.errorPhase3.create(1284,724),xs=new Set(),sides=new Set(),depths=new Set();
 for(let i=0;i<80;i++) {
  const arm=g.errorPhase3.createEdgeArm(p);xs.add(Math.round(arm.x));sides.add(arm.elbowSide);depths.add(Math.round(arm.depth));
  assert.ok(arm.x>=p.left+110&&arm.x<=p.right-110);assert.ok(arm.span>=240&&arm.span<=350);assert.ok(arm.depth>=170&&arm.depth<=205);
 }
 assert.ok(xs.size>40&&sides.size===1&&sides.has(-1)&&depths.size>10);
});
for(const top of [null,true,false])test(`Contact capture reaches, closes separate fingers, crushes the ship and then shows game over (${top})`,()=>{
 const b=phase3Test(),p3=b.errorP3;s.debugInvincible=true;
 let pose=p3.hands[0].pose;
 if(top!==null) {
  for(const h of p3.hands)h.timer=100;p3.miniTimer=100;
  const m={x:500,top,direction:1,age:0,previous:null,pose:null};p3.minis.push(m);
  for(let i=0;i<125;i++)g.updateErrorPhase3(b,1/60);pose=m.pose;
 }
 const raw={x:(pose.arm2.start.x+pose.arm2.end.x)/2,y:(pose.arm2.start.y+pose.arm2.end.y)/2};
 s.player.x=raw.x;s.player.y=pose.root.y+(raw.y-pose.root.y)*(pose.mirror||1);
 s.debugInvincible=false;s.player.invulnTimer=100;s.player.skills.shield.remaining=10;
 g.updateErrorPhase3(b,0.001);assert.equal(s.player.hp,0);assert.ok(p3.capture);assert.equal(s.mode,'PLAYING');
 const age=p3.capture.age;s.mode='PAUSED';g.updateGame(2);assert.equal(p3.capture.age,age);s.mode='PLAYING';
 const health=p3.hands.map(h=>h.hp);assert.equal(g.errorPhase3.hit(p3,p3.hands[0],1000),false);assert.equal(g.usePlayerSkill('heal'),false);
 let previous=p3.capture.pose;for(let frame=0;frame<84;frame++) {
  g.updateGame(1/60);const c=p3.capture;
  for(const part of c.pose.pieces)assert.ok([part.start.x,part.start.y,part.end.x,part.end.y].every(Number.isFinite));
  assert.ok(Math.hypot(c.pose.palm.end.x-previous.palm.end.x,c.pose.palm.end.y-previous.palm.end.y)<40);previous=c.pose;
 }
 assert.ok(p3.capture.playerScaleX<0.2&&p3.capture.playerScaleY<0.5);assert.equal(p3.capture.playerOpacity,0);assert.equal(p3.capture.burst,true);
 assert.deepEqual(p3.hands.map(h=>h.hp),health);assert.equal(s.playerBullets.length,0);g.renderGame();
 g.updateGame(0.5);assert.equal(s.mode,'GAMEOVER');
 g.previewErrorHandAttack('laser');assert.equal(s.mode,'PLAYING');assert.equal(s.player.hp,s.player.maxHp);assert.ok(!s.boss.errorP3.capture);
});

test('Long-range laser retains slower tracking and anatomical swing timing',()=>{
 const b=phase3Test(),p3=b.errorP3,H=g.errorPhase3,B=H.BALANCE;
 assert.equal(B.laserLength,500);assert.equal(B.laserCharge,1.35);assert.equal(B.laserDuration,3.8);assert.equal(B.swingDuration,0.78);
 assert.ok(B.laserSweep/B.laserDuration<0.15);
 assert.ok(Math.abs(H.palm(p3.hands[0].pose).y-H.palm(p3.hands[1].pose).y)>290);
 let min=Infinity,max=-Infinity;
 for(let i=0;i<=120;i++){const p=H.swingPose({x:900,y:350},0,i/120),y=p.fingers[1].tip.end.y;min=Math.min(min,y);max=Math.max(max,y);}
 assert.ok(max-min>350);
});
test('Beam-tip fragments are sky blue while the existing pixel laser is reused',()=>{
 const b=phase3Test(),p3=b.errorP3,h=p3.hands[0],fills=[];p3.pools=[];
 h.laser={a:{x:900,y:350},b:{x:400,y:350},angle:Math.PI,halfWidth:18};
 const painter=new Proxy({}, {get:(obj,key)=>key==='fillRect'?(...r)=>fills.push({color:obj.fillStyle,r}):(obj[key]??(()=>{})),set:(obj,key,value)=>{obj[key]=value;return true;}});
 let model=0;g.errorPhase3.render(p3,painter,g.assets.images,b,{laserModel:()=>model++});assert.equal(model,1);
 const tip=fills.filter(f=>f.r[0]>320&&f.r[0]<470&&f.r[1]>280&&f.r[1]<420);
 assert.ok(tip.length>=24);assert.ok(tip.every(f=>['#88e7ff','#52caff','#c8f6ff','#329fff'].includes(f.color)));
});
test('Boss pressure follows player position smoothly inside independent patrol bounds',()=>{
 const run=(x,y)=>{
  const b=phase3Test(),p3=b.errorP3;s.debugInvincible=true;s.player.x=x;s.player.y=y;p3.miniTimer=100;for(const h of p3.hands)h.timer=100;
  for(let i=0;i<180;i++) {const old={x:b.x,y:b.y};g.updateErrorPhase3(b,1/60);assert.ok(Math.abs(b.x-old.x)<=160/60+0.01);assert.ok(Math.abs(b.y-old.y)<=210/60+0.01);assert.ok(b.x>=p3.bossBounds.left&&b.x<=p3.bossBounds.right);}
  return {x:b.x,y:b.y};
 };
 const left=run(250,180),right=run(1000,540);assert.ok(right.x-left.x>150);assert.ok(right.y-left.y>100);
});
test('Rear arms emerge from the left fog, rake into the arena and retain the capture cinematic',()=>{
 const b=phase3Test(),p3=b.errorP3,H=g.errorPhase3;s.debugInvincible=true;for(const h of p3.hands)h.timer=100;p3.miniTimer=100;
 const m=H.createEdgeArm(p3,'rear');m.y=350;m.span=310;m.depth=185;m.direction=1;m.elbowSide=-1;p3.minis.push(m);
 for(let i=0;i<125;i++)g.updateErrorPhase3(b,1/60);
 assert.equal(m.edge,'rear');assert.equal(m.pose.mirror,1);assert.equal(m.pose.root.x,p3.left-58);assert.ok(m.pose.arm2.end.x>p3.left+100);
 for(const piece of m.pose.pieces)assert.ok([piece.start.x,piece.start.y,piece.end.x,piece.end.y,piece.rotation].every(Number.isFinite));
 s.player.x=(m.pose.arm2.start.x+m.pose.arm2.end.x)/2;s.player.y=(m.pose.arm2.start.y+m.pose.arm2.end.y)/2;
 s.debugInvincible=false;s.player.invulnTimer=100;s.player.skills.shield.remaining=10;g.updateErrorPhase3(b,0.001);
 assert.equal(s.player.hp,0);assert.equal(p3.capture.owner,m);g.updateGame(2);assert.equal(s.mode,'GAMEOVER');
 const edges=new Set();for(let i=0;i<100;i++)edges.add(H.createEdgeArm(p3).edge);assert.deepEqual([...edges].sort(),['bottom','rear','top']);
});

test('Windup, swing and recovery retain one anatomical elbow side and limited wrists',()=>{
 const b=phase3Test();s.debugInvincible=true;g.previewErrorHandAttack('swing');b.errorP3.miniTimer=100;
 const angle=part=>Math.atan2(part.end.y-part.start.y,part.end.x-part.start.x);
 for(let i=0;i<4*120;i++) {
  g.updateErrorPhase3(b,1/120);
  for(const h of b.errorP3.hands) {
   const p=h.pose,a1=angle(p.arm1),a2=angle(p.arm2),flex=Math.atan2(Math.sin(a2-a1),Math.cos(a2-a1));
   const wrist=Math.atan2(Math.sin(p.facing-a2-0.22),Math.cos(p.facing-a2-0.22));
   assert.ok(flex<-.07&&flex>-2.2,'elbow inverted or hyperextended');assert.ok(Math.abs(wrist)<=1.05+1e-7,'wrist folded backward');
  }
 }
});
test('Laser warning settles before firing, caps turn speed, slows the boss while each hand attacks independently',()=>{
 const b=phase3Test(),p3=b.errorP3;s.debugInvincible=true;g.previewErrorHandAttack('laser');p3.miniTimer=100;
 let previous=null,lastWarning=null,seen=0,peakTipSpeed=0;
 for(let frame=0;frame<12*120;frame++) {
  const warned=p3.hands.find(h=>h.stage==='LASER_WARN'&&h.timer<0.08);
  if(warned)lastWarning={h:warned,angle:warned.pose.facing*(warned.pose.mirror||1),origin:{...g.errorPhase3.palm(warned.pose)}};
  g.updateErrorPhase3(b,1/120);
  const active=p3.hands.filter(h=>h.stage==='LASER');assert.ok(active.length<=2);
  if(active.length) {
   const h=active[0],beam=h.laser;seen++;

   if(previous?.h===h) {
    const delta=Math.abs(Math.atan2(Math.sin(beam.angle-previous.angle),Math.cos(beam.angle-previous.angle)));
    assert.ok(delta<=g.errorPhase3.BALANCE.laserTurnRate/120+1e-7);
    peakTipSpeed=Math.max(peakTipSpeed,Math.hypot(beam.b.x-previous.tip.x,beam.b.y-previous.tip.y)*120);
   } else if(lastWarning?.h===h) {
    assert.ok(Math.abs(Math.atan2(Math.sin(beam.angle-lastWarning.angle),Math.cos(beam.angle-lastWarning.angle)))<0.01);
    assert.ok(Math.hypot(beam.a.x-lastWarning.origin.x,beam.a.y-lastWarning.origin.y)<3);
   }
   assert.ok(Math.abs(p3.motion.vx)<40&&Math.abs(p3.motion.vy)<50);
   previous={h,angle:beam.angle,tip:{...beam.b}};
  } else previous=null;
 }
 assert.ok(seen>3*120);assert.ok(peakTipSpeed<g.CONFIG.PLAYER_FOCUS_SPEED,'beam sweep overtook focus movement');
});
test('Top and bottom rakes preserve handedness and move consistently with their claw pose',()=>{
 const H=g.errorPhase3;
 for(const top of [true,false]) {
  const b=phase3Test(),p3=b.errorP3;s.debugInvincible=true;p3.miniTimer=100;for(const h of p3.hands)h.timer=100;
  const m=H.createEdgeArm(p3,top);m.x=500;m.span=310;m.depth=185;p3.minis.push(m);let lastX=-Infinity;
  assert.equal(m.direction,1);assert.equal(m.elbowSide,-1);
  for(let i=0;i<4.05*120;i++) {
   g.updateErrorPhase3(b,1/120);
   if(m.age>=1.65&&m.age<=3.15) {
    assert.ok(m.pose.arm2.end.x>=lastX-1e-7,'rake reversed without mirroring the fingers');lastX=m.pose.arm2.end.x;
    const a1=Math.atan2(m.pose.arm1.end.y-m.pose.arm1.start.y,m.pose.arm1.end.x-m.pose.arm1.start.x),a2=Math.atan2(m.pose.arm2.end.y-m.pose.arm2.start.y,m.pose.arm2.end.x-m.pose.arm2.start.x);
    assert.ok(Math.atan2(Math.sin(a2-a1),Math.cos(a2-a1))<0);
   }
  }
 }
});

test('Error stage flags stop at victory even when advancing to Stage 14 wave and Final Shadow',()=>{
 fresh();s.currentTier=12;g.startTierBoss(12);g.applyErrorCorruption();
 g.handleBossDefeated();finishErrorHandsForTest();
 assert.equal(s.phase,'WAVE');assert.equal(s.currentTier,13);assert.equal(g.isErrorAttackContext(),false);
 g.spawnEnemyBullet(1000,300,-200,0);assert.equal(s.enemyBullets.at(-1).glitch,false);
 const laserEnemy=g.spawnWaveEnemy(7,{enemyIdx:4});g.fireSmallEnemyLaser(laserEnemy);assert.equal(s.lasers.at(-1).glitch,false);
 assert.equal(s.player.corruptionRemaining,0);
 s.errorFx.remaining=3;rectDraws.length=0;g.renderErrorScreenEffect();assert.equal(rectDraws.length,0);
 g.startRevealedFinalBoss();g.spawnEnemyBullet(1000,300,-200,0);g.fireFinalPrimaryLasers(s.boss);
 assert.equal(s.enemyBullets.at(-1).glitch,false);assert.ok(s.lasers.length>0&&s.lasers.every(l=>!l.glitch));
});
test('Error attack tagging is limited to its own wave, test scene and live boss, not other phases or bosses',()=>{
 for(const phase of ['WAVE','TEST']) {
  fresh();s.currentTier=12;s.phase=phase;g.spawnEnemyBullet(1000,300,-200,0);assert.equal(s.enemyBullets[0].glitch,true);
 }
 fresh();s.currentTier=12;g.startTierBoss(12);g.spawnEnemyBullet(1000,300,-200,0);assert.equal(s.enemyBullets[0].glitch,true);
 g.startTierBoss(7);g.spawnEnemyBullet(1000,300,-200,0);assert.equal(s.enemyBullets.at(-1).glitch,false);
});
test('Hand assembly has two arm links, a palm, a two-part thumb and exactly three two-part fingers',()=>{
 const H=g.errorHands;assert.ok(H);
 for(const curl of [0,0.5,1]) {
  const hand=H.buildHand({curl,scale:5.2,root:{x:1200,y:200}});
  assert.equal(hand.fingers.length,3);assert.equal(hand.pieces.length,11);
  assert.equal(hand.arm1.end.x,hand.arm2.start.x);assert.equal(hand.arm1.end.y,hand.arm2.start.y);
  assert.equal(hand.arm2.end.x,hand.palm.start.x);assert.equal(hand.arm2.end.y,hand.palm.start.y);
  for(const finger of [...hand.fingers,hand.thumb]) {
   assert.equal(finger.base.end.x,finger.tip.start.x);assert.equal(finger.base.end.y,finger.tip.start.y);
  }
  for(const part of hand.pieces) {
   assert.ok([part.start.x,part.start.y,part.end.x,part.end.y,part.rotation].every(Number.isFinite));
   assert.ok(Math.hypot(part.end.x-part.start.x,part.end.y-part.start.y)>10);
  }
 }
});
test('Upper and lower hands are mirrored, retain continuous joint positions and bend without tip jumps',()=>{
 const H=g.errorHands;const poses=H.renderPair(draw,g.assets.images,{width:1284,height:724,time:0,curl:0,elbow:0.5,wrist:0});
 assert.equal(poses.length,2);assert.equal(poses[0].mirror,1);assert.equal(poses[1].mirror,-1);
 const world=(p,q)=>({x:q.x,y:p.root.y+(q.y-p.root.y)*p.mirror});
 const a=world(poses[0],poses[0].arm2.end),b=world(poses[1],poses[1].arm2.end);
 assert.ok(Math.abs(a.x-b.x)<1e-8);assert.ok(Math.abs(a.y+b.y-724)<1e-8);
 let previous=H.buildHand({curl:0});
 for(let i=1;i<=100;i++) {
  const next=H.buildHand({curl:i/100});
  for(let f=0;f<3;f++)assert.ok(Math.hypot(next.fingers[f].tip.end.x-previous.fingers[f].tip.end.x,next.fingers[f].tip.end.y-previous.fingers[f].tip.end.y)<12);
  previous=next;
 }
});
test('Emergence plants hands on the aircraft before elbows emerge, then releases into a bent pose',()=>{
 const H=g.errorHands;
 for(let index=0;index<2;index++) {
  const planted=H.buildEmergenceHand(1.4+index*0.3,index);
  const extracted=H.buildEmergenceHand(3.65+index*0.3,index);
  assert.equal(planted.grip,1);assert.equal(extracted.release,0);
  assert.ok(Math.hypot(planted.arm2.end.x-extracted.arm2.end.x,planted.arm2.end.y-extracted.arm2.end.y)<1e-6);
  assert.ok(extracted.arm1.end.y<planted.arm1.end.y-80);
  let previous=H.buildEmergenceHand(0,index);
  for(let frame=1;frame<=720;frame++) {
   const pose=H.buildEmergenceHand(frame/120,index);
   assert.equal(pose.root.x,1189);assert.equal(pose.root.y,index===0?352:372);
   for(const piece of pose.pieces)assert.ok([piece.start.x,piece.start.y,piece.end.x,piece.end.y,piece.rotation].every(Number.isFinite));
   assert.ok(Math.hypot(pose.arm2.end.x-previous.arm2.end.x,pose.arm2.end.y-previous.arm2.end.y)<4);
   previous=pose;
  }
  const final=H.buildEmergenceHand(6,index);
  assert.ok(final.arm1.end.y<final.arm2.end.y-50);
  assert.ok(final.arm2.end.x<final.arm1.end.x-70);
  assert.ok(Math.hypot(final.arm1.end.x-final.root.x,final.arm1.end.y-final.root.y)>150);
 }
});

test('Hand atlas frames stay within the three untouched PNGs and preload in the actual game',()=>{
 const manifest=JSON.parse(fs.readFileSync(fileURLToPath(new URL('../assets/bosses/Tier_12/Hands/manifest.json',import.meta.url))));
 assert.equal(manifest.hands,2);assert.equal(manifest.originals.length,3);
 for(const part of Object.values(g.errorHands.PARTS)) {
  const [x,y,w,h]=part.rect;assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=32&&y+h<=64);
  assert.ok(g.assets.images.has(part.file));
  const png=fs.readFileSync(fileURLToPath(new URL('../assets/'+part.file,import.meta.url)));
  assert.equal(png.readUInt32BE(16),32);assert.equal(png.readUInt32BE(20),64);
 }
});
test('Hand preview is isolated from boss combat, pauses properly and clears on boss entry',()=>{
 fresh();g.startErrorHandPreview();assert.equal(s.boss,null);assert.equal(s.phase,'TEST');assert.ok(s.errorHandDemo);
 const age=s.errorHandDemo.age;s.mode='PAUSED';g.updateGame(1);assert.equal(s.errorHandDemo.age,age);
 s.mode='PLAYING';g.updateGame(0.25);assert.equal(s.errorHandDemo.age,age+0.25);
 assert.equal(s.enemyBullets.length,0);assert.equal(s.lasers.length,0);g.renderGame();
 g.startTierBoss(12);assert.equal(s.errorHandDemo,null);assert.equal(s.boss.hp,10000);
});

test('Requested boss health applies to fleet, error and final form, including the skill one-third rule',()=>{
 for(const [tier,hp] of [[8,10000],[12,10000]]) {
  fresh();s.currentTier=tier;g.startTierBoss(tier);assert.equal(s.boss.hp,hp);assert.equal(s.boss.maxHp,hp);
 }
 fresh();g.startShadowBoss();assert.equal(s.boss.hp,1200);assert.equal(s.boss.maxHp,1200);
 fresh();g.startRevealedFinalBoss();assert.equal(s.boss.hp,3200);assert.equal(s.boss.maxHp,3200);
 assert.equal(g.getSkillStats(4).laserTotal,20000/3);
});
test('Every ordinary minion grows by displayed stage and tech, including reordered and reused tiers',()=>{
 const previous=[0,0,0,0];
 for(let stage=1;stage<=13;stage++) {
  const tier=g.getPatternTier(stage);fresh();g.jumpToTierWave(tier);
  for(let tech=1;tech<=4;tech++) {
   const expected=2*Math.ceil(34*Math.pow(1.25,stage-1)*[1,1.35,1.8,2.4][tech-1]);
   const hp=g.getEnemyMaxHp(tier,tech);assert.equal(hp,expected);assert.ok(hp>previous[tech-1]);previous[tech-1]=hp;
   if(tech>1)assert.ok(hp>g.getEnemyMaxHp(tier,tech-1));
   if(tier!==11 && tier!==12) {const e=g.spawnWaveEnemy(tier,{enemyIdx:tech});assert.equal(e.hp,expected);assert.equal(e.maxHp,expected);}
  }
 }
 fresh();g.jumpToTierWave(12);
 for(let variant=1;variant<=6;variant++)assert.equal(g.spawnWaveEnemy(12,{errorVariant:variant}).maxHp,[900,1200,1200,1200,1200,800][variant-1]);
});

test('Error wave has six final-tech variants with original pattern identities and dedicated sprites',()=>{
 fresh();g.jumpToTierWave(12);
 assert.equal(g.getPatternTier(13),12);assert.equal(g.getStageNumber(8),12);
 const expected=[7,5,8,6,9,10];
 for(let variant=1;variant<=6;variant++) {
  const enemy=g.spawnWaveEnemy(12,{errorVariant:variant});
  assert.equal(enemy.tier,expected[variant-1]);assert.equal(enemy.enemyIdx,4);
  assert.equal(enemy.stageTier,12);assert.equal(enemy.glitch,true);
  assert.equal(enemy.path,`enemies/Tier_12/Enemy_0${variant}.png`);
  const hp=[900,1200,1200,1200,1200,800][variant-1];
  assert.equal(enemy.maxHp,hp);assert.equal(enemy.hp,hp);
  assert.ok(g.assets.images.has(enemy.path));
 }
 assert.equal(s.enemies[2].specialState,'FLYBY_WARN');
});
test('Error attacks retain original projectile, laser, electric-pair, EMP and suicide behavior',()=>{
 for(const variant of [1,2,3,4,5,6]) {
  fresh();g.jumpToTierWave(12);s.phase='TEST';
  const enemy=g.spawnWaveEnemy(12,{errorVariant:variant});enemy.entering=false;
  enemy.x=enemy.homeX;enemy.specialState='NORMAL';
  g.fireEnemyPattern(enemy);
  if(variant===1 || variant===6) {assert.ok(s.lasers.length>0);assert.ok(s.lasers.every(b=>b.glitch));}
  else if(variant===5) {assert.equal(s.electricVolleys.length,1);assert.equal(s.electricVolleys[0].glitch,true);assert.equal(s.electricVolleys[0].orbs.length,2);}
  else {assert.ok(s.enemyBullets.length>0);assert.ok(s.enemyBullets.every(b=>b.glitch));}
  if(variant===4) {g.beginEnemySuicide(enemy);assert.equal(enemy.specialState,'SUICIDE_APPROACH');}
  if(variant===2) {enemy.specialCooldown=0;g.updateGame(0.01);assert.equal(enemy.specialState,'DASH_WARN');}
 }
 fresh();g.spawnEnemyBullet(900,100,-200,0);assert.equal(s.enemyBullets[0].glitch,false);
});
test('Error signal interference lasts five seconds, pauses, clears outside its wave, and renders without mutation',()=>{
 fresh();g.jumpToTierWave(12);s.phase='TEST';
 s.errorFx.cooldown=0.01;g.updateGame(0.02);assert.equal(s.errorFx.remaining,5);
 s.mode='PAUSED';g.updateGame(2);assert.equal(s.errorFx.remaining,5);
 s.mode='PLAYING';g.updateGame(0.25);assert.equal(s.errorFx.remaining,4.75);
 const before=JSON.stringify(s.errorFx);g.renderGame();g.renderGame();assert.equal(JSON.stringify(s.errorFx),before);
 g.updateErrorEffects(4.75);assert.equal(s.errorFx.remaining,0);assert.ok(s.errorFx.cooldown>=12);
 g.startTierBoss(12);g.updateErrorEffects(0.01);assert.equal(s.errorFx.remaining,0);
 g.jumpToTierWave(1);g.updateErrorEffects(0.01);assert.equal(s.errorFx.remaining,0);
});
test('A complete error wave advances naturally to its boss and clears signal interference',()=>{
 fresh();g.jumpToTierWave(12);s.debugInvincible=true;s.player.fireCooldown=1e6;
 tick(60.2);assert.equal(s.phase,'BOSS');assert.equal(s.boss.tier,12);
 assert.equal(s.errorFx.remaining,0);assert.equal(s.tierWaveElapsed,60);
});
test('Error boss moves and takes damage with its own original-shaped pixel health bar',()=>{
 fresh();s.currentTier=12;g.startTierBoss(12);const boss=s.boss;
 boss.entering=false;boss.x=boss.homeX;const y=boss.y;
 g.updateGame(0.5);assert.notEqual(boss.y,y);assert.equal(boss.prototype,false);
 assert.equal(boss.barId,'Tier_12');assert.equal(boss.path,'bosses/Tier_12/Boss.png');
 assert.equal(s.lasers.length,0);assert.equal(s.enemyBullets.length,0);
 const m=g.getPlayerSkillLaserOrigin();boss.x=950;boss.y=m.y;boss.hp=1000;
 g.applyPlayerSkillLaserTick();assert.ok(boss.hp<1000);
 const full=fs.readFileSync(fileURLToPath(new URL('../assets/ui/boss_bars/Tier_12_Full.png',import.meta.url)));
 assert.equal(full.readUInt32BE(16),64);assert.equal(full.readUInt32BE(20),32);
});

function errorBossTest() {
 fresh();s.currentTier=12;g.startTierBoss(12);const boss=s.boss;
 boss.entering=false;boss.x=boss.homeX;boss.errorWaveCooldown=100;boss.errorTeleportCooldown=100;
 return boss;
}
for(const fps of [30,60]) {
 test(`Error boss sustains capped bullet patterns, teleports and pulses without normal lasers (${fps}fps)`,()=>{
  const b=errorBossTest();b.errorWaveCooldown=0.1;b.errorTeleportCooldown=4;
  let moved=false,corrupted=false,maxBullets=0;const initialY=b.y;
  for(let i=0;i<12*fps;i++) {g.updateGame(1/fps);maxBullets=Math.max(maxBullets,s.enemyBullets.length);moved ||= Math.abs(b.y-initialY)>150;corrupted ||= s.player.corruptionRemaining>0;g.renderGame();}
  assert.ok(moved);assert.ok(corrupted);assert.ok(maxBullets>10&&maxBullets<=96);
  assert.equal(s.lasers.length,0);assert.equal(b.errorPattern>=3,true);
  assert.ok(s.enemyBullets.every(b=>b.errorPower===2));
 });
 test(`Pulse always corrupts through shield and invulnerability without direct HP damage (${fps}fps)`,()=>{
  const b=errorBossTest(),p=s.player;p.skills.shield.remaining=10;p.invulnTimer=100;
  const hp=p.hp;g.beginErrorWave(b);
  for(let i=0;i<3*fps;i++)g.updateGame(1/fps);
  assert.ok(p.corruptionRemaining>5);assert.equal(p.hp,hp);assert.equal(s.errorWaves.length,0);
 });
}
test('Every received attack during the error boss applies corruption, but blocked hits and other bosses do not',()=>{
 const b=errorBossTest(),p=s.player;p.invulnTimer=0;s.debugInvincible=false;
 assert.equal(g.damagePlayer(1,'BULLET'),true);assert.equal(p.corruptionRemaining,8);
 p.corruptionRemaining=2;p.invulnTimer=0;g.damagePlayer(1,'METEOR');assert.equal(p.corruptionRemaining,8);
 p.corruptionRemaining=2;p.invulnTimer=1;g.damagePlayer(1,'BLOCKED');assert.equal(p.corruptionRemaining,2);
 fresh();s.player.invulnTimer=0;g.damagePlayer(1,'BULLET');assert.equal(s.player.corruptionRemaining,0);
});
test('Corruption rolls each projectile once at the exact 50 percent boundary and never rerolls on refresh',()=>{
 const b=errorBossTest(),p=s.player;
 const make=()=>g.spawnPlayerBullet({x:500,y:300,vx:100,vy:0,damage:25,radius:5,piercing:true});
 make();fixedDropRoll(0.499999,()=>g.applyErrorCorruption());assert.equal(s.playerBullets[0].errorMiss,false);
 fixedDropRoll(0.5,()=>make());assert.equal(s.playerBullets[1].errorMiss,true);
 fixedDropRoll(0.99,()=>g.applyErrorCorruption());assert.equal(s.playerBullets[0].errorMiss,false);
 const miss=s.playerBullets[1];miss.x=b.x;miss.y=b.y;miss.vx=0;
 const hp=b.hp;g.updatePlayerBullets(0);g.updatePlayerBullets(0);assert.equal(b.hp,hp);
 p.corruptionRemaining=0;make();assert.equal(s.playerBullets[2].corrupted,undefined);
});
test('Phase two starts exactly at half HP and creates at most four uniquely linked nodes',()=>{
 const b=errorBossTest();b.hp=5001;g.updateGame(0.01);assert.equal(b.phase2Triggered,false);
 b.hp=5000;fixedDropRoll(0.99,()=>g.updateGame(0.01));
 assert.equal(b.phase2Triggered,true);assert.equal(s.errorNodes.length,4);assert.equal(s.errorClones.length,0);
 assert.ok(s.errorNodes.every(n=>n.hp===1000&&n.windowRemaining===0));
 assert.equal(new Set(s.errorNodes.map(n=>n.id)).size,4);
 tick(3);assert.equal(s.errorClones.length,4);
 assert.ok(s.errorNodes.every(n=>n.windowRemaining>8&&n.windowRemaining<=10));
 assert.equal(new Set(s.errorClones.map(c=>c.nodeId)).size,4);
});
test('Nodes are invulnerable until the pulse passes, close after ten seconds, and retain damage across windows',()=>{
 const b=errorBossTest();b.hp=5000;g.checkAndTriggerBossPhase2(b);g.createErrorNodes(b);
 const node=s.errorNodes[0];assert.equal(g.hitErrorNode(node,400),false);assert.equal(node.hp,1000);
 g.openErrorNodeWindow(b);g.hitErrorNode(node,400);assert.equal(node.hp,600);
 b.errorWaveCooldown=100;g.updateErrorBoss(b,10.01);
 assert.equal(node.windowRemaining,0);assert.equal(g.hitErrorNode(node,100),false);assert.equal(node.hp,600);
 g.openErrorNodeWindow(b);assert.equal(node.windowRemaining,10);assert.equal(node.hp,600);
});
test('Destroying a node removes only its paired echo and bullets; other echoes and the main boss remain',()=>{
 const b=errorBossTest();b.hp=5000;g.checkAndTriggerBossPhase2(b);fixedDropRoll(0.99,()=>g.createErrorNodes(b));g.openErrorNodeWindow(b);
 const node=s.errorNodes[0],other=s.errorNodes[1],count=s.errorClones.length;
 g.spawnEnemyBullet(900,100,-200,0);s.enemyBullets[0].errorNodeId=node.id;
 g.spawnEnemyBullet(900,200,-200,0);s.enemyBullets[1].errorNodeId=other.id;
 g.hitErrorNode(node,1000);assert.equal(s.errorNodes.length,count-1);assert.equal(s.errorClones.length,count-1);
 assert.ok(s.errorClones.some(c=>c.nodeId===other.id));assert.ok(!s.enemyBullets.some(p=>p.errorNodeId===node.id));
 assert.ok(s.enemyBullets.some(p=>p.errorNodeId===other.id));assert.equal(s.boss,b);assert.equal(b.hp,5000);
});
test('Ordinary, piercing and skill laser attacks can destroy open nodes with correct once-per-target hits',()=>{
 const b=errorBossTest();b.hp=5000;g.checkAndTriggerBossPhase2(b);g.createErrorNodes(b);g.openErrorNodeWindow(b);
 const node=s.errorNodes[0];node.x=600;node.y=300;b.y=100;
 const shot=()=>g.spawnPlayerBullet({x:node.x,y:node.y,vx:0,vy:0,damage:300,radius:5,piercing:true});
 shot();g.updatePlayerBullets(0);g.updatePlayerBullets(0);assert.equal(node.hp,700);
 s.playerBullets=[];g.spawnPlayerBullet({x:node.x,y:node.y,vx:0,vy:0,damage:300,radius:5});g.updatePlayerBullets(0);assert.equal(node.hp,400);assert.equal(s.playerBullets.length,0);
 node.y=g.getPlayerSkillLaserOrigin().y;s.player.skills.laser.damagePerTick=400;g.applyPlayerSkillLaserTick();
 assert.ok(!s.errorNodes.includes(node));
});
test('Error combat timers freeze during pause/rewards and reset fully after defeat and restart',()=>{
 const b=errorBossTest();b.hp=5000;g.checkAndTriggerBossPhase2(b);g.createErrorNodes(b);g.openErrorNodeWindow(b);g.applyErrorCorruption();
 const window=s.errorNodes[0].windowRemaining,cd=b.errorWaveCooldown;
 for(const mode of ['PAUSED','REWARD','SUPPLY']) {s.mode=mode;g.updateGame(10);assert.equal(s.player.corruptionRemaining,8);assert.equal(s.errorNodes[0].windowRemaining,window);assert.equal(b.errorWaveCooldown,cd);}
 s.mode='PLAYING';g.handleBossDefeated();assert.equal(s.errorNodes.length,0);assert.equal(s.errorClones.length,0);assert.equal(s.errorWaves.length,0);assert.equal(s.player.corruptionRemaining,0);
 g.resetGame();assert.equal(s.errorEchoes.length,0);assert.equal(s.player.corruptionRemaining,0);
});
test('Error phase two repeats pulse windows without exceeding four echoes or mutating mechanics during rendering',()=>{
 const b=errorBossTest();b.hp=5000;g.checkAndTriggerBossPhase2(b);
 let openCount=0,wasOpen=false,sawLocked=false;
 for(let i=0;i<55*30;i++) {
  g.updateGame(1/30);
  const open=s.errorNodes.some(n=>n.windowRemaining>0);
  if(open&&!wasOpen)openCount++;
  if(!open&&s.errorClones.length)sawLocked=true;
  wasOpen=open;
  assert.ok(s.errorClones.length<=4&&s.errorNodes.length<=4&&s.enemyBullets.length<=96);
 }
 assert.ok(openCount>=3);assert.ok(sawLocked);
 assert.equal(new Set(s.errorClones.map(c=>c.nodeId)).size,s.errorClones.length);
 const before=JSON.stringify({nodes:s.errorNodes,clones:s.errorClones,waves:s.errorWaves,p:s.player,boss:b});
 g.renderGame();g.renderGame();
 assert.equal(JSON.stringify({nodes:s.errorNodes,clones:s.errorClones,waves:s.errorWaves,p:s.player,boss:b}),before);
});
test('Every new error split summons exactly four nodes regardless of random positions',()=>{
 for(const roll of [0,0.25,0.5,0.99]) {
  const b=errorBossTest();assert.equal(b.errorTeleportCooldown,100);
  fixedDropRoll(roll,()=>g.createErrorNodes(b));assert.equal(s.errorNodes.length,4);
  g.createErrorNodes(b);assert.equal(s.errorNodes.length,4);
  g.openErrorNodeWindow(b);assert.equal(s.errorClones.length,4);
 }
 fresh();s.currentTier=12;g.startTierBoss(12);assert.equal(s.boss.errorTeleportCooldown,2.4);
});
test('Error nodes refill missing slots only after the slow delay, preserving surviving HP and pair identities',()=>{
 const b=errorBossTest();b.hp=5000;g.checkAndTriggerBossPhase2(b);g.createErrorNodes(b);g.openErrorNodeWindow(b);
 const removed=s.errorNodes[0],survivor=s.errorNodes[1];g.hitErrorNode(survivor,300);g.hitErrorNode(removed,1000);
 assert.equal(s.errorNodes.length,3);assert.equal(b.errorNodeCooldown,40);
 const oldId=removed.id;assert.equal(g.createErrorNodes(b),false);assert.equal(s.errorNodes.length,3);
 b.errorWaveCooldown=100;b.errorTeleportCooldown=100;
 g.updateErrorBoss(b,39.9);assert.equal(g.createErrorNodes(b),false);
 g.updateErrorBoss(b,0.2);assert.equal(b.errorNodeCooldown,0);assert.equal(g.createErrorNodes(b),true);
 assert.equal(s.errorNodes.length,4);assert.equal(survivor.hp,700);assert.ok(s.errorNodes.includes(survivor));
 const added=s.errorNodes.find(n=>n.index===removed.index);assert.notEqual(added.id,oldId);assert.equal(added.windowRemaining,0);
 assert.equal(s.errorClones.length,3);g.openErrorNodeWindow(b);assert.equal(s.errorClones.length,4);
 assert.equal(new Set(s.errorClones.map(c=>c.nodeId)).size,4);assert.equal(g.createErrorNodes(b),false);
});
test('Error node replenishment waits for a pulse even with survivors, then opens new nodes only after passage',()=>{
 const b=errorBossTest();b.hp=5000;g.checkAndTriggerBossPhase2(b);g.createErrorNodes(b);g.openErrorNodeWindow(b);
 g.hitErrorNode(s.errorNodes[0],1000);b.errorNodeCooldown=0;
 assert.equal(s.errorNodes.length,3);g.beginErrorWave(b);assert.equal(s.errorNodes.length,4);assert.equal(s.errorClones.length,3);
 const locked=s.errorNodes.find(n=>n.windowRemaining===0);assert.ok(locked);g.updateErrorBoss(b,0.5);assert.equal(locked.windowRemaining,0);
 tick(2.5);assert.ok(locked.windowRemaining>0);assert.equal(s.errorClones.length,4);
 assert.ok(s.errorNodes.every(n=>n.x<g.CONFIG.ENEMY_MIN_X-40));
});
test('Player movement limit blocks the hull and permits shots, with chain encounters exempt',()=>{
 errorBossTest();const p=s.player;p.x=1100;g.updateGame(0);
 const box=g.getRotatedBounds(p.x,p.y,p.spec,true,p.scale);assert.ok(box.right<=g.CONFIG.PLAYER_MAX_RIGHT_X+1e-6);
 const event=code=>({code,repeat:false,preventDefault(){}});
 windowListeners.get('keydown')(event('KeyD'));try {tick(2);}finally{windowListeners.get('keyup')(event('KeyD'));}
 assert.ok(g.getRotatedBounds(p.x,p.y,p.spec,true,p.scale).right<=g.CONFIG.PLAYER_MAX_RIGHT_X+1e-6);
 s.playerBullets=[];p.fireCooldown=0;g.updateGame(0.01);g.updatePlayerBullets(0.05);assert.ok(s.playerBullets.some(b=>b.x>g.CONFIG.PLAYER_MAX_RIGHT_X));
 for(const tier of [1,5,8,9,10,12]) {
  fresh();g.jumpToTierWave(tier);s.player.x=1100;g.updateGame(0);
  assert.ok(g.getRotatedBounds(s.player.x,s.player.y,s.player.spec,true,s.player.scale).right<=g.CONFIG.PLAYER_MAX_RIGHT_X+1e-6);
  g.startTierBoss(tier);s.player.x=1100;g.updateGame(0);assert.ok(s.player.x<g.CONFIG.PLAYER_MAX_RIGHT_X);
 }
 fresh();g.jumpToTierWave(11);s.player.x=1100;g.updateGame(0);assert.equal(s.player.x,1100);
 g.startTierBoss(11);s.player.x=1100;g.updateGame(0);assert.equal(s.player.x,1100);
 for(const start of [g.startShadowBoss,g.startRevealedFinalBoss]) {
  fresh();start();s.player.x=1100;g.updateGame(0);assert.ok(s.player.x<g.CONFIG.PLAYER_MAX_RIGHT_X);
 }
});
test('Player movement expands by 80px and its range marker is hidden until enabled in verification',()=>{
 fresh();assert.equal(g.CONFIG.PLAYER_MAX_RIGHT_X,920);assert.equal(g.state.debugShowPlayerRange,false);
 rectDraws.length=0;g.renderSpawnSectorBoundary();assert.equal(rectDraws.length,0);
 g.togglePlayerRange();assert.equal(s.debugShowPlayerRange,true);assert.match(nodes.get('btn-player-range').textContent,/ON/);
 g.renderSpawnSectorBoundary();assert.ok(rectDraws.length>0);
 const p=s.player;p.x=1100;g.updateGame(0);const box=g.getRotatedBounds(p.x,p.y,p.spec,true,p.scale);
 assert.equal(box.right,920);assert.equal(box.right-840,80);
 g.togglePlayerRange();assert.equal(s.debugShowPlayerRange,false);
 g.jumpToTierWave(11);g.togglePlayerRange();rectDraws.length=0;g.renderSpawnSectorBoundary();assert.equal(rectDraws.length,0);
 g.resetGame();assert.equal(s.debugShowPlayerRange,false);assert.match(nodes.get('btn-player-range').textContent,/OFF/);
});
test('Error render caches reuse native tint and cardinal hull textures without growing per frame',()=>{
 const b=errorBossTest();b.hp=5000;g.checkAndTriggerBossPhase2(b);g.createErrorNodes(b);g.openErrorNodeWindow(b);g.applyErrorCorruption();
 g.spriteTintCache.clear();g.errorHullStampCache.clear();g.renderGame();
 const tintEntries=[...g.spriteTintCache.entries()],hullEntries=[...g.errorHullStampCache.entries()];
 assert.ok(tintEntries.length>0&&tintEntries.length<=128);assert.ok(hullEntries.length>0&&hullEntries.length<=64);
 for(let frame=0;frame<10;frame++)g.renderGame();
 assert.equal(g.spriteTintCache.size,tintEntries.length);assert.equal(g.errorHullStampCache.size,hullEntries.length);
 for(const [key,value] of tintEntries) {assert.equal(g.spriteTintCache.get(key),value);assert.ok(value.width<=64&&value.height<=64);}
 for(const [key,value] of hullEntries)assert.equal(g.errorHullStampCache.get(key),value);
});

test('Error teleport warns before moving, stays inside the right third, and hides for only the shift',()=>{
 const b=errorBossTest(),x=b.x,y=b.y;g.beginErrorTeleport(b);
 const target={x:b.errorBlink.targetX,y:b.errorBlink.targetY};assert.ok(target.x>=g.CONFIG.ENEMY_MIN_X);
 assert.equal(b.errorBlink.timer,0.325);
 g.updateErrorBoss(b,0.15);assert.equal(b.x,x);assert.equal(b.y,y);
 g.updateErrorBoss(b,0.18);assert.equal(b.x,target.x);assert.equal(b.y,target.y);assert.equal(b.errorBlink.phase,'SHIFT');assert.equal(g.canDamageBossWithPlayerAttack(b),false);
 g.updateErrorBoss(b,0.09);assert.equal(b.errorBlink.phase,'ARRIVE');assert.equal(g.canDamageBossWithPlayerAttack(b),true);
});

function fixedDropRoll(value,fn) {
 vm.runInContext(`globalThis.savedSupplyRandom=Math.random;Math.random=()=>${value}`,context);
 try{return fn();}finally{vm.runInContext('Math.random=globalThis.savedSupplyRandom',context);}
}
test('Supply drops at the configured 2% boundary once per kill, never on retreat',()=>{
 assert.equal(configuredSupplyDropChance,0.02);
 for(const tier of [1,6]) {
  fresh();g.CONFIG.SUPPLY_DROP_CHANCE=configuredSupplyDropChance;
  const e=g.spawnWaveEnemy(tier,{enemyIdx:1});e.x=900;e.y=320;e.entering=false;
  s.playerBullets.push({x:e.x,y:e.y,vx:0,vy:0,radius:6,damage:e.hp+1});
  fixedDropRoll(0.0199,()=>g.updatePlayerBullets(0));
  assert.equal(s.supplies.length,1);assert.equal(s.supplies[0].x,900);assert.equal(s.supplies[0].y,320);
  fixedDropRoll(0,()=>{g.maybeDropSupply(e);if(tier===6)g.beginEnemySuicide(e);});
  assert.equal(s.supplies.length,1);
 }
 fresh();g.CONFIG.SUPPLY_DROP_CHANCE=configuredSupplyDropChance;
 const e=g.spawnWaveEnemy(1,{enemyIdx:1});e.x=900;e.entering=false;
 s.playerBullets.push({x:e.x,y:e.y,vx:0,vy:0,radius:6,damage:e.hp+1});
 fixedDropRoll(0.02,()=>g.updatePlayerBullets(0));assert.equal(s.supplies.length,0);
 const retreat=g.spawnWaveEnemy(1,{enemyIdx:1});retreat.retreating=true;retreat.hp=0;retreat.x=1400;
 fixedDropRoll(0,()=>g.updateGame(0.1));assert.equal(s.supplies.length,0);
});
test('Supply chance halves on pickup, not on drop or missed crates, and resets for a new game',()=>{
 fresh();g.CONFIG.SUPPLY_DROP_CHANCE=configuredSupplyDropChance;
 const p=s.player,enemy=()=>({x:900,y:100});
 fixedDropRoll(0.01999,()=>{g.maybeDropSupply(enemy());g.maybeDropSupply(enemy());});
 assert.equal(s.supplies.length,2);assert.equal(s.supplyPickupCount,0);
 s.supplies.forEach(item=>{item.x=-100;item.prevX=-100;});g.updateSupplies(0);
 assert.equal(s.supplies.length,0);assert.equal(s.supplyPickupCount,0);
 for(const [count,chance] of [[1,0.01],[2,0.005],[3,0.0025]]) {
  g.spawnSupply(p.x,p.y);g.updateSupplies(0);
  assert.equal(s.mode,'SUPPLY');assert.equal(s.supplyPickupCount,count);
  g.applySupplyChoice('heal');g.applySupplyChoice('heal');assert.equal(s.supplyPickupCount,count);
  const before=s.supplies.length;
  fixedDropRoll(chance,()=>g.maybeDropSupply(enemy()));assert.equal(s.supplies.length,before);
  fixedDropRoll(chance-0.000001,()=>g.maybeDropSupply(enemy()));assert.equal(s.supplies.length,before+1);
 }
 g.resetGame();assert.equal(s.supplyPickupCount,0);
 fixedDropRoll(0.01999,()=>g.maybeDropSupply(enemy()));assert.equal(s.supplies.length,1);
});
test('Skill laser kills also roll supply drops at the killed enemy position',()=>{
 fresh();g.CONFIG.SUPPLY_DROP_CHANCE=configuredSupplyDropChance;
 const e=g.spawnWaveEnemy(1,{enemyIdx:1}),m=g.getPlayerSkillLaserOrigin();
 e.entering=false;e.x=900;e.y=m.y;e.hp=0.1;
 fixedDropRoll(0,()=>g.applyPlayerSkillLaserTick());
 assert.equal(s.supplies.length,1);assert.equal(s.supplies[0].x,e.x);assert.equal(s.supplies[0].y,e.y);
});
test('Supply choices restore +2 HP, reduce all cooldowns by 70s, and deploy 2 Boss-HP-scaled ally drones up to 6',()=>{
 fresh();const p=s.player;p.hp=p.maxHp-2;
 s.pendingSupplyChoices=1;g.openPendingSupplyChoice();
 assert.equal(s.mode,'SUPPLY');assert.equal(p.hp,3);
 g.applySupplyChoice('all');assert.equal(s.mode,'SUPPLY');
 g.applySupplyChoice('heal');assert.equal(p.hp,p.maxHp,'Heal choice restores +2 HP capped at maxHp');assert.equal(s.mode,'PLAYING');
 p.skills.laser.cooldown=100;p.skills.heal.cooldown=45;p.skills.shield.cooldown=0;p.skills.shield.remaining=3;
 s.pendingSupplyChoices=1;g.openPendingSupplyChoice();g.applySupplyChoice('cooldown');
 assert.equal(p.skills.laser.cooldown,30,'Cooldown choice subtracts 70s');assert.equal(p.skills.heal.cooldown,0);assert.equal(p.skills.shield.cooldown,0);assert.equal(p.skills.shield.remaining,3);

 // Deploy 2 drones per supply choice, stacking 2 -> 4 -> 6 (cap 6) and refreshing 30s timer
 s.pendingSupplyChoices=1;g.openPendingSupplyChoice();g.applySupplyChoice('drones');
 assert.equal(s.allyDrones.length,2);assert.equal(s.allyDrones[0].remaining,30);
 tick(5);
 assert.ok(s.allyDrones[0].remaining<26);
 s.pendingSupplyChoices=1;g.openPendingSupplyChoice();g.applySupplyChoice('drones');
 assert.equal(s.allyDrones.length,4);assert.ok(s.allyDrones.every(d=>d.remaining===30),'Deploying more drones refreshes entire squadron timer');
 s.pendingSupplyChoices=1;g.openPendingSupplyChoice();g.applySupplyChoice('drones');
 assert.equal(s.allyDrones.length,6);
 s.pendingSupplyChoices=1;g.openPendingSupplyChoice();g.applySupplyChoice('drones');
 assert.equal(s.allyDrones.length,6,'Ally drone squadron caps at 6');
 assert.ok(s.allyDrones.every(d=>d.remaining===30));
});
test('Ally drones fire at enemies, scale automatically with Boss HP progression, expire at 30s, and reset cleanly',()=>{
 fresh();
 g.startTierBoss(1);
 const st1=g.getAllyDroneCombatStats();
 g.deployAllyDrones(2);
 assert.equal(s.allyDrones.length,2);
 const e1=g.spawnWaveEnemy(1,{enemyIdx:2});e1.entering=false;e1.x=960;e1.y=s.player.y;e1.hp=5000;
 s.player.fireCooldown=99;
 tick(0.5);
 assert.ok(s.playerBullets.some(b=>b.isAllyShot) || e1.hp<5000,'Ally drones actively fire friendly bullets at enemies');

 // Stepping into stronger bosses automatically buffs drone DPS & fire rate to match boss HP
 const dpsHistory=[st1.perDroneDps];
 g.startTierBoss(10);
 dpsHistory.push(g.getAllyDroneCombatStats().perDroneDps);
 g.startRevealedFinalBoss();
 dpsHistory.push(g.getAllyDroneCombatStats().perDroneDps);
 for(const tier of [15,12,14]){
  g.startTierBoss(tier);
  const st=g.getAllyDroneCombatStats();
  dpsHistory.push(st.perDroneDps);
 }
 g.startTierBoss(16,{mainBossOnly:true});
 dpsHistory.push(g.getAllyDroneCombatStats().perDroneDps);
 for(let i=1;i<dpsHistory.length;i++)assert.ok(dpsHistory[i]>dpsHistory[i-1],`Drone DPS scales strictly with boss HP (${dpsHistory.join(' < ')})`);
 tick(0.05);
 assert.ok(s.allyDrones.some(d=>d.buffFlashTimer>0),'Entering stronger boss wave triggers drone buff highlight');

 // Expiry after 30s and resetGame cleanup
 s.debugInvincible=true;
 tick(30.2);
 assert.equal(s.allyDrones.length,0,'Drones expire cleanly after 30s duration');
 g.deployAllyDrones(2);assert.equal(s.allyDrones.length,2);
 g.resetGame();assert.equal(s.allyDrones.length,0);
});
test('Weapons auto-evolve every 2 defeated bosses (Stages 2..14 -> Lv0..Lv7)',()=>{
 fresh();const p=s.player;
 assert.equal(p.weaponLevel,0);
 const bossTiers=[1,2,3,4,5,10,6,7,15,11,9,8,12,13,14];
 for(let idx=0;idx<bossTiers.length;idx++){
  const t=bossTiers[idx];
  if(t===11)g.startChainBoss({combat:true,campaign:true,skipEntrance:true});
  else g.startTierBoss(t);
  if(t===8)s.boss.tier8P3Complete=true;
  if(t===12)s.boss.errorP3Complete=true;
  if(t===13)s.boss.tier13P3Complete=true;
  if(t===14)s.boss.tier14P3Complete=true;
  g.handleBossDefeated();
  if(s.mode==='REWARD')g.applyRewardChoice('vitality');
  const expectedLv=Math.min(7,Math.floor((idx+1)/2));
  assert.equal(p.weaponLevel,expectedLv,`After ${idx+1} boss(es), weaponLevel is Lv${expectedLv}`);
 }
 assert.equal(p.weaponLevel,7);
});
test('Supply pickup uses swept contact, cannot be claimed twice, and respects pause/reset',()=>{
 fresh();const p=s.player;p.hp=1;p.prevX=p.x;p.prevY=p.y;
 const item=g.spawnSupply(p.x+150,p.y);item.vx=-1000;
 g.updateSupplies(0.3);assert.equal(p.hp,1);assert.equal(s.mode,'SUPPLY');assert.equal(s.supplies.length,0);
 const elapsed=s.tierWaveElapsed;g.updateGame(1);assert.equal(s.tierWaveElapsed,elapsed);
 g.applySupplyChoice('heal');assert.equal(p.hp,3);
 fixedDropRoll(0,()=>g.updateSupplies(0.3));assert.equal(p.hp,3);
 const other=g.spawnSupply(100,p.y);s.mode='PAUSED';g.updateSupplies(5);assert.equal(other.x,100);
 g.resetGame();assert.equal(s.supplies.length,0);assert.equal(s.pendingSupplyUpgrades,0);assert.equal(s.pendingSupplyChoices,0);
});
test('Multiple supply crates queue cleanly and resume same combat without losing drones or advancing stages',()=>{
 fresh();s.currentTier=3;g.startTierBoss(3);const boss=s.boss;boss.entering=false;const p=s.player;
 g.spawnSupply(p.x,p.y);g.spawnSupply(p.x,p.y);g.updateSupplies(0);
 assert.equal(s.mode,'SUPPLY');assert.equal(s.pendingSupplyChoices,1);
 g.applySupplyChoice('drones');assert.equal(s.mode,'SUPPLY');assert.equal(s.pendingSupplyChoices,0);assert.equal(s.allyDrones.length,2);
 g.applySupplyChoice('drones');assert.equal(s.mode,'PLAYING');assert.equal(s.allyDrones.length,4);assert.equal(s.boss,boss);assert.equal(s.currentTier,3);
 g.renderGame();
});
test('New neon bullets, supply crate and single-rim half-size meteors ship with matching geometry',()=>{
 fresh();for(const color of ['Red','Orange','Yellow','Lime','Cyan','Blue','Violet','Pink'])for(const [shape,w,h] of [['Orb',5,5],['Needle',9,3]]){
  const png=fs.readFileSync(fileURLToPath(new URL(`../assets/bullets/Colors/${color}/${shape}.png`,import.meta.url)));
  assert.equal(png.readUInt32BE(16),w);assert.equal(png.readUInt32BE(20),h);
 }
 const crate=fs.readFileSync(fileURLToPath(new URL('../assets/pickups/Space_Supply.png',import.meta.url)));
 assert.equal(crate.readUInt32BE(16),7);assert.equal(crate.readUInt32BE(20),7);
 g.spawnMeteorFromWarning({y:300,speed:500});const m=s.meteors[0];
 assert.equal(m.scale,4.5);assert.equal(m.radius,40.5);assert.equal(m.spec.size[0],36);assert.equal(m.path,'extras/Meteor_Outlined.png');
 g.spawnEnemyBullet(900,300,-200,0,'Orb');assert.equal(s.enemyBullets[0].collision.radius,2.5);
});

test('Boss assets are separate from minions and every runtime sprite path resolves after the move',()=>{
 for(let tier=1;tier<=10;tier++) {
  const id=`Tier_${String(tier).padStart(2,'0')}`;
  assert.ok(fs.existsSync(fileURLToPath(new URL(`../assets/bosses/${id}/Boss.png`,import.meta.url))));
  assert.ok(!fs.existsSync(fileURLToPath(new URL(`../assets/enemies/${id}/Boss.png`,import.meta.url))));
  for(let enemy=1;enemy<=4;enemy++)assert.ok(fs.existsSync(fileURLToPath(new URL(`../assets/enemies/${id}/Enemy_0${enemy}.png`,import.meta.url))));
 }
 for(const path of Object.keys(g.SPRITE_SPECS))assert.ok(fs.existsSync(fileURLToPath(new URL(`../assets/${path}`,import.meta.url))),`Missing sprite ${path}`);
 for(const path of g.assets.images.keys())assert.ok(fs.existsSync(fileURLToPath(new URL(`../assets/${path}`,import.meta.url))),`Missing preloaded image ${path}`);
});

test('All four melee styles keep fixed bones, one elbow branch, mirrored anatomy and continuous recovery',()=>{
 const H=g.errorPhase3,angle=part=>Math.atan2(part.end.y-part.start.y,part.end.x-part.start.x);
 for(const kind of ['swing','thrust','hook','rake']) {
  const b=phase3Test();s.debugInvincible=true;g.previewErrorHandAttack(kind);b.errorP3.miniTimer=100;
  let previous=null,active=0;
  for(let frame=0;frame<4*120;frame++) {
   g.updateErrorPhase3(b,1/120);
   for(const h of b.errorP3.hands) {
    const p=h.pose,a1=angle(p.arm1),a2=angle(p.arm2),flex=Math.atan2(Math.sin(a2-a1),Math.cos(a2-a1));
    assert.ok(flex<-.07&&flex>-2.2,kind+' elbow');
    assert.ok(Math.abs(Math.atan2(Math.sin(p.facing-a2-.22),Math.cos(p.facing-a2-.22)))<=1.050001,kind+' wrist');
    assert.ok(Math.abs(Math.hypot(p.arm1.end.x-p.arm1.start.x,p.arm1.end.y-p.arm1.start.y)-Math.hypot(4,44.4)*3.6)<.001);
    assert.equal(p.mirror,h.index?-1:1);
   }
   const at=H.palm(b.errorP3.hands[0].pose);
   if(previous)assert.ok(Math.hypot(at.x-previous.x,at.y-previous.y)<24,kind+' abrupt jump');
   previous=at;if(b.errorP3.hands[0].stage==='SCRATCH')active++;
  }
  assert.ok(active>0,kind+' never struck');
 }
});
test('Thrust extends the actual elbow without stretching bones and melee variants rotate in live combat',()=>{
 const H=g.errorPhase3,root={x:900,y:350};
 const early=H.attackPose(root,0,0,'THRUST'),late=H.attackPose(root,0,.62,'THRUST');
 const radius=p=>Math.hypot(p.arm2.end.x-root.x,p.arm2.end.y-root.y);
 assert.ok(radius(late)-radius(early)>100);
 const b=phase3Test();s.debugInvincible=true;b.errorP3.miniTimer=1000;const seen=new Set();
 for(let i=0;i<100*60;i++){g.updateErrorPhase3(b,1/60);for(const h of b.errorP3.hands)if(h.stage==='SCRATCH')seen.add(h.attackKind);}
 for(const kind of H.MELEE_KINDS)assert.ok(seen.has(kind),kind+' absent');
});
test('Corruption pools spread from contact rather than appearing at full size, with matching status contact',()=>{
 const b=phase3Test(),p=b.errorP3;for(const h of p.hands)h.timer=100;p.miniTimer=100;
 const pool=g.errorPhase3.addPool(p,{x:400,y:362},{x:460,y:362},22);
 assert.equal(pool.b.x,400);assert.ok(pool.width<10);
 s.player.x=450;s.player.corruptionRemaining=0;g.updateErrorPhase3(b,.01);assert.equal(s.player.corruptionRemaining,0);
 g.updateErrorPhase3(b,.45);assert.equal(pool.b.x,460);assert.equal(pool.width,22);assert.equal(s.player.corruptionRemaining,8);
});

test('Both mirrored hands accept shots across every arm, wrist, thumb and finger segment with no target gaps',()=>{
 for(const index of [0,1]) {
  const b=phase3Test(),p3=b.errorP3,h=p3.hands[index];p3.hands[1-index].hp=0;
  h.pose=g.errorPhase3.attackPose({x:950,y:360},index,.45,'HOOK');
  const world=q=>({x:q.x,y:h.pose.root.y+(q.y-h.pose.root.y)*(h.pose.mirror||1)});
  const targets=g.getErrorHandTargets(h);
  for(const piece of h.pose.pieces)for(let u=0;u<=1;u+=.125) {
   const a=world(piece.start),z=world(piece.end),at={x:a.x+(z.x-a.x)*u,y:a.y+(z.y-a.y)*u};
   assert.ok(targets.some(t=>Math.hypot(at.x-t.x,at.y-t.y)<t.radius),piece.part+' uncovered');
  }
  for(const piece of h.pose.pieces) {
   const a=world(piece.start),z=world(piece.end),hp=h.hp;
   g.spawnPlayerBullet({x:(a.x+z.x)/2,y:(a.y+z.y)/2,vx:0,vy:0,damage:17,radius:3,piercing:true});
   g.updatePlayerBullets(0);g.updatePlayerBullets(0);assert.equal(h.hp,hp-17,piece.part+' must hit once');s.playerBullets=[];
  }
 }
});
test('Skill laser can damage the full forearm once per tick rather than once per overlapping sample',()=>{
 const b=phase3Test(),p3=b.errorP3,h=p3.hands[0];p3.hands[1].hp=0;
 const origin=g.getPlayerSkillLaserOrigin();
 h.pose=g.errorPhase3.poseAt({x:950,y:origin.y+100},{x:700,y:origin.y-100},3.6);
 const forearm=h.pose.arm2;s.player.y+=(forearm.start.y+forearm.end.y)/2-g.getPlayerSkillLaserOrigin().y;
 s.player.skills.laser.damagePerTick=41;g.applyPlayerSkillLaserTick();assert.equal(h.hp,h.maxHp-41);
});

test('Rebuilt broad sweep starts extended, stays long through impact and opens trailing finger joints',()=>{
 const H=g.errorPhase3,root={x:950,y:360};
 for(const kind of ['SWING','RAKE'])for(let i=0;i<=100;i++) {
  const p=H.attackPose(root,0,i/100,kind),l1=Math.hypot(p.arm1.end.x-root.x,p.arm1.end.y-root.y),l2=Math.hypot(p.arm2.end.x-p.arm2.start.x,p.arm2.end.y-p.arm2.start.y);
  assert.ok(Math.hypot(p.arm2.end.x-root.x,p.arm2.end.y-root.y)>.98*(l1+l2),'sweep folded its elbow');
 }
 const ready=H.swingPose(root,0,0),impact=H.swingPose(root,0,.55),finish=H.swingPose(root,0,1);
 for(let i=0;i<3;i++) {
  const delta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
  assert.ok(Math.abs(delta(impact.fingerAngles[i].base,impact.fingerAngles[i].tip))<.2,'impact digit remains curled');
  assert.ok(delta(impact.fingerAngles[i].tip,ready.fingerAngles[i].tip)>.2,'no trailing finger release');
  assert.ok(delta(finish.fingerAngles[i].tip,impact.fingerAngles[i].tip)<-.1,'no follow-through finger relaxation');
 }
});

test('Hands start mixed attacks independently and simultaneous laser previews fire both beams',()=>{
 const b=phase3Test(),p=b.errorP3;s.debugInvincible=true;g.previewErrorHandAttack('laser');p.miniTimer=100;
 for(let i=0;i<100;i++)g.updateErrorPhase3(b,1/60);
 assert.ok(p.hands.every(h=>h.stage==='LASER'&&h.laser));
 const other=p.hands[1];other.stage='IDLE';other.timer=0;other.cycles=0;other.laser=null;
 g.updateErrorPhase3(b,.01);assert.equal(p.hands[0].stage,'LASER');assert.equal(other.stage,'SCRATCH_WARN');
});
test('Wall arms retain full fixed bone lengths during emergence, sweep and withdrawal',()=>{
 for(const side of [true,false,'rear']) {
  const b=phase3Test(),p=b.errorP3;s.debugInvincible=true;p.miniTimer=100;for(const h of p.hands)h.timer=100;
  const m=g.errorPhase3.createEdgeArm(p,side);p.minis.push(m);
  for(let i=0;i<240;i++) {
   g.updateErrorPhase3(b,1/60);const pose=m.pose;
   assert.ok(Math.abs(Math.hypot(pose.arm1.end.x-pose.arm1.start.x,pose.arm1.end.y-pose.arm1.start.y)-Math.hypot(4,44.4)*3.6)<1e-6);
   assert.ok(Math.abs(Math.hypot(pose.arm2.end.x-pose.arm2.start.x,pose.arm2.end.y-pose.arm2.start.y)-Math.hypot(2,38)*3.6)<1e-6);
  }
 }
});

test('Sweeping fingertip contact captures instantly through shields without requiring arm overlap',()=>{
 const b=phase3Test(),p=b.errorP3;g.previewErrorHandAttack('swing');s.debugInvincible=true;p.miniTimer=100;p.hands[1].hp=0;
 for(let i=0;i<80;i++)g.updateErrorPhase3(b,1/60);
 const pose=p.hands[0].pose,tip=pose.fingers[1].tip.end;s.player.x=tip.x;s.player.y=tip.y;
 assert.ok(g.errorPhase3.handHits(s.player,pose,pose));assert.ok(!g.errorPhase3.armsHit(s.player,pose,pose));
 s.debugInvincible=false;s.player.skills.shield.remaining=10;s.player.invulnTimer=100;
 g.updateErrorPhase3(b,.001);assert.equal(s.player.hp,0);assert.ok(p.capture);
});
test('Phase-three player hull cannot cross the boss front sector while shots remain unrestricted',()=>{
 const b=phase3Test(),p=b.errorP3;s.debugInvincible=true;for(const h of p.hands)h.timer=100;p.miniTimer=100;
 s.player.x=1100;g.updateGame(0);
 assert.ok(g.getRotatedBounds(s.player.x,s.player.y,s.player.spec,true,s.player.scale).right<=p.playerMaxRight+1e-6);
 s.player.fireCooldown=0;g.updateGame(.01);g.updatePlayerBullets(.1);assert.ok(s.playerBullets.some(shot=>shot.x>p.playerMaxRight));
});
test('Closed grip retains articulated finger bends instead of reversing distal joints through the palm',()=>{
 const pose=g.errorPhase3.fingerPose(g.errorPhase3.swingPose({x:950,y:360},0,.5),'crush',1);
 for(const f of pose.fingers) {
  const base=Math.atan2(f.base.end.y-f.base.start.y,f.base.end.x-f.base.start.x),tip=Math.atan2(f.tip.end.y-f.tip.start.y,f.tip.end.x-f.tip.start.x);
  assert.ok(Math.abs(Math.atan2(Math.sin(tip-base),Math.cos(tip-base)))<2.1);
 }
});

test('Pointed stab deals exactly three HP once without fatal arm contact or capture and aligns forearm, wrist and fingers',()=>{
 const b=phase3Test(),p=b.errorP3;s.debugInvincible=true;g.previewErrorHandAttack('thrust');p.hands[1].hp=0;
 for(let i=0;i<75;i++)g.updateErrorPhase3(b,1/60);
 const h=p.hands[0],tip=h.pose.fingers[1].tip.end;s.player.x=tip.x;s.player.y=tip.y;
 s.debugInvincible=false;s.player.invulnTimer=0;s.player.skills.shield.remaining=0;s.player.hp=5;
 g.updateErrorPhase3(b,.001);assert.equal(s.player.hp,2);assert.ok(!p.capture);assert.ok(h.stabHit);
 s.player.invulnTimer=0;g.updateErrorPhase3(b,.001);assert.equal(s.player.hp,2);
 const forearmAngle=Math.atan2(h.pose.arm2.end.y-h.pose.arm2.start.y,h.pose.arm2.end.x-h.pose.arm2.start.x);
 const palmAngle=Math.atan2(h.pose.palm.end.y-h.pose.palm.start.y,h.pose.palm.end.x-h.pose.palm.start.x);
 assert.ok(Math.abs(Math.atan2(Math.sin(palmAngle-forearmAngle),Math.cos(palmAngle-forearmAngle)))<.2,'thrust wrist misaligned from forearm');
 for(const f of h.pose.fingers){const a=Math.atan2(f.base.end.y-f.base.start.y,f.base.end.x-f.base.start.x),z=Math.atan2(f.tip.end.y-f.tip.start.y,f.tip.end.x-f.tip.start.x);assert.ok(Math.abs(Math.atan2(Math.sin(z-a),Math.cos(z-a)))<.05);}
});
test('Boss-relative bidirectional lasers start at outer ends, sweep into a cross and preserve a boss-centered safe pocket',()=>{
 for(const bodyY of [190,362,535]) {
  const b=phase3Test(),p=b.errorP3;s.debugInvincible=true;b.y=bodyY;g.previewErrorHandAttack('gap');
  g.updateErrorPhase3(b,.7);assert.ok(p.hands.every(h=>h.laser===null));
  for(let i=0;i<60;i++)g.updateErrorPhase3(b,1/60);
  assert.ok(p.hands.every(h=>h.laser));
  assert.equal(p.pair.center,bodyY);
  // Start of active firing aims toward outer vertical ends using arm rotation while keeping wrists natural
  assert.ok(Math.sin(p.hands[0].laser.angle)<-.5,'upper beam should start aimed toward top end');
  assert.ok(Math.sin(p.hands[1].laser.angle)>.5,'lower beam should start aimed toward bottom end');
  for(const h of p.hands) {
   const a2=Math.atan2(h.pose.arm2.end.y-h.pose.arm2.start.y,h.pose.arm2.end.x-h.pose.arm2.start.x);
   const wrist=Math.atan2(Math.sin(h.pose.facing-a2-.22),Math.cos(h.pose.facing-a2-.22));
   assert.ok(Math.abs(wrist)<.25,'gap laser wrist bent unnaturally');
   for(let x=p.bossBounds.left-210;x<p.bossBounds.left-45;x+=25)assert.ok(!g.errorPhase3.laserHits({x,y:bodyY,hitboxRadius:16},h.laser),'boss-relative center pocket hit during early sweep');
  }
  // Advance to end of active sweep: beams narrow forward and cross in an X while preserving the central pocket near the boss
  for(let i=0;i<145;i++)g.updateErrorPhase3(b,1/60);
  assert.ok(p.hands.every(h=>h.laser));
  assert.ok(Math.sin(p.hands[0].laser.angle)>.05,'upper beam should cross downward');
  assert.ok(Math.sin(p.hands[1].laser.angle)<-.05,'lower beam should cross upward');
  for(const h of p.hands)for(let x=p.bossBounds.left-210;x<p.bossBounds.left-45;x+=25)assert.ok(!g.errorPhase3.laserHits({x,y:bodyY,hitboxRadius:16},h.laser),'boss-relative center pocket hit at crossed end');
  for(let i=0;i<60;i++)g.updateErrorPhase3(b,1/60);
  assert.equal(p.pair,null);assert.ok(p.hands.every(h=>h.laser===null));
 }
});
test('Two-hand claw wrap and hook snatch open wide, cross over in front of the boss with elbow/wrist curl, and uncross on return',()=>{
 const b=phase3Test(),p=b.errorP3;s.debugInvincible=true;g.previewErrorHandAttack('wrap');
 let startUpperY=null,startLowerY=null,endUpperY=null,endLowerY=null;
 for(let i=0;i<160;i++) {
  g.updateErrorPhase3(b,1/60);
  if(p.hands[0].stage==='PAIR_ACTIVE') {
   const uPalm=g.errorPhase3.palm(p.hands[0].pose),lPalm=g.errorPhase3.palm(p.hands[1].pose);
   if(startUpperY===null){startUpperY=uPalm.y;startLowerY=lPalm.y;}
   endUpperY=uPalm.y;endLowerY=lPalm.y;
   assert.ok(p.hands.every(h=>h.stage==='PAIR_ACTIVE'));assert.equal(p.hands[1].pose.mirror,-1);
  }
 }
 assert.ok(startUpperY<b.y-150&&startLowerY>b.y+150,'hands must open wide before crossing');
 assert.ok(endUpperY>b.y+90&&endLowerY<b.y-90&&endUpperY>endLowerY,'upper and lower hands must cross past each other in front of the boss');
 assert.ok(p.hands.every(h=>h.stage==='RETURN'&&h.uncrossReturn),'hands must enter uncrossing return');
 for(let i=0;i<40;i++)g.updateErrorPhase3(b,1/60);
 const midUpperY=g.errorPhase3.palm(p.hands[0].pose).y,midLowerY=g.errorPhase3.palm(p.hands[1].pose).y;
 assert.ok(midUpperY< midLowerY,'hands must uncross during recovery before returning to idle');
 assert.equal(p.pair,null);assert.ok(p.pools.length>0);
});
test('Execution curls fingers inward into the palm before the thumb wraps over them while keeping wrist aligned and player inside the cavity',()=>{
 const b=phase3Test(),p=b.errorP3;g.previewErrorHandAttack('grab');
 const basePose=g.errorPhase3.swingPose({x:950,y:360},0,.5);
 const earlyCrush=g.errorPhase3.fingerPose(basePose,'crush',.34);
 assert.ok(earlyCrush.fingerAngles[1].tip<-.8,'fingers should already be curling inward at u=0.34');
 assert.ok(Math.abs(earlyCrush.thumbAngles.base-(-.95))<.02,'thumb must wait until after fingers begin curling');
 for(let i=0;i<120;i++) {
  g.errorPhase3.updateCapture(p,1/120,s.player,{shake(){},burst(){}});
  const pose=p.capture.pose,a2=Math.atan2(pose.arm2.end.y-pose.arm2.start.y,pose.arm2.end.x-pose.arm2.start.x);
  const wrist=Math.atan2(Math.sin(pose.facing-a2-.22),Math.cos(pose.facing-a2-.22));assert.ok(Math.abs(wrist)<.35);
  if(p.capture.age>=.45) {
   const cav=g.errorPhase3.handCavity(pose);
   assert.ok(Math.hypot(s.player.x-cav.x,s.player.y-cav.y)<6,'captured player drifted outside hand cavity');
  }
 }
 const pose=p.capture.pose;
 for(const f of pose.fingers){const a=Math.atan2(f.base.end.y-f.base.start.y,f.base.end.x-f.base.start.x),z=Math.atan2(f.tip.end.y-f.tip.start.y,f.tip.end.x-f.tip.start.x);assert.ok(Math.atan2(Math.sin(z-a),Math.cos(z-a))<-.5,'fingers must curl in palmar direction toward thumb');}
});

test('Rear wall hand is painted before the fog with its root hidden inside the fog, while normal palm hit flash no longer draws a square',()=>{
 const b=phase3Test(),p=b.errorP3;s.debugInvincible=true;g.previewErrorHandAttack('rear');
 for(let i=0;i<120;i++) {
  g.updateErrorPhase3(b,1/60);
  if(p.minis[0]?.pose)assert.ok(p.minis[0].pose.root.x<=p.left-50,'rear wall arm root must stay hidden behind left fog');
 }
 const events=[],pen={globalAlpha:1};
 const painter=new Proxy(pen,{get:(o,k)=>k==='drawImage'?()=>events.push('hand'):k==='fillRect'?((x,y,w,h)=>{if(x===0&&y===54&&w===p.left)events.push('fog');if(o.fillStyle==='#efffff'&&w===20&&h===20)events.push('square');}):(o[k]??(()=>{})),set:(o,k,v)=>{o[k]=v;return true;}});
 for(const h of p.hands)h.flash=1;
 g.errorPhase3.render(p,painter,g.assets.images,b);
 assert.ok(events.indexOf('hand')>=0&&events.indexOf('hand')<events.indexOf('fog'));assert.ok(!events.includes('square'));
});
test('Wall shoulder coils during emergence, sweeps through a full broad arc with elbow extension, and continues follow-through during withdrawal',()=>{
 const b=phase3Test(),p=b.errorP3;s.debugInvincible=true;p.miniTimer=100;for(const h of p.hands)h.timer=100;
 const m=g.errorPhase3.createEdgeArm(p,true);p.minis=[m];let first=null,last=null,atEnd=null,withdrawing=null,minFlex=0,maxFlex=-10;
 for(let i=0;i<240;i++) {
  g.updateErrorPhase3(b,1/60);const q=m.pose,a=Math.atan2(q.arm1.end.y-q.arm1.start.y,q.arm1.end.x-q.arm1.start.x);
  const a2=Math.atan2(q.arm2.end.y-q.arm2.start.y,q.arm2.end.x-q.arm2.start.x);
  const flex=Math.atan2(Math.sin(a2-a),Math.cos(a2-a));
  if(m.age>=1.65&&m.age<=3.15){minFlex=Math.min(minFlex,flex);maxFlex=Math.max(maxFlex,flex);}
  if(m.age>=1.65&&first===null)first=a;if(m.age<=3.15)last=a;
  if(m.age>=3.15&&atEnd===null)atEnd=a;if(m.age>=3.8)withdrawing=a;
 }
 assert.ok(first-last>2.2);assert.ok(withdrawing<atEnd-.15);assert.ok(maxFlex-minFlex>.25,'wall arm elbow must extend through the sweep');
});

test('Full fight schedules both coordinated specials and resumes ordinary parallel attacks afterward',()=>{
 const b=phase3Test(),p=b.errorP3;s.debugInvincible=true;p.miniTimer=1000;const seen=new Set();let independentAfterPair=false;
 for(let i=0;i<95*60;i++) {
  g.updateErrorPhase3(b,1/60);if(p.pair)seen.add(p.pair.kind);
  if(seen.size&&p.hands.every(h=>['SCRATCH','LASER','SCRATCH_WARN','LASER_WARN'].includes(h.stage)))independentAfterPair=true;
 }
 assert.ok(seen.has('gap'));assert.ok(seen.has('wrap'));assert.ok(independentAfterPair);
});
test('Closed fist preserves proximal knuckle arch and separated digits while moderately foreshortening distal tips',()=>{
 const base=g.errorPhase3.swingPose({x:950,y:360},0,.5),open=g.errorPhase3.fingerPose(base,'reach',0),closed=g.errorPhase3.fingerPose(base,'crush',1);
 const length=q=>Math.hypot(q.end.x-q.start.x,q.end.y-q.start.y);
 assert.ok(closed.fingerForeshorten>.58&&closed.fingerForeshorten<.68);
 assert.ok(closed.thumbForeshorten>.78&&closed.thumbForeshorten<.88);
 assert.equal(length(open.arm1),length(closed.arm1));assert.equal(length(open.arm2),length(closed.arm2));
 for(let i=0;i<3;i++) {
  assert.ok(length(closed.fingers[i].base)>length(open.fingers[i].base)*.74,'proximal fingerBase must keep structural length to arch over ship');
  assert.ok(length(closed.fingers[i].tip)>length(open.fingers[i].tip)*.58&&length(closed.fingers[i].tip)<length(open.fingers[i].tip)*.68);
 }
 assert.ok(Math.hypot(closed.fingers[2].base.end.x-closed.fingers[0].base.end.x,closed.fingers[2].base.end.y-closed.fingers[0].base.end.y)>20,'knuckles must stay separated rather than collapsing into a blob');
});

test('Tier 11 (internal Tier 8) blue-to-red awakening strictly recolors blue pixels and carves half-destroyed boss damage',()=>{
 // Test pixel recoloring on actual palette: #000000, #b4b4b4, #ffffff (untouched) vs #00b7ef, #43d8fa (converted to red)
 const buf=new Uint8ClampedArray([
  0,0,0,255,       // black outline
  180,180,180,255, // grey armor
  255,255,255,255, // white highlight
  0,183,239,255,   // #00b7ef deep cyan
  67,216,250,255   // #43d8fa bright cyan
 ]);
 g.recolorTier8BlueToRedPixels(buf);
 assert.deepEqual([...buf.subarray(0,12)],[0,0,0,255, 180,180,180,255, 255,255,255,255]);
 assert.ok(buf[12]>200&&buf[12]>buf[14]*3,'#00b7ef must convert to vivid red');
 assert.ok(buf[16]>230&&buf[16]>buf[18]*3,'#43d8fa must convert to bright crimson');
 const bossSheet=new Uint8ClampedArray(32*40*4).fill(255);
 g.applyTier8CrippledDamagePixels(bossSheet,32,40);
 let holes=0;for(let i=3;i<bossSheet.length;i+=4)if(bossSheet[i]===0)holes++;
 assert.ok(holes>30,'half-destroyed boss must carve physical damage chunks');
});

test('Defeating Tier 8 HP starts a 60s invulnerable survival Phase 3 with pulled-back awakened dashers at 2x cap',()=>{
 fresh();g.startTierBoss(8);const b=s.boss;b.entering=false;b.x=b.homeX;
 const bounds=g.getRotatedBounds(b.x,b.y,b.spec,false,b.scale);
 s.playerBullets.push({x:(bounds.left+bounds.right)/2,y:(bounds.top+bounds.bottom)/2,vx:0,vy:0,radius:6,damage:b.hp});
 g.updatePlayerBullets(0);
 assert.ok(b.tier8P3,'HP depletion must open 60s Phase 3');
 assert.equal(b.tier8P3.remaining,60);assert.equal(b.tier8P3.wheelStarted,false);
 assert.equal(g.canDamageBossWithPlayerAttack(b),false,'crippled boss stays invulnerable during survival');
 assert.equal(s.lasers.length,0);
 const beforeHp=b.hp;g.applyPlayerSkillLaserTick();assert.equal(b.hp,beforeHp);
 let peakDashers=0,sawPullBack=false,sawLunge=false;
 s.debugInvincible=true;
 const d=g.spawnAwakenedDasher({anchorX:80,anchorY:350,angle:0,windupDuration:0.6,surgeDist:34,pullBackDist:34});
 let minAfterSurge=Infinity,maxAfterSurge=-Infinity;
 for(let i=0;i<60;i++) {
  g.updateGame(1/60);
  if(d.phase==='WINDUP'&&d.windupElapsed>0.18){minAfterSurge=Math.min(minAfterSurge,d.x);maxAfterSurge=Math.max(maxAfterSurge,d.x);}
  if(d.phase==='LUNGE')sawLunge=true;
 }
 assert.ok(maxAfterSurge-minAfterSurge>20&&sawLunge,'awakened aircraft must pull backward before rocketing forward');
 // Harmless during windup, deals 2 damage once lunging
 const harml=g.spawnAwakenedDasher({anchorX:220,anchorY:200,angle:0,windupDuration:0.5});
 s.player.x=harml.x;s.player.y=harml.y;s.debugInvincible=false;s.player.invulnTimer=0;
 g.updateGame(0.01);assert.equal(s.player.hp,5,'windup does not deal contact damage');
 while(harml.phase==='WINDUP')g.updateGame(0.05);
 s.player.x=harml.x+Math.cos(harml.angle)*15;s.player.y=harml.y;g.updateGame(0.05);
 assert.equal(s.player.hp,3,'lunging awakened aircraft deals 2 damage');
 // Simulate first 30 seconds to verify irregular 2x cap (<=12) and no meteors/lasers
 s.debugInvincible=true;
 for(let step=0;step<30*30;step++) {
  g.updateGame(1/30);peakDashers=Math.max(peakDashers,s.dashers.length);
  assert.ok(s.dashers.filter(x=>!x.formation).length<=12);assert.equal(s.lasers.length,0);assert.equal(s.meteors.length,0);
 }
 assert.ok(peakDashers>6,'awakened rush density exceeds original Phase 1 cap of 6');
});

test('Tier 8 Phase 3 formations (1: Left/Right, 2: Top/Bottom, 4: Diagonal & Vertical Flip) respect safe halves and pull back',()=>{
 for(const [kind,variant,safePos,dangerPos] of [
  ['VERTICAL_HALF','LEFT',{x:920,y:380},{x:220,y:380}],
  ['VERTICAL_HALF','RIGHT',{x:280,y:380},{x:910,y:380}],
  ['HORIZONTAL_HALF','TOP',{x:640,y:560},{x:640,y:218}],
  ['HORIZONTAL_HALF','BOTTOM',{x:640,y:200},{x:640,y:552}],
  ['DIAGONAL_HALF','NORMAL',{x:920,y:560},{x:293,y:258}],
  ['DIAGONAL_HALF','FLIPPED',{x:920,y:160},{x:293,y:510}]
 ]) {
  fresh();g.startTierBoss(8);s.boss.entering=false;s.boss.x=s.boss.homeX;g.enterTier8Phase3(s.boss);
  s.boss.tier8P3.irregularTimer=999;s.boss.tier8P3.specialTimer=999;
  const sp=g.triggerTier8P3Formation(s.boss,kind,variant);
  assert.equal(sp.kind,kind);assert.ok(s.dashers.filter(d=>d.formation).length>=4);
  if(kind==='VERTICAL_HALF'&&variant==='RIGHT')assert.ok(s.dashers.some(d=>d.x>1180),'right-half formation spans full map width');
  s.player.x=safePos.x;s.player.y=safePos.y;s.player.invulnTimer=0;
  for(let i=0;i<90;i++)g.updateGame(1/60);
  assert.equal(s.player.hp,5,`${kind}/${variant} safe half took damage`);
  fresh();g.startTierBoss(8);s.boss.entering=false;g.enterTier8Phase3(s.boss);
  s.boss.tier8P3.irregularTimer=999;s.boss.tier8P3.specialTimer=999;
  g.triggerTier8P3Formation(s.boss,kind,variant);
  s.player.x=dangerPos.x;s.player.y=dangerPos.y;s.player.invulnTimer=0;
  for(let i=0;i<95;i++)g.updateGame(1/60);
  assert.ok(s.player.hp<5,`${kind}/${variant} danger half never hit player`);
 }
});

test('Final 10 seconds triggers perimeter fleet wheel (Pattern 3) and surviving 60s detonates all ships and unlocks reward',()=>{
 fresh();g.startTierBoss(8);const b=s.boss;b.entering=false;b.x=b.homeX;g.enterTier8Phase3(b);
 // Fast-forward 49.5s safely with debug invincibility
 s.debugInvincible=true;
 for(let i=0;i<49.5*30;i++)g.updateGame(1/30);
 assert.equal(b.tier8P3.wheelStarted,false);
 for(let i=0;i<1*30;i++)g.updateGame(1/30);
 assert.equal(b.tier8P3.wheelStarted,true,'wheel activates at <=10s remaining');
 assert.equal(b.tier8P3.wheelCenterX,642,'wheel centers on the full map');
 assert.ok(b.tier8P3.perimeterShips.length>=36,'perimeter edge ships surround the full map');
 assert.ok(b.tier8P3.perimeterShips.some(sh=>sh.baseX>1200),'perimeter ships cover full-map right border');
 // Circle smoothly around full-map center (642, 384) along the open pocket for 4 seconds
 s.debugInvincible=false;s.player.invulnTimer=0;s.player.hp=5;
 const cx=b.tier8P3.wheelCenterX,cy=b.tier8P3.wheelCenterY;
 let prevIdx=b.tier8P3.wheelIndex,stepChanges=0;
 for(let i=0;i<240;i++) {
  const th=b.tier8P3.wheelAngle;
  s.player.x=cx+Math.cos(th)*128;s.player.y=cy+Math.sin(th)*128;
  g.updateGame(1/60);
  if(b.tier8P3.wheelIndex!==prevIdx) {
   assert.equal(b.tier8P3.wheelIndex,(prevIdx+1)%b.tier8P3.perimeterShips.length,'wheel advances strictly sequentially');
   prevIdx=b.tier8P3.wheelIndex;stepChanges++;
  }
 }
 assert.ok(stepChanges>=50,'wheel fires steadily throughout orbit');
 g.renderGame();
 assert.equal(s.player.hp,5,'circling in the wheel pocket dodges the perimeter spokes');
 // Standing still in center during the wheel gets hit
 s.player.x=cx;s.player.y=cy;s.player.invulnTimer=0;
 for(let i=0;i<90&&s.player.hp===5;i++)g.updateGame(1/60);
 const hpAfterHit=s.player.hp;
 assert.ok(hpAfterHit<5,'standing in center during Sans wheel must be hit');
 // Reach 60s survival completion: first enter fleet power-down sequence while boss still shakes
 s.debugInvincible=true;
 for(let i=0;i<420&&!b.tier8P3.ending;i++)g.updateGame(1/60);
 assert.equal(b.tier8P3.ending,true,'survival end triggers fleet power-down motion first');
 assert.ok(b.tier8P3.downedShips.length>=36,'all perimeter & flying fleet ships enter power-down sequence');
 assert.ok(s.boss!==null,'boss stays alive while the entire fleet crashes and explodes');
 g.renderGame();
 // Advance through the 1.65s fleet-down + boss explosion sequence
 for(let i=0;i<150&&s.boss;i++)g.updateGame(1/60);
 assert.equal(s.boss,null);assert.equal(s.dashers.length,0);
 assert.equal(s.mode,'REWARD');assert.equal(s.rewardPendingTier,12);
 assert.equal(s.player.hp,Math.min(s.player.maxHp,hpAfterHit+2),'defeating Stage 12 boss restores +2 HP');
 g.applyRewardChoice('skills');
 assert.equal(s.phase,'WAVE');assert.equal(s.currentTier,12);
});

test('Tier 13 wave stages: 1-2 shoot animated gravity purple orbs with reduced count, 3 launches Micro Black Holes (2 dmg), and 4 fires 1-dmg Mini Railgun',()=>{
 fresh();s.phase='WAVE';s.currentTier=13;
 assert.ok(g.computeEnemyFireInterval(13,1)>=2.4,'Tier 13 minion fire interval is calmed');
 // Stages 1 & 2: animated Void_Singularity_Orb bullets (1 each, reduced density + mild gravity pull + cast FX)
 const e1=g.spawnWaveEnemy(13,{enemyIdx:1});e1.entering=false;e1.x=950;e1.y=200;
 const e2=g.spawnWaveEnemy(13,{enemyIdx:2});e2.entering=false;e2.x=950;e2.y=360;
 g.fireTier13MinionPattern(e1);
 assert.equal(s.microBlackHoles.length,0,'Stage 1 fires purple orb, not Micro Black Holes');
 assert.equal(s.enemyBullets.length,1);
 assert.equal(s.enemyBullets[0].sheetPath,'effects/Singularity_BlackHole/Void_Singularity_Orb_Sheet.png');
 assert.ok(s.enemyBullets[0].gravityPullRadius>0&&s.enemyBullets[0].gravityPullStrength>0,'Stage 1 orb carries mild gravity pull');
 assert.ok(e1.castAnimTimer>0,'Stage 1 minion triggers cast animation');
 g.fireTier13MinionPattern(e2);
 assert.equal(s.microBlackHoles.length,0,'Stage 2 fires purple orb, not Micro Black Holes');
 assert.equal(s.enemyBullets.length,2,'Stage 2 reduced to 1 enhanced orb (2 total)');
 assert.ok(s.enemyBullets[1].gravityPullStrength>s.enemyBullets[0].gravityPullStrength);
 // Verify in-flight minion orb gently pulls nearby player without dealing contact damage at range
 const pullOrb=s.enemyBullets[0];
 pullOrb.x=420;pullOrb.y=360;pullOrb.vx=0;pullOrb.vy=0;
 s.player.x=pullOrb.x-70;s.player.y=pullOrb.y;s.player.hp=5;
 const orbPullStartX=s.player.x;
 g.updateGame(0.1);
 assert.ok(s.player.x>orbPullStartX&&s.player.x<pullOrb.x,'in-flight Tier 13 minion orb gently pulls nearby player');
 assert.equal(s.player.hp,5,'pulling at range does not deal contact damage');

 // Stage 3: Micro Black Hole (mild pull + 2 damage on contact, capped at 4)
 s.enemyBullets=[];
 const e3=g.spawnWaveEnemy(13,{enemyIdx:3});
 assert.equal(e3.spec.size[0],32);assert.equal(e3.spec.size[1],48);
 e3.entering=false;e3.x=950;e3.y=362;
 g.fireTier13MinionPattern(e3);
 assert.equal(s.microBlackHoles.length,1,'Stage 3 spawns Micro Black Hole');
 assert.ok(e3.castAnimTimer>0,'Stage 3 triggers cast animation');
 const mbh=s.microBlackHoles[0];
 mbh.x=450;mbh.y=362;mbh.vx=0;mbh.vy=0;
 s.player.x=mbh.x-100;s.player.y=mbh.y;
 const startX=s.player.x;
 g.updateGame(0.1);
 assert.ok(s.player.x>startX&&s.player.x<mbh.x,'Micro Black Hole gently pulls player inward');
 assert.equal(s.player.hp,5,'pulling at range does not deal contact damage');
 s.player.x=mbh.x;s.player.y=mbh.y;s.player.invulnTimer=0;
 g.updateGame(0.02);
 assert.equal(s.player.hp,3,'contacting Micro Black Hole deals 2 damage');
 assert.equal(s.microBlackHoles.length,0);
 for(let k=0;k<6;k++)g.spawnMicroBlackHole(900,300,-100,0,3);
 assert.equal(s.microBlackHoles.length,4,'Micro Black Hole active count is capped at 4');

 // Stage 4: Mini Gravity Railgun (CHARGE -> LOCK_DANGER -> FIRE -> 1 damage)
 g.clearAllCombatHazards();s.player.hp=5;s.player.invulnTimer=0;s.player.x=220;s.player.y=450;
 const e4=g.spawnWaveEnemy(13,{enemyIdx:4});e4.entering=false;e4.x=980;e4.y=450;
 g.fireTier13MinionPattern(e4);
 assert.ok(e4.miniRailgun&&e4.miniRailgun.phase==='CHARGE','Stage 4 starts mini Gravity Railgun charge');
 for(let i=0;i<35&&e4.miniRailgun?.phase==='CHARGE';i++)g.updateGame(0.02);
 assert.equal(e4.miniRailgun.phase,'LOCK_DANGER');
 assert.equal(s.player.hp,5,'mini railgun warning does not deal damage');
 for(let i=0;i<30&&e4.miniRailgun?.phase==='LOCK_DANGER';i++)g.updateGame(0.02);
 assert.equal(e4.miniRailgun?.phase,'FIRE');
 for(let i=0;i<15;i++)g.updateGame(0.02);
 assert.equal(s.player.hp,4,'Stage 4 mini Gravity Railgun deals 1 damage');
});

test('Vertical sprite sheets slice by height so all animation frames advance cleanly',()=>{
 const key='__test_vertical_sheet__';
 g.assets.images.set(key,{naturalWidth:60,naturalHeight:720,complete:true});
 const info=g.getLoadedSheetInfo(key,60,60);
 assert.equal(info.frameCount,12);
 assert.equal(info.vertical,true);
 g.assets.images.delete(key);
});

test('Tier 13 Boss P1 maintains 10 random 3x purple meteors curved by gravity and fires 3-damage Gravity Railgun with danger telegraph',()=>{
 fresh();g.startTierBoss(13);const b=s.boss;b.entering=false;b.x=b.homeX;
 assert.equal(b.spec.size[0],32);assert.equal(b.spec.size[1],48);
 // Check boss middle core coordinates & initial 3x purple meteors
 const core=g.getTier13BossCorePos(b);
 assert.ok(Number.isFinite(core.x)&&Number.isFinite(core.y));
 for(let i=0;i<60;i++)g.updateGame(0.05);
 const purples=s.meteors.filter(m=>m.isPurpleGravity);
 assert.ok(purples.length>=6&&purples.length<=10,'Phase 1 maintains up to 10 random purple meteors');
 assert.ok(purples.every(m=>m.scale===g.CONFIG.SHIP_SCALE),'purple meteors match 3x ship pixel scale');
 assert.ok(new Set(purples.map(m=>m.variant)).size>=2,'meteors sample random purple variants');
 // Verify purple meteors deflect once toward player, then fly straight (no continuous homing)
 s.meteors=[];s.player.x=220;s.player.y=520;s.debugInvincible=true;
 const gm=g.spawnPurpleGravityMeteor({variant:5});
 gm.x=920;gm.y=200;gm.vx=-250;gm.vy=0;gm.bendDelay=0.4;
 for(let i=0;i<25&&!gm.hasBent;i++)g.updateGame(0.03);
 assert.equal(gm.hasBent,true,'purple meteor triggers one-time gravity bend toward player');
 for(let i=0;i<15&&gm.bendTurnRemaining>0;i++)g.updateGame(0.03);
 const bentAng=Math.atan2(gm.vy,gm.vx);
 assert.ok(gm.vy>20,'meteor angle bends toward player lower position');
 s.player.y=110;
 for(let i=0;i<15;i++)g.updateGame(0.03);
 assert.ok(Math.abs(Math.atan2(gm.vy,gm.vx)-bentAng)<1e-4,'meteor does not keep homing after its single course bend');
 s.debugInvincible=false;
 // Gravity railgun test: CHARGE -> LOCK_DANGER -> FIRE -> 3 damage!
 g.clearAllCombatHazards();s.meteors=[];
 s.player.hp=5;s.player.invulnTimer=0;s.player.x=220;s.player.y=362;b.x=1100;b.y=362;
 const rg=g.fireTier13GravityRailgun(b);
 assert.equal(rg.phase,'CHARGE');
 for(let i=0;i<40&&rg.phase==='CHARGE';i++)g.updateGame(0.02);
 assert.equal(rg.phase,'LOCK_DANGER','danger warning precedes railgun shot');
 assert.equal(s.player.hp,5,'danger warning does not deal damage');
 for(let i=0;i<40&&rg.phase==='LOCK_DANGER';i++)g.updateGame(0.02);
 assert.equal(rg.phase,'FIRE');
 // Advance beam across player stationary inside locked lane
 for(let i=0;i<15;i++)g.updateGame(0.02);
 assert.equal(s.player.hp,2,'Gravity Railgun deals 3 damage on hit');
});

test('Tier 13 Boss P2 emerges at center (3x player size), pulls as Black Hole, morphs to White Hole push, and kills on core touch',()=>{
 fresh();g.startTierBoss(13);const b=s.boss;b.entering=false;b.x=b.homeX;
 b.hp=Math.floor(b.maxHp*0.5);
 g.updateGame(0.02);
 assert.ok(b.singularityCore,'Phase 2 spawns center singularity');
 const c=b.singularityCore;
 assert.equal(c.phase,'SPAWNING');
 assert.equal(b.coreSpinSpeed,18,'Boss core spins rapidly during Phase 2 birth');
 // Advance past SPAWNING into BLACK_HOLE pull
 for(let i=0;i<90&&c.phase==='SPAWNING';i++)g.updateGame(0.02);
 assert.equal(c.phase,'BLACK_HOLE');
 s.player.x=c.x-240;s.player.y=c.y;const pullStartX=s.player.x;
 g.updateGame(0.1);
 assert.ok(s.player.x>pullStartX,'Black Hole continuously pulls player inward');
 // Touching Black Hole core triggers suck-in death animation before GAMEOVER!
 s.player.x=c.x+20;s.player.y=c.y;
 g.updateGame(0.02);
 assert.equal(s.player.hp,0,'Black Hole core deals lethal damage immediately');
 assert.equal(s.singularityDeath?.kind,'BLACK_HOLE','Black Hole starts suck-in death animation');
 assert.equal(s.mode,'PLAYING','game waits through suck-in animation before GAMEOVER');
 const suckStartDist=Math.hypot(s.singularityDeath.curX-c.x,s.singularityDeath.curY-c.y);
 for(let i=0;i<15;i++)g.updateGame(0.03);
 assert.ok(s.singularityDeath,'suck-in animation plays at 0.45s');
 assert.ok(s.singularityDeath.afterimages.length>0,'suck-in leaves spiral afterimages');
 assert.ok(Math.hypot(s.singularityDeath.curX-c.x,s.singularityDeath.curY-c.y)<suckStartDist,'ship spirals closer into event horizon');
 g.renderGame();
 for(let i=0;i<35&&s.mode!=='GAMEOVER';i++)g.updateGame(0.03);
 assert.equal(s.singularityDeath,null);
 assert.equal(s.mode,'GAMEOVER','suck-in completes into GAMEOVER');

 // Fresh P2 test for MORPH_TO_WHITE -> WHITE_HOLE light sky-blue recolor & push -> lethal touch!
 const skyTestBuf=new Uint8ClampedArray([
  0,0,0,255,       // black outline
  255,255,255,255, // white armor
  255,87,34,255,   // orange thruster
  48,63,159,255,   // dark indigo notch
  213,0,249,255,   // #d500f9 bright purple
  103,58,183,255   // #673ab7 deep purple
 ]);
 g.recolorTier13PurpleToLightSkyPixels(skyTestBuf);
 assert.deepEqual([...skyTestBuf.subarray(0,16)],[0,0,0,255, 255,255,255,255, 255,87,34,255, 48,63,159,255]);
 assert.ok(skyTestBuf[18]>220&&skyTestBuf[17]>180,'#d500f9 converts to light sky-blue');
 assert.ok(skyTestBuf[22]>220&&skyTestBuf[21]>180,'#673ab7 converts to soft light sky-blue');

 fresh();g.startTierBoss(13);const b2=s.boss;b2.entering=false;b2.x=b2.homeX;
 b2.hp=Math.floor(b2.maxHp*0.5);g.updateGame(0.02);
 assert.equal(g.isTier13WhiteHoleActive(b2),false);
 s.debugInvincible=true;
 for(let i=0;i<220&&b2.singularityCore.phase!=='MORPH_TO_WHITE';i++)g.updateGame(0.03);
 assert.equal(b2.singularityCore.phase,'MORPH_TO_WHITE','morphs smoothly from Black Hole to White Hole');
 for(let i=0;i<60&&b2.singularityCore.phase==='MORPH_TO_WHITE';i++)g.updateGame(0.03);
 assert.equal(b2.singularityCore.phase,'WHITE_HOLE');
 assert.equal(g.isTier13WhiteHoleActive(b2),true,'White Hole activates light sky-blue boss recolor');
 s.debugInvincible=false;s.player.hp=5;s.player.x=b2.singularityCore.x-220;s.player.y=b2.singularityCore.y;
 const pushStartX=s.player.x;
 g.updateGame(0.1);
 assert.ok(s.player.x<pushStartX,'White Hole continuously pushes player outward');
 s.player.x=b2.singularityCore.x+15;s.player.y=b2.singularityCore.y;
 g.updateGame(0.02);
 assert.equal(s.player.hp,0,'White Hole core kills immediately');
 assert.equal(s.singularityDeath?.kind,'WHITE_HOLE');
 for(let i=0;i<40&&s.mode!=='GAMEOVER';i++)g.updateGame(0.03);
 assert.equal(s.singularityDeath,null);
 assert.equal(s.mode,'GAMEOVER');
});

test('Tier 13 Boss P3 enters sky-blue Berserk form alongside hyper-spinning Neutron Star with magnetic pull, no-slow waves, no ghost hitbox, supernova whiteout, and +2 HP clear into Final Boss',()=>{
 fresh();g.startTierBoss(13);const b=s.boss;b.entering=false;b.x=b.homeX;
 s.player.hp=2;
 b.hp=0;g.handleBossDefeated();
 assert.ok(b.tier13P3,'0 HP enters Phase 3 Neutron Star instead of dying');
 assert.equal(b.tier13P3.berserk,true,'Phase 3 activates Berserk state');
 assert.ok(b.x>950,'Berserk Boss remains hovering on the right flank');
 assert.deepEqual([...g.SPRITE_SPECS['bosses/Tier_13/Boss_Berserk.png'].size],[44,56]);
 assert.ok(fs.existsSync(fileURLToPath(new URL('../assets/bosses/Tier_13/Boss_Berserk.png',import.meta.url))));
 assert.equal(g.isPlayerSectorRestricted(),false,'Phase 3 unlocks full-map movement around Neutron Star');
 s.debugInvincible=true;
 s.player.x=b.tier13P3.x-280;s.player.y=b.tier13P3.y;const startDist=Math.hypot(s.player.x-b.tier13P3.x,s.player.y-b.tier13P3.y);
 let sawBeam=false;
 for(let i=0;i<60;i++){
  g.updateGame(0.03);
  if(b.tier13P3.lightBeams.some(lb=>lb.stage===3))sawBeam=true;
 }
 const afterDist=Math.hypot(s.player.x-b.tier13P3.x,s.player.y-b.tier13P3.y);
 assert.ok(afterDist<startDist,'Neutron Star magnetic field pulls player inward');
 assert.ok(sawBeam,'Neutron Star fires railgun-style sky-blue magnetic waves');

 // Magnetic Field Wave Railgun deals 2 damage WITHOUT slowing player movement speed
 s.debugInvincible=false;s.player.hp=5;s.player.invulnTimer=0;s.player.magneticSlowRemaining=0;
 s.player.x=250;s.player.y=362;b.tier13P3.lightBeams=[];b.tier13P3.laserTimer=99;
 const mw=g.fireTier13MagneticWave(b);
 assert.equal(mw.phase,'CHARGE');
 for(let i=0;i<35&&mw.phase==='CHARGE';i++)g.updateGame(0.02);
 assert.equal(mw.phase,'LOCK_DANGER');
 assert.equal(s.player.magneticSlowRemaining,0);
 for(let i=0;i<35&&mw.phase==='LOCK_DANGER';i++)g.updateGame(0.02);
 assert.equal(mw.phase,'FIRE');
 for(let i=0;i<15;i++)g.updateGame(0.02);
 assert.equal(s.player.hp,3,'Magnetic Wave deals 2 damage on hit');
 assert.equal(s.player.magneticSlowRemaining,0,'Magnetic Wave does not apply movement slow');
 const upKey={code:'KeyW',preventDefault(){}};
 const savedP3Elapsed=b.tier13P3.elapsed;
 s.player.x=260;s.player.y=500;const hitY0=s.player.y;
 windowListeners.get('keydown')(upKey);g.updateGame(0.1);windowListeners.get('keyup')(upKey);
 const hitDy=hitY0-s.player.y;
 b.tier13P3.elapsed=savedP3Elapsed;
 s.player.magneticSlowRemaining=0;s.player.x=260;s.player.y=500;const normY0=s.player.y;
 windowListeners.get('keydown')(upKey);g.updateGame(0.1);windowListeners.get('keyup')(upKey);
 const normDy=normY0-s.player.y;
 assert.ok(hitDy>=g.CONFIG.PLAYER_SPEED*0.08&&Math.abs(hitDy-normDy)<1e-6,'player movement speed remains full speed after Magnetic Wave hit');

 // Ghost hitbox regression: entering a visually passed wave path must deal ZERO damage
 s.player.hp=5;s.player.invulnTimer=0;s.player.x=250;s.player.y=362;
 b.tier13P3.lightBeams=[];b.tier13P3.laserTimer=99;
 const gw=g.fireTier13MagneticWave(b);
 for(let i=0;i<35&&gw.phase==='CHARGE';i++)g.updateGame(0.02);
 assert.equal(gw.phase,'LOCK_DANGER');
 for(let i=0;i<35&&gw.phase==='LOCK_DANGER';i++){s.player.x=450;s.player.y=180;g.updateGame(0.02);}
 assert.equal(gw.phase,'FIRE');
 for(let i=0;i<25&&!(gw.tailDist>260);i++){s.player.x=450;s.player.y=180;g.updateGame(0.02);}
 assert.ok(gw.tailDist>260,'moving pulse tail has cleanly cleared x=450');
 s.player.x=450;s.player.y=362;
 g.updateGame(0.02);g.updateGame(0.02);
 assert.equal(s.player.hp,5,'walking into visually exited Magnetic Wave path deals zero ghost damage');
 for(let i=0;i<30&&b.tier13P3.lightBeams.length>0;i++)g.updateGame(0.02);
 assert.equal(b.tier13P3.lightBeams.length,0,'wave is removed immediately once pulse exits screen');

 s.debugInvincible=true;
 g.renderGame();
 // Finish Phase 3 collapse -> Supernova obliterates Boss -> screen whiteout -> +2 HP clear into Tier 14 Chronos wave
 s.currentTier=13;
 s.player.hp=2;
 b.tier13P3.remaining=0.05;
 let sawSupernovaDetonated=false;
 let sawBossObliterated=false;
 let sawBossShards=false;
 for(let i=0;i<110&&s.phase==='BOSS';i++){
  g.updateGame(0.03);
  if(b.tier13P3?.supernovaDetonated)sawSupernovaDetonated=true;
  if(b.tier13P3?.bossObliterated){
   sawBossObliterated=true;
   if(b.tier13P3.bossShards?.length>=20)sawBossShards=true;
   g.renderGame();
  }
 }
 assert.equal(sawSupernovaDetonated,true,'Neutron Star finale triggers supernova detonation');
 assert.equal(sawBossObliterated,true,'Supernova shockwave obliterates the Berserk Boss before transition');
 assert.equal(sawBossShards,true,'Boss obliteration emits disintegrating vapor shards');
 assert.equal(s.mode,'REWARD','clearing Stage 14 opens reward modal before Stage 15 Chronos');
 assert.equal(s.rewardPendingTier,14,'Stage 14 Singularity rewardPendingTier is 14');
 assert.equal(s.player.hp,4,'clearing Stage 14 Neutron Star heals +2 HP');
 assert.ok(s.supernovaWhiteout,'supernova whiteout bridges seamlessly into the next stage');
 g.renderGame();
 for(let i=0;i<45;i++)g.updateGame(0.03);
 assert.equal(s.supernovaWhiteout,null,'supernova whiteout fades smoothly during transition reward');
 g.applyRewardChoice('skills');
 assert.equal(s.phase,'WAVE','Stage 14 reward advances to Stage 15 Chronos wave');
 assert.equal(s.currentTier,14,'Stage 14 advances to Stage 15 Chronos');
});

test('Tier 14 Chronos assets, wave minions (gear/needle/hitch/zones), Slow & Haste speed fields',()=>{
 assert.equal(g.CONFIG.TOTAL_TIERS,16);
 assert.equal(g.getStageNumber(14),15);
 assert.equal(g.BOSS_HP_TABLE[14],11500);
 assert.deepEqual([...g.SPRITE_SPECS['bosses/Tier_14/Boss.png'].size],[32,48]);
 assert.deepEqual([...g.SPRITE_SPECS['bosses/Tier_14/Sword.png'].size],[32,48]);
 assert.deepEqual([...g.SPRITE_SPECS['bosses/Tier_14/Sword_Short.png'].size],[32,48]);
 for(const rel of [
  'assets/enemies/Tier_14/Enemy_01.png','assets/enemies/Tier_14/Enemy_01_Body_Back.png','assets/enemies/Tier_14/Enemy_01_Body_Front.png',
  'assets/enemies/Tier_14/Enemy_04.png','assets/bosses/Tier_14/Boss.png','assets/bosses/Tier_14/Boss_Body_Back.png','assets/bosses/Tier_14/Boss_Body_Front.png',
  'assets/bosses/Tier_14/Sword.png','assets/bosses/Tier_14/Sword_Short.png',
  'assets/bosses/Tier_14/Gear_Hollow_Crop.png','assets/bosses/Tier_14/Gear_Solid_Crop.png','assets/bosses/Tier_14/Gear_Mini_Crop.png',
  'assets/ui/boss_bars/Tier_14_Full.png'
 ]){
  assert.ok(fs.existsSync(fileURLToPath(new URL(`../${rel}`,import.meta.url))),`${rel} exists`);
 }

 fresh();s.phase='WAVE';s.currentTier=14;
 assert.ok(g.computeEnemyFireInterval(14,1)>=2.2,'Tier 14 minion interval is calm');
 const e1=g.spawnWaveEnemy(14,{enemyIdx:1});e1.entering=false;e1.x=980;e1.y=180;
 const e2=g.spawnWaveEnemy(14,{enemyIdx:2});e2.entering=false;e2.x=980;e2.y=300;
 const e3=g.spawnWaveEnemy(14,{enemyIdx:3});e3.entering=false;e3.x=980;e3.y=420;
 const e4=g.spawnWaveEnemy(14,{enemyIdx:4});e4.entering=false;e4.x=980;e4.y=540;
 g.fireTier14MinionPattern(e1);
 assert.equal(s.enemyBullets[0].sheetPath,'effects/Chronos_Time/Chrono_Hand_Needle_Sheet.png','Stage 1 uses sniper needle basic bullet');
 g.fireTier14MinionPattern(e2);
 assert.ok(s.enemyBullets.every(b=>b.sheetPath==='effects/Chronos_Time/Chrono_Hand_Needle_Sheet.png'),'Stage 2 fires Clock Hand Sniper Needles');
 g.fireTier14MinionPattern(e3);
 const hitchB=s.enemyBullets.find(b=>b.hitchDelay>0);
 assert.ok(hitchB&&hitchB.sheetPath==='effects/Chronos_Time/Chrono_Hand_Needle_Sheet.png','Stage 3 fires time-hitch sniper needles');
 g.fireTier14MinionPattern(e4);g.fireTier14MinionPattern(e4);
 assert.equal(s.chronoZones.length,1,'Stage 4 alternates sniper needles and deploying a Chrono Zone');
 assert.ok(s.chronoZones[0].radius>=110,'Minion Chrono Zone has enlarged sleek radius');
 const p0=e1.gearPhase||0;g.updateGame(0.25);assert.ok(e1.gearPhase>p0,'Tier 14 minion gears spin continuously');

 // Verify Slow/Haste Zone player & bullet speed multipliers at enlarged radius
 s.chronoZones=[];
 g.spawnChronoZone(300,360,'SLOW',{life:5});
 g.spawnChronoZone(660,360,'HASTE',{life:5});
 assert.equal(s.chronoZones[0].radius,g.CONFIG.TIER14_ZONE_RADIUS_BOSS,'Boss Chrono Zone defaults to enlarged radius 155');
 assert.ok(g.getChronoZonePlayerSpeedMult(300,360)<0.8);
 assert.ok(g.getChronoZoneBulletSpeedMult(300,360)<0.5);
 assert.ok(g.getChronoZonePlayerSpeedMult(660,360)>1.15);
 assert.ok(g.getChronoZoneBulletSpeedMult(660,360)>1.7);
 g.renderGame();
});

test('Tier 14 Chronos Boss spins gears, uses sniper needle basic shots only, spawns random zones, wraps sword dash behind boss, waits before aura slash, runs bullet-only Bullet Rewind & 5.0s Snap Rewind, and enters P3 on defeat',()=>{
 fresh();g.startTierBoss(14);const b=s.boss;b.entering=false;b.x=b.homeX;
 assert.equal(b.chronosSwords.length,2,'Chronos spawns 2 flanking companion swords');
 assert.equal(b.chronosSwords[0].path,'bosses/Tier_14/Sword.png','upper sword uses full Minute-Hand Sword.png');
 assert.equal(b.chronosSwords[1].path,'bosses/Tier_14/Sword_Short.png','lower sword uses shorter Hour-Hand Sword_Short.png');
 assert.ok(b.chronosSwords[0].y<b.y&&b.chronosSwords[1].y>b.y,'companion swords flank top and bottom of Chronos');
 assert.equal(g.CONFIG.TIER14_REWIND_SECONDS,5.0,'Time-Snap Rewind jumps back 5.0 seconds');

 // Boss patterns strictly fire Sniper Needle basic bullets
 g.fireTier14BossPattern(b);
 assert.ok(s.enemyBullets.length>=8&&s.enemyBullets.every(eb=>eb.sheetPath==='effects/Chronos_Time/Chrono_Hand_Needle_Sheet.png'),'Chronos basic bullet is strictly Chrono_Hand_Needle_Sheet');

 // Random Boss Time Zones spawn separated random positions
 const coords=new Set();
 for(let i=0;i<5;i++){
  s.chronoZones=[];
  const zs=g.spawnRandomBossChronoZones(b);
  assert.equal(zs.length,2);
  assert.ok(Math.hypot(zs[0].x-zs[1].x,zs[0].y-zs[1].y)>=250,'Random zones stay cleanly separated');
  coords.add(`${zs[0].x},${zs[0].y}`);
 }
 assert.ok(coords.size>=2,'Boss Time Zones randomize positions across spawns');

 const gp0=b.gearPhase;g.updateGame(0.3);assert.ok(b.gearPhase>gp0,'Boss gears spin forward in Phase 1');

 // 1) Fleet-style high-speed Sword Dash exits offscreen -> THRUST_WRAP -> wraps behind Chronos (x > CANVAS_WIDTH) -> THRUST_RETURN -> ORBIT
 g.clearAllCombatHazards();
 s.player.hp=5;s.player.invulnTimer=0;s.player.x=320;s.player.y=b.chronosSwords[0].y;
 const swDash=g.triggerTier14SwordThrust(b,-1);
 assert.equal(swDash.state,'THRUST_WARN');
 for(let i=0;i<50&&swDash.state==='THRUST_WARN';i++)g.updateGame(0.02);
 assert.equal(swDash.state,'THRUST_DASH');
 assert.ok(Math.hypot(swDash.vx,swDash.vy)>=1400,'Fleet-style sword dash reaches high speed (>= 1400 px/s)');
 let sawWrap=false, wrappedFromBehind=false;
 for(let i=0;i<110&&swDash.state!=='THRUST_RETURN';i++){
  g.updateGame(0.02);
  if(swDash.state==='THRUST_WRAP')sawWrap=true;
 }
 if(swDash.state==='THRUST_RETURN'&&swDash.x>g.CONFIG.CANVAS_WIDTH)wrappedFromBehind=true;
 assert.equal(s.player.hp,3,'Companion Sword Dash deals 2 damage on hit');
 assert.equal(sawWrap,true,'Sword dash continues offscreen into THRUST_WRAP');
 assert.equal(wrappedFromBehind,true,'Sword wraps behind Chronos on right offscreen edge for return');
 for(let i=0;i<70&&swDash.state!=='ORBIT';i++)g.updateGame(0.02);
 assert.equal(swDash.state,'ORBIT','Sword returns cleanly behind boss to flanking orbit after dash');

 // 2) Yellow-Aura-Extended Wide Sword Slash holds poised wait (>=1.2s) before sweeping
 g.clearAllCombatHazards();
 s.player.hp=5;s.player.invulnTimer=0;s.player.x=320;s.player.y=360;
 const swSlash=g.triggerTier14SwordSlash(b,-1);
 assert.equal(swSlash.state,'SLASH_CHARGE');
 assert.ok(swSlash.auraMaxReach>=300,'Minute Sword extends yellow aura reach to 330px');
 g.updateGame(0.95);
 assert.equal(swSlash.state,'SLASH_CHARGE','Slash holds poised charge wait longer before swinging');
 g.renderGame();
 for(let i=0;i<30&&swSlash.state==='SLASH_CHARGE';i++)g.updateGame(0.02);
 assert.equal(swSlash.state,'SLASH_SWEEP');
 g.renderGame();
 for(let i=0;i<35&&swSlash.state==='SLASH_SWEEP';i++)g.updateGame(0.02);
 assert.equal(s.player.hp,3,'Yellow-Aura-Extended Sword Slash deals 2 damage across wide arc');
 for(let i=0;i<50&&swSlash.state!=='ORBIT';i++)g.updateGame(0.02);
 assert.equal(swSlash.state,'ORBIT','Sword recovers smoothly to orbit after aura slash');

 // 3) Phase 2 Idle has ZERO edge gears; Bullet Rewind fires NO new forward bullets while reversing & recalling needles
 b.hp=Math.floor(b.maxHp*0.5);g.updateGame(0.02);assert.equal(b.phase2Triggered,true);
 g.clearAllCombatHazards();
 s.debugInvincible=true;
 b.rewindCooldown=99;
 assert.equal(b.p2EdgeFade,0,'Edge gears do not show by default in Phase 2 idle');
 g.updateGame(0.2);
 assert.equal(b.p2EdgeFade,0,'Edge gears remain hidden while Bullet Rewind is inactive');

 s.chronoRewindBuffer.push({x:20,y:280,speed:300});
 g.fireTier14BossPattern(b);
 const brw=g.startTier14BulletRewind(b);
 assert.equal(brw.mode,'BULLET_REWIND');
 assert.equal(brw.phase,'WARN');
 b.attackTimer=0.04; // Attempted attack countdown during Bullet Rewind must NOT emit new non-rewinding bullets
 for(let i=0;i<40&&brw.phase==='WARN';i++)g.updateGame(0.02);
 assert.equal(brw.phase,'ACTIVE');
 assert.ok(b.p2EdgeFade>0.5,'Arena-edge crimson gears emerge ONLY during Bullet Rewind');
 assert.ok(s.enemyBullets.length>0&&s.enemyBullets.every(eb=>eb.rewinding&&eb.sheetPath==='effects/Chronos_Time/Chrono_Hand_Needle_Sheet.png'),'Bullet Rewind reverses active & recalled sniper needle shots');
 b.attackTimer=0.02;
 for(let i=0;i<30;i++)g.updateGame(0.02);
 assert.ok(s.enemyBullets.every(eb=>eb.rewinding),'Chronos fires ZERO new forward bullets during Bullet Rewind');
 g.renderGame();
 for(let i=0;i<180&&s.chronoRewind;i++)g.updateGame(0.02);
 assert.equal(s.chronoRewind,null,'Bullet Rewind completes cleanly');
 for(let i=0;i<35;i++)g.updateGame(0.02);
 assert.equal(b.p2EdgeFade,0,'Edge gears fade out completely once Bullet Rewind ends');

 // 4) Dedicated 5.0s Instant Timeline Snap Rewind (edge gears stay OFF)
 g.clearAllCombatHazards();
 s.player.x=180;s.player.y=240;
 g.fireTier14BossPattern(b);
 g.updateGame(0.05);
 const snapExpectedX=s.player.x;
 const snapExpectedBulletCount=s.enemyBullets.length;
 const revGear0=b.gearPhase;
 for(let i=0;i<104;i++){
  s.player.x=Math.min(540,180+i*3.4);
  s.player.y=Math.min(560,240+i*2.8);
  g.updateGame(0.05);
 }
 assert.ok(b.gearPhase<revGear0,'Phase 2 boss gears continuously spin backwards');
 assert.equal(b.p2EdgeFade,0,'Edge gears stay hidden during timeline buildup and 5s snap');
 assert.ok(Math.hypot(s.player.x-snapExpectedX,s.player.y-240)>220);

 const preSnapBg=s.bgScrollX;
 b.swordCooldown=99;b.attackTimer=99;
 const rw=g.startTier14Rewind(b);
 assert.equal(rw.mode,'SNAP_5S');
 assert.equal(rw.phase,'WARN');
 g.renderGame();
 const beforeSnapX=s.player.x;
 let lastGhostSnap=g.getChronoSnapshotAt(5.0);
 assert.ok(lastGhostSnap&&Math.abs((s.chronoTimelineClock-lastGhostSnap.t)-5.0)<0.08,'Timeline records full 5.0-second rewind history');
 for(let i=0;i<50&&s.chronoRewind;i++){
  lastGhostSnap=g.getChronoSnapshotAt(5.0);
  g.updateGame(0.02);
 }
 assert.equal(s.chronoRewind,null,'Snap Rewind concludes cleanly on instant -5.0s snap');
 assert.ok(s.chronoRewindFx,'Snap triggers dedicated -5.0s time-cut & clock hologram FX');
 assert.equal(s.chronoRewindFx.rewindSeconds,5.0);
 assert.ok(b.rewindJerkTimer>0,'Snap jerks boss gears sharply backward');
 assert.equal(b.p2EdgeFade,0,'Edge gears stay OFF during -5.0s Snap Rewind');
 assert.ok(Math.hypot(s.player.x-beforeSnapX,s.player.y-240)>80,'Player snaps instantaneously 5 seconds back along timeline');
 assert.ok(Math.abs(s.player.x-lastGhostSnap.player.x)<12,'Player restores onto exact -5.0s reticle anchor X');
 assert.ok(s.bgScrollX!==preSnapBg,'Background scroll snaps back cleanly');
 assert.ok(snapExpectedBulletCount>0&&s.enemyBullets.some(eb=>eb.rewindFlash>0),'Restored bullets gleam with rewind flash');
 assert.ok(s.enemyBullets.every(eb=>eb.sheetPath==='effects/Chronos_Time/Chrono_Hand_Needle_Sheet.png'),'All snapped bullets remain sniper needles');
 g.renderGame();

 // 5) Defeating Chronos in Phase 2 now triggers Phase 3 Revival instead of ending the fight!
 s.mode='PLAYING';s.chronoRewind=null;s.chronoRewindFx=null;
 b.hp=0;g.handleBossDefeated();
 assert.ok(b.tier14P3&&b.tier14P3.phase==='REVIVING','Defeating Phase 2 Chronos initiates Phase 3 Revival');
});

test('Tier 14 Chronos P3 revives at 1.2x HP with spinning swords, runs 7s/h cumulative clock buffs (1-11, 3, 6, 9, 12) + H9 circular domain + center execution + clear before 12:00',()=>{
 fresh();g.startTierBoss(14);const b=s.boss;b.entering=false;b.x=b.homeX;
 assert.equal(b.maxHp,11500,'Phase 1-2 Chronos base HP remains 11,500');
 b.hp=0;g.handleBossDefeated();

 const p3=b.tier14P3;
 assert.ok(p3,'Phase 3 initializes cleanly');
 assert.equal(p3.phase,'REVIVING');
 assert.equal(b.maxHp,13800,'Phase 3 revives Chronos with 1.2x HP (13,800)');
 assert.equal(p3.secondsPerHour,7.0,'Phase 3 Doomsday Clock runs 7s per hour');
 assert.equal(g.canDamageBossWithPlayerAttack(b),false,'Chronos is invulnerable while swords revive him');
 assert.ok(b.chronosSwords.every(sw=>sw.state==='REVIVE_SPIN'),'Twin swords spin rapidly around Chronos during revival');

 const spin0=b.chronosSwords[0].reviveAngle;
 for(let i=0;i<20;i++)g.updateGame(0.05);
 assert.ok(b.chronosSwords[0].reviveAngle>spin0+6,'Minute sword orbits rapidly around Chronos during revival');
 assert.ok(b.hp>1&&b.hp<13800,'Chronos HP visibly refills smoothly toward 13,800 during revival');
 g.renderGame();

 for(let i=0;i<40&&p3.phase==='REVIVING';i++)g.updateGame(0.05);
 assert.equal(p3.phase,'COMBAT','Chronos transitions from revival spin into Phase 3 combat');
 assert.equal(b.hp,13800);
 assert.equal(g.canDamageBossWithPlayerAttack(b),true);
 assert.ok(b.chronosSwords.every(sw=>sw.state==='ORBIT'),'Swords return to continuous clock-hand orbit after revival');
 assert.equal(g.isPlayerSectorRestricted(),true,'Player remains in left-2/3 activity sector during Phase 3');

 // Continuous Clock-Hand Rotation during Phase 3 COMBAT & Flanking only during occasional sword attacks
 s.debugInvincible=true;
 b.swordCooldown=99;b.attackTimer=99;b.zoneCooldown=99;b.rewindCooldown=99;
 const minSword=b.chronosSwords.find(sw=>sw.role==='MINUTE');
 const hrSword=b.chronosSwords.find(sw=>sw.role==='HOUR');
 const mAng0=minSword.angle;
 const hAng0=hrSword.angle;
 for(let i=0;i<40;i++)g.updateGame(0.05); // 2.0s elapsed
 assert.ok(b.chronosSwords.every(sw=>sw.state==='ORBIT'),'Swords remain rotating as clock hands during idle combat');
 assert.ok(minSword.angle>mAng0+1.2,'Minute sword continuously rotates around Chronos tracking minuteAngle');
 assert.ok(hrSword.angle>hAng0+0.05,'Hour sword continuously advances around Chronos tracking hourAngle');
 const handAttack=g.triggerTier14SwordThrust(b,-1);
 assert.ok(handAttack&&handAttack.state==='THRUST_WARN','Triggered sword detaches to flank attack pose');
 assert.ok(handAttack.anchorX<b.x,'Detached sword moves to boss flank for attack');
 assert.equal(hrSword.state,'ORBIT','Other sword remains continuously rotating as clock hand during single-sword flank pattern');
 g.updateGame(0.2);
 hrSword.state='ORBIT';minSword.state='ORBIT';

 // Cumulative Hour Progression (7s per hour) + Per-Hour Boss Aura & Edge Urgency renders cleanly
 const m0=g.getTier14Phase3Multipliers(b);
 assert.equal(m0.normalStacks,0);

 g.advanceTier14Phase3ToHour(b,1);
 assert.ok(p3.hourPulseTimer>0&&p3.hourPulseRoman==='I','Hour 1 sets Ascension pulse + Roman I');
 g.renderGame();

 // 1:00 & 2:00 -> +speed & +barrage
 g.advanceTier14Phase3ToHour(b,2);
 const m2=g.getTier14Phase3Multipliers(b);
 assert.equal(m2.normalStacks,2,'Hours 1 & 2 accumulate 2 barrage+speed stacks');
 assert.ok(m2.bossMoveMult>1.15&&m2.bulletSpeedMult>1.10);

 // 3:00 -> Chrono Zones double (4 randomized non-overlapping zones)
 s.chronoZones=[];
 g.advanceTier14Phase3ToHour(b,3);
 assert.equal(p3.normalBuffStacks,2,'Hour 3 does not increment normal stack count');
 assert.equal(p3.zoneDoubleActive,true,'Hour 3 doubles boss Chrono Zone generation');
 assert.equal(s.chronoZones.length,4,'Hour 3 immediately deploys 4 separated Chrono Zones');
 assert.equal(p3.hourPulseRoman,'III');
 g.renderGame();

 // 4:00 & 5:00 -> +barrage & +speed stacks (3 -> 4)
 g.advanceTier14Phase3ToHour(b,5);
 assert.equal(p3.normalBuffStacks,4);

 // 6:00 -> Buffs Bullet Rewind & 5s Snap Rewind (still zero forward shots during Bullet Rewind)
 g.advanceTier14Phase3ToHour(b,6);
 assert.equal(p3.normalBuffStacks,4,'Hour 6 does not increment normal stack count');
 assert.equal(p3.rewindBuffActive,true,'Hour 6 buffs Bullet Rewind and 5s Time Snap');
 assert.equal(p3.hourPulseRoman,'VI');
 g.renderGame();
 s.enemyBullets=[];s.chronoZones=[];
 s.chronoRewindBuffer.push({x:20,y:280,speed:300});
 g.fireTier14BossPattern(b);
 const brw6=g.startTier14BulletRewind(b);
 assert.equal(brw6.buffed,true);
 assert.equal(brw6.activeDuration,3.0);
 b.attackTimer=0.03;
 for(let i=0;i<30;i++)g.updateGame(0.02);
 assert.ok(s.enemyBullets.every(eb=>eb.rewinding),'Buffed Bullet Rewind still fires ZERO forward shots');
 s.chronoRewind=null;
 const snap6=g.startTier14Rewind(b);
 assert.equal(snap6.buffed,true);
 assert.ok(snap6.maxWarn<0.6,'Hour 6 accelerates 5s Snap lock-on warn');
 s.chronoRewind=null;s.chronoRewindFx=null;

 // 7:00 & 8:00 -> +barrage & +speed stacks (5 -> 6)
 g.advanceTier14Phase3ToHour(b,8);
 assert.equal(p3.normalBuffStacks,6);

 // 9:00 -> Clears old circular zones & deploys Giant Circular Domain (blocks future normal zone spawns)
 g.spawnChronoZone(300,300,'SLOW',{radius:150,life:8});
 assert.ok(s.chronoZones.length>0);
 g.advanceTier14Phase3ToHour(b,9);
 assert.equal(p3.normalBuffStacks,6,'Hour 9 does not increment normal stack count');
 assert.equal(p3.arenaWarpActive,true,'Hour 9 activates Player-Area Circular Time Domain');
 assert.equal(p3.hourPulseRoman,'IX');
 assert.equal(s.chronoZones.length,0,'Hour 9 immediately clears all old circular Chrono Zones');
 const blockedZones=g.spawnRandomBossChronoZones(b,4);
 assert.equal(blockedZones.length,0,'spawnRandomBossChronoZones spawns nothing once Hour 9 Circular Domain is active');
 b.zoneCooldown=0.01;g.updateGame(0.05);
 assert.equal(s.chronoZones.length,0,'Hour 9 suppresses future normal Chrono Zone scheduling');
 assert.ok(g.getTier14ArenaWarpPlayerMult(300)<0.7,'Player movement multiplier slows inside player activity zone');
 assert.ok(g.getTier14ArenaWarpEnemyBulletMult()>1.3,'Enemy bullet multiplier speeds up globally');
 s.player.x=260;s.player.y=362;s.player.stunRemaining=0;
 const warpX0=s.player.x;
 windowListeners.get('keydown')({code:'KeyD',repeat:false,preventDefault(){}});
 g.updateGame(0.1);
 windowListeners.get('keyup')({code:'KeyD'});
 const warpDx=s.player.x-warpX0;
 assert.ok(warpDx>0&&warpDx<g.CONFIG.PLAYER_SPEED*0.1*0.72,'Actual KeyD movement slows down under Hour 9 Time Warp');
 g.renderGame();

 // 10:00 & 11:00 -> stacks reach 8 + Peak Edge Urgency
 g.advanceTier14Phase3ToHour(b,11);
 assert.equal(p3.normalBuffStacks,8);
 assert.equal(p3.hourPulseRoman,'XI');
 g.renderGame();

 // 12:00 -> Unconditionally moves player to exact Screen Center (642, 362) + Cathedral Bell Tolls + Execution Cutscene -> GAMEOVER
 s.debugInvincible=false;
 s.player.hp=5;
 s.player.x=140;s.player.y=180;
 for(let i=0;i<160&&!s.chronosExecution;i++)g.updateGame(0.05); // crosses +7s naturally into 12:00
 assert.equal(p3.phase,'EXECUTING');
 assert.ok(s.chronosExecution,'Reaching 12:00 unconditionally triggers Midnight Execution Cutscene');
 const expectedCx=Math.round(g.CONFIG.CANVAS_WIDTH/2);
 const expectedCy=Math.round(g.CONFIG.CANVAS_HEIGHT/2);
 assert.equal(s.player.x,expectedCx,'12:00 Execution unconditionally moves player X to dead-center');
 assert.equal(s.player.y,expectedCy,'12:00 Execution unconditionally moves player Y to dead-center');
 assert.equal(s.chronosExecution.px,expectedCx);
 assert.equal(s.chronosExecution.py,expectedCy);
 assert.equal(s.chronosExecution.startPx,140);
 assert.equal(s.chronosExecution.startPy,180);
 g.updateGame(0.16); // Beat 0 pull-in frame (< 0.34s)
 g.renderGame();
 for(let i=0;i<22;i++)g.updateGame(0.05); // Beat 1 -> Beat 2 center lock
 assert.equal(s.chronosExecution.slashed,false);
 g.renderGame();
 for(let i=0;i<20;i++)g.updateGame(0.05); // Crosses 1.82s into Beat 3 cleave
 assert.equal(s.chronosExecution.slashed,true,'Cutscene executes blazing X-cross cleave & shatters clock');
 assert.ok(s.chronosExecution.clockShards.length>=20&&s.chronosExecution.playerDust.length>=30);
 g.renderGame();
 for(let i=0;i<40&&s.mode!=='GAMEOVER';i++)g.updateGame(0.05);
 assert.equal(s.chronosExecution,null);
 assert.equal(s.player.hp,0);
 assert.equal(s.mode,'GAMEOVER','Midnight Execution completes cleanly into GAMEOVER');

 // Victory Path: Defeating revived Chronos BEFORE 12:00 clears Stage 15 (+2 HP -> FINAL_SHADOW)
 fresh();g.startTierBoss(14);const b2=s.boss;b2.entering=false;b2.x=b2.homeX;
 s.player.hp=2;
 g.advanceTier14Phase3ToHour(b2,4);
 assert.equal(b2.tier14P3.phase,'COMBAT');
 b2.hp=0;g.handleBossDefeated();
 assert.equal(b2.tier14P3,null);
 assert.equal(b2.tier14P3Complete,true);
 assert.equal(s.player.hp,4,'Clearing revived Chronos before 12:00 restores +2 HP');
 assert.equal(s.phase,'WAVE','Stage 15 Chronos transitions to Stage 16 Heavy Artillery Wave before Final Boss');
 assert.equal(s.currentTier,16);
});

test('Tier 15 Acid stage placement, animated FX sheets, Fireman traveling extinguisher clouds, yellow 1-DMG (+40% exposure) drums, Lasers_V2 assets, pools, and persistent P2 gas',()=>{
 assert.equal(g.CONFIG.TOTAL_TIERS,16);
 assert.equal(g.getStageNumber(15),9);
 assert.equal(g.getPatternTier(9),15);
 assert.equal(g.BOSS_HP_TABLE[15],7000);
 assert.deepEqual([...g.SPRITE_SPECS['bosses/Tier_15/Boss.png'].size],[40,48]);
 for(let i=1;i<=4;i++)assert.deepEqual([...g.SPRITE_SPECS[`enemies/Tier_15/Enemy_0${i}.png`].size],[32,48]);

 const requiredPaths=[
  'assets/enemies/Tier_15/Enemy_01.png','assets/enemies/Tier_15/Enemy_02.png',
  'assets/enemies/Tier_15/Enemy_03.png','assets/enemies/Tier_15/Enemy_04.png',
  'assets/bosses/Tier_15/Boss.png','assets/ui/boss_bars/Tier_15_Full.png',
  'assets/effects/Acid_Bio/Acid_Gas_Puff_Sheet.png',
  'assets/effects/Acid_Bio/Acid_Fireman_Cloud_Sheet.png','assets/effects/Acid_Bio/Acid_Extinguisher_Core_Sheet.png',
  'assets/effects/Acid_Bio/Acid_Spray_Stream_Sheet.png','assets/effects/Acid_Bio/Acid_Spray_Nozzle_Sheet.png',
  'assets/effects/Acid_Bio/Acid_Edge_Splash_Sheet.png','assets/effects/Acid_Bio/Acid_Drum_Sheet.png',
  'assets/effects/Acid_Bio/Acid_Splash_Burst_Sheet.png','assets/effects/Acid_Bio/Acid_Pool_Sheet.png'
 ];
 for(const color of ['Cyan','Blue','Red','Orange','Yellow','Lime','Violet','Pink']){
  for(const part of ['Beam','Muzzle','Charge']) requiredPaths.push(`assets/effects/Lasers_V2/${part}_${color}_Sheet.png`);
 }
 for(const rel of requiredPaths){
  assert.ok(fs.existsSync(fileURLToPath(new URL(`../${rel}`,import.meta.url))),`${rel} exists`);
 }

 // Global Lasers_V2 render safety across Stage 1/2/3 & Player E-skill + upgraded Explosion/Particle VFX
 fresh();
 s.player.skills.laser.remaining=2;s.player.skills.laser.elapsed=0.5;
 s.explosions.push({x:420,y:360,radius:96,timer:0.35,maxTimer:0.55});
 g.spawnExplosion(640,360,'#78d8ff',26);
 assert.ok(s.particles.some(pt=>pt.kind==='FLASH'&&pt.color==='#78d8ff'));
 assert.ok(s.particles.some(pt=>pt.kind==='RING'&&pt.color==='#78d8ff'));
 assert.ok(s.particles.some(pt=>pt.kind==='PUFF'&&pt.color==='#78d8ff'));
 assert.ok(s.particles.some(pt=>pt.kind==='SPARK'&&pt.color==='#78d8ff'));
 assert.ok(s.particles.some(pt=>pt.kind==='EMBER'&&pt.color==='#78d8ff'));
 g.stepParticles(0.05);
 assert.ok(s.particles.every(pt=>pt.age>0));
 g.renderGame();
 for(const color of ['Cyan','Blue','Red','Orange','Yellow','Lime','Violet','Pink']){
  g.renderLaserBeam({kind:'STANDARD',stage:1,color,scale:2,widthMultiplier:1.5,ox:980,oy:350,angle:Math.PI,length:980,elapsed:0.3,stage1Time:0.72,stage2Time:0.36});
  g.renderLaserBeam({kind:'STANDARD',stage:2,color,scale:2,widthMultiplier:1.5,ox:980,oy:350,angle:Math.PI,length:980,elapsed:0.9,stage1Time:0.72,stage2Time:0.36});
  g.renderLaserBeam({kind:'STANDARD',stage:3,color,scale:2,widthMultiplier:1.5,ox:980,oy:350,angle:Math.PI,length:980,elapsed:1.5,stage1Time:0.72,stage2Time:0.36,stageTimer:1.5,followEnemyId:'test'});
 }
 g.stepParticles(1.5);
 assert.equal(s.particles.length,0,'Upgraded explosion particles fade and expire cleanly');

 // 4 Tier 15 Acid Minions: slow single orbs (1-2) and slow twin orbs (3-4), each adding +10% Acid Exposure and carrying into Boss
 fresh();s.phase='WAVE';s.currentTier=15;
 const e1=g.spawnWaveEnemy(15,{enemyIdx:1});e1.entering=false;e1.x=980;e1.y=220;
 g.fireTier15MinionPattern(e1);
 assert.equal(s.enemyBullets.length,1,'Enemy 1 fires 1 slow acid orb');assert.equal(s.enemyBullets[0].color,'Lime');
 assert.ok(Math.hypot(s.enemyBullets[0].vx,s.enemyBullets[0].vy)<=185);
 assert.equal(s.enemyBullets[0].acidExposureAmount,10);
 s.player.hp=5;s.player.invulnTimer=0;
 s.enemyBullets[0].x=s.player.x;s.enemyBullets[0].y=s.player.y;
 g.updateGame(0.016);
 assert.equal(s.player.acidExposure,10,'Wave Enemy 1 acid orb hit adds +10% acid exposure');

 const e2=g.spawnWaveEnemy(15,{enemyIdx:2});e2.entering=false;e2.x=980;e2.y=260;
 g.fireTier15MinionPattern(e2);
 assert.equal(s.enemyBullets.length,1,'Enemy 2 fires 1 slow acid orb');assert.equal(s.enemyBullets[0].color,'Lime');
 assert.ok(Math.hypot(s.enemyBullets[0].vx,s.enemyBullets[0].vy)<=195);
 assert.equal(s.enemyBullets[0].acidExposureAmount,10);
 s.player.invulnTimer=0;s.player.hp=5;
 s.enemyBullets[0].x=s.player.x;s.enemyBullets[0].y=s.player.y;
 g.updateGame(0.016);
 assert.equal(s.player.acidExposure,20,'Wave Enemy 2 acid orb hit adds +10% acid exposure');

 const e3=g.spawnWaveEnemy(15,{enemyIdx:3});e3.entering=false;e3.x=980;e3.y=340;
 g.fireTier15MinionPattern(e3);
 assert.equal(s.enemyBullets.length,2,'Enemy 3 fires 2 slow acid orbs');
 assert.ok(s.enemyBullets.every(eb=>eb.color==='Lime'&&eb.acidExposureAmount===10&&Math.hypot(eb.vx,eb.vy)<=205));
 assert.equal(s.acidSprays.length,0);
 s.enemyBullets=[];

 const e4=g.spawnWaveEnemy(15,{enemyIdx:4});e4.entering=false;e4.x=980;e4.y=420;
 g.fireTier15MinionPattern(e4);
 assert.equal(s.enemyBullets.length,2,'Enemy 4 fires 2 slow acid orbs');
 assert.ok(s.enemyBullets.every(eb=>eb.color==='Lime'&&eb.acidExposureAmount===10&&Math.hypot(eb.vx,eb.vy)<=215));
 assert.equal(s.acidBombs.length,0);assert.equal(s.acidPools.length,0);assert.equal(s.acidSprays.length,0);
 s.player.invulnTimer=0;s.player.hp=5;
 s.enemyBullets[0].x=s.player.x;s.enemyBullets[0].y=s.player.y;
 g.updateGame(0.016);
 assert.equal(s.player.acidExposure,30,'Wave Enemy 4 acid orb hit adds +10% acid exposure');
 s.enemyBullets=[];

 // Natural Wave -> Boss transition preserves wave exposure
 g.startTierBoss(15);
 assert.equal(s.player.acidExposure,30,'Stage 9 Wave acid exposure carries over into Stage 9 Boss fight');

 // Boss Phase 1: Morning-glory concave trumpet flare + continuous non-stop spray + parallel drums
 fresh();g.startTierBoss(15);const b=s.boss;b.entering=false;b.x=b.homeX;
 assert.equal(b.path,'bosses/Tier_15/Boss.png');
 assert.equal(b.barId,'Tier_15');
 assert.equal(b.maxHp,7000);
 assert.equal(s.player.acidExposure,0);
 assert.ok(g.getAcidPlumeHalfWidth(0.2)<16,'Morning-glory stem stays compact near nozzle');
 assert.ok(g.getAcidPlumeHalfWidth(0.6)>55,'Morning-glory bell opens cleanly through mid-span');
 assert.ok(g.getAcidPlumeHalfWidth(1.0)>170,'Morning-glory bell blooms broadly toward outer edge');
 assert.ok((g.getAcidPlumeHalfWidth(1.0)-g.getAcidPlumeHalfWidth(0.5))>2*(g.getAcidPlumeHalfWidth(0.5)-g.getAcidPlumeHalfWidth(0.0)),'Morning-glory flare curves concavely outward');

 g.startTier15AcidSpray(b);
 assert.equal(s.acidJets.length,2);
 assert.equal(s.acidJets[0].phase,'WARN');
 const p=s.player;p.hp=5;p.invulnTimer=0;
 p.x=500;p.y=s.acidJets[0].oy;
 g.updateGame(0.15);
 assert.equal(p.hp,5,'WARN gas corridor is harmless before activation');
 assert.equal(p.acidExposure,0);
 assert.ok(s.acidJets[0].powderMotes.length>0,'WARN nozzle emits harmless pre-spray hissing mist motes');
 tick(1.05);
 assert.equal(b.acidMode,'SPRAY_ACTIVE');
 assert.equal(s.acidJets.length,2);
 assert.equal(s.acidJets[0].phase,'ACTIVE');
 assert.ok(s.acidJets.every(j=>j.plumeClouds.length>0&&j.currentLen>120&&j.currentLen<900),'Fireman extinguisher gas forms at nozzle and advances forward progressively instead of instant cone pop-in');

 // Continuous spray expands into full morning-glory billowing Fireman gas clouds across the map + parallel drums
 const [ang0A,ang1A]=b.acidCannonAngles;
 tick(0.45);
 assert.notEqual(b.acidCannonAngles[0],ang0A,'Upper cannon angle sways continuously');
 assert.notEqual(b.acidCannonAngles[1],ang1A,'Lower cannon angle sways continuously');
 assert.ok(Math.abs(b.acidCannonAngles[0]-ang0A)<0.25,'Spray cannon rotation stays slow enough to dodge');
 s.debugInvincible=true;
 tick(1.6);
 const reachesEdge=(ox,oy,ang,len)=>{const ex=ox+Math.cos(ang)*len,ey=oy+Math.sin(ang)*len;return ex<=0||ex>=g.CONFIG.CANVAS_WIDTH||ey<=0||ey>=g.CONFIG.CANVAS_HEIGHT;};
 assert.ok(s.acidJets.every(j=>reachesEdge(j.ox,j.oy,j.angle,j.currentLen)&&j.currentLen>=1200),'Twin morning-glory Fireman plumes extend cleanly beyond map edges after advancing');
 assert.ok(s.acidGasPuffs.length>0,'Rebounding gas puffs spawn at screen edges');
 for(const jet of s.acidJets){
  const sizes=jet.plumeClouds.map(c=>c.size);
  assert.ok(Math.min(...sizes)<58,'Fresh nozzle extinguisher puffs start smaller before blooming outward');
  assert.ok(Math.max(...sizes)>135,'Traveling extinguisher clouds expand into wide morning-glory billows');
  assert.ok(jet.powderMotes.length>0,'Active Fireman plume carries fine pressurized powder motes');
  const uniqueAngles=new Set(jet.plumeClouds.map(c=>`${c.cosA.toFixed(3)},${c.sinA.toFixed(3)}`));
  assert.ok(uniqueAngles.size>=3,'Clouds preserve emission vectors and naturally curve through world space as cannons sway');
 }
 tick(5.9);
 s.debugInvincible=false;
 assert.equal(s.mode,'PLAYING');
 assert.ok(b.acidSprayTime>=7.8,'Continuous spray runs uninterrupted for full duration');
 assert.equal(b.acidMode,'SPRAY_ACTIVE','Acid spray never awkwardly cuts off mid-fight');
 assert.equal(s.acidJets.length,2);
 assert.equal(s.acidJets[0].fade,1);
 assert.ok(s.acidJets.every(j=>reachesEdge(j.ox,j.oy,j.angle,j.currentLen)));

 // Spray cloud-puff collision deals 1 DMG + 10% Acid Exposure on cloud contact, and 0 DMG in safe corridor
 const j0=s.acidJets[0];
 const j1=s.acidJets[1];
 const clHit=j0.plumeClouds.find(c=>c.age>=0.08&&c.dist>160&&c.dist<640)||j0.plumeClouds[Math.floor(j0.plumeClouds.length/2)];
 p.invulnTimer=0;p.hp=5;p.acidExposure=0;
 const safeY=Math.round((j0.oy+j1.oy)*0.5);
 p.x=Math.round(j0.ox-240);p.y=safeY;
 if(s.acidJets.every(j=>j.plumeClouds.every(c=>Math.hypot(p.x-c.x,p.y-c.y)>c.size*0.35+p.hitboxRadius))){
  g.updateAcidJets(0.016);
  assert.equal(p.hp,5,'Safe corridor between swaying gas plumes deals 0 damage');
  assert.equal(p.acidExposure,0);
 }
 p.x=clHit.x;p.y=clHit.y;
 g.updateAcidJets(0.016);
 assert.equal(p.hp,4,'Active morning-glory Fireman gas cloud deals 1 damage on contact');
 assert.equal(p.acidExposure,10,'Boss spray cloud hit adds +10% acid exposure');
 g.renderGame();
 assert.equal(s.enemyBullets.length,0,'Acid boss never fires standard bullet patterns');

 // Drums launch in parallel without stopping SPRAY_ACTIVE; isolated drum detonation deals 1 DMG + 40% Acid Exposure
 const dParallel=g.launchTier15AcidDrums(b);
 assert.ok(dParallel&&b.acidDrumFlashTimer>0);
 assert.equal(b.acidMode,'SPRAY_ACTIVE','Launching drums does not interrupt continuous acid spray');
 assert.equal(s.acidJets.length,2);
 s.acidBombs=[];s.acidJets=[];s.acidGasPuffs=[];s.acidPools=[];s.acidDrums=[];s.acidExplosions=[];s.lasers=[];
 b.acidDrumQueue=[];b.acidMode='IDLE';b.acidTimer=99;b.acidDrumCooldown=99;b.acidBombTimer=99;
 const d1=g.launchTier15AcidDrums(b);
 assert.equal(s.lasers.length,0,'Acid boss fires zero lasers');
 assert.ok(d1&&s.acidDrums.length>=1,'First yellow acid drum launches immediately');
 assert.ok(d1.startX>g.CONFIG.CANVAS_WIDTH,'Yellow acid drum originates behind boss offscreen right');
 assert.equal(d1.damage,1);
 g.renderGame();
 tick(0.5);
 assert.ok(s.acidDrums.length>=2,'Second staggered yellow acid drum launches');
 const d1Target={x:d1.targetX,y:d1.targetY,rem:Math.max(0.2,d1.travelTime-d1.age)};
 g.renderGame();
 b.acidMode='IDLE';b.acidTimer=99;b.acidDrumCooldown=99;
 p.invulnTimer=0;p.hp=5;p.acidExposure=10;p.skills.shield.remaining=0;
 p.x=d1Target.x;p.y=d1Target.y;
 tick(d1Target.rem+0.15);
 assert.equal(p.hp,4,'Yellow acid drum detonation deals 1 damage');
 assert.equal(p.acidExposure,50,'Yellow acid drum hit adds +40% acid exposure');
 assert.ok(s.acidPools.length>=1,'Yellow acid drum detonation creates acid pool');
 assert.equal(s.acidPools[0].radius,84);
 assert.ok(s.acidExplosions.length>=1,'Yellow acid drum detonation triggers acid splash explosion');
 g.renderGame();
 assert.equal(s.lasers.length,0,'Still zero lasers from Acid boss');

 // Boss Phase 1: Fast core acid bomb + lingering damaging acid pool (+10% exposure each)
 s.acidBombs=[];s.acidPools=[];s.acidJets=[];s.acidDrums=[];s.acidExplosions=[];s.lasers=[];
 b.acidMode='IDLE';b.acidTimer=99;b.acidDrumCooldown=99;b.acidBombTimer=99;
 const bomb=g.fireAcidCoreBomb(950,362,320,362);
 assert.ok(bomb.speed>=500,'Core acid bomb travels quickly toward player');
 tick(1.6);
 assert.equal(s.acidBombs.length,0);
 assert.equal(s.acidPools.length,1);
 assert.equal(s.acidPools[0].radius,72);
 p.invulnTimer=0;p.hp=5;p.acidExposure=20;p.x=320;p.y=362;
 g.updateGame(0.016);
 assert.equal(p.hp,4,'Acid pool damages player standing inside');
 assert.equal(p.acidExposure,30,'Boss acid pool hit adds +10% acid exposure');
 g.renderGame();
 p.x=120;p.y=120;
 tick(5.6);
 assert.equal(s.acidPools.length,0,'Acid pool expires cleanly after lifetime');
 b.acidTimer=0.25;b.acidBombTimer=2.6;

 // Boss Phase 2 (<= 50% HP): map-wide interior rolling gas clouds + +2% exposure every 3s + continuous spray + 3 drums
 s.debugInvincible=true;
 b.hp=3500;
 tick(0.05);
 assert.equal(b.phase2Triggered,true);
 assert.equal(b.acidMode,'GAS_BURST');
 assert.ok(s.acidGas&&s.acidGas.phase==='BURST');
 assert.ok(s.acidGas.eruptionClouds.length>=25,'Phase 2 opens with massive billowing gas eruption clouds');
 assert.ok(s.acidGas.ambientClouds.length>=36,'Phase 2 seeds dense layered interior ambient gas clouds');
 assert.ok(s.acidGas.ambientClouds.some(c=>c.x>=180&&c.x<=1020&&c.y>=200&&c.y<=520),'Phase 2 ambient gas clouds directly cover center map interior');
 const wfStart=s.acidGas.waveFrontX;
 g.renderGame();
 tick(0.6);
 assert.ok(s.acidGas.waveFrontX<wfStart,'Gas wavefront sweeps leftward across the map');
 g.renderGame();
 tick(1.6);
 assert.equal(s.acidGas.phase,'ACTIVE');
 assert.equal(s.acidGas.opacity,1,'Map-wide murky green gas blanket stays active continuously');
 assert.equal(b.acidMode,'SPRAY_WARN','Phase 2 burst leads immediately into morning-glory spray charge');
 tick(0.8);
 assert.equal(b.acidMode,'SPRAY_ACTIVE','Phase 2 burst flows straight into continuous morning-glory spray');

 // Verify interior ambient gas clouds are actually drawn onto canvas during Phase 2 overlay render
 const puffImg=g.assets.images.get('effects/Acid_Bio/Acid_Gas_Puff_Sheet.png');
 const prevW=puffImg.naturalWidth,prevH=puffImg.naturalHeight,prevC=puffImg.complete;
 puffImg.naturalWidth=64;puffImg.naturalHeight=384;puffImg.complete=true;
 imageDraws.length=0;
 g.renderAcidGasOverlay();
 puffImg.naturalWidth=prevW;puffImg.naturalHeight=prevH;puffImg.complete=prevC;
 assert.ok(imageDraws.filter(d=>d[0]===puffImg).length>=60,'Phase 2 renders interior rolling gas clouds across the map in addition to border banks');

 // Phase 2 passive exposure tick: +2% per 3.0s while boss lives
 s.debugInvincible=false;
 p.hp=5;p.invulnTimer=99;p.acidExposure=40;s.acidGas.exposureTickAccum=0;
 s.acidJets=[];b.acidMode='IDLE';b.acidTimer=99;b.acidDrumCooldown=99;b.acidBombTimer=99;
 tick(6.05);
 assert.equal(p.acidExposure,44,'Phase 2 atmospheric gas adds +2% exposure every 3.0s');
 for(const expLvl of [0,45,90]){
  p.acidExposure=expLvl;
  g.renderAcidExposureBorder();
  g.renderAcidExposureHUD();
 }

 // 100% exposure execution cutscene -> Game Over
 p.invulnTimer=0;p.hp=5;p.acidExposure=90;
 g.addAcidExposure(10,'ACID TEST');
 assert.equal(p.acidExposure,100);
 assert.ok(s.acidExecution,'Reaching 100% exposure triggers corrosive execution');
 assert.equal(p.hp,0);
 tick(0.6);
 g.renderGame();
 tick(1.0);
 assert.equal(s.acidExecution,null);
 assert.equal(s.mode,'GAMEOVER','Completed 100% exposure execution ends in Game Over');

 // Re-enter Stage 9 Boss P2 cleanly to verify 3-drum Phase 2 barrage and defeat cleanup
 fresh();g.startTierBoss(15);const b2=s.boss;b2.entering=false;b2.x=b2.homeX;
 s.debugInvincible=true;
 b2.hp=3500;
 tick(2.2);
 assert.equal(s.acidGas.phase,'ACTIVE');
 g.launchTier15AcidDrums(b2);
 assert.equal(s.acidDrums.length+b2.acidDrumQueue.length,3,'Phase 2 launches 3 yellow acid drums total');
 g.renderGame();
 tick(10.0);
 assert.equal(s.acidGas.phase,'ACTIVE');

 // Boss Defeat Cleanup -> clears acidExposure & advances to Stage 10 Chain Survival wave
 s.player.acidExposure=72;
 b2.hp=0;g.handleBossDefeated();
 assert.equal(s.acidGas,null,'Acid gas clears cleanly on boss defeat');
 assert.equal(s.player.acidExposure,0,'Defeating Stage 9 Acid Boss resets player acid exposure');
 assert.equal(s.acidExecution,null);
 assert.equal(s.acidGasPuffs.length,0);
 assert.equal(s.acidJets.length,0);
 assert.equal(s.acidSprays.length,0);
 assert.equal(s.acidBombs.length,0);
 assert.equal(s.acidDrums.length,0);
 assert.equal(s.acidExplosions.length,0);
 assert.equal(s.acidPools.length,0);
 assert.equal(s.lasers.length,0);
 assert.equal(s.phase,'WAVE');
 assert.equal(s.currentTier,11,'Defeating Stage 9 Acid advances directly to Stage 10 Chain Survival');
 assert.equal(s.boss.kind,'CHAIN_BOSS');
 assert.equal(s.boss.combat,false);
 assert.equal(g.getStageNumber(11),10);
});

test('Single-laser characters rotate nose along beam angle and recover smoothly while multi-beam firers stay level',()=>{
 const angDelta=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));

 // 1. Tier 07 Enemy 3 single laser faces beam angle, syncs rotated muzzle, and recovers after beam ends
 fresh();
 const e7=g.spawnWaveEnemy(7,{enemyIdx:3});
 e7.entering=false;e7.x=e7.homeX=1040;e7.y=e7.homeY=260;e7.moveAmpX=e7.moveAmpY=0;e7.fireCooldown=99;
 s.player.x=200;s.player.y=560;
 assert.equal(g.fireSmallEnemyLaser(e7),true);
 const b7=s.lasers[0];
 assert.ok(angDelta(b7.angle,Math.PI)>0.15,'Small laser is angled toward lower-left player');
 assert.ok(angDelta(e7.rotation,b7.angle+Math.PI/2)<1e-6,'Enemy rotates nose along single laser');
 const em=g.getRotatedEntityMuzzles(e7.x,e7.y,e7.spec,e7.scale,e7.rotation)[0];
 assert.ok(Math.hypot(b7.ox-em.x,b7.oy-em.y)<1e-5,'Beam origin stays anchored to rotated enemy nose');
 tick(1.6);
 assert.equal(s.lasers.length,0);
 assert.ok(angDelta(e7.rotation,-Math.PI/2)<0.05,'Enemy smoothly recovers left facing after beam finishes');

 // 2. Tier 10 EMP minion and boss track live aim rotation during charge and recover after firing
 for(const isBoss of [false,true]){
  fresh();s.debugInvincible=true;
  let owner;
  if(isBoss){g.startTierBoss(10);owner=s.boss;owner.empCooldown=99;owner.attackTimer=99;}
  else{owner=g.spawnWaveEnemy(10,{enemyIdx:3});owner.fireCooldown=99;owner.moveAmpX=owner.moveAmpY=0;}
  owner.entering=false;owner.x=owner.homeX=1060;owner.y=owner.homeY=300;
  s.player.x=180;s.player.y=600;
  assert.equal(g.firePurpleCoreCurrent(owner,isBoss),true);
  const bEmp=s.lasers[0];
  assert.ok(angDelta(owner.rotation,bEmp.angle+Math.PI/2)<1e-6);
  tick(0.2);
  s.player.y=120;
  tick(0.1);
  assert.ok(angDelta(owner.rotation,bEmp.angle+Math.PI/2)<1e-6,'Owner tracks dynamic EMP current angle');
  assert.ok(owner.rotation>-Math.PI/2 && Math.sin(owner.rotation - (-Math.PI/2))>0 || angDelta(owner.rotation,-Math.PI/2)>0.1,'Owner tilts toward upper-left player');
  tick(4.0);
  assert.equal(s.lasers.length,0);
  assert.ok(angDelta(owner.rotation,-Math.PI/2)<0.05,'Owner eases back to left facing after EMP beam ends');
 }

 // 3. Tier 07 Phase 1 & Tier 08 sweeping boss primary lasers rotate continuously and sync muzzle
 for(const tier of [7,8]){
  fresh();s.debugInvincible=true;
  g.startTierBoss(tier);const b=s.boss;b.entering=false;b.x=b.homeX=1060;b.y=b.homeY=260;
  b.laserVariant=1;b.laserModeTimer=99;b.attackTimer=99;b.summonTimer=99;b.dasherSpawnTimer=99;
  g.fireBossPrimaryLaser(b,tier===7?'Lime':'Blue',tier===7?2:1,0.7,0.4,0.85);
  const beam=s.lasers[0];
  assert.ok(angDelta(b.rotation,beam.angle+Math.PI/2)<1e-6);
  const rotStart=b.rotation;
  tick(0.5);
  assert.ok(angDelta(b.rotation,beam.angle+Math.PI/2)<1e-6,'Boss follows sweeping beam frame by frame');
  assert.ok(angDelta(b.rotation,rotStart)>0.05,'Sweep visibly rotates boss hull');
  const rm=g.getFacingBossMuzzles(b)[0];
  assert.ok(Math.hypot(beam.ox-rm.x,beam.oy-rm.y)<1e-5,'Boss primary beam stays pinned to rotated nose');
  b.laserModeTimer=99;
  tick(2.4);
  assert.equal(s.lasers.length,0);
  assert.ok(angDelta(b.rotation,-Math.PI/2)<0.05,'Boss recovers left facing once primary laser ends');
 }

 // 4. Final Boss single primary laser rotates vs 4-beam overdrive sweep stays level; Escort rotates during slanted beam
 fresh();s.debugInvincible=true;
 g.startRevealedFinalBoss();const fb=s.boss;fb.entering=false;fb.revealTimer=0;
 fb.bulletTimer=99;fb.overdriveTimer=99;fb.normalLaserTimer=99;
 const esc=s.escorts[0];esc.x=1010;esc.y=220;esc.laserCooldown=99;
 s.telemetry.escortLasersByIdx[esc.idx]=1;
 s.player.x=180;s.player.y=600;
 g.fireFinalPrimaryLasers(fb);
 const fBeam=s.lasers.find(l=>l.kind==='FINAL_PRIMARY');
 const eBeam=g.spawnEscortLaser(esc);
 assert.ok(angDelta(fb.rotation,fBeam.angle+Math.PI/2)<1e-6,'Final Boss rotates along single primary laser');
 assert.ok(angDelta(esc.rotation,eBeam.angle+Math.PI/2)<1e-6,'Final escort rotates along single slanted laser');
 tick(0.3);
 const fp=g.getFacingBossMuzzles(fb)[fBeam.followBossMuzzleIndex];
 const ep=g.getRotatedEntityMuzzles(esc.x,esc.y,esc.spec,esc.scale,esc.rotation)[0];
 assert.ok(Math.hypot(fBeam.ox-fp.x,fBeam.oy-fp.y)<1e-4);
 assert.ok(Math.hypot(eBeam.ox-ep.x,eBeam.oy-ep.y)<1e-4);
 g.startFinalSweep(fb);
 assert.ok(angDelta(fb.rotation,-Math.PI/2)<1e-6,'Multi-beam FINAL_VOLLEY overdrive resets boss level left-facing');

 // 5. Multi-beam Tier 09 Enemy 3 & Tier 09 Boss stay level (-PI/2)
 fresh();
 const e9=g.spawnWaveEnemy(9,{enemyIdx:3});e9.entering=false;e9.x=e9.homeX=1040;e9.moveAmpX=e9.moveAmpY=0;e9.fireCooldown=99;
 s.player.y=600;g.fireElectricEnemyLaser(e9);
 tick(0.2);
 assert.ok(angDelta(e9.rotation??-Math.PI/2,-Math.PI/2)<1e-6,'Twin-beam Tier 09 Enemy 3 stays level');
 fresh();
 g.startTierBoss(9);const b9=s.boss;b9.entering=false;b9.x=b9.homeX;
 g.startElectricBossLasers(b9);
 tick(0.2);
 assert.ok(angDelta(b9.rotation??-Math.PI/2,-Math.PI/2)<1e-6,'5-beam Tier 09 Electric Boss stays level');
});

test('THRUSTER_FLAME_SPECS covers all jetpack sprites with valid bounds and renders cleanly in headless mode',()=>{
 const expected=[
  'enemies/Tier_03/Enemy_01.png','enemies/Tier_03/Enemy_02.png','enemies/Tier_03/Enemy_03.png','enemies/Tier_03/Enemy_04.png','bosses/Tier_03/Boss.png',
  'enemies/Tier_04/Enemy_01.png','enemies/Tier_04/Enemy_03.png','enemies/Tier_04/Enemy_04.png','bosses/Tier_04/Boss_Body.png',
  'enemies/Tier_05/Enemy_04.png','bosses/Tier_05/Boss.png',
  'enemies/Tier_06/Enemy_01.png','enemies/Tier_06/Enemy_02.png','enemies/Tier_06/Enemy_03.png','enemies/Tier_06/Enemy_04.png','bosses/Tier_06/Boss.png',
  'enemies/Tier_07/Enemy_01.png','enemies/Tier_07/Enemy_02.png','enemies/Tier_07/Enemy_03.png','enemies/Tier_07/Enemy_04.png','bosses/Tier_07/Boss.png',
  'enemies/Tier_08/Enemy_01.png','enemies/Tier_08/Enemy_02.png','enemies/Tier_08/Enemy_03.png','enemies/Tier_08/Enemy_04.png','bosses/Tier_08/Boss.png',
  'enemies/Tier_12/Enemy_01.png','enemies/Tier_12/Enemy_02.png','enemies/Tier_12/Enemy_03.png','enemies/Tier_12/Enemy_04.png',
  'bosses/Final_Boss/Final_Boss_Revealed_Body.png',
  'bosses/Final_Boss/Escorts/Final_Minion_01.png','bosses/Final_Boss/Escorts/Final_Minion_02.png','bosses/Final_Boss/Escorts/Final_Minion_03.png','bosses/Final_Boss/Escorts/Final_Minion_04.png',
  'player/주인공.png'
 ];
 for(const rel of expected){
  const th=g.THRUSTER_FLAME_SPECS[rel],sp=g.SPRITE_SPECS[rel];
  assert.ok(th&&sp,`Thruster spec exists for ${rel}`);
  assert.ok(Array.isArray(th.rects)&&th.rects.length>=1);
  for(const r of th.rects){
   assert.ok(r.x>=0&&r.y>=0&&r.w>=1&&r.h>=1&&r.x+r.w<=sp.size[0]&&r.y+r.h<=sp.size[1],`Thruster rect inside ${rel}`);
  }
 }
 fresh();g.startTierBoss(6);g.spawnWaveEnemy(6,{enemyIdx:4});g.renderGame();
 fresh();g.startRevealedFinalBoss();s.escorts[0].rotation=-Math.PI/2+0.18;g.renderGame();
});

test('Ordnance_V2 sheets exist with exact frame dimensions and upgrade Tier 06 suicide, wing missile, and explosion FX',()=>{
 const specs=[
  ['assets/effects/Ordnance_V2/Wing_Missile_Sheet.png',48,144],
  ['assets/effects/Ordnance_V2/Missile_Explosion_Sheet.png',96,960],
  ['assets/effects/Ordnance_V2/Suicide_Blast_Sheet.png',96,960],
  ['assets/effects/Ordnance_V2/Ordnance_Reticle_Sheet.png',64,384]
 ];
 for(const [rel,w,h] of specs){
  const buf=fs.readFileSync(fileURLToPath(new URL(`../${rel}`,import.meta.url)));
  assert.equal(buf.readUInt32BE(16),w,`${rel} width is ${w}`);
  assert.equal(buf.readUInt32BE(20),h,`${rel} height is ${h}`);
 }

 // Suicide enemy accumulates dive trail and detonates with kind SUICIDE
 fresh();s.debugInvincible=true;
 const e6=g.spawnWaveEnemy(6,{enemyIdx:4});e6.entering=false;e6.x=920;e6.y=240;
 g.beginEnemySuicide(e6);
 assert.equal(e6.specialState,'SUICIDE_APPROACH');
 assert.ok(Array.isArray(e6.suicideTrail)&&e6.suicideStartDist>0);
 tick(0.25);
 assert.ok(e6.suicideTrail.length>=1,'Diving suicide unit accumulates smoke/ember trail');
 g.renderGame();
 e6.x=e6.targetX-6;e6.y=e6.targetY;
 g.updateGame(1/60);
 assert.ok(!s.enemies.includes(e6));
 assert.ok(s.explosions.some(ex=>ex.kind==='SUICIDE'&&ex.radius===120),'Suicide impact creates SUICIDE explosion');
 g.renderGame();

 // Wing missile accumulates exhaust contrail, renders cleanly, and detonates with kind MISSILE
 fresh();s.debugInvincible=true;
 g.startTierBoss(6);const b6=s.boss;b6.entering=false;b6.x=b6.homeX;b6.missileStateTimer=99;
 g.fireSingleTier6WingMissile(b6,0,{x:240,y:340});
 const ms=s.missiles[0];
 assert.ok(ms&&Array.isArray(ms.trail));
 tick(0.18);
 assert.ok(ms.trail.length>=1,'Flying wing missile accumulates exhaust contrail');
 g.renderGame();
 g.triggerTier6GlobalExplosionWave(b6);
 g.renderGlobalBlastWave(s.globalBlastWaves[0]);
 ms.flightRemaining=0;ms.fuse=0.01;
 g.updateGame(0.02);
 assert.ok(s.explosions.some(ex=>ex.kind==='MISSILE'),'Wing missile detonation creates MISSILE explosion');
 assert.ok(s.telemetry.tier6MissilesSpawned>=1);
 g.renderGame();
});

test('Player_Energy_Bolt_Sheet and Player_Energy_Wave_Sheet ship with exact 6-frame dims, transparent BG, and animate cleanly',()=>{
 function decodeAlphaPixels(rel){
  const buf=fs.readFileSync(fileURLToPath(new URL(`../${rel}`,import.meta.url)));
  const w=buf.readUInt32BE(16),h=buf.readUInt32BE(20);
  let pos=8;const idats=[];
  while(pos<buf.length){const len=buf.readUInt32BE(pos),tag=buf.toString('ascii',pos+4,pos+8);if(tag==='IDAT')idats.push(buf.subarray(pos+8,pos+8+len));pos+=12+len;}
  const raw=zlib.inflateSync(Buffer.concat(idats));
  const out=Buffer.alloc(w*h*4),stride=w*4;
  for(let y=0;y<h;y++){
   const flt=raw[y*(stride+1)],row=raw.subarray(y*(stride+1)+1,(y+1)*(stride+1));
   for(let x=0;x<stride;x++){
    let val=row[x];
    const a=x>=4?out[y*stride+x-4]:0,b=y>0?out[(y-1)*stride+x]:0,c=(x>=4&&y>0)?out[(y-1)*stride+x-4]:0;
    if(flt===1)val=(val+a)&255;else if(flt===2)val=(val+b)&255;else if(flt===3)val=(val+((a+b)>>1))&255;else if(flt===4){const p=a+b-c,pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-c);val=(val+(pa<=pb&&pa<=pc?a:(pb<=pc?b:c)))&255;}
    out[y*stride+x]=val;
   }
  }
  return {w,h,out};
 }
 for(const [rel,w,h,fw,fh] of [
  ['assets/bullets/Player_Energy_Bolt_Sheet.png',24,72,24,12],
  ['assets/bullets/Player_Energy_Wave_Sheet.png',30,216,30,36]
 ]){
  const {w:pw,h:ph,out}=decodeAlphaPixels(rel);
  assert.equal(pw,w);assert.equal(ph,h);
  // Transparent outer corner pixels (zero opaque black rectangle background)
  for(const [cx,cy] of [[0,0],[w-1,0],[0,fh-1],[w-1,fh-1]]){
   assert.equal(out[(cy*w+cx)*4+3],0,`${rel} corner (${cx},${cy}) is transparent`);
  }
  // Six frames are all non-empty and visually distinct from frame 0
  const frameHashes=new Set();
  for(let f=0;f<6;f++)frameHashes.add(Buffer.from(out.subarray(f*fw*fh*4,(f+1)*fw*fh*4)).toString('base64'));
  assert.equal(frameHashes.size,6,`${rel} contains 6 distinct animated frames`);
 }
 // Verify age advances and both normal + Error-corrupted animated bullets render cleanly
 fresh();s.player.weaponLevel=6;g.firePlayerWeapon(s.player);
 s.player.fireCooldown=1e6;
 assert.equal(s.playerBullets.length,3);
 assert.ok(s.playerBullets.every(b=>b.age===0&&b.frameCount===6));
 tick(0.15);
 assert.ok(s.playerBullets.length===3&&s.playerBullets.every(b=>b.age>0.14));
 g.renderGame();
 s.playerBullets.forEach(b=>{b.corrupted=true;});
 g.renderGame();
});

test('Tier 16 Wave=Trio Vanguard (active roaming, 376 rapid sequence, 514 explosive lethal shells, 509->932 energy orb, standard lasers) -> 670 Articulated Carrier',()=>{
 assert.equal(g.CONFIG.TOTAL_TIERS,16);
 assert.equal(g.getStageNumber(16),16);
 assert.equal(g.BOSS_HP_TABLE[16],24000);
 assert.equal(g.CONFIG.TIER16_TRIO_HP,8400);
 assert.equal(g.CONFIG.TIER16_TRIO_HP_BY_IDX[1],8400);
 assert.equal(g.CONFIG.TIER16_TRIO_HP_BY_IDX[2],9600);
 assert.equal(g.CONFIG.TIER16_TRIO_HP_BY_IDX[3],7200);

 // 1. Asset integrity, exact dimensions, transparent corners & 6 distinct frames on all 3 bespoke bullet sheets + 3 modular 670 parts
 function decodeRgba(rel){
  const buf=fs.readFileSync(fileURLToPath(new URL(`../${rel}`,import.meta.url)));
  const w=buf.readUInt32BE(16),h=buf.readUInt32BE(20),idats=[];
  for(let p=8;p<buf.length;){const n=buf.readUInt32BE(p),t=buf.toString('ascii',p+4,p+8),d=buf.subarray(p+8,p+8+n);if(t==='IDAT')idats.push(d);p+=12+n;}
  const raw=zlib.inflateSync(Buffer.concat(idats)),stride=w*4,out=Buffer.alloc(w*h*4);
  for(let y=0;y<h;y++){
   const flt=raw[y*(stride+1)];
   for(let x=0;x<stride;x++){
    let val=raw[y*(stride+1)+1+x];
    const a=x>=4?out[y*stride+x-4]:0,b=y>0?out[(y-1)*stride+x]:0,c=(x>=4&&y>0)?out[(y-1)*stride+x-4]:0;
    if(flt===1)val=(val+a)&255;else if(flt===2)val=(val+b)&255;else if(flt===3)val=(val+((a+b)>>1))&255;else if(flt===4){const p=a+b-c,pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-c);val=(val+(pa<=pb&&pa<=pc?a:(pb<=pc?b:c)))&255;}
    out[y*stride+x]=val;
   }
  }
  return {w,h,out};
 }
 for(const [rel,ew,eh,fw,fh] of [
  ['assets/bullets/Enemy_Tier16_376_Shot_Sheet.png',24,72,24,12],
  ['assets/bullets/Enemy_Tier16_514_Shell_Sheet.png',28,108,28,18],
  ['assets/bullets/Enemy_Tier16_509_MegaOrb_Sheet.png',44,192,44,32],
  ['assets/bullets/Enemy_Tier16_Mech_NukeOrb_Sheet.png',24,144,24,24]
 ]){
  const {w,h,out}=decodeRgba(rel);
  assert.equal(w,ew,`${rel} width=${ew}`);
  assert.equal(h,eh,`${rel} height=${eh}`);
  for(const [cx,cy] of [[0,0],[w-1,0],[0,fh-1],[w-1,fh-1]]){
   assert.equal(out[(cy*w+cx)*4+3],0,`${rel} corner (${cx},${cy}) transparent`);
  }
  const hashes=new Set();
  for(let f=0;f<6;f++)hashes.add(Buffer.from(out.subarray(f*fw*fh*4,(f+1)*fw*fh*4)).toString('base64'));
  assert.equal(hashes.size,6,`${rel} has 6 distinct animated frames`);
 }
 {
  const rel='assets/effects/Tier16_Mech_Blast_Sheet.png';
  const {w,h,out}=decodeRgba(rel);
  assert.equal(w,128,`${rel} width=128`);
  assert.equal(h,1536,`${rel} height=1536`);
  for(const [cx,cy] of [[0,0],[127,0],[0,127],[127,127]]){
   assert.equal(out[(cy*w+cx)*4+3],0,`${rel} corner (${cx},${cy}) transparent`);
  }
  const hashes=new Set();
  for(let f=0;f<12;f++)hashes.add(Buffer.from(out.subarray(f*128*128*4,(f+1)*128*128*4)).toString('base64'));
  assert.equal(hashes.size,12,`${rel} has 12 distinct animated frames`);
 }
 for(const [rel,ew,eh] of [
  ['assets/enemies/Tier_16/Enemy_01.png',64,32],
  ['assets/enemies/Tier_16/Enemy_02.png',64,32],
  ['assets/enemies/Tier_16/Enemy_03.png',64,32],
  ['assets/enemies/Tier_16/Enemy_03_Open.png',64,32],
  ['assets/enemies/Tier_16/Enemy_03_Transition_Sheet.png',64,192],
  ['assets/enemies/Tier_16/Carrier_Drone.png',31,32],
  ['assets/bosses/Tier_16/Boss.png',65,96],
  ['assets/bosses/Tier_16/Boss_Body_Front.png',65,96],
  ['assets/bosses/Tier_16/Boss_Hatch_Left.png',12,7],
  ['assets/bosses/Tier_16/Boss_Hatch_Right.png',12,7],
  ['assets/bosses/Tier_16/Boss_Laser_Pod.png',11,20],
  ['assets/bosses/Tier_16/Boss_Upper_Head.png',27,20],
  ['assets/bosses/Tier_16/Mech_Torso.png',32,28],
  ['assets/bosses/Tier_16/Mech_LeftArm_Upper.png',21,14],
  ['assets/bosses/Tier_16/Mech_LeftArm_Forearm.png',19,11],
  ['assets/bosses/Tier_16/Mech_LeftArm_Fist.png',7,11],
  ['assets/bosses/Tier_16/Mech_RightArm_Upper.png',20,14],
  ['assets/bosses/Tier_16/Mech_RightArm_Cannon.png',29,18],
  ['assets/bosses/Tier_16/Mech_RightArm_CannonPod.png',27,18],
  ['assets/bosses/Tier_16/Mech_RightArm_Forearm.png',17,8],
  ['assets/bosses/Tier_16/Mech_RightArm_Claw.png',9,7],
  ['assets/bosses/Tier_16/Mech_Shield.png',38,4],
  ['assets/effects/Tier16_Cannon_Charge_Sheet.png',32,192],
  ['assets/ui/boss_bars/Tier_16_Full.png',64,32]
 ]){
  const buf=fs.readFileSync(fileURLToPath(new URL(`../${rel}`,import.meta.url)));
  assert.equal(buf.readUInt32BE(16),ew,`${rel} width=${ew}`);
  assert.equal(buf.readUInt32BE(20),eh,`${rel} height=${eh}`);
 }

 // 2. Unified Stage 16 Wave = Trio Vanguard directly (zero separate random mobs) + Active Free-Roaming Movement
 fresh();g.jumpToTierWave(16);s.player.invulnTimer=999;s.meteorSpawnTimer=1e6;
 assert.equal(s.phase,'WAVE');
 assert.equal(s.currentTier,16);
 assert.equal(s.enemies.length,0,'Stage 16 wave does not spawn generic random mob fleet');
 assert.ok(s.boss&&s.boss.t16Stage==='TRIO');
 assert.equal(s.boss.t16Trio.length,3);
 assert.equal(s.boss.hp,25200,'3 Trio bosses total HP = 25200 (9600 + 8400 + 7200, all > 7000)');
 assert.equal(g.getFormattedTimerText(),'Boss','Timer shows Boss during Trio wave');

 const [u514,u509,u376]=s.boss.t16Trio;
 assert.equal(u514.maxHp,9600,'514 (4-shot heavy) has highest Trio HP = 9600');
 assert.equal(u376.maxHp,8400,'376 (rapid fire) has middle Trio HP = 8400');
 assert.equal(u509.maxHp,7200,'509 (single mega orb) has lowest Trio HP = 7200');
 assert.ok(u514.maxHp>=7000&&u376.maxHp>=7000&&u509.maxHp>=7000,'all 3 Trio bosses have >= 7000 HP');
 assert.ok(u514.maxHp>u376.maxHp&&u376.maxHp>u509.maxHp,'HP strictly ordered 514 > 376 > 509');

 s.boss.entering=false;
 for(const m of s.boss.t16Trio){m.entering=false;m.x=m.homeX;m.y=m.homeY;m.t16.timer=99;}
 const traveled=[0,0,0];
 for(let i=0;i<50;i++){
  const prevPos=s.boss.t16Trio.map(m=>({x:m.x,y:m.y}));
  tick(0.05);
  for(let k=0;k<3;k++){
   const m=s.boss.t16Trio[k];
   traveled[k]+=Math.hypot(m.x-prevPos[k].x,m.y-prevPos[k].y);
  }
 }
 assert.equal(s.enemies.length,0,'generic enemies stay 0 during Trio wave');
 for(let i=0;i<3;i++){
  const m=s.boss.t16Trio[i];
  assert.ok(traveled[i]>120,`Trio member ${i} (${m.t16.variant}) roams actively instead of sitting static (traveled ${traveled[i].toFixed(1)}px)`);
  assert.ok(m.x>=g.CONFIG.ENEMY_MIN_X+70&&m.x<=g.CONFIG.CANVAS_WIDTH-70,'Trio stays inside arena right-third');
 }

 // 3. 376 0.2s staccato sequential cannon fire & average Orange lasers
 s.enemyBullets=[];s.lasers=[];
 u376.t16.cycleCount=0;u376.t16.mode='IDLE';u376.t16.timer=0.01;
 tick(0.05);
 assert.equal(u376.t16.mode,'CANNON_CHARGE');
 g.renderGame();
 tick(0.56);
 assert.equal(u376.t16.mode,'CANNON_SPRAY');
 g.renderGame();
 assert.equal(s.enemyBullets.filter(b=>b.t16BulletKind==='376').length,1,'376 fires shot #1 immediately');
 tick(0.15);
 assert.equal(s.enemyBullets.filter(b=>b.t16BulletKind==='376').length,1,'376 holds 0.2s cadence before shot #2');
 tick(0.06);
 assert.equal(s.enemyBullets.filter(b=>b.t16BulletKind==='376').length,2,'376 fires shot #2 at 0.20s');
 tick(0.20);
 assert.equal(s.enemyBullets.filter(b=>b.t16BulletKind==='376').length,3,'376 fires shot #3 at 0.40s');
 const seenShots376=new Set(s.enemyBullets.filter(b=>b.t16BulletKind==='376'));
 for(let i=0;i<50&&u376.t16.mode==='CANNON_SPRAY';i++){tick(0.05);for(const b of s.enemyBullets)if(b.t16BulletKind==='376')seenShots376.add(b);}
 const shots376=[...seenShots376];
 assert.equal(u376.t16.shotIdx,12,'376 increments shotIdx across full 12-shot 0.2s burst');
 assert.equal(shots376.length,12,`376 fires full 12-shot 0.2s burst (got ${shots376.length})`);
 assert.ok(shots376.every(b=>b.sheetPath==='bullets/Enemy_Tier16_376_Shot_Sheet.png'));

 s.lasers=[];s.enemyBullets=[];
 u376.t16.cycleCount=1;u376.t16.mode='IDLE';u376.t16.timer=0.01;
 tick(0.65);
 const lasers376=s.lasers.filter(l=>l.kind==='TIER16_376_LASER');
 assert.equal(lasers376.length,2,'376 fires twin Orange lasers');
 assert.ok(lasers376.every(l=>l.color==='Orange'&&!l.smallLaser&&g.getLaserStageThicknessPx(l,3)===24),`376 lasers use average standard size (${lasers376.map(l=>g.getLaserStageThicknessPx(l,3))})`);

 // 3b. 376 4-pass ultra-fast Ping-Pong Dash — Miss Path (all 4 alternating passes: R->L, L->R, R->L, L->R)
 s.lasers=[];s.enemyBullets=[];
 u514.t16.timer=99;u509.t16.timer=99;
 s.player.invulnTimer=0;s.player.stunRemaining=0;s.player.hp=5;
 s.player.x=260;s.player.y=600;
 u376.x=u376.homeX;u376.y=300;
 u376.t16.cycleCount=2;u376.t16.mode='IDLE';u376.t16.timer=0.01;
 tick(0.05);
 assert.equal(u376.t16.mode,'DASH_WARN','376 enters DASH_WARN on cycle 2');
 u376.t16.dashY=240; // keep dash lane safely away from player
 const dashDirs=[];let sawEdgeWarn=false,maxAbsDashVx=0;
 for(let i=0;i<300&&u376.t16.mode!=='IDLE';i++){
  s.player.y=u376.t16.dashY<360?620:100; // dodge out of whichever lane 376 locks
  tick(0.025);
  if(u376.t16.mode==='DASH_EDGE_WARN')sawEdgeWarn=true;
  if(u376.t16.mode==='DASH_RUN'){
   maxAbsDashVx=Math.max(maxAbsDashVx,Math.abs(u376.t16.dashVx));
   if(dashDirs[dashDirs.length-1]!==u376.t16.dashDir)dashDirs.push(u376.t16.dashDir);
   g.renderGame();
  }
 }
 assert.equal(dashDirs.join(','),'-1,1,-1,1','376 miss executes 4 alternating R->L / L->R passes');
 assert.ok(sawEdgeWarn,'376 shows directional edge warning between ping-pong passes');
 assert.ok(maxAbsDashVx>=1500,'376 ping-pong dash speed is ultra-fast');
 assert.equal(u376.t16.mode,'IDLE','376 smoothly returns to IDLE after completing 4 passes');

 // 3c. 376 4-pass Ping-Pong Dash — Hit Path (1 dmg + stun + immediate abort -> slow return)
 s.lasers=[];s.enemyBullets=[];
 s.player.invulnTimer=0;s.player.stunRemaining=0;s.player.hp=5;
 s.player.x=320;s.player.y=360;
 u376.x=u376.homeX;u376.y=360;
 u376.t16.cycleCount=2;u376.t16.mode='IDLE';u376.t16.timer=0.01;
 tick(0.05);
 assert.equal(u376.t16.mode,'DASH_WARN');
 for(let i=0;i<80&&u376.t16.mode!=='DASH_RETREAT';i++)tick(0.025);
 assert.equal(u376.t16.mode,'DASH_RETREAT','376 enters DASH_RETREAT immediately on player hit');
 assert.equal(s.player.hp,4,'376 dash deals 1 damage on hit');
 assert.ok(s.player.stunRemaining>=1.1,'376 dash stuns player on hit');
 assert.ok(u376.t16.dashPassIdx<4,'376 aborts remaining passes after hitting player');
 for(let i=0;i<160&&u376.t16.mode!=='IDLE';i++){
  tick(0.04);
  assert.notEqual(u376.t16.mode,'DASH_RUN','no further dash passes after hit retreat starts');
 }
 assert.equal(u376.t16.mode,'IDLE');
 assert.ok(u376.x>=g.CONFIG.ENEMY_MIN_X+70,'376 slowly returns to right-third');

 // 4. 514 heavy explosive artillery: deliberate pause between 1->2->3->4, 2 dmg, bespoke shell sheet, airburst explosions
 s.lasers=[];s.enemyBullets=[];s.explosions=[];
 s.player.invulnTimer=999;s.player.stunRemaining=0;
 u376.t16.timer=99;u509.t16.timer=99;
 u514.t16.cycleCount=0;u514.t16.mode='IDLE';u514.t16.timer=0.01;
 tick(0.05);
 assert.equal(u514.t16.mode,'SHORT_CHARGE');
 g.renderGame();
 tick(0.54);
 g.renderGame();
 const t1Count=s.enemyBullets.filter(b=>b.t16BulletKind==='514').length;
 assert.equal(t1Count,1,'514 fires 1st heavy shell immediately after short charge');
 tick(0.20);
 assert.equal(s.enemyBullets.filter(b=>b.t16BulletKind==='514').length,1,'514 pauses cleanly before firing 2nd shell');
 tick(0.25);
 assert.equal(s.enemyBullets.filter(b=>b.t16BulletKind==='514').length,2,'514 fires 2nd heavy shell after pause');
 for(let i=0;i<22&&u514.t16.mode==='SEQ_FIRE';i++)tick(0.05);
 const all514=s.enemyBullets.filter(b=>b.t16BulletKind==='514');
 assert.ok(all514.length>=2&&all514.every(b=>b.damage===2&&b.explosiveShell===true&&b.sheetPath==='bullets/Enemy_Tier16_514_Shell_Sheet.png'),'514 fires 2-DMG explosive shells with bespoke sprite sheet');
 // Advance flight until shells detonate into explosions
 let saw514Explosion=false;
 for(let i=0;i<60&&s.enemyBullets.some(b=>b.t16BulletKind==='514');i++){
  tick(0.05);
  if(s.explosions.some(ex=>ex.kind==='MISSILE'))saw514Explosion=true;
 }
 assert.ok(saw514Explosion,'514 shells detonate with explosion VFX');

 // 4b. 514 Heavy Forward Ram — Hit Path (2 dmg + 2.0s stun + slow natural retreat)
 s.lasers=[];s.enemyBullets=[];
 u376.t16.timer=99;u509.t16.timer=99;
 s.player.invulnTimer=0;s.player.stunRemaining=0;s.player.hp=5;
 s.player.x=260;s.player.y=320;
 u514.x=u514.homeX;u514.y=320;
 u514.t16.cycleCount=1;u514.t16.mode='IDLE';u514.t16.timer=0.01;
 tick(0.05);
 assert.equal(u514.t16.mode,'RAM_WARN','514 enters RAM_WARN on alternating cycle');
 for(let i=0;i<80&&u514.t16.mode!=='RAM_RETREAT';i++)tick(0.025);
 assert.equal(u514.t16.mode,'RAM_RETREAT','514 enters slow natural RAM_RETREAT on hit');
 assert.equal(s.player.hp,3,'514 heavy ram deals 2 damage');
 assert.ok(s.player.stunRemaining>=1.9,'514 heavy ram applies 2.0s stun');
 assert.ok(Math.abs(u514.rotation-(-Math.PI/2))<0.1,'514 backs away naturally while facing forward');
 for(let i=0;i<160&&u514.t16.mode!=='IDLE';i++)tick(0.04);
 assert.equal(u514.t16.mode,'IDLE');
 assert.ok(u514.x>=g.CONFIG.ENEMY_MIN_X+70,'514 finishes slow retreat inside right-third');

 // 4c. 514 Heavy Forward Ram — Miss Path (exits left edge -> RAM_OFFSCREEN -> RAM_RETURN from right edge)
 s.lasers=[];s.enemyBullets=[];
 s.player.invulnTimer=0;s.player.stunRemaining=0;s.player.hp=5;
 s.player.x=260;s.player.y=120;
 u514.x=u514.homeX;u514.y=500;
 u514.t16.cycleCount=1;u514.t16.mode='IDLE';u514.t16.timer=0.01;
 tick(0.05);
 assert.equal(u514.t16.mode,'RAM_WARN');
 u514.t16.dashY=500;
 let sawRamOffscreen=false,sawRamReturn=false;
 for(let i=0;i<140&&u514.t16.mode!=='IDLE';i++){
  s.player.y=120;
  tick(0.03);
  if(u514.t16.mode==='RAM_OFFSCREEN')sawRamOffscreen=true;
  if(u514.t16.mode==='RAM_RETURN'){sawRamReturn=true;g.renderGame();}
 }
 assert.ok(sawRamOffscreen,'514 miss exits past left edge into RAM_OFFSCREEN');
 assert.ok(sawRamReturn,'514 miss wraps to right edge and glides back via RAM_RETURN');
 assert.equal(u514.t16.mode,'IDLE');
 s.player.invulnTimer=999;

 // 5. 509 -> 932 open hold (1.0s) -> colossal energy orb (distinct sheet, slow, 2 dmg) + average twin Orange lasers
 s.enemyBullets=[];s.lasers=[];
 u514.t16.timer=99;u376.t16.timer=99;
 u509.t16.cycleCount=0;u509.t16.mode='IDLE';u509.t16.timer=0.01;
 tick(0.05);
 assert.equal(u509.t16.mode,'CANNON_PRE_CHARGE');
 tick(0.75);
 assert.ok(['CANNON_OPENING','CANNON_OPEN_HOLD'].includes(u509.t16.mode),'509 animates opening toward 932');
 for(let i=0;i<10&&u509.t16.mode!=='CANNON_OPEN_HOLD';i++)tick(0.05);
 assert.equal(u509.t16.mode,'CANNON_OPEN_HOLD');
 tick(0.88);
 assert.equal(s.enemyBullets.filter(b=>b.t16BulletKind==='509').length,0,'still holding right before 1.0s elapses');
 tick(0.20);
 const orb509=s.enemyBullets.find(b=>b.t16BulletKind==='509');
 assert.ok(orb509,'fires 509->932 energy orb after 1.0s open hold');
 assert.equal(orb509.sheetPath,'bullets/Enemy_Tier16_509_MegaOrb_Sheet.png');
 assert.equal(orb509.damage,2,'mega orb deals 2 damage');
 assert.ok(orb509.scale>=3.4&&Math.hypot(orb509.vx,orb509.vy)<300,'mega orb is large & slower');

 s.lasers=[];
 u509.t16.cycleCount=1;u509.t16.mode='IDLE';u509.t16.timer=0.01;
 tick(0.65);
 const lasers509=s.lasers.filter(l=>l.kind==='TIER16_509_LASER');
 assert.equal(lasers509.length,2,'509 fires twin Orange lasers');
 assert.ok(lasers509.every(l=>l.color==='Orange'&&!l.smallLaser&&g.getLaserStageThicknessPx(l,3)===24),`509 lasers use average standard size (${lasers509.map(l=>g.getLaserStageThicknessPx(l,3))})`);

 // 5b. True physical bullet dodging using real hitbox geometry (zero popups/ghosting/fake i-frames)
 s.lasers=[];s.enemyBullets=[];s.afterimages=[];s.floatingTexts=[];
 s.player.fireCooldown=99;
 for(const m of [u376,u509,u514]){
  const peers=[u376,u514,u509].filter(p=>p!==m);
  peers.forEach((p,idx)=>{p.t16.mode='IDLE';p.t16.timer=99;p.x=1140;p.y=idx===0?118:602;p.vx=0;p.vy=0;p.moveTargetX=1140;p.moveTargetY=p.y;p.moveRetargetTimer=99;});
  m.t16.mode='IDLE';m.t16.timer=99;m.t16.evading=false;m.t16.evadeDir=0;m.t16.evadeDirTimer=0;
  m.x=1040;m.y=360;m.vx=0;m.vy=0;m.moveTargetX=1040;m.moveTargetY=360;m.moveRetargetTimer=99;
  const hpBefore=m.hp;
  s.playerBullets=[
   {x:670,y:360,prevX:660,prevY:360,vx:790,vy:0,radius:4.5,damage:100,age:0,piercing:false,path:'bullets/Colors/Cyan/Needle.png',size:[9,3],scale:3,hitTargets:new Set()}
  ];
  for(let k=0;k<14;k++){
   tick(0.05);
   g.renderGame();
  }
  const dy=Math.abs(m.y-360);
  assert.equal(m.hp,hpBefore,`Trio ${m.t16.variant} physically dodges centered incoming bullet cleanly`);
  assert.ok(dy>=55,`Trio ${m.t16.variant} clears its own hitbox half-height (${dy.toFixed(1)}px)`);
  assert.ok(m.x>=g.CONFIG.ENEMY_MIN_X+70&&m.x<=g.CONFIG.CANVAS_WIDTH-70,`Trio ${m.t16.variant} stays within right-third`);
 }
 assert.ok(!s.floatingTexts.some(t=>t.text==='EVADE'),'zero gimmicky EVADE floating text');
 assert.ok(!s.afterimages.some(a=>a.tintColor==='#66f0ff'),'zero gimmicky cyan evasion afterimages');

 // Zero fake i-frames: point-blank / un-dodgeable close shot still hits normally
 u514.t16.mode='IDLE';u514.t16.timer=99;u514.x=1140;u514.y=118;u514.vx=0;u514.vy=0;u514.moveTargetX=1140;u514.moveTargetY=118;u514.moveRetargetTimer=99;
 u509.t16.mode='IDLE';u509.t16.timer=99;u509.x=1140;u509.y=602;u509.vx=0;u509.vy=0;u509.moveTargetX=1140;u509.moveTargetY=602;u509.moveRetargetTimer=99;
 u376.t16.mode='IDLE';u376.t16.timer=99;u376.t16.evading=false;u376.t16.evadeDir=0;u376.t16.evadeDirTimer=0;
 u376.x=1040;u376.y=360;u376.vx=0;u376.vy=0;u376.moveTargetX=1040;u376.moveTargetY=360;u376.moveRetargetTimer=99;
 const hpPreHit=u376.hp;
 s.playerBullets=[{x:u376.x-16,y:u376.y,prevX:u376.x-28,prevY:u376.y,vx:860,vy:0,radius:14,damage:150,age:0,piercing:false,path:'bullets/Player_Bullet_01.png',size:[8,8],scale:2,hitTargets:new Set()}];
 tick(0.04);
 assert.equal(u376.hp,hpPreHit-150,'close shot hits normally (no fake i-frames)');

 // Physical skill laser avoidance
 s.playerBullets=[];
 u509.t16.mode='IDLE';u509.t16.timer=99;u509.x=1140;u509.y=118;u509.vx=0;u509.vy=0;u509.moveTargetY=118;u509.moveRetargetTimer=99;
 u376.t16.mode='IDLE';u376.t16.timer=99;u376.x=1140;u376.y=602;u376.vx=0;u376.vy=0;u376.moveTargetY=602;u376.moveRetargetTimer=99;
 u514.x=1060;u514.y=s.player.y;u514.vx=0;u514.vy=0;u514.moveTargetX=1060;u514.moveTargetY=s.player.y;u514.moveRetargetTimer=99;
 u514.t16.evadeDir=0;u514.t16.evadeDirTimer=0;
 s.player.skills.laser.remaining=2.0;s.player.skills.laser.pendingTicks=0;
 for(let k=0;k<13;k++)tick(0.05);
 assert.ok(Math.abs(u514.y-s.player.y)>=80,`Trio physically clears skill laser beam (${Math.abs(u514.y-s.player.y).toFixed(1)}px)`);
 s.player.skills.laser.remaining=0;s.player.skills.laser.pendingTicks=0;s.playerBullets=[];
 for(const m of [u514,u509,u376]){m.t16.evading=false;m.hp=m.maxHp;}

 // 6. Defeat all 3 Trio bosses in Stage 16 Wave -> transitions into Astro Detainer (BOSS phase) -> defeat Detainer -> Juggernaut Mech
 g.damageTier16TrioMember(s.boss,u514,4800);
 g.renderGame();
 g.damageTier16TrioMember(s.boss,u514,4800);
 g.damageTier16TrioMember(s.boss,u509,7200);
 assert.equal(s.boss.t16Stage,'TRIO');
 assert.equal(s.phase,'WAVE');
 g.damageTier16TrioMember(s.boss,u376,8400);
 assert.equal(s.phase,'BOSS','defeating Trio advances to BOSS phase');
 assert.equal(s.boss.t16Stage,'DETAINER','Stage 16 transitions Trio -> Astro Detainer Boss');
 assert.equal(g.CONFIG.TIER16_DETAINER_HP,15000,'TIER16_DETAINER_HP=15000');
 assert.equal(s.boss.hp,15000,'Detainer starts at 15000 HP');

 // Verify all 7 compiled Detainer PNGs exist with expected dimensions & transparent background corners
 for(const [rel,ew,eh,tPts] of [
  ['assets/bosses/Tier_16/Detainer_Body.png',25,27,[[0,0],[24,0],[0,26],[24,26]]],
  ['assets/bosses/Tier_16/Detainer_Arm_Shoulder.png',9,11,[[0,0],[0,10],[8,10]]],
  ['assets/bosses/Tier_16/Detainer_Arm_Upper.png',21,8,[[0,0],[0,7],[20,0]]],
  ['assets/bosses/Tier_16/Detainer_Arm_Boom.png',18,8,[[0,0],[17,0],[0,7],[17,7]]],
  ['assets/bosses/Tier_16/Detainer_Arm_Hub.png',9,4,[[8,0],[8,3]]],
  ['assets/bosses/Tier_16/Detainer_Claw_Top.png',13,10,[[0,0],[12,9]]],
  ['assets/bosses/Tier_16/Detainer_Claw_Bottom.png',13,10,[[12,0],[0,9],[12,9]]]
 ]){
  const dr=decodeRgba(rel);
  assert.equal(dr.w,ew,`${rel} width=${ew}`);
  assert.equal(dr.h,eh,`${rel} height=${eh}`);
  for(const [tx,ty] of tPts){
   assert.equal(dr.out[(ty*ew+tx)*4+3],0,`${rel} (${tx},${ty}) transparent`);
  }
 }

 s.boss.entering=false;s.boss.x=s.boss.homeX;s.boss.y=s.boss.homeY;
 const detPoseRest=g.computeTier16DetainerPose(s.boss);
 assert.ok(detPoseRest&&detPoseRest.arms.L.shoulder.y>s.boss.y&&detPoseRest.arms.R.shoulder.y<s.boss.y,'Detainer arms mount symmetrically at bottom (L) and top (R) shoulder sockets');
 assert.ok(Math.abs(detPoseRest.arms.L.shoulder.x-s.boss.x)<=10&&Math.abs(detPoseRest.arms.R.shoulder.x-s.boss.x)<=10,'Detainer shoulder sockets sit at center of chassis rather than rear');
 assert.ok(detPoseRest.clawDist>100,'Detainer resting arms stay separated');
 assert.equal(g.checkTier16DetainerCatch(s.boss,s.boss.x-200,s.boss.y,s.boss.x,s.boss.y,8),null,'Detainer never absorbs while arms are separated in IDLE');
 assert.ok(detPoseRest.arms.L.topEmitter&&detPoseRest.arms.R.botEmitter,'Detainer hinged claws expose orange plasma emitters');
 g.renderGame();

 // 6a-1. Detainer ABSORB_STANCE (converges BOTH arms to center -> catches player shot with 0 HP dmg) -> ABSORB_THROW (hurls ONE huge fastball orb); 0 absorbed = 0 bullets fired
 const det=s.boss.t16Detainer;
 det.state='ABSORB_STANCE';det.timer=0.85;det.absorbedShots=0;det.absorbedPower=0;
 for(let k=0;k<8;k++)tick(0.05);
 const catchPose=g.computeTier16DetainerPose(s.boss);
 assert.ok(det.arms.L.clawOpen>0.9&&det.arms.R.clawOpen>0.9,'ABSORB_STANCE opens both claws wide');
 assert.ok(catchPose.clawDist<=78,`ABSORB_STANCE converges both claws into center vortex (dist=${catchPose.clawDist.toFixed(1)})`);
 const catchMid=catchPose.absorbCenter;
 const detHpPreCatch=s.boss.hp;
 s.playerBullets=[{
  x:catchMid.x-6,y:catchMid.y,prevX:catchMid.x-28,prevY:catchMid.y,
  vx:800,vy:0,radius:6,damage:400,age:0,piercing:false,path:'bullets/Player_Bullet_01.png',size:[8,8],scale:2,hitTargets:new Set()
 }];
 tick(0.02);
 assert.equal(s.boss.hp,detHpPreCatch,'Detainer converged center containment field catches player shot with 0 HP damage');
 assert.ok(det.absorbedShots>=1,'Detainer records absorbed projectile energy');
 g.renderGame();
 s.enemyBullets=[];
 for(let k=0;k<18&&det.state==='ABSORB_STANCE';k++)tick(0.05);
 assert.equal(det.state,'ABSORB_WINDUP','Detainer grips orb in one hand and coils waist before pitching');
 assert.equal(s.enemyBullets.length,0,'absorbed orb stays gripped inside one claw during windup');
 for(let k=0;k<7&&det.state==='ABSORB_WINDUP';k++)tick(0.04);
 g.renderGame();
 assert.ok(Math.abs(det.bodyTwist)>0.25,`ABSORB_WINDUP coils torso waist strongly (twist=${det.bodyTwist.toFixed(2)})`);
 assert.ok(det.arms[det.throwArm].clawOpen<0.72,'ABSORB_WINDUP grips sphere tightly inside single throwing claw');
 for(let k=0;k<8&&det.state==='ABSORB_WINDUP';k++)tick(0.04);
 assert.equal(det.state,'ABSORB_THROW','Detainer whips waist forward into one-handed fastball throw');
 for(let k=0;k<6&&s.enemyBullets.length===0;k++)tick(0.04);
 assert.equal(s.enemyBullets.length,1,'ABSORB_THROW releases ONE giant compressed energy sphere cleanly from throwing arm');
 const hurled=s.enemyBullets[0];
 assert.equal(hurled.t16BulletKind,'detainer_throw');
 assert.equal(hurled.damage,1,'ABSORB_THROW orb deals 1 damage');
 assert.ok(Math.hypot(hurled.vx,hurled.vy)>=750,'ABSORB_THROW fastball exceeds 750 px/s');
 assert.ok(hurled.collision.radius>=20&&hurled.scale>=2.4,'ABSORB_THROW orb is huge and menacing');
 const preHitHp=s.player.hp,preExCount=s.explosions.length,prevPx=s.player.x,prevPy=s.player.y;
 s.player.invulnTimer=0;s.player.x=hurled.x;s.player.y=hurled.y;
 tick(0.02);
 assert.equal(s.player.hp,preHitHp-1,'ABSORB_THROW orb hit deals exactly 1 HP damage');
 assert.ok(s.explosions.length>preExCount&&s.explosions[s.explosions.length-1].radius>=64,'ABSORB_THROW orb triggers fiery impact explosion on player hit');
 g.renderGame();
 s.player.hp=preHitHp;s.player.invulnTimer=1e6;s.player.x=prevPx;s.player.y=prevPy;s.explosions=[];
 for(let k=0;k<12&&det.state==='ABSORB_THROW';k++)tick(0.05);

 // Verify 0 absorbed shots -> Detainer fires ZERO bullets
 s.enemyBullets=[];det.state='ABSORB_STANCE';det.timer=0.35;det.absorbedShots=0;det.absorbedPower=0;
 for(let k=0;k<10&&det.state==='ABSORB_STANCE';k++)tick(0.05);
 assert.equal(s.enemyBullets.length,0,'Detainer never fires unprovoked bullets when 0 player shots were absorbed');

 // 6a-2. Reactive One-Hand Player Skill Laser Absorption -> Heals HP -> Slow Angled Waist-Twisting Counter-Laser
 s.lasers=[];det.state='IDLE';det.timer=1.5;det.laserCatchCooldown=0;
 s.boss.hp=10000;
 s.player.y=s.boss.y;
 s.player.skills.laser.cooldown=0;
 assert.equal(g.usePlayerSkill('laser'),true,'player activates E skill laser');
 tick(0.06);
 assert.equal(det.state,'LASER_ABSORB','Detainer reacts and raises one hand into LASER_ABSORB');
 const hpPreLaser=s.boss.hp;
 for(let k=0;k<12;k++)tick(0.05);
 g.renderGame();
 assert.ok(s.boss.hp>hpPreLaser,`Detainer absorbs cyan player laser to heal HP (${hpPreLaser} -> ${s.boss.hp})`);
 s.player.skills.laser.remaining=0.05;
 for(let k=0;k<12&&det.state==='LASER_ABSORB';k++)tick(0.05);
 assert.equal(det.state,'LASER_COUNTER','Detainer unleashes overcharged counter-laser after absorbing');
 const counterBeam=s.lasers.find(l=>l.kind==='TIER16_DETAINER_BEAM'&&l.isDetainerCounter);
 assert.ok(counterBeam&&counterBeam.color==='Cyan'&&counterBeam.scale>=2.5&&counterBeam.damage===1,'LASER_COUNTER fires enhanced overcharged 1-DMG Cyan counter-laser');
 const angle0=counterBeam.angle,twist0=det.bodyTwist;
 assert.ok(Math.abs(angle0-Math.PI)>0.20,`LASER_COUNTER starts angled off straight ahead (off=${(angle0-Math.PI).toFixed(2)} rad)`);
 for(let k=0;k<44;k++)tick(0.05);
 const angle1=counterBeam.angle,twist1=det.bodyTwist;
 assert.ok(Math.abs(angle1-angle0)>0.25,`LASER_COUNTER carves slowly across an angle (${angle0.toFixed(2)} -> ${angle1.toFixed(2)})`);
 assert.ok(Math.abs(twist1-twist0)>0.25,`LASER_COUNTER rotates Detainer torso/waist actively during sweep (twist ${twist0.toFixed(2)} -> ${twist1.toFixed(2)})`);
 g.renderGame();
 s.lasers=[];s.player.skills.laser.remaining=0;s.player.skills.laser.cooldown=0;det.laserCatchCooldown=0;

 // 6a-3. Main Attack: Multi-Pass High-Speed Astro Warp Rush (slot=0)
 det.state='IDLE';det.timer=0.02;det.cycle=0;
 tick(0.05);
 assert.equal(det.state,'WARP_OUT','Main attack begins with Astro Warp Rush');
 assert.equal(det.nextStateAfterWarp,'RUSH_WARN');
 for(let k=0;k<10&&det.state==='WARP_OUT';k++)tick(0.04);
 assert.equal(det.state,'RUSH_WARN','displays Astro Rush lane telegraph');
 for(let k=0;k<15&&det.state==='RUSH_WARN';k++)tick(0.04);
 assert.equal(det.state,'RUSH_DASH','rockets into high-speed RUSH_DASH');
 assert.equal(s.boss.exemptFromRightThird,true);
 g.renderGame();
 for(let k=0;k<90&&det.state!=='IDLE';k++)tick(0.04);
 assert.equal(det.state,'IDLE','Multi-pass Astro Warp Rush warps cleanly back to IDLE');
 assert.equal(s.boss.exemptFromRightThird,false);

 // 6a-4. Energy Blade Thrust (STAB_WINDUP -> STAB_THRUST) & Energy Blade Slash (SWIPE_WINDUP -> SWIPE_ARC)
 det.state='STAB_WINDUP';det.timer=0.36;det.activeArm='L';det.stabAim=Math.PI;
 for(let k=0;k<6&&det.state==='STAB_WINDUP';k++)tick(0.04);
 assert.ok(det.arms.L.clawOpen<0.15,'STAB_WINDUP clamps striking claw tightly around Energy Blade');
 assert.ok(det.arms.L.bladeAlpha>0.7,'STAB_WINDUP ignites blazing Astro Energy Blade');
 for(let k=0;k<8&&det.state==='STAB_WINDUP';k++)tick(0.04);
 assert.equal(det.state,'STAB_THRUST','enters telescopic Energy Blade thrust');
 let maxBoomExt=0,sawBladeReach=false;
 for(let k=0;k<6&&det.state==='STAB_THRUST';k++){
  tick(0.04);
  maxBoomExt=Math.max(maxBoomExt,det.arms.L.boomExt);
  const stPose=g.computeTier16DetainerPose(s.boss);
  if(stPose&&Math.hypot(stPose.arms.L.bladeTip.x-stPose.arms.L.centerTip.x,stPose.arms.L.bladeTip.y-stPose.arms.L.centerTip.y)>65)sawBladeReach=true;
  if(k===3)g.renderGame();
 }
 assert.ok(maxBoomExt>0.75,`STAB_THRUST telescopes boom strongly (${maxBoomExt.toFixed(2)})`);
 assert.ok(sawBladeReach,'Energy Blade extends well ahead of claw tip during thrust');

 // Energy Blade Slash via cycle slot=4
 s.lasers=[];det.state='IDLE';det.timer=0.02;det.cycle=4;s.boss.x=s.boss.homeX;s.boss.y=s.boss.homeY;
 tick(0.05);
 assert.equal(det.state,'WARP_OUT','Detainer initiates Astro blade slash');
 for(let k=0;k<12&&det.state==='WARP_OUT';k++)tick(0.04);
 assert.equal(det.state,'SWIPE_WINDUP');
 for(let k=0;k<12&&det.state==='SWIPE_WINDUP';k++)tick(0.04);
 assert.equal(det.state,'SWIPE_ARC','executes sweeping Energy Blade arc');
 tick(0.08);
 assert.ok(det.slashTrail.length>=1,'SWIPE_ARC generates blade slash motion ribbon');
 for(let k=0;k<35&&det.state!=='IDLE';k++)tick(0.04);
 assert.equal(det.state,'IDLE','Detainer Astro-warps cleanly back to IDLE after Blade Slash');

 // 6a-5. Fluid & Dynamic Twin CLAW_BEAM (arm joints + chassis weave dynamically while locked to centerTip)
 s.lasers=[];det.state='IDLE';det.timer=0.02;det.cycle=5;
 tick(0.05);
 assert.equal(det.state,'CLAW_BEAM');
 const detBeams=s.lasers.filter(l=>l.kind==='TIER16_DETAINER_BEAM');
 assert.equal(detBeams.length,2,'Detainer fires twin orange beams from left & right claw tips');
 assert.ok(detBeams.every(b=>b.damage===1),'Detainer claw beams deal 1 damage');
 const beamPose0=g.computeTier16DetainerPose(s.boss);
 const y0=s.boss.y,ang0=detBeams[0].angle,sh0=det.arms.L.sh;
 let maxDAng=0,maxDSh=0,maxDY=0,maxBeamOff=0;
 for(let k=0;k<38;k++){
  tick(0.05);
  maxDAng=Math.max(maxDAng,Math.abs(detBeams[0].angle-ang0));
  maxDSh=Math.max(maxDSh,Math.abs(det.arms.L.sh-sh0));
  maxDY=Math.max(maxDY,Math.abs(s.boss.y-y0));
  for(const b of detBeams)maxBeamOff=Math.max(maxBeamOff,Math.abs(Math.atan2(Math.sin(b.angle-Math.PI),Math.cos(b.angle-Math.PI))));
 }
 const beamPose1=g.computeTier16DetainerPose(s.boss);
 assert.ok(Math.hypot(detBeams[0].ox-beamPose1.arms.L.centerTip.x,detBeams[0].oy-beamPose1.arms.L.centerTip.y)<3.0,'left Detainer beam stays locked to dynamic left claw tip');
 assert.ok(Math.hypot(detBeams[1].ox-beamPose1.arms.R.centerTip.x,detBeams[1].oy-beamPose1.arms.R.centerTip.y)<3.0,'right Detainer beam stays locked to dynamic right claw tip');
 assert.ok(maxBeamOff<=0.62,`Detainer claw beam sweep stays dodgeably bounded within +-0.62 rad (max=${maxBeamOff.toFixed(2)})`);
 assert.ok(maxDAng>0.14&&maxDSh>0.08&&maxDY>15,`CLAW_BEAM dynamically weaves body & articulates arm angles (dAng=${maxDAng.toFixed(2)}, dSh=${maxDSh.toFixed(2)}, dY=${maxDY.toFixed(1)})`);
 g.renderGame();
 s.lasers=[];s.boss.x=s.boss.homeX;s.boss.y=s.boss.homeY;det.state='IDLE';

 // Defeat Detainer -> advances cleanly into Astro Juggernaut Mech
 s.boss.hp=100;det.warpHidden=false;
 s.playerBullets=[{
  x:s.boss.x,y:s.boss.y,prevX:s.boss.x-25,prevY:s.boss.y,
  vx:800,vy:0,radius:14,damage:200,age:0,piercing:false,path:'bullets/Player_Bullet_01.png',size:[8,8],scale:2,hitTargets:new Set()
 }];
 tick(0.02);
 assert.equal(s.boss.t16Stage,'MECH','defeating Detainer transitions to Astro Juggernaut Mech Boss');
 assert.equal(g.CONFIG.TIER16_MECH_HP,18000,'TIER16_MECH_HP raised to 18000');
 assert.equal(s.boss.hp,18000,'Juggernaut Mech starts at 18000 HP');

 // 6b. Articulated Mech Boss: Phase 1 (Shield + Compact Red Nuke + Elbow Recoil + Smash/Dash) & Phase 2 (<=30% HP Berserk: Irregular Punch, 3-Spin Claw Combo, Frequent Blitz)
 s.boss.entering=false;s.boss.x=s.boss.homeX;s.boss.y=s.boss.homeY;
 assert.equal(s.boss.t16Mech.cannonAttached,true,'3-prong cannon is mounted by default in Phase 1');
 assert.equal(s.boss.t16Mech.berserk,false,'Mech starts non-berserk');
 const mechPoseRest=g.computeTier16MechPose(s.boss);
 assert.ok(mechPoseRest&&mechPoseRest.ls.y>s.boss.y,'left shield/punch shoulder sits on screen bottom');
 assert.ok(mechPoseRest.rs.y<s.boss.y,'right cannon/claw shoulder sits on screen top');
 g.renderGame();

 // Deploy vertical left-arm forearm shield with slight guard bodyTwist and localized impact VFX (no sprite flash)
 s.boss.t16Mech.p1State='SHIELD';s.boss.t16Mech.shieldState='RAISE';s.boss.t16Mech.shieldTimer=0.05;s.boss.t16Mech.cannonState='IDLE';
 s.player.fireCooldown=99;s.playerBullets=[];
 for(let k=0;k<14;k++)tick(0.05);
 assert.equal(s.boss.t16Mech.shieldState,'ACTIVE');
 assert.equal(s.boss.t16Mech.shieldOpen,true,'left forearm activates shield emitter');
 assert.ok(s.boss.t16Mech.shieldExpand>=0.9,'left shield expands fully');
 assert.ok(Math.abs(s.boss.t16Mech.lEl-Math.PI/2)<0.25,'left forearm stands vertically while guarding');
 assert.ok(s.boss.t16Mech.bodyTwist>0.1,'torso holds slight angled guard twist');
 const shPose=g.computeTier16MechPose(s.boss);
 s.playerBullets=[{
  x:shPose.shield.x-8,y:shPose.shield.y,prevX:shPose.shield.x-28,prevY:shPose.shield.y,
  vx:800,vy:0,radius:6,damage:500,age:0,piercing:true,path:'bullets/Player_Bullet_01.png',size:[8,8],scale:2,hitTargets:new Set()
 }];
 tick(0.02);
 assert.equal(s.boss.hp,18000,'vertical left-arm shield blocks player shots cleanly (even piercing)');
 assert.ok((s.boss.t16Mech.shieldImpacts?.length||0)>0,'shield records localized block impact VFX');
 g.renderGame();

 // Stow shield and charge/fire full-forward twisted right-arm compact red cannon orb -> colossal explosion ONLY + elbow-bent recoil
 s.boss.t16Mech.p1State='CANNON';s.boss.t16Mech.shieldState='STOWED';s.boss.t16Mech.shieldOpen=false;s.boss.t16Mech.shieldExpand=0;
 s.boss.t16Mech.cannonState='AIM';s.boss.t16Mech.cannonTimer=0.04;
 tick(0.10);
 assert.equal(s.boss.t16Mech.cannonState,'CHARGE','right cannon arm enters CHARGE state');
 for(let k=0;k<14;k++)tick(0.05);
 const angDiff=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
 assert.ok(s.boss.t16Mech.bodyTwist<-0.25,`torso twists CCW forward while charging cannon (twist=${s.boss.t16Mech.bodyTwist.toFixed(2)})`);
 assert.ok(angDiff(s.boss.t16Mech.rSh,s.boss.t16Mech.cannonAimAngle)<0.22,'right upper arm extends straight forward toward aim');
 assert.ok(angDiff(s.boss.t16Mech.rEl,s.boss.t16Mech.cannonAimAngle)<0.22,'right cannon forearm extends straight forward toward aim');
 g.renderGame();
 s.enemyBullets=[];s.explosions=[];
 for(let k=0;k<48&&s.boss.t16Mech.cannonState==='CHARGE';k++)tick(0.05);
 assert.equal(s.boss.t16Mech.cannonState,'RECOIL','right cannon enters RECOIL after firing');
 for(let k=0;k<4;k++)tick(0.05);
 assert.ok(s.boss.t16Mech.recoilBodyX>4,'cannon fire pushes Mech smoothly backward');
 assert.ok(angDiff(s.boss.t16Mech.rSh,s.boss.t16Mech.rEl)>0.28,'recoil naturally bends right elbow back');
 const nuke=s.enemyBullets.find(b=>b.t16BulletKind==='mech_nuke');
 assert.ok(nuke,'fires mech_nuke compact cannon orb');
 const nukeSpd=Math.hypot(nuke.vx,nuke.vy);
 assert.ok(nukeSpd>80&&nukeSpd<=140,`mech_nuke speed is ultra slow (${nukeSpd.toFixed(1)}px/s)`);
 assert.ok(nuke.scale<=1.7&&nuke.collision.radius<=11,'mech_nuke bullet is surprisingly compact');
 assert.ok(nuke.blastRadius>=270,`mech_nuke blast covers >= 1/4 map (r=${nuke.blastRadius})`);
 assert.equal(nuke.sheetPath,'bullets/Enemy_Tier16_Mech_NukeOrb_Sheet.png');
 g.renderGame();
 nuke.travelDist=nuke.detonateDist+1;
 tick(0.02);
 const legBlast=s.explosions.find(ex=>ex.kind==='TIER16_LEGENDARY_NUKE');
 assert.ok(legBlast&&legBlast.radius>=270,'mech_nuke detonates into massive 1/4-map TIER16_LEGENDARY_NUKE');
 assert.equal(s.enemyBullets.length,0,'mech_nuke is explosion-only with zero shrapnel bullets');
 g.renderGame();

 // Verify Phase 1 Cannon-Arm Smash & Phase 1 Blitz Dash
 s.boss.t16Mech.p1State='SMASH_WINDUP';s.boss.t16Mech.p1Timer=0.04;tick(0.08);
 assert.equal(s.boss.t16Mech.p1State,'SMASH_LUNGE','Phase 1 executes Cannon-Arm Smash lunge');
 s.boss.t16Mech.p1State='DASH_WARN';s.boss.t16Mech.p1Timer=0.04;s.boss.t16Mech.dashDir=-1;s.boss.t16Mech.dashPassIdx=0;s.boss.t16Mech.dashTotalPasses=1;s.boss.t16Mech.dashY=362;
 tick(0.08);
 assert.equal(s.boss.t16Mech.p1State,'DASH_RUN','Phase 1 executes occasional Blitz Dash');
 s.boss.x=s.boss.homeX;s.boss.y=s.boss.homeY;s.boss.t16Mech.p1State='IDLE';s.boss.exemptFromRightThird=false;

 // Drop HP <= 30% -> Cannon detaches & Mech enters Cooldown-Gated Berserk Phase 2
 s.boss.hp=Math.floor(s.boss.maxHp*0.30);
 tick(0.05);
 assert.equal(s.boss.t16Mech.berserk,true,'<=30% HP triggers Mech Berserk phase');
 assert.equal(s.boss.t16Mech.cannonAttached,false,'<=30% HP detaches 3-prong cannon');
 assert.ok(s.boss.t16Mech.detachedCannon!==null,'detached cannon pod debris spawns');
 assert.equal(s.boss.t16Mech.shieldOpen,false,'shield turns off in Berserk phase');
 assert.equal(s.boss.exemptFromRightThird,true,'Berserk Mech is free to roam across entire arena');
 const centerBanners=s.floatingTexts.filter(ft=>Math.abs(ft.y-195)<4);
 assert.equal(centerBanners.length,1,'enterTier16MechBerserk clears stale y=195 banners leaving only one announcement');
 g.renderGame();

 // Verify Signature 3-Spin Combo: Punch Advance -> 3 full spins (6*PI) -> Right Claw Finisher ("삭!")
 s.boss.t16Mech.berserkState='COMBO_PUNCH_WINDUP';s.boss.t16Mech.berserkTimer=0.04;
 tick(0.06);
 assert.equal(s.boss.t16Mech.berserkState,'COMBO_PUNCH_DASH','3-Spin Combo starts with punch advance');
 for(let k=0;k<8&&s.boss.t16Mech.berserkState!=='COMBO_SPIN';k++)tick(0.05);
 assert.equal(s.boss.t16Mech.berserkState,'COMBO_SPIN');
 let maxSpinSeen=0,sawWideSpinArms=false;
 for(let k=0;k<24&&s.boss.t16Mech.berserkState==='COMBO_SPIN';k++){
  tick(0.05);
  maxSpinSeen=Math.max(maxSpinSeen,s.boss.t16Mech.spinAngle||0);
  if(Math.abs(s.boss.t16Mech.lSh)>0.85&&s.boss.t16Mech.afterimages.some(a=>a.ls&&a.rs))sawWideSpinArms=true;
  if(k%5===0)g.renderGame();
 }
 assert.ok(maxSpinSeen>=5.2*Math.PI,`3-Spin Combo revolves full 3 turns (${(maxSpinSeen/(2*Math.PI)).toFixed(2)} turns)`);
 assert.ok(sawWideSpinArms,'3-Spin Combo flings arms wide with full-Mech afterimages');
 assert.equal(s.boss.t16Mech.berserkState,'COMBO_CLAW_FINISH','3-Spin Combo finishes directly with Right Claw Finisher');

 // Verify Irregular Snap-Punch + Backstep, Frequent Ping-Pong Blitz, Claw Rake, and melee damage
 s.boss.x=420;s.boss.y=g.CONFIG.CANVAS_HEIGHT/2;
 s.boss.t16Mech.berserkState='STALK';s.boss.t16Mech.berserkTimer=0.05;s.boss.t16Mech.berserkCycle=0;
 s.boss.t16Mech.cds={punch:0,spinCombo:99,blitz:0,claw:0};
 s.player.x=260;s.player.y=g.CONFIG.CANVAS_HEIGHT/2;s.player.hp=s.player.maxHp;s.player.invulnTimer=0;s.debugInvincible=false;
 let minSeenX=s.boss.x,sawPunchBackstep=false,sawBlitz=false,sawClaw=false,sawMeleeDmg=false;
 const hpBeforeMelee=s.player.hp;
 for(let k=0;k<180;k++){
  tick(0.05);
  const bs=s.boss.t16Mech.berserkState;
  if(bs!=='BLITZ_EDGE_WARN'&&s.boss.x>=0)minSeenX=Math.min(minSeenX,s.boss.x);
  if(bs==='P2_PUNCH_BACKSTEP')sawPunchBackstep=true;
  if(bs.startsWith('BLITZ'))sawBlitz=true;
  if(bs==='CLAW_SLASH')sawClaw=true;
  if(s.player.hp<hpBeforeMelee){sawMeleeDmg=true;s.player.hp=s.player.maxHp;s.player.invulnTimer=0;}
  if(k%15===0)g.renderGame();
 }
 assert.ok(minSeenX<g.CONFIG.ENEMY_MIN_X,`Berserk Mech roams freely across left arena (${minSeenX.toFixed(0)} < ${g.CONFIG.ENEMY_MIN_X})`);
 assert.ok(sawBlitz,'Berserk Phase 2 triggers frequent Ping-Pong Blitz dashes');
 assert.ok(sawPunchBackstep,'Berserk Phase 2 executes Irregular Punch -> Backstep disengage');
 assert.ok(sawClaw,'Berserk Phase 2 executes cooldown-gated Right Claw Shred');
 assert.ok(sawMeleeDmg,'Berserk Mech melee attacks deal damage cleanly');

 // Verify kinematic polish: streamlined swept-wing BLITZ_RUN, chambered->straight P2_PUNCH_STRIKE + fistTrail, alternating forehand/backhand CLAW_SLASH + clawTrail
 s.boss.x=920;s.boss.y=362;s.boss.t16Mech.berserkState='BLITZ_WARN';s.boss.t16Mech.berserkTimer=0.04;s.boss.t16Mech.dashOriginX=920;s.boss.t16Mech.dashDir=-1;s.boss.t16Mech.dashY=362;s.boss.t16Mech.dashPassIdx=0;s.boss.t16Mech.dashTotalPasses=1;
 for(let k=0;k<8&&s.boss.t16Mech.berserkState!=='BLITZ_RUN';k++)tick(0.04);
 assert.equal(s.boss.t16Mech.berserkState,'BLITZ_RUN');
 assert.ok((s.boss.t16Mech.warpRings?.length||0)>0,'Juggernaut emits crimson Astro warp sonic ring on blitz launch');
 for(let k=0;k<4;k++)tick(0.04);
 assert.ok(s.boss.t16Mech.lSh<-1.5&&s.boss.t16Mech.rSh>-1.3,`BLITZ_RUN uses swept-back aerodynamic wings (lSh=${s.boss.t16Mech.lSh.toFixed(2)}, rSh=${s.boss.t16Mech.rSh.toFixed(2)})`);
 assert.ok(Math.abs(s.boss.t16Mech.bodyTwist)<0.25,'BLITZ_RUN holds stable non-jittering torso alignment');
 g.renderGame();

 // Verify Juggernaut Phase 2 BLITZ_EDGE_WARN -> BLITZ_RUN is cleanly dodgeable at base PLAYER_SPEED (350 px/s) after 0.25s reaction delay
 s.player.x=180;s.player.y=362;s.player.hp=s.player.maxHp;s.player.invulnTimer=0;s.debugInvincible=false;
 s.boss.x=-95;s.boss.y=362;s.boss.t16Mech.berserkState='BLITZ_EDGE_WARN';s.boss.t16Mech.berserkTimer=0.62;s.boss.t16Mech.dashDir=1;s.boss.t16Mech.dashY=362;s.boss.t16Mech.dashPassIdx=0;s.boss.t16Mech.dashTotalPasses=1;s.boss.t16Mech.dashHitPlayer=false;
 for(let k=0;k<5;k++)tick(0.05); // 0.25s human reaction pause
 for(let k=0;k<22&&['BLITZ_EDGE_WARN','BLITZ_RUN'].includes(s.boss.t16Mech.berserkState);k++){
  s.player.y+=g.CONFIG.PLAYER_SPEED*0.04;
  tick(0.04);
  if(k===6)g.renderGame();
 }
 assert.equal(s.player.hp,s.player.maxHp,'Juggernaut Phase 2 Blitz edge attack is cleanly dodgeable at base speed after 0.25s reaction delay');

 s.boss.x=440;s.boss.y=362;s.player.x=220;s.player.y=362;
 s.boss.t16Mech.berserkState='P2_PUNCH_WINDUP';s.boss.t16Mech.berserkTimer=0.20;s.boss.t16Mech.p2WindupMax=0.20;s.boss.t16Mech.fistTrail=[];s.boss.t16Mech.slashMarks=[];s.boss.t16Mech.shockwaves=[];
 for(let k=0;k<4&&s.boss.t16Mech.berserkState==='P2_PUNCH_WINDUP';k++)tick(0.04);
 const chamberLSh=s.boss.t16Mech.lSh;
 assert.ok(chamberLSh<-1.7,`P2_PUNCH_WINDUP chambers left arm back (lSh=${chamberLSh.toFixed(2)})`);
 for(let k=0;k<4&&s.boss.t16Mech.berserkState==='P2_PUNCH_WINDUP';k++)tick(0.04);
 assert.equal(s.boss.t16Mech.berserkState,'P2_PUNCH_STRIKE');
 let minAbsLSh=Infinity,minAbsLEl=Infinity,sawFistTrail=false,sawPunchCone=false,sawPunchShockwave=false;
 for(let k=0;k<7&&s.boss.t16Mech.berserkState==='P2_PUNCH_STRIKE';k++){
  tick(0.03);
  minAbsLSh=Math.min(minAbsLSh,Math.abs(s.boss.t16Mech.lSh));
  minAbsLEl=Math.min(minAbsLEl,Math.abs(s.boss.t16Mech.lEl));
  if((s.boss.t16Mech.fistTrail?.length||0)>0)sawFistTrail=true;
  if(s.boss.t16Mech.slashMarks.some(sm=>sm.kind==='PUNCH'))sawPunchCone=true;
  if((s.boss.t16Mech.shockwaves?.length||0)>0)sawPunchShockwave=true;
  if(k===3)g.renderGame();
 }
 assert.ok(minAbsLSh<0.35&&minAbsLEl<0.35,`P2_PUNCH_STRIKE snaps arm dead-straight forward (|lSh|=${minAbsLSh.toFixed(2)}, |lEl|=${minAbsLEl.toFixed(2)})`);
 assert.ok(sawFistTrail,'P2_PUNCH_STRIKE emits live fist motion ribbon trail');
 assert.ok(sawPunchCone,'P2_PUNCH_STRIKE triggers fist-anchored sonic shock cone');
 assert.ok(sawPunchShockwave,'Juggernaut melee impacts emit expanding crimson shockwaves');

 s.boss.x=390;s.boss.y=362;s.player.x=220;s.player.y=362;
 s.boss.t16Mech.berserkState='CLAW_WINDUP';s.boss.t16Mech.berserkTimer=0.08;s.boss.t16Mech.clawTrail=[];s.boss.t16Mech.slashMarks=[];
 for(let k=0;k<4&&s.boss.t16Mech.berserkState!=='CLAW_SLASH';k++)tick(0.04);
 assert.equal(s.boss.t16Mech.berserkState,'CLAW_SLASH');
 let minRSh=Infinity,maxRSh=-Infinity,sawClawTrail=false;
 const seenSweepDirs=new Set();
 for(let k=0;k<36&&s.boss.t16Mech.berserkState==='CLAW_SLASH';k++){
  tick(0.03);
  minRSh=Math.min(minRSh,s.boss.t16Mech.rSh);
  maxRSh=Math.max(maxRSh,s.boss.t16Mech.rSh);
  if((s.boss.t16Mech.clawTrail?.length||0)>0)sawClawTrail=true;
  for(const sm of s.boss.t16Mech.slashMarks)if(sm.kind==='CLAW')seenSweepDirs.add(sm.sweepDir);
  if(k%8===0)g.renderGame();
 }
 assert.ok(maxRSh-minRSh>1.5,`CLAW_SLASH sweeps broad front arc (delta=${(maxRSh-minRSh).toFixed(2)} rad)`);
 assert.ok(seenSweepDirs.has(-1)&&seenSweepDirs.has(1),'CLAW_SLASH executes alternating forehand (-1) and backhand (+1) sweeps');
 assert.ok(sawClawTrail,'CLAW_SLASH emits live claw-tip motion ribbon trail');

 // Defeat Mech -> advances into 670 Articulated Carrier with right-third restored
 s.boss.t16Mech.berserkState='STALK';s.boss.x=640;s.boss.y=362;s.boss.hp=100;
 s.playerBullets=[{
  x:s.boss.x,y:s.boss.y,prevX:s.boss.x-25,prevY:s.boss.y,
  vx:800,vy:0,radius:14,damage:200,age:0,piercing:false,path:'bullets/Player_Bullet_01.png',size:[8,8],scale:2,hitTargets:new Set()
 }];
 tick(0.02);
 assert.equal(s.boss.t16Stage,'CARRIER','defeating Mech advances to 670 Carrier');
 assert.equal(s.boss.exemptFromRightThird,false,'670 Carrier restores right-third boundary');
 assert.equal(s.boss.hp,24000,'670 Carrier HP doubled to 24000');

 // 7. 670 Articulated 3 independent front spotlight turrets + rotating twin-barrel Astro railgun upper head
 s.boss.entering=false;s.boss.x=s.boss.homeX;s.boss.y=s.boss.homeY;
 s.player.x=220;s.player.y=180;s.player.invulnTimer=999;s.player.hp=s.player.maxHp;
 s.boss.t16AttackCooldown=0.02;
 tick(0.1);
 const hugeBeams=s.lasers.filter(l=>l.kind==='TIER16_SPOTLIGHT');
 assert.equal(hugeBeams.length,3,'670 fires 3 independent front spotlight lasers');
 for(const l of hugeBeams){
  assert.ok(g.getLaserStageThicknessPx(l,3)>=45,`670 spotlight lasers must be huge (${g.getLaserStageThicknessPx(l,3)}px)`);
 }
 const initTurretAngles=[...s.boss.t16TurretAngles];
 const initHeadAngle=s.boss.t16HeadAngle;
 // Advance past charge + queued upper head twin-railgun volley (CHARGE -> LOCK_DANGER -> FIRE)
 let maxTurretSpread=0,sawHeadCharge=false,sawHeadLock=false,sawHeadFire=false,maxRailHeadDist=0,maxHeadDev=0;
 for(let i=0;i<44;i++){
  tick(0.05);
  maxTurretSpread=Math.max(maxTurretSpread,Math.max(...s.boss.t16TurretAngles)-Math.min(...s.boss.t16TurretAngles));
  maxHeadDev=Math.max(maxHeadDev,Math.abs(Math.atan2(Math.sin((s.boss.t16HeadAngle??Math.PI)-Math.PI),Math.cos((s.boss.t16HeadAngle??Math.PI)-Math.PI))));
  const hrg=s.boss.t16HeadRailgun;
  if(hrg){
   if(hrg.phase==='CHARGE'){sawHeadCharge=true;g.renderGame();}
   else if(hrg.phase==='LOCK_DANGER'){sawHeadLock=true;g.renderGame();}
   else if(hrg.phase==='FIRE'){sawHeadFire=true;maxRailHeadDist=Math.max(maxRailHeadDist,hrg.headDist||0);g.renderGame();}
  }
 }
 const uniqueTurretAngles=new Set(s.boss.t16TurretAngles.map(a=>a.toFixed(4)));
 assert.equal(uniqueTurretAngles.size,3,'670 3 front turrets aim & sweep independently');
 assert.ok(maxTurretSpread>0.65,`670 3 front turrets fan widely diagonally (maxSpread=${maxTurretSpread.toFixed(2)} rad)`);
 for(let i=0;i<3;i++){
  const tip=g.getTier16BossTurretTip(s.boss,i);
  const b=hugeBeams[i];
  assert.ok(Math.hypot(b.ox-tip.x,b.oy-tip.y)<1.5,`spotlight beam ${i} stays bolted to rotating turret tip`);
 }
 assert.ok(maxHeadDev>0.12,`670 upper head rotates toward player (${maxHeadDev.toFixed(2)} rad from PI, init=${initHeadAngle.toFixed(2)})`);
 assert.ok(sawHeadCharge&&sawHeadLock&&sawHeadFire,'670 upper head cycles CHARGE -> LOCK_DANGER -> FIRE as a twin-barrel Astro railgun');
 assert.ok(maxRailHeadDist>400,`670 upper twin railgun fires across arena (headDist=${maxRailHeadDist.toFixed(0)}px)`);
 assert.notEqual(s.boss.t16TurretAngles[0],initTurretAngles[0]);

 // Verify upper twin railgun deals 2 damage on axis hit
 s.lasers=[];s.boss.t16CarrierQueue=[];s.boss.t16HeadRailgunShotsLeft=0;
 s.player.x=520;s.player.y=s.boss.y;s.player.invulnTimer=0;s.player.hp=s.player.maxHp;s.debugInvincible=false;
 g.startTier16CarrierHeadSweep(s.boss,1,0.05,0.05,0.34,1);
 for(let i=0;i<16;i++)tick(0.05);
 assert.equal(s.player.hp,s.player.maxHp-2,'670 upper twin railgun deals 2 damage on hit');
 g.renderGame();

 // 7b. Carrier inertial entrance, overdrive wide-angle ADVANCE + FLYBY/SQUADRON + relativistic warp & retro-thrust retreat
 {
  const drRaw=decodeRgba('assets/enemies/Tier_16/Carrier_Drone.png');
  for(const [cx,cy] of [[0,0],[30,0],[0,31],[30,31]])assert.equal(drRaw.out[(cy*31+cx)*4+3],0,'Carrier_Drone corners transparent');
 }
 assert.equal(g.CONFIG.TIER16_CARRIER_DRONE_HP,300,'Carrier interceptor drone HP=300 (10 Stage-8 hits)');

 // Inertial deceleration entrance with visible prow retro-braking thrust
 s.escorts=[];s.enemyBullets=[];s.lasers=[];
 s.player.hp=s.player.maxHp;s.player.invulnTimer=999;s.mode='PLAYING';
 s.boss.entering=true;s.boss.x=g.CONFIG.CANVAS_WIDTH+240;s.boss.y=s.boss.homeY;s.boss.t16EntranceAge=0;s.boss.t16SternThrust=1.25;s.boss.t16RetroThrust=0;
 let maxEnterRetro=0;
 for(let k=0;k<80&&s.boss.entering;k++){
  tick(0.05);
  maxEnterRetro=Math.max(maxEnterRetro,s.boss.t16RetroThrust||0);
  if(k===15||k===35)g.renderGame();
 }
 assert.equal(s.boss.entering,false,'Carrier completes inertial braking entrance cleanly');
 assert.ok(Math.abs(s.boss.x-s.boss.homeX)<2,`Carrier settles cleanly at homeX (x=${s.boss.x.toFixed(1)}, homeX=${s.boss.homeX.toFixed(1)})`);
 assert.ok(maxEnterRetro>0.2,`Carrier fires forward prow retro-thrusters while braking on entrance (retro=${maxEnterRetro.toFixed(2)})`);

 // 10-hit kill test with 30-damage shots + 0.20s twin simultaneous straight-forward burst test
 s.escorts=[];s.enemyBullets=[];s.lasers=[];
 s.player.hp=s.player.maxHp;s.player.invulnTimer=999;s.mode='PLAYING';
 const testDrone=g.spawnTier16CarrierDrone(s.boss,-1,0);
 assert.ok(testDrone,'spawns Carrier interceptor drone');
 assert.equal(testDrone.hp,300);
 for(let k=0;k<7;k++)tick(0.05);
 assert.equal(testDrone.launchTimer,0,'drone finishes catapult launch cleanly');
 for(let h=0;h<9;h++){
  s.playerBullets=[{x:testDrone.x,y:testDrone.y,prevX:testDrone.x-24,prevY:testDrone.y,vx:800,vy:0,radius:14,damage:30,age:0,piercing:false,path:'bullets/Player_Bullet_01.png',size:[8,8],scale:2,hitTargets:new Set()}];
  tick(0.02);
 }
 assert.equal(testDrone.hp,30,'9 hits of 30-dmg Stage-8 wave leave 30 HP');
 assert.equal(s.escorts.filter(e=>e.kind==='TIER16_CARRIER_DRONE').length,1);
 s.playerBullets=[{x:testDrone.x,y:testDrone.y,prevX:testDrone.x-24,prevY:testDrone.y,vx:800,vy:0,radius:14,damage:30,age:0,piercing:false,path:'bullets/Player_Bullet_01.png',size:[8,8],scale:2,hitTargets:new Set()}];
 tick(0.02);
 assert.equal(s.escorts.filter(e=>e.kind==='TIER16_CARRIER_DRONE').length,0,'10th hit of 30-dmg Stage-8 wave destroys drone cleanly');

 // Verify 0.20s twin-simultaneous straight-forward burst cadence on active SQUADRON interceptor
 s.escorts=[];s.enemyBullets=[];
 const cadenceDrone=g.spawnTier16CarrierDrone(s.boss,1,0,{role:'SQUADRON'});
 cadenceDrone.entering=false;cadenceDrone.launchTimer=0;cadenceDrone.x=g.CONFIG.ENEMY_MIN_X+120;cadenceDrone.homeX=cadenceDrone.x;cadenceDrone.y=360;cadenceDrone.homeY=360;cadenceDrone.retargetTimer=99;cadenceDrone.fireCooldown=0.01;cadenceDrone.burstLeft=0;
 tick(0.05);
 assert.equal(s.enemyBullets.length,2,'SQUADRON drone fires 2 simultaneous side-cannon shots');
 assert.ok(s.enemyBullets.every(b=>b.vx<-450&&Math.abs(b.vy)<15&&b.scale<=1.2&&b.sheetPath==='bullets/Enemy_Tier16_376_Shot_Sheet.png'),'twin shots fly straight left as fast compact orange bolts');
 tick(0.10);
 assert.equal(s.enemyBullets.length,2,'no premature spam before 0.20s interval');
 tick(0.15);
 assert.equal(s.enemyBullets.length,4,'fires 2nd twin shot cleanly at 0.20s mark');

 // Verify periodic normal-combat FLYBY launch flies straight left WITHOUT shooting bullets and despawns off left edge
 s.escorts=[];s.enemyBullets=[];s.lasers=[];
 s.boss.t16CarrierMode='COMBAT';s.boss.t16MiniLaunchCooldown=0.05;s.boss.t16AttackCooldown=99;
 for(let k=0;k<22;k++)tick(0.05);
 const periodicDrones=s.escorts.filter(e=>e.kind==='TIER16_CARRIER_DRONE');
 assert.equal(periodicDrones.length,2,'Carrier periodically opens front hatches during normal combat to launch 2 FLYBY drones');
 assert.ok(periodicDrones.every(d=>d.droneRole==='FLYBY'),'periodic drones are straight-flying FLYBY role');
 assert.ok(s.boss.t16HatchOpen>0.35,'front steel hatches slide forward open during periodic launch');
 const firstFlybyX=periodicDrones[0].x;
 for(let k=0;k<12;k++)tick(0.05);
 assert.ok(periodicDrones[0].x<firstFlybyX-80,'FLYBY drone flies straight forward leftward');
 assert.equal(s.enemyBullets.length,0,'FLYBY interceptors do not shoot bullets while charging forward');
 for(let k=0;k<120&&s.escorts.some(e=>e.kind==='TIER16_CARRIER_DRONE');k++)tick(0.05);
 assert.equal(s.escorts.filter(e=>e.kind==='TIER16_CARRIER_DRONE').length,0,'FLYBY drones exit off left edge cleanly');
 assert.equal(s.enemyBullets.length,0,'zero bullets fired across entire FLYBY rush');
 g.renderGame();

 // Full Assault Sequence: Open-hatch FLYBY launch during slow laser ADVANCE -> OFFSCREEN_WAIT spawns 5 right-edge SQUADRON -> kill all 5 -> WARP
 s.escorts=[];s.enemyBullets=[];s.lasers=[];
 s.boss.x=s.boss.homeX;s.boss.y=s.boss.homeY;
 g.startTier16CarrierAssault(s.boss);
 assert.equal(s.boss.t16CarrierMode,'HATCH_LAUNCH');
 for(let k=0;k<20&&s.boss.t16CarrierMode==='HATCH_LAUNCH';k++){
  tick(0.05);
  if(k===10)g.renderGame();
 }
 assert.equal(s.boss.t16CarrierMode,'ADVANCE','Carrier transitions into ADVANCE with hatches opening and beams lighting up');
 const advStartX=s.boss.x;
 let sawOpenHatchInAdvance=false,sawFlybyDuringAdvance=false,maxAdvSpread=0,maxAdvStern=0;
 for(let k=0;k<60&&s.boss.t16CarrierMode==='ADVANCE';k++){
  tick(0.05);
  if(s.boss.t16HatchOpen>0.4)sawOpenHatchInAdvance=true;
  if(s.escorts.some(e=>e.kind==='TIER16_CARRIER_DRONE'&&e.droneRole==='FLYBY'))sawFlybyDuringAdvance=true;
  maxAdvStern=Math.max(maxAdvStern,s.boss.t16SternThrust||0);
  const advBeams=s.lasers.filter(l=>l.kind==='TIER16_SPOTLIGHT');
  if(advBeams.length>=2){
   const angs=advBeams.map(b=>b.angle);
   maxAdvSpread=Math.max(maxAdvSpread,Math.max(...angs)-Math.min(...angs));
  }
  if(k===20)g.renderGame();
 }
 assert.ok(sawOpenHatchInAdvance,'hatches remain open while launching during ADVANCE');
 assert.ok(sawFlybyDuringAdvance,'Carrier catapults FLYBY interceptors while advancing');
 assert.ok(maxAdvStern>1.1,`ADVANCE ramps stern overdrive plumes (thrust=${maxAdvStern.toFixed(2)})`);
 assert.ok(maxAdvSpread>0.55,`ADVANCE sweeps wide diagonal beams (spread=${maxAdvSpread.toFixed(2)} rad)`);
 assert.ok(s.boss.x<advStartX-120,'Carrier slowly advances leftward while keeping beams active');
 for(let k=0;k<180&&s.boss.t16CarrierMode==='ADVANCE';k++)tick(0.05);
 assert.equal(s.boss.t16CarrierMode,'OFFSCREEN_WAIT','Carrier disappears offscreen left cleanly after advance');
 assert.equal(s.lasers.filter(l=>l.kind==='TIER16_SPOTLIGHT'||l.kind==='TIER16_UPPER_LASER').length,0,'offscreen Carrier clears beams');
 assert.equal(g.canDamageBossWithPlayerAttack(s.boss),false,'offscreen Carrier is untargetable while waiting');

 const squadron=s.escorts.filter(e=>e.kind==='TIER16_CARRIER_DRONE'&&e.droneRole==='SQUADRON');
 assert.equal(squadron.length,5,'OFFSCREEN_WAIT spawns 5 SQUADRON interceptors from right enemy spawn side');
 assert.ok(squadron.every(d=>d.x>g.CONFIG.CANVAS_WIDTH),'SQUADRON interceptors spawn off right edge like normal enemies');
 for(let k=0;k<48;k++)tick(0.05);
 assert.ok(squadron.every(d=>!d.entering&&d.x>=g.CONFIG.ENEMY_MIN_X&&d.x<=g.CONFIG.CANVAS_WIDTH),'SQUADRON settles cleanly inside right-third');
 g.renderGame();

 // Killing 4 of 5 keeps Carrier waiting; killing 5th (all!) triggers player-targeted WARP_TELEGRAPH -> WARP_ARRIVE
 s.player.x=300;s.player.y=360;s.player.hp=s.player.maxHp;s.player.invulnTimer=0;s.debugInvincible=false;
 squadron.forEach((d, idx) => { d.x = 960 + (idx % 2) * 140; d.y = 130 + idx * 115; d.homeX = d.x; d.homeY = d.y; d.retargetTimer = 5; });
 for(let i=0;i<squadron.length;i++){
  const esc=squadron[i];
  esc.hp=10;
  s.playerBullets=[{x:esc.x,y:esc.y,prevX:esc.x-24,prevY:esc.y,vx:800,vy:0,radius:14,damage:50,age:0,piercing:false,path:'bullets/Player_Bullet_01.png',size:[8,8],scale:2,hitTargets:new Set()}];
  tick(0.02);
  if(i<4)assert.equal(s.boss.t16CarrierMode,'OFFSCREEN_WAIT',`killing ${i+1}/5 keeps Carrier offscreen until all 5 are cleared`);
 }
 tick(0.02);
 assert.equal(s.boss.t16CarrierMode,'WARP_TELEGRAPH','clearing all 5 squadron interceptors triggers player-targeted warp');
 assert.ok(Math.hypot(s.boss.t16WarpX-s.player.x,s.boss.t16WarpY-s.player.y)<80,'warp coordinates lock near player position');
 g.renderGame();
 // Wait until WARP_ARRIVE shockwave fires (2 dmg inside blast radius)
 s.enemyBullets=[];s.player.x=s.boss.t16WarpX+60;s.player.y=s.boss.t16WarpY;
 s.player.invulnTimer=0;s.player.hp=s.player.maxHp;
 const hpBeforeWarp=s.player.hp;
 for(let k=0;k<30&&s.boss.t16CarrierMode==='WARP_TELEGRAPH';k++)tick(0.05);
 assert.equal(s.boss.t16CarrierMode,'WARP_ARRIVE','Carrier snaps into arena at warp coordinates');
 tick(0.05);
 assert.ok(s.boss.t16WarpArriveAge<0.24,'WARP_ARRIVE tracks relativistic materialization window');
 assert.ok(s.boss.t16WarpShockwave!==null,'Carrier warp arrival emits expanding spatial shockwave');
 assert.equal(s.player.hp,hpBeforeWarp-2,'warp arrival shockwave deals 2 damage inside blast radius');
 g.renderGame();
 s.player.invulnTimer=999;s.player.hp=s.player.maxHp;
 let maxReturnRetro=0;
 for(let k=0;k<65&&s.boss.t16CarrierMode!=='COMBAT';k++){
  tick(0.05);
  if(s.boss.t16CarrierMode==='WARP_RETURN'){
   maxReturnRetro=Math.max(maxReturnRetro,s.boss.t16RetroThrust||0);
  }
  if(k===30)g.renderGame();
 }
 assert.ok(maxReturnRetro>0.35,`WARP_RETURN fires strong forward prow retro-thrusters (retro=${maxReturnRetro.toFixed(2)})`);
 assert.equal(s.boss.t16CarrierMode,'COMBAT','Carrier glides smoothly back to right-third COMBAT after warp');
 assert.equal(s.boss.exemptFromRightThird,false);
});

test('Overhaul regression checks: Stage 9 cap, null-safe player, clean banners, smooth entry', () => {
 g.jumpToTierWave(15);
 s.player.invulnTimer = 1e6;
 s.player.fireCooldown = 1e6;
 tick(20, 30);
 assert.ok(s.enemies.length >= 1 && s.enemies.length <= 8, `Stage 9 concurrent cap (got ${s.enemies.length})`);

 fresh();
 const prevPlayer = s.player;
 const elEnemy = g.spawnWaveEnemy(9, { enemyIdx: 3 });
 elEnemy.x = elEnemy.homeX;
 elEnemy.entering = false;
 s.boss = { id: 'err-null-test', tier: 12, errorNodeCooldown: 0 };
 s.player = null;
 assert.doesNotThrow(() => {
  g.fireElectricEnemyLaser(elEnemy);
  g.firePurpleCoreCurrent(elEnemy, false);
  g.createErrorNodes(s.boss);
 });
 s.player = prevPlayer;

 g.jumpToTierWave(1);
 s.player.invulnTimer = 1e6;
 s.player.fireCooldown = 1e6;
 s.floatingTexts = [];
 s.tierWaveElapsed = s.waveDuration - 0.02;
 g.updateGame(0.05);
 assert.equal(s.floatingTexts.some(t => /등장|출격/.test(t.text)), false, 'wave transition avoids noisy AI banners');

 g.startTierBoss(16, { mechBoss: true });
 s.boss.entering = false;
 s.boss.x = s.boss.homeX;
 g.enterTier16MechBerserk(s.boss);
 assert.equal(s.floatingTexts.some(t => t.text === 'OVERDRIVE' && Math.abs(t.y - 195) < 4), true, 'Mech overdrive keeps crisp label');

 fresh();
 const smoothEnemy = g.spawnWaveEnemy(1, { enemyIdx: 1 });
 smoothEnemy.x = smoothEnemy.homeX + 3;
 for (let k = 0; k < 20 && smoothEnemy.entering; k++) {
  const prevY = smoothEnemy.y;
  g.updateGame(1 / 60);
  assert.ok(Math.abs(smoothEnemy.y - prevY) < 4, `no vertical snap on entry (dy=${Math.abs(smoothEnemy.y - prevY)})`);
 }
 assert.equal(smoothEnemy.entering, false);
});

test('Mid-boss placement (post-Stage 6), shrunk escort lasers, and vacant final boss slot', () => {
 assert.equal(g.CONFIG.MID_BOSS_AFTER_STAGE, 6);
 assert.equal(g.CONFIG.FINAL_BOSS_VACANT, true);
 assert.equal(g.CONFIG.FINAL_SHADOW_HP, 1200);
 assert.equal(g.CONFIG.FINAL_REVEALED_HP, 3200);

 fresh();
 g.startShadowBoss();
 assert.equal(nodes.get('stage-label').textContent, 'MID BOSS (SHADOW)');
 g.startRevealedFinalBoss();
 assert.equal(nodes.get('stage-label').textContent, 'MID BOSS (TRUE FORM)');

 const esc = s.escorts[0];
 const escBeam = g.spawnEscortLaser(esc);
 assert.equal(escBeam.smallLaser, true);
 assert.equal(escBeam.scale, 1);
 assert.equal(escBeam.widthMultiplier, 0.75);
 assert.equal(g.getLaserStageThicknessPx(escBeam, 3), 9);

 fresh();
 g.startTierBoss(10);
 g.handleBossDefeated();
 assert.equal(s.mode, 'REWARD');
 g.applyRewardChoice('vitality');
 assert.equal(s.phase, 'FINAL_SHADOW');
 g.handleBossDefeated();
 assert.equal(s.phase, 'FINAL_REVEALED');
 g.handleBossDefeated();
 tick(1.0);
 assert.equal(s.phase, 'WAVE');
 assert.equal(s.currentTier, 6);

 fresh();
 g.startTierBoss(16, { mainBossOnly: true });
 g.handleBossDefeated();
 assert.equal(s.mode, 'REWARD');
 g.applyRewardChoice('vitality');
 assert.equal(s.mode, 'CLEAR');
});

console.log(`\n${results.length} scenario checks passed.`);
