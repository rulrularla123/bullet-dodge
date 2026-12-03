(() => {
  'use strict';

  // ============================================================================
  // 1. CONFIGURATION & CONSTANTS (V2 Updated)
  // ============================================================================
  const CONFIG = {
    CANVAS_WIDTH: 1284,   // 1284 / 3 = 428, 1284 * 2 / 3 = 856 (exact integer)
    CANVAS_HEIGHT: 724,   // Native height of Space_Unique background (724px)
    PLAYER_MAX_RIGHT_X: 920, // Player hull right edge; 80px wider than the previous 840px limit.
    ENEMY_MIN_X: 856,     // Math.ceil(1284 * 2 / 3) - rightmost 1/3 boundary

    // V2 Visibility & Scale Increase (3x ships & bullets, 2x lasers)
    SHIP_SCALE: 3,            // 3x base scale for player, regular enemies, tier bosses, escorts; meteors use METEOR_SCALE
    FINAL_BOSS_SCALE: 2.6,    // 70x50 Final Boss scaled to 182x130 so it fits comfortably inside 428px right-third
    BULLET_SCALE: 3,          // 3x scale: round 5×5 -> 15×15, needle 9×3 -> 27×9
    LASER_SCALE: 2,           // 2x scale for 32px-tall laser (Stage 1/2/3 visible thickness = 8/16/24px)
    HEART_SCALE: 4,           // 4x integer scale for 8x8 heart (32x32)
    FONT_SCALE: 4,            // 4x integer scale for 3x5 glyphs (12x20, advance 16)
    BOSS_BAR_SCALE: 4,        // 4x integer scale for 64x32 boss bars (256x128)

    BOSS_BAR_NATIVE_W: 64,
    BOSS_BAR_NATIVE_H: 32,
    BOSS_FILL_RECT: { x: 5, y: 16, width: 54, height: 2 },

    WAVE_DURATION: 60.0,      // Default 60s wave per tier
    TOTAL_TIERS: 15,

    PLAYER_MAX_HP: 5,
    PLAYER_SPEED: 350,
    PLAYER_FOCUS_SPEED: 170,
    PLAYER_INVULN_TIME: 1.25,
    PLAYER_BASE_HITBOX_RADIUS: 8.5, // Forgiving core hitbox inside 3x ship sprite

    ENEMY_BULLET_DAMAGE: 1,
    LASER_DAMAGE: 2,
    MISSILE_DAMAGE: 2,
    DASH_DAMAGE: 2,
    METEOR_DAMAGE: 2,
    METEOR_SCALE: 4.5, // Half the previous meteor scale of 9
    SUPPLY_DROP_CHANCE: 0.02,
    SUPPLY_HEAL_AMOUNT: 2,
    SUPPLY_COOLDOWN_REDUCTION: 70,
    ALLY_DRONE_SPAWN_COUNT: 2,
    ALLY_DRONE_MAX_COUNT: 6,
    ALLY_DRONE_DURATION: 30,
    WEAPON_AUTO_UPGRADE_EVERY: 2,
    MAX_WEAPON_LEVEL: 7,
    ERROR_ENEMY_HP: 1200,
    ERROR_CORRUPTION_DURATION: 8,
    ERROR_NODE_RESPAWN_DELAY: 40,
    ERROR_ENEMY_HP_OVERRIDES: {7:900,10:800}, // Original green-laser / EMP-core pattern IDs.
    SUPPLY_SCALE: 4,
    SUPPLY_SPEED: 180,

    METEOR_MIN_INTERVAL: 7.5,
    METEOR_MAX_INTERVAL: 14.0,
    METEOR_WARN_TIME: 0.90,

    TIER6_RECHARGE: 1.85,
    TIER6_MISSILE_SPEED: 875,
    TIER6_SUICIDE_RADII: [72, 88, 104, 120],
    TIER6_BOSS_BLAST_RADIUS: 112,
    TIER7_SUMMON_INTERVAL: 2.1,
    TIER7_SUMMON_LIMIT: 6,
    ENEMY_SMALL_LASER_LIMIT: 2,
    FINAL_VOLLEY_ACTIVE_TIME: 6,

    // Boss Phase 2 thresholds & tuning parameters (Tiers 5~9, 12~15)
    BOSS_PHASE2_THRESHOLDS: { 5: 0.30, 6: 0.40, 7: 0.10, 8: 0.20, 9: 0.50, 12: 0.50, 13: 0.50, 14: 0.50, 15: 0.50 },
    TIER15_SPRAY_DURATION: 4.8,
    TIER15_SPRAY_WARN: 0.72,
    TIER15_SPRAY_DAMAGE: 1,
    TIER15_SPRAY_MAX_DROPLETS: 145,
    TIER15_DRUM_DAMAGE: 1,
    TIER15_DRUM_BLAST_RADIUS: 92,
    TIER15_DRUM_POOL_RADIUS: 84,
    TIER15_DRUM_POOL_LIFE: 6.0,
    TIER15_DRUM_SPEED: 430,
    TIER15_DRUM_SPEED_P2: 490,
    TIER15_BOMB_SPEED: 540,
    TIER15_BOMB_SPEED_P2: 610,
    TIER15_POOL_RADIUS: 72,
    TIER15_POOL_LIFE: 5.5,
    TIER15_POOL_CAP: 5,
    TIER15_POOL_DAMAGE: 1,
    TIER15_GAS_BURST_DURATION: 1.95,
    TIER15_EXPOSURE_WAVE_HIT: 10,
    TIER15_EXPOSURE_BOSS_HIT: 10,
    TIER15_EXPOSURE_POOL_HIT: 10,
    TIER15_EXPOSURE_DRUM_HIT: 40,
    TIER15_EXPOSURE_P2_INTERVAL: 3.0,
    TIER15_EXPOSURE_P2_TICK: 2,
    TIER15_EXPOSURE_MAX: 100,
    TIER15_EXECUTION_DURATION: 1.45,
    TIER13_P3_DURATION: 45.0,
    GRAVITY_RAILGUN_DAMAGE: 3,
    MINI_RAILGUN_DAMAGE: 1,
    MAGNETIC_WAVE_SLOW_DURATION: 4.0,
    MAGNETIC_WAVE_SLOW_FACTOR: 0.45,
    TIER14_TIME_STOP_DURATION: 1.25,
    TIER14_REWIND_DURATION: 2.6,
    TIER14_REWIND_SECONDS: 5.0,
    TIER14_SWORD_DASH_SPEED_MINUTE: 1520,
    TIER14_SWORD_DASH_SPEED_HOUR: 1440,
    TIER14_SWORD_SLASH_REACH_MINUTE: 330,
    TIER14_SWORD_SLASH_REACH_HOUR: 255,
    TIER14_ZONE_RADIUS_BOSS: 155,
    TIER14_ZONE_RADIUS_MINION: 115,
    TIER14_P3_REVIVE_HP_MULT: 1.2,
    TIER14_P3_REVIVE_DURATION: 2.4,
    TIER14_P3_SECONDS_PER_HOUR: 7.0,
    TIER14_P3_EXECUTION_DURATION: 3.45,
    TIER14_SWORD_DAMAGE: 2,
    TIER5_DASH_SIDE_INTERVAL: 0.085,
    TIER5_DASH_SIDE_SPEED: 220,
    TIER5_P2_DASH_COUNT: 5,
    TIER5_P2_WARN_TIME: 0.80,
    TIER5_P2_DASH_SPEED: 1420,
    TIER5_P2_WAIT_TIME: 0.0,
    AWAKEN_REPEAT_COOLDOWN: 20.0,
    TIER6_P2_EXPLOSION_INTERVAL: 18.0,
    TIER6_P2_WARN_TIME: 1.15,
    TIER6_P2_BLAST_RADIUS: 96,
    TIER6_P2_SAFE_RADIUS: 68,
    TIER7_P2_STAGE1_TIME: 0.175,
    TIER7_P2_STAGE2_TIME: 0.10,
    TIER7_P2_STAGE3_TIME: 0.25,
    TIER7_P2_LASER_DAMAGE: 1,
    TIER8_P2_WAVE_COUNT: 6,
    TIER8_P2_WAVE_INTERVAL: 3.0,
    TIER8_P2_LANE_COUNT: 7,
    TIER8_P2_TOP_Y: 60,
    TIER8_P2_LANE_HEIGHT: 640 / 7,
    TIER8_P3_DURATION: 60.0,
    TIER8_P3_WHEEL_TIME: 10.0,
    TIER8_P3_MAX_DASHERS: 12,

    // Laser stage timings (in seconds)
    LASER_STAGE1_TIME: 0.65,
    LASER_STAGE2_TIME: 0.35,
    LASER_STAGE3_TIME: 0.80,

    BG_SCROLL_SPEED: 150,
    BG_TOTAL_WIDTH: 43440,
    BG_HEIGHT: 724,
    BG_FADE_STEPS: 16,
    BG_FADE_STEP_PX: 6,
    BG_NAVY_COLOR: '#030c21'
  };

  // ============================================================================
  // 2. BACKGROUND LAYOUT (from assets/backgrounds/Space_Unique/manifest.json)
  // ============================================================================
  // Keep established pattern/asset IDs stable while inserting Acid at Stage 9 (after Laser) and Electricity at Stage 11.
  const STAGE_ORDER=[1,2,3,4,5,10,6,7,15,11,9,8,12,13,14];
  function getStageNumber(patternTier) { return STAGE_ORDER.indexOf(patternTier)+1 || patternTier; }
  function getPatternTier(stageNumber) { return STAGE_ORDER[stageNumber-1] || 1; }

  const SPACE_UNIQUE_LAYOUT = [
    { kind: 'sector', file: 'Sector_01.png', width: 2172, sourceX: 0, index: 1, x: 0 },
    { kind: 'transition', file: 'Transition_3.png', width: 1448, sourceX: 510, units: 2, x: 2172 },
    { kind: 'sector', file: 'Sector_02_Fixed.png', width: 2172, sourceX: 0, index: 2, x: 3620 },
    { kind: 'transition', file: 'Transition_1.png', width: 724, sourceX: 300, units: 1, x: 5792 },
    { kind: 'sector', file: 'Sector_03.png', width: 2172, sourceX: 0, index: 3, x: 6516 },
    { kind: 'transition', file: 'Transition_3.png', width: 2172, sourceX: 0, units: 3, x: 8688 },
    { kind: 'sector', file: 'Sector_04.png', width: 2172, sourceX: 0, index: 4, x: 10860 },
    { kind: 'transition', file: 'Transition_2.png', width: 1448, sourceX: 630, units: 2, x: 13032 },
    { kind: 'sector', file: 'Sector_05_Fixed.png', width: 2172, sourceX: 0, index: 5, x: 14480 },
    { kind: 'transition', file: 'Transition_3.png', width: 2172, sourceX: 0, units: 3, x: 16652 },
    { kind: 'sector', file: 'Sector_06.png', width: 2172, sourceX: 0, index: 6, x: 18824 },
    { kind: 'transition', file: 'Transition_3.png', width: 724, sourceX: 486, units: 1, x: 20996 },
    { kind: 'sector', file: 'Sector_07_Fixed.png', width: 2172, sourceX: 0, index: 7, x: 21720 },
    { kind: 'transition', file: 'Transition_3.png', width: 1448, sourceX: 528, units: 2, x: 23892 },
    { kind: 'sector', file: 'Sector_08.png', width: 2172, sourceX: 0, index: 8, x: 25340 },
    { kind: 'transition', file: 'Transition_2.png', width: 724, sourceX: 138, units: 1, x: 27512 },
    { kind: 'sector', file: 'Sector_09.png', width: 2172, sourceX: 0, index: 9, x: 28236 },
    { kind: 'transition', file: 'Transition_3.png', width: 2172, sourceX: 0, units: 3, x: 30408 },
    { kind: 'sector', file: 'Sector_10_Fixed.png', width: 2172, sourceX: 0, index: 10, x: 32580 },
    { kind: 'transition', file: 'Transition_1.png', width: 724, sourceX: 330, units: 1, x: 34752 },
    { kind: 'sector', file: 'Sector_11_Fixed.png', width: 2172, sourceX: 0, index: 11, x: 35476 },
    { kind: 'transition', file: 'Transition_3.png', width: 1448, sourceX: 582, units: 2, x: 37648 },
    { kind: 'sector', file: 'Sector_12.png', width: 2172, sourceX: 0, index: 12, x: 39096 },
    { kind: 'transition', file: 'Transition_2.png', width: 2172, sourceX: 0, units: 3, x: 41268 }
  ];

  // ============================================================================
  // 3. VERIFIED SPRITE METADATA (Including Tier_04 Separated Body/Escorts & Tier_06 Wing Pods)
  // ============================================================================
  const ERROR_SOURCE_TIERS = [7,5,8,6,9,10];
  const SPRITE_SPECS = {
    'enemies/Tier_12/Enemy_01.png': {"size": [34, 40], "visibleBounds": [4, 2, 26, 31], "muzzles": [{"x": 16.5, "y": 2}, {"x": 9, "y": 10}, {"x": 25, "y": 10}]},
    'enemies/Tier_12/Enemy_02.png': {"size": [34, 40], "visibleBounds": [2, 10, 30, 25], "muzzles": [{"x": 17, "y": 10}]},
    'enemies/Tier_12/Enemy_03.png': {"size": [32, 40], "visibleBounds": [1, 1, 30, 39], "muzzles": [{"x": 13, "y": 1}, {"x": 19, "y": 1}]},
    'enemies/Tier_12/Enemy_04.png': {"size": [32, 40], "visibleBounds": [0, 9, 32, 26], "muzzles": [{"x": 16, "y": 9}, {"x": 9, "y": 11}, {"x": 23, "y": 11}]},
    'enemies/Tier_12/Enemy_05.png': {"size": [32, 40], "visibleBounds": [0, 6, 32, 26], "muzzles": [{"x": 10, "y": 6}, {"x": 22, "y": 6}]},
    'enemies/Tier_12/Enemy_06.png': {"size": [32, 32], "visibleBounds": [2, 2, 28, 26], "muzzles": [{"x": 16, "y": 16}]},
    'bosses/Tier_12/Boss.png': {size:[32,32],visibleBounds:[1,1,30,30],muzzles:[{x:16,y:1}]},
    // Tier 13 (Singularity / Black Hole / Neutron Star evolutionary forms + 10 random purple meteors)
    'enemies/Tier_13/Enemy_01.png': { size: [32, 48], visibleBounds: [4, 19, 24, 24], muzzles: [{ x: 16.0, y: 19 }] },
    'enemies/Tier_13/Enemy_02.png': { size: [32, 48], visibleBounds: [4, 15, 24, 30], muzzles: [{ x: 16.0, y: 15 }] },
    'enemies/Tier_13/Enemy_03.png': { size: [32, 48], visibleBounds: [3, 15, 26, 30], muzzles: [{ x: 16.0, y: 15 }] },
    'enemies/Tier_13/Enemy_04.png': { size: [32, 48], visibleBounds: [3, 8, 26, 37], muzzles: [{ x: 16.0, y: 14 }, { x: 11.0, y: 8 }, { x: 21.0, y: 8 }] },
    'bosses/Tier_13/Boss.png':     { size: [32, 48], visibleBounds: [2, 0, 28, 46], coreOffset: { x: 15.5, y: 26.5 }, muzzles: [{ x: 16.0, y: 5, kind: 'railgun-muzzle' }, { x: 11.5, y: 0, kind: 'left-prong' }, { x: 20.5, y: 0, kind: 'right-prong' }] },
    'bosses/Tier_13/Boss_Berserk.png': { size: [44, 56], visibleBounds: [1, 1, 42, 54], coreOffset: { x: 21.5, y: 30.5 }, muzzles: [{ x: 22.0, y: 4, kind: 'railgun-muzzle' }, { x: 14.0, y: 2, kind: 'left-prong' }, { x: 30.0, y: 2, kind: 'right-prong' }] },
    'effects/Singularity_BlackHole/Meteor_Purple_01.png': { size: [32, 32], visibleBounds: [11, 11, 10, 10], rockRadius: 4.4, muzzles: [] },
    'effects/Singularity_BlackHole/Meteor_Purple_02.png': { size: [32, 32], visibleBounds: [11, 11, 10, 10], rockRadius: 5.0, muzzles: [] },
    'effects/Singularity_BlackHole/Meteor_Purple_03.png': { size: [32, 32], visibleBounds: [10, 10, 12, 12], rockRadius: 5.6, muzzles: [] },
    'effects/Singularity_BlackHole/Meteor_Purple_04.png': { size: [32, 32], visibleBounds: [9, 9, 14, 14], rockRadius: 6.3, muzzles: [] },
    'effects/Singularity_BlackHole/Meteor_Purple_05.png': { size: [32, 32], visibleBounds: [9, 9, 14, 14], rockRadius: 7.0, muzzles: [] },
    'effects/Singularity_BlackHole/Meteor_Purple_06.png': { size: [32, 32], visibleBounds: [8, 8, 16, 16], rockRadius: 7.8, muzzles: [] },
    'effects/Singularity_BlackHole/Meteor_Purple_07.png': { size: [32, 32], visibleBounds: [7, 7, 18, 18], rockRadius: 8.6, muzzles: [] },
    'effects/Singularity_BlackHole/Meteor_Purple_08.png': { size: [32, 32], visibleBounds: [6, 6, 20, 20], rockRadius: 9.4, muzzles: [] },
    'effects/Singularity_BlackHole/Meteor_Purple_09.png': { size: [32, 32], visibleBounds: [5, 5, 22, 22], rockRadius: 10.3, muzzles: [] },
    'effects/Singularity_BlackHole/Meteor_Purple_10.png': { size: [32, 32], visibleBounds: [4, 4, 24, 24], rockRadius: 11.2, muzzles: [] },
    // Tier 14 (Chronos Time Boss evolutionary forms, interlocking clockwork boss & asymmetric twin swords)
    'enemies/Tier_14/Enemy_01.png': { size: [32, 48], visibleBounds: [10, 10, 12, 28], muzzles: [{ x: 16.0, y: 10 }] },
    'enemies/Tier_14/Enemy_02.png': { size: [32, 48], visibleBounds: [5, 10, 23, 28], muzzles: [{ x: 16.0, y: 10 }] },
    'enemies/Tier_14/Enemy_03.png': { size: [32, 48], visibleBounds: [5, 5, 23, 33], muzzles: [{ x: 16.0, y: 5 }] },
    'enemies/Tier_14/Enemy_04.png': { size: [32, 48], visibleBounds: [5, 5, 23, 39], muzzles: [{ x: 16.0, y: 5 }, { x: 11.0, y: 14 }, { x: 21.0, y: 14 }] },
    'bosses/Tier_14/Boss.png':       { size: [32, 48], visibleBounds: [2, 5, 28, 39], coreOffset: { x: 16.0, y: 26.0 }, muzzles: [{ x: 16.0, y: 5, kind: 'crown-tip' }, { x: 5.5, y: 17, kind: 'left-bracket' }, { x: 26.5, y: 17, kind: 'right-bracket' }] },
    'bosses/Tier_14/Sword.png':      { size: [32, 48], visibleBounds: [9, 2, 13, 42], coreOffset: { x: 15.5, y: 29.0 }, muzzles: [{ x: 15.5, y: 2, kind: 'sword-tip' }] },
    'bosses/Tier_14/Sword_Short.png': { size: [32, 48], visibleBounds: [9, 10, 13, 34], coreOffset: { x: 15.5, y: 29.0 }, muzzles: [{ x: 15.5, y: 10, kind: 'sword-tip' }] },
    // Tier 15 (Acid Bio-Chemical Boss at Displayed Stage 9: twin oscillating side cannons + compressed barrel + core)
    'enemies/Tier_15/Enemy_01.png': { size: [32, 48], visibleBounds: [9, 15, 14, 18], coreOffset: { x: 16.0, y: 29.0 }, muzzles: [{ x: 16.0, y: 15.0 }] },
    'enemies/Tier_15/Enemy_02.png': { size: [32, 48], visibleBounds: [5, 15, 22, 20], coreOffset: { x: 16.0, y: 29.0 }, muzzles: [{ x: 16.0, y: 15.0 }, { x: 8.0, y: 17.0 }, { x: 24.0, y: 17.0 }] },
    'enemies/Tier_15/Enemy_03.png': { size: [32, 48], visibleBounds: [5, 11, 22, 29], coreOffset: { x: 16.0, y: 29.0 }, muzzles: [{ x: 9.5, y: 11.0 }, { x: 22.5, y: 11.0 }, { x: 16.0, y: 15.0 }] },
    'enemies/Tier_15/Enemy_04.png': { size: [32, 48], visibleBounds: [5, 11, 22, 29], coreOffset: { x: 16.0, y: 29.0 }, muzzles: [{ x: 9.5, y: 11.0 }, { x: 22.5, y: 11.0 }, { x: 16.0, y: 29.0 }] },
    'bosses/Tier_15/Boss.png':       { size: [40, 48], visibleBounds: [1, 3, 38, 42], coreOffset: { x: 20.0, y: 29.0 }, muzzles: [{ x: 26.5, y: 10.0, kind: 'acid-cannon-upper' }, { x: 13.5, y: 10.0, kind: 'acid-cannon-lower' }, { x: 20.0, y: 29.0, kind: 'acid-core' }, { x: 20.0, y: 3.0, kind: 'acid-main-barrel' }] },
    'player/주인공.png': {
      size: [32, 32],
      visibleBounds: [6, 6, 20, 18],
      muzzles: [{ x: 16.0, y: 6, kind: 'nose-muzzle' }]
    },
    'extras/Single_Sprite.png': {
      size: [32, 32],
      visibleBounds: [11, 11, 11, 11],
      muzzles: []
    },
    // Electric tier: native-up ships, rotated left in the game.
    'enemies/Tier_09/Enemy_01.png': {size:[32,32],visibleBounds:[10,7,12,21],muzzles:[{x:16,y:7}]},
    'enemies/Tier_09/Enemy_02.png': {size:[32,32],visibleBounds:[6,7,20,21],muzzles:[{x:16,y:7}]},
    'enemies/Tier_09/Enemy_03.png': {size:[32,32],visibleBounds:[0,7,32,21],muzzles:[{x:10,y:7},{x:22,y:7}]},
    'enemies/Tier_09/Enemy_04.png': {size:[32,32],visibleBounds:[0,2,32,26],muzzles:[{x:10,y:2},{x:22,y:2}]},
    'bosses/Tier_09/Boss.png': {size:[32,32],visibleBounds:[1,1,30,31],muzzles:[{x:25,y:7},{x:16,y:1},{x:7,y:7}],laserMuzzles:[{x:28,y:24},{x:4,y:24}]},
    'enemies/Tier_10/Enemy_01.png': {size:[32,32],visibleBounds:[6,9,20,14],muzzles:[{x:16,y:16}]},
    'enemies/Tier_10/Enemy_02.png': {size:[32,32],visibleBounds:[2,9,28,14],muzzles:[{x:16,y:16}]},
    'enemies/Tier_10/Enemy_03.png': {size:[32,32],visibleBounds:[2,9,28,19],muzzles:[{x:16,y:16}]},
    'enemies/Tier_10/Enemy_04.png': {size:[32,32],visibleBounds:[2,2,28,26],muzzles:[{x:16,y:16}]},
    'bosses/Tier_10/Boss.png': {size:[32,32],visibleBounds:[1,1,30,30],muzzles:[{x:16,y:16}]},
    // Tier 01
    'enemies/Tier_01/Enemy_01.png': { size: [32, 32], visibleBounds: [12, 10, 8, 11], muzzles: [{ x: 16.0, y: 10 }] },
    'enemies/Tier_01/Enemy_02.png': { size: [32, 32], visibleBounds: [12, 8, 8, 15], muzzles: [{ x: 16.0, y: 8 }] },
    'enemies/Tier_01/Enemy_03.png': { size: [32, 32], visibleBounds: [12, 6, 8, 19], muzzles: [{ x: 16.0, y: 6 }] },
    'enemies/Tier_01/Enemy_04.png': { size: [32, 32], visibleBounds: [9, 6, 14, 20], muzzles: [{ x: 16.0, y: 6 }] },
    'bosses/Tier_01/Boss.png':     { size: [32, 32], visibleBounds: [6, 6, 20, 20], muzzles: [{ x: 16.0, y: 6 }] },
    // Tier 02
    'enemies/Tier_02/Enemy_01.png': { size: [32, 32], visibleBounds: [7, 7, 18, 17], muzzles: [{ x: 16.0, y: 7 }] },
    'enemies/Tier_02/Enemy_02.png': { size: [32, 32], visibleBounds: [7, 7, 18, 18], muzzles: [{ x: 16.0, y: 7 }] },
    'enemies/Tier_02/Enemy_03.png': { size: [32, 32], visibleBounds: [6, 6, 20, 19], muzzles: [{ x: 16.0, y: 6 }] },
    'enemies/Tier_02/Enemy_04.png': { size: [32, 32], visibleBounds: [4, 6, 24, 19], muzzles: [{ x: 16.0, y: 6 }, { x: 6.0, y: 11 }, { x: 26.0, y: 11 }] },
    'bosses/Tier_02/Boss.png':     { size: [32, 32], visibleBounds: [4, 6, 24, 21], muzzles: [{ x: 16.0, y: 6 }, { x: 6.0, y: 11 }, { x: 26.0, y: 11 }] },
    // Tier 03
    'enemies/Tier_03/Enemy_01.png': { size: [32, 32], visibleBounds: [6, 7, 20, 19], muzzles: [{ x: 16.0, y: 7 }] },
    'enemies/Tier_03/Enemy_02.png': { size: [32, 32], visibleBounds: [5, 7, 22, 22], muzzles: [{ x: 16.0, y: 7 }] },
    'enemies/Tier_03/Enemy_03.png': { size: [32, 32], visibleBounds: [5, 6, 22, 24], muzzles: [{ x: 16.0, y: 6 }] },
    'enemies/Tier_03/Enemy_04.png': { size: [32, 32], visibleBounds: [3, 5, 26, 24], muzzles: [{ x: 16.0, y: 5 }] },
    'bosses/Tier_03/Boss.png':     { size: [32, 32], visibleBounds: [2, 5, 28, 25], muzzles: [{ x: 16.0, y: 5 }, { x: 12.0, y: 9 }, { x: 20.0, y: 9 }] },
    // Tier 04 (Includes separated Boss_Body.png and Escort_01/02.png)
    'enemies/Tier_04/Enemy_01.png': { size: [32, 32], visibleBounds: [6, 5, 20, 22], muzzles: [{ x: 16.0, y: 5 }] },
    'enemies/Tier_04/Enemy_02.png': { size: [32, 32], visibleBounds: [2, 4, 28, 23], muzzles: [{ x: 16.0, y: 4 }] },
    'enemies/Tier_04/Enemy_03.png': { size: [32, 32], visibleBounds: [2, 4, 28, 24], muzzles: [{ x: 16.0, y: 4 }] },
    'enemies/Tier_04/Enemy_04.png': { size: [32, 32], visibleBounds: [2, 4, 28, 24], muzzles: [{ x: 16.0, y: 4 }, { x: 6.5, y: 11 }, { x: 25.5, y: 11 }] },
    'bosses/Tier_04/Boss.png':     { size: [32, 32], visibleBounds: [1, 4, 30, 27], muzzles: [{ x: 16.0, y: 4 }, { x: 6.5, y: 10 }, { x: 25.5, y: 10 }] },
    'bosses/Tier_04/Boss_Body.png': { size: [32, 32], visibleBounds: [1, 4, 30, 24], muzzles: [{ x: 16.0, y: 4 }, { x: 6.5, y: 10 }, { x: 25.5, y: 10 }] },
    'bosses/Tier_04/Escorts/Escort_01.png': { size: [16, 16], visibleBounds: [3, 4, 9, 8],   muzzles: [{ x: 7.0, y: 4, kind: 'escort-nose' }] },
    'bosses/Tier_04/Escorts/Escort_02.png': { size: [16, 16], visibleBounds: [3, 4, 9, 8],   muzzles: [{ x: 7.0, y: 4, kind: 'escort-nose' }] },
    // Tier 05
    'enemies/Tier_05/Enemy_01.png': { size: [32, 32], visibleBounds: [5, 5, 22, 22], muzzles: [{ x: 16.0, y: 5 }] },
    'enemies/Tier_05/Enemy_02.png': { size: [32, 32], visibleBounds: [5, 8, 22, 19], muzzles: [{ x: 16.0, y: 8 }] },
    'enemies/Tier_05/Enemy_03.png': { size: [32, 32], visibleBounds: [1, 8, 30, 19], muzzles: [{ x: 11.5, y: 8 }, { x: 16.0, y: 8 }, { x: 20.5, y: 8 }] },
    'enemies/Tier_05/Enemy_04.png': { size: [32, 32], visibleBounds: [1, 7, 30, 24], muzzles: [{ x: 16.0, y: 7 }] },
    'bosses/Tier_05/Boss.png':     { size: [32, 32], visibleBounds: [1, 6, 30, 26], muzzles: [{ x: 11.0, y: 6 }, { x: 16.0, y: 7 }, { x: 21.0, y: 6 }] },
    // Tier 06 (Boss muzzles specifically on wing missile attachments, NOT center nose!)
    'enemies/Tier_06/Enemy_01.png': { size: [32, 32], visibleBounds: [0, 7, 32, 22], muzzles: [{ x: 16.0, y: 7 }] },
    'enemies/Tier_06/Enemy_02.png': { size: [32, 32], visibleBounds: [0, 7, 32, 24], muzzles: [{ x: 16.0, y: 7 }] },
    'enemies/Tier_06/Enemy_03.png': { size: [32, 32], visibleBounds: [1, 7, 30, 24], muzzles: [{ x: 16.0, y: 7 }] },
    'enemies/Tier_06/Enemy_04.png': { size: [32, 32], visibleBounds: [0, 5, 32, 26], muzzles: [{ x: 16.0, y: 5 }, { x: 9.0, y: 7 }, { x: 23.0, y: 7 }] },
    'bosses/Tier_06/Boss.png': {
      size: [32, 32],
      visibleBounds: [0, 3, 32, 29],
      muzzles: [
        { x: 8.5,  y: 5, kind: 'wing-missile-left-inner' },
        { x: 22.5, y: 5, kind: 'wing-missile-right-inner' },
        { x: 2.0,  y: 8, kind: 'wing-missile-left-outer' },
        { x: 29.5, y: 8, kind: 'wing-missile-right-outer' }
      ]
    },
    // Tier 07
    'enemies/Tier_07/Enemy_01.png': { size: [34, 40], visibleBounds: [12, 6, 10, 27], muzzles: [{ x: 17.0, y: 6 }] },
    'enemies/Tier_07/Enemy_02.png': { size: [34, 40], visibleBounds: [6, 6, 22, 27], muzzles: [{ x: 17.0, y: 6 }, { x: 9.0, y: 10 }, { x: 25.0, y: 10 }] },
    'enemies/Tier_07/Enemy_03.png': { size: [34, 40], visibleBounds: [6, 5, 22, 28], muzzles: [{ x: 16.5, y: 5 }, { x: 9.0, y: 10 }, { x: 25.0, y: 10 }] },
    'enemies/Tier_07/Enemy_04.png': { size: [34, 40], visibleBounds: [5, 2, 24, 31], muzzles: [{ x: 16.5, y: 2 }, { x: 9.0, y: 10 }, { x: 25.0, y: 10 }] },
    'bosses/Tier_07/Boss.png':     { size: [34, 40], visibleBounds: [0, 3, 34, 33], muzzles: [{ x: 16.5, y: 3, kind: 'laser-nose' }, { x: 11.5, y: 8 }, { x: 22.5, y: 8 }] },
    // Tier 08 (Boss central laser emitter at center channel x=16, y=10)
    'enemies/Tier_08/Enemy_01.png': { size: [32, 40], visibleBounds: [3, 11, 26, 25], muzzles: [{ x: 16.0, y: 11 }] },
    'enemies/Tier_08/Enemy_02.png': { size: [32, 40], visibleBounds: [3, 11, 26, 25], muzzles: [{ x: 16.0, y: 11 }] },
    'enemies/Tier_08/Enemy_03.png': { size: [32, 40], visibleBounds: [2, 6, 28, 34], muzzles: [{ x: 11.5, y: 6 }, { x: 20.5, y: 6 }] },
    'enemies/Tier_08/Enemy_04.png': { size: [32, 40], visibleBounds: [2, 1, 28, 39], muzzles: [{ x: 13.0, y: 1 }, { x: 19.0, y: 1 }] },
    'bosses/Tier_08/Boss.png': {
      size: [32, 40],
      visibleBounds: [0, 1, 32, 39],
      muzzles: [
        { x: 16.0, y: 10, kind: 'center-laser-core' },
        { x: 11.5, y: 1,  kind: 'left-prong' },
        { x: 20.5, y: 1,  kind: 'right-prong' }
      ]
    },
    // Final Boss - Shadow (single sprite with static baked-in silhouettes)
    'bosses/Final_Boss/Final_Boss_Shadow.png': {
      size: [70, 50],
      visibleBounds: [2, 0, 66, 50],
      muzzles: [
        { x: 26.0, y: 12, kind: 'body-left-main' },
        { x: 35.0, y: 14, kind: 'body-center' },
        { x: 44.0, y: 12, kind: 'body-right-main' }
      ]
    },
    // Final Boss - Revealed Body (without baked-in escorts)
    'bosses/Final_Boss/Final_Boss_Revealed_Body.png': {
      size: [70, 50],
      visibleBounds: [4, 12, 62, 38],
      // Native up-facing coordinates, matched to the four user-supplied port close-ups.
      // Use the left-facing barrel lips, not the green rear exhausts of the outer pods.
      // Half-pixel X values center each ray on its native pixel column.
      muzzles: [
        { x: 59.5, y: 29.0, kind: 'upper-outer-port' },
        { x: 43.5, y: 12.0, kind: 'upper-front-port' },
        { x: 26.5, y: 12.0, kind: 'lower-front-port' },
        { x: 10.5, y: 29.0, kind: 'lower-outer-port' }
      ]
    },
    // Final Boss - 4 Independent Invulnerable Escort Minions
    'bosses/Final_Boss/Escorts/Final_Minion_01.png': { size: [16, 16], visibleBounds: [3, 2, 10, 12], muzzles: [{ x: 8.0, y: 2 }] },
    'bosses/Final_Boss/Escorts/Final_Minion_02.png': { size: [16, 16], visibleBounds: [3, 2, 10, 12], muzzles: [{ x: 8.0, y: 2 }] },
    'bosses/Final_Boss/Escorts/Final_Minion_03.png': { size: [16, 16], visibleBounds: [3, 2, 10, 12], muzzles: [{ x: 8.0, y: 2 }] },
    'bosses/Final_Boss/Escorts/Final_Minion_04.png': { size: [16, 16], visibleBounds: [3, 2, 10, 12], muzzles: [{ x: 8.0, y: 2 }] }
  };

  const BULLET_COLORS = ['Red', 'Orange', 'Yellow', 'Lime', 'Cyan', 'Blue', 'Violet', 'Pink'];
  const BULLET_SHAPES = {
    Orb:     { size: [5, 5],  collision: { type: 'circle', radius: 2.5 }, forward: 'radial' },
    Diamond: { size: [5, 5],  collision: { type: 'circle', radius: 2.5 }, forward: 'radial' },
    Needle:  { size: [9, 3], collision: { type: 'capsule', radius: 1.5, length: 6.0 }, forward: 'right' }
  };

  // Laser metadata matching assets/lasers/manifest.json
  const LASER_COLORS = ['Cyan', 'Blue', 'Red', 'Orange', 'Yellow', 'Lime', 'Violet', 'Pink'];
  const LASER_STAGES = {
    1: { stage: 1, thickness: 4,  active: false, visibleY: [14, 18] },
    2: { stage: 2, thickness: 8,  active: false, visibleY: [12, 20] },
    3: { stage: 3, thickness: 12, active: true,  visibleY: [10, 22] }
  };

  const TIER_PALETTES = {
    1: { primary: 'Red',    secondary: 'Orange', accent: 'Yellow' },
    2: { primary: 'Orange', secondary: 'Red',    accent: 'Pink'   },
    3: { primary: 'Cyan',   secondary: 'Blue',   accent: 'Lime'   },
    4: { primary: 'Blue',   secondary: 'Violet', accent: 'Cyan'   },
    5: { primary: 'Red',    secondary: 'Pink',   accent: 'Orange' },
    6: { primary: 'Orange', secondary: 'Yellow', accent: 'Red'    },
    7: { primary: 'Lime',   secondary: 'Yellow', accent: 'Cyan'   },
    8: { primary: 'Blue',   secondary: 'Cyan',   accent: 'Blue'   },
    9: { primary: 'Cyan', secondary: 'Blue', accent: 'Cyan' },
    13: { primary: 'Violet', secondary: 'Red', accent: 'Cyan' },
    14: { primary: 'Yellow', secondary: 'Cyan', accent: 'Red' },
    15: { primary: 'Lime', secondary: 'Yellow', accent: 'Lime' }
  };

  const BOSS_BAR_IDS = [
    'Tier_01', 'Tier_02', 'Tier_03', 'Tier_04',
    'Tier_05', 'Tier_06', 'Tier_07', 'Tier_08', 'Tier_09', 'Tier_10',
    'Final_Shadow', 'Final_Revealed', 'Chain_Boss', 'Tier_12', 'Tier_13', 'Tier_14', 'Tier_15'
  ];

  // Weapon descriptions for HUD & auto-evolution (Forms 1..8 -> weaponLevel 0..7)
  const WEAPON_LEVEL_DESCS = [
    '정면 단발 사격',
    '정면 평행 2연발 사격',
    '에너지 탄 정면 연사',
    '에너지 탄 + 상하 사선 2연발',
    '관통 파동 정면 연사',
    '관통 파동 + 상하 사선 2연발',
    '관통 파동 + 상하 에너지 탄',
    '관통 파동 3방향 일제 연사'
  ];

  // ============================================================================
  // 4. ASSET LOADER & CACHE
  // ============================================================================
  const assets = {
    images: new Map(),
    failedPaths: [],
    loadedCount: 0,
    totalCount: 0,
    ready: false
  };

  function loadImage(relPath) {
    if (assets.images.has(relPath)) {
      return Promise.resolve(assets.images.get(relPath));
    }
    assets.totalCount++;
    const fullUrl = encodeURI(`assets/${relPath}`);
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        assets.loadedCount++;
        assets.images.set(relPath, img);
        updateLoadingUI();
        resolve(img);
      };
      img.onerror = () => {
        assets.loadedCount++;
        assets.failedPaths.push(relPath);
        updateLoadingUI();
        resolve(null);
      };
      img.src = fullUrl;
    });
  }

  function updateLoadingUI() {
    const el = document.getElementById('loading-progress');
    if (el) {
      el.textContent = `${assets.loadedCount} / ${assets.totalCount}`;
    }
    const warnEl = document.getElementById('asset-warning');
    if (warnEl && assets.failedPaths.length > 0) {
      warnEl.textContent = `에셋 폴백 처리됨: ${assets.failedPaths.length}건`;
    }
  }

  async function preloadAllAssets() {
    const paths = new Set();

    // 1. Player & Meteor
    paths.add('player/주인공.png');
    paths.add('extras/Meteor_Outlined.png');
    paths.add('pickups/Space_Supply.png');
    paths.add('bullets/Player_Piercing_Crescent.png');
    paths.add('bullets/Player_Energy_Bolt_Sheet.png');
    paths.add('bullets/Player_Energy_Wave_Sheet.png');
    for(const file of ['Hands.png','Part1_Arm.png','Part2_Arm.png'])paths.add(`bosses/Tier_12/Hands/${file}`);

    // 2. UI Hearts & Font Glyphs
    paths.add('ui/player/Heart_Full.png');
    paths.add('ui/player/Heart_Empty.png');
    paths.add('ui/player/Heart_Hit.png');
    for (let d = 0; d <= 9; d++) paths.add(`ui/font/Glyph_${d}.png`);
    paths.add('ui/font/Glyph_Colon.png');
    paths.add('ui/font/Glyph_Times.png');

    // User-authored round and straight sprites, grouped by attack color.
    for (const color of BULLET_COLORS) {
      for (const shape of ['Orb', 'Needle']) {
        paths.add(`bullets/Colors/${color}/${shape}.png`);
      }
    }

    // 4. Lasers (8 colors x 3 stages x 4 components + Lasers_V2 6-frame animated sheets)
    for (const color of LASER_COLORS) {
      for (let st = 1; st <= 3; st++) {
        for (const part of ['Origin', 'Body', 'Tip', 'Full']) {
          paths.add(`lasers/${color}/Laser_${color}_Stage_0${st}_${part}.png`);
        }
      }
      for (const part of ['Beam', 'Muzzle', 'Charge']) {
        paths.add(`effects/Lasers_V2/${part}_${color}_Sheet.png`);
      }
    }

    // 5. Boss Bars (10 types x 4 layers)
    for (const id of BOSS_BAR_IDS) {
      paths.add(`ui/boss_bars/${id}_Full.png`);
      paths.add(`ui/boss_bars/${id}_Empty.png`);
      paths.add(`ui/boss_bars/${id}_Frame.png`);
      paths.add(`ui/boss_bars/${id}_Fill.png`);
    }

    // 6. Tier 1-8 Enemies & Bosses
    for (let t = 1; t <= 10; t++) {
      const tid = `Tier_${String(t).padStart(2,'0')}`;
      for (let e = 1; e <= 4; e++) {
        paths.add(`enemies/${tid}/Enemy_0${e}.png`);
      }
      paths.add(`bosses/${tid}/Boss.png`);
    }

    for(let i=1;i<=6;i++)paths.add(`enemies/Tier_12/Enemy_0${i}.png`);
    paths.add('bosses/Tier_12/Boss.png');

    for(let i=1;i<=4;i++)paths.add(`enemies/Tier_13/Enemy_0${i}.png`);
    paths.add('bosses/Tier_13/Boss.png');
    paths.add('bosses/Tier_13/Boss_Berserk.png');
    for(let i=1;i<=10;i++)paths.add(`effects/Singularity_BlackHole/Meteor_Purple_${String(i).padStart(2,'0')}.png`);
    for(const sheet of [
      'Micro_BlackHole_Sheet.png',
      'BlackHole_Spawn_Sheet.png',
      'BlackHole_Core_Vortex_Sheet.png',
      'Black_To_White_Morph_Sheet.png',
      'WhiteHole_Core_Burst_Sheet.png',
      'Neutron_Star_Core_Sheet.png',
      'Pulsar_Light_Beam_Sheet.png',
      'Gravity_Railgun_Charge_Sheet.png',
      'Gravity_Railgun_Beam_Sheet.png',
      'Magnetic_Wave_Beam_Sheet.png',
      'Void_Singularity_Orb_Sheet.png',
      'Warped_Crescent_Shot_Sheet.png',
      'WhiteHole_Repulse_Star_Sheet.png',
      'Gravity_Anchor_Node_Sheet.png',
      'Hawking_Spiral_Beam_Sheet.png'
    ]) {
      paths.add(`effects/Singularity_BlackHole/${sheet}`);
    }

    for(let i=1;i<=4;i++) {
      paths.add(`enemies/Tier_14/Enemy_0${i}.png`);
      paths.add(`enemies/Tier_14/Enemy_0${i}_Body_Back.png`);
      paths.add(`enemies/Tier_14/Enemy_0${i}_Body_Front.png`);
    }
    paths.add('bosses/Tier_14/Boss.png');
    paths.add('bosses/Tier_14/Boss_Body_Back.png');
    paths.add('bosses/Tier_14/Boss_Body_Front.png');
    paths.add('bosses/Tier_14/Sword.png');
    paths.add('bosses/Tier_14/Sword_Short.png');
    paths.add('bosses/Tier_14/Gear_Hollow_Crop.png');
    paths.add('bosses/Tier_14/Gear_Solid_Crop.png');
    paths.add('bosses/Tier_14/Gear_Mini_Crop.png');
    for(const sheet of [
      'Chrono_Gear_Bullet_Sheet.png',
      'Chrono_Hand_Needle_Sheet.png',
      'Rewind_Ghost_Orb_Sheet.png',
      'Time_Slow_Zone_Sheet.png',
      'Time_Haste_Zone_Sheet.png',
      'Time_Stop_Arrow_Sheet.png',
      'Echo_Afterimage_Bomb_Sheet.png',
      'Chrono_Seal_Crystal_Sheet.png'
    ]) {
      paths.add(`effects/Chronos_Time/${sheet}`);
    }

    for(let i=1;i<=4;i++) paths.add(`enemies/Tier_15/Enemy_0${i}.png`);
    paths.add('bosses/Tier_15/Boss.png');
    for (const fxSheet of [
      'Acid_Gas_Puff_Sheet.png',
      'Acid_Fireman_Cloud_Sheet.png',
      'Acid_Extinguisher_Core_Sheet.png',
      'Acid_Spray_Stream_Sheet.png',
      'Acid_Spray_Nozzle_Sheet.png',
      'Acid_Edge_Splash_Sheet.png',
      'Acid_Drum_Sheet.png',
      'Acid_Splash_Burst_Sheet.png',
      'Acid_Pool_Sheet.png'
    ]) {
      paths.add(`effects/Acid_Bio/${fxSheet}`);
    }
    for (const ordSheet of [
      'Wing_Missile_Sheet.png',
      'Missile_Explosion_Sheet.png',
      'Suicide_Blast_Sheet.png',
      'Ordnance_Reticle_Sheet.png'
    ]) {
      paths.add(`effects/Ordnance_V2/${ordSheet}`);
    }

    paths.add('effects/Electric_Laser/Electric_Laser_Blue_Spritesheet.png');
    paths.add('effects/Electric_Laser/Electric_Laser_Red_Spritesheet.png');
    paths.add('effects/Electric_Laser/Electric_Laser_Spritesheet.png');

    // 7. Tier 04 Separated Boss Body & 2 Escorts
    for (const part of ['Body_Gun','Body_Blade','Head_And_Saws','Blade']) paths.add(`bosses/Chain_Boss/Parts/${part}.png`);
    paths.add('bosses/Tier_04/Boss_Body.png');
    paths.add('bosses/Tier_04/Escorts/Escort_01.png');
    paths.add('bosses/Tier_04/Escorts/Escort_02.png');

    // 8. Final Boss (Shadow, Revealed_Body, and 4 independent escorts)
    paths.add('bosses/Final_Boss/Final_Boss_Shadow.png');
    paths.add('bosses/Final_Boss/Final_Boss_Revealed_Body.png');
    for (let m = 1; m <= 4; m++) {
      paths.add(`bosses/Final_Boss/Escorts/Final_Minion_0${m}.png`);
    }

    // 9. Space_Unique Background PNGs
    for (const item of SPACE_UNIQUE_LAYOUT) {
      paths.add(`backgrounds/Space_Unique/${item.file}`);
    }

    await Promise.all(Array.from(paths).map(loadImage));

    // Fallback to rendered/Part_XX.svg if any background PNG failed
    const fallbackPromises = [];
    SPACE_UNIQUE_LAYOUT.forEach((item, idx) => {
      const pngPath = `backgrounds/Space_Unique/${item.file}`;
      if (!assets.images.get(pngPath)) {
        const partNum = String(idx + 1).padStart(2, '0');
        fallbackPromises.push(loadImage(`backgrounds/Space_Unique/rendered/Part_${partNum}.svg`));
      }
    });
    if (fallbackPromises.length > 0) {
      await Promise.all(fallbackPromises);
    }

    assets.ready = true;
    document.getElementById('loading-banner')?.classList.add('hidden');
  }

  // ============================================================================
  // ============================================================================
  // 5. GEOMETRY, ROTATION, BOUNDS, MUZZLES & ENEMY HP FORMULA (V3 Steep Curve)
  // ============================================================================
  const ENEMY_STAGE_HP_MULT = [1.0, 1.35, 1.8, 2.4];

  const BOSS_HP_TABLE = {
    1: 600,
    2: 900,
    3: 1300,
    4: 1900,
    5: 2700,
    6: 3800,
    7: 5200,
    8: 10000,
    9: 6500,   // Final_Shadow
    10: 20000, // Final_Revealed
    12: 10000, // Error boss
    13: 11000, // Singularity / Black Hole / Neutron Star boss
    14: 11500, // Chronos Time Boss
    15: 7000   // Acid Bio-Chemical Boss (Displayed Stage 9)
  };

  /** Regular enemy HP follows displayed campaign stages, never asset/pattern IDs.
   * Each successive stage grows by 25%; tech levels 1..4 scale independently.
   * Error variants use a separate fixed HP balance despite reused pattern IDs.
   */
  const SKILL_UPGRADE_STATS = [
    { laserTotal: BOSS_HP_TABLE[1], laserCooldown:120, healAmount:1, healCooldown:180, shieldDuration:4, shieldCooldown:120 },
    { laserTotal: BOSS_HP_TABLE[3], laserCooldown:120, healAmount:2, healCooldown:180, shieldDuration:6, shieldCooldown:120 },
    { laserTotal: BOSS_HP_TABLE[3], laserCooldown:100, healAmount:2, healCooldown:120, shieldDuration:7, shieldCooldown:120 },
    { laserTotal: BOSS_HP_TABLE[5], laserCooldown:100, healAmount:3, healCooldown:120, shieldDuration:10, shieldCooldown:120 },
    { laserTotal: BOSS_HP_TABLE[10]/3, laserCooldown:80, healAmount:3, healCooldown:90, shieldDuration:10, shieldCooldown:100 }
  ];

  function getSkillStats(level=state.player?.skillLevel ?? 0) {
    return SKILL_UPGRADE_STATS[Math.max(0,Math.min(4,Math.floor(level)))];
  }

  function getRewardLevels(p=state.player) {
    return p ? {vitality:p.vitalityLevel,mobility:p.mobilityLevel,skills:p.skillLevel} : {};
  }

  function canChooseReward(choice,p=state.player) {
    if (!p) return false;
    if (choice === 'vitality') return true;
    if (choice === 'mobility') return p.mobilityLevel < 4;
    if (choice === 'skills') return p.skillLevel < 4;
    return false;
  }

  function upgradePlayerSkills(p) {
    if(p.skillLevel>=4) return false;
    p.skillLevel++;
    const stats=getSkillStats(p.skillLevel);
    for(const [id,maximum] of [['laser',stats.laserCooldown],['heal',stats.healCooldown],['shield',stats.shieldCooldown]]) {
      const skill=p.skills[id];
      skill.cooldown=skill.cooldown/(skill.cooldownDuration || maximum)*maximum;
      skill.cooldownDuration=maximum;
    }
    return true;
  }

  function getEnemyMaxHp(tier, enemyIdx) {
    const t = Math.max(1, Math.min(CONFIG.TOTAL_TIERS, getStageNumber(tier)));
    const idx = Math.max(1, Math.min(4, enemyIdx));
    const base = 34 * Math.pow(1.25, t - 1);
    return 2 * Math.ceil(base * ENEMY_STAGE_HP_MULT[idx - 1]);
  }

  /**
   * Computes regular enemy fire interval (2.2s ~ 3.6s base + 15~25% jitter).
   */
  function computeEnemyFireInterval(tier, enemyIdx) {
    if (tier === 13) {
      const bases = [2.85, 3.15, 3.55, 3.80];
      const base = bases[Math.max(0, Math.min(3, (enemyIdx || 1) - 1))];
      const jitter = 0.86 + Math.random() * 0.28;
      return Math.max(2.40, Math.min(4.40, base * jitter));
    }
    if (tier === 14) {
      const bases = [2.55, 2.85, 3.15, 3.45];
      const base = bases[Math.max(0, Math.min(3, (enemyIdx || 1) - 1))];
      const jitter = 0.86 + Math.random() * 0.28;
      return Math.max(2.20, Math.min(4.00, base * jitter));
    }
    if (tier === 15) {
      const bases = [2.45, 2.75, 3.05, 3.35];
      const base = bases[Math.max(0, Math.min(3, (enemyIdx || 1) - 1))];
      const jitter = 0.86 + Math.random() * 0.28;
      return Math.max(2.10, Math.min(3.90, base * jitter));
    }
    const base = (3.30 - (tier - 1) * 0.11) + (enemyIdx - 1) * 0.14;
    const jitter = 0.82 + Math.random() * 0.36; // +/- 18% jitter
    return Math.max(2.05, Math.min(3.85, base * jitter));
  }

  function getRotatedBounds(cx, cy, spec, isPlayer, scale = CONFIG.SHIP_SCALE) {
    const [W, H] = spec.size;
    const [bx, by, bw, bh] = spec.visibleBounds;

    if (isPlayer) {
      // +90 deg CW: (dx, dy) -> (-dy, dx)
      const left   = cx + (H / 2 - (by + bh)) * scale;
      const right  = cx + (H / 2 - by) * scale;
      const top    = cy + (bx - W / 2) * scale;
      const bottom = cy + (bx + bw - W / 2) * scale;
      return {
        left, right, top, bottom,
        width: right - left,
        height: bottom - top,
        canvasLeft: cx - (H / 2) * scale,
        canvasRight: cx + (H / 2) * scale
      };
    } else {
      // -90 deg CCW: (dx, dy) -> (dy, -dx)
      const left   = cx + (by - H / 2) * scale;
      const right  = cx + (by + bh - H / 2) * scale;
      const top    = cy + (W / 2 - (bx + bw)) * scale;
      const bottom = cy + (W / 2 - bx) * scale;
      return {
        left, right, top, bottom,
        width: right - left,
        height: bottom - top,
        canvasLeft: cx - (H / 2) * scale,
        canvasRight: cx + (H / 2) * scale
      };
    }
  }

  function getWorldMuzzles(cx, cy, spec, isPlayer, scale = CONFIG.SHIP_SCALE) {
    const [W, H] = spec.size;
    if (!spec.muzzles || spec.muzzles.length === 0) {
      const b = getRotatedBounds(cx, cy, spec, isPlayer, scale);
      return [{ x: Math.round(isPlayer ? b.right : b.left), y: Math.round(cy), kind: 'fallback-edge' }];
    }
    return spec.muzzles.map((m) => {
      if (isPlayer) {
        return {
          x: Math.round(cx + (H / 2 - m.y) * scale),
          y: Math.round(cy + (m.x - W / 2) * scale),
          kind: m.kind || 'muzzle'
        };
      } else {
        return {
          x: Math.round(cx + (m.y - H / 2) * scale),
          y: Math.round(cy + (W / 2 - m.x) * scale),
          kind: m.kind || 'muzzle'
        };
      }
    });
  }

  /**
   * Enforces the right-1/3 screen movement restriction (leftEdge >= 856).
   * Exempt ONLY when:
   * - Entity is a Tier_08 Dasher (exemptFromRightThird = true)
   * - Entity is Tier_05 Boss in DASH / OFFSCREEN / RETURN
   * - Entity is Revealed Final Boss (or its 4 accompanying escorts) during RUSH / RETURN
   */
  function enforceRightThirdBound(entity) {
    if (entity.exemptFromRightThird) return;
    if (entity.kind === 'TIER_BOSS' && entity.tier === 5 &&
        ['DASH', 'OFFSCREEN', 'RETURN', 'P2_WARN', 'P2_DASH', 'P2_WAIT', 'P2_RETURN'].includes(entity.dashState)) {
      return;
    }
    if (entity.kind === 'FINAL_REVEALED' &&
        (entity.rushState === 'RUSH' || entity.rushState === 'RETURN')) {
      return;
    }
    if (entity.kind === 'FINAL_ESCORT' && state.boss && state.boss.kind === 'FINAL_REVEALED' &&
        (state.boss.rushState === 'RUSH' || state.boss.rushState === 'RETURN')) {
      return;
    }

    const spec = entity.spec;
    const scale = entity.scale || CONFIG.SHIP_SCALE;
    const [W, H] = spec.size;
    const [bx, by, bw, bh] = spec.visibleBounds;

    const leftRadius = Math.max(H / 2 - by, H / 2) * scale;
    const rightRadius = (by + bh - H / 2) * scale;
    const topRadius = (bx + bw - W / 2) * scale;
    const bottomRadius = (W / 2 - bx) * scale;

    const minCenterX = CONFIG.ENEMY_MIN_X + leftRadius;
    if (entity.x < minCenterX) {
      entity.x = minCenterX;
    }

    if (!entity.entering && !entity.retreating) {
      const maxCenterX = CONFIG.CANVAS_WIDTH - 10 - rightRadius;
      if (entity.x > maxCenterX) {
        entity.x = maxCenterX;
      }
    }

    const minCenterY = 56 + topRadius;
    const bottomMargin = entity.kind === 'FINAL_REVEALED' && entity.finalSweep?.upward ? 0 : 14;
    const maxCenterY = CONFIG.CANVAS_HEIGHT - bottomMargin - bottomRadius;
    if (entity.y < minCenterY) entity.y = minCenterY;
    if (entity.y > maxCenterY) entity.y = maxCenterY;
  }

  /**
   * Computes exact distance from ray origin (ox, oy) along direction (cosA, sinA)
   * to the canvas viewport border [0, W] x [0, H].
   */
  function computeRayDistanceToScreenEdge(ox, oy, angleRad) {
    const dx = Math.cos(angleRad);
    const dy = Math.sin(angleRad);
    const W = CONFIG.CANVAS_WIDTH;
    const H = CONFIG.CANVAS_HEIGHT;
    let minT = 2200;

    if (Math.abs(dx) > 1e-6) {
      const tx0 = (0 - ox) / dx;
      const txW = (W - ox) / dx;
      if (tx0 > 0) minT = Math.min(minT, tx0);
      if (txW > 0) minT = Math.min(minT, txW);
    }
    if (Math.abs(dy) > 1e-6) {
      const ty0 = (0 - oy) / dy;
      const tyH = (H - oy) / dy;
      if (ty0 > 0) minT = Math.min(minT, ty0);
      if (tyH > 0) minT = Math.min(minT, tyH);
    }
    return Math.max(48, Math.min(2200, minT + 16));
  }

  // ============================================================================
  // 6. GAME STATE & PLAYER UPGRADES
  // ============================================================================
  const keys = new Set();
  const state = {
    mode: 'PLAYING', // 'PLAYING' | 'PAUSED' | 'REWARD' | 'GAMEOVER' | 'CLEAR'
    score: 0,
    currentTier: 1,
    phase: 'WAVE',   // 'WAVE' | 'BOSS' | 'FINAL_SHADOW' | 'FINAL_REVEALED'
    tierWaveElapsed: 0.0,
    cumulativeWaveTime: 0.0, // Excludes boss fight and reward selection durations
    waveDuration: CONFIG.WAVE_DURATION,

    bgScrollX: 0.0,
    enemySpawnTimer: 0.6,
    meteorSpawnTimer: 7.0,

    // Reward Selection State (Even Bosses: Tier 02, 04, 06, 08)
    rewardPendingTier: null,
    rewardSource: null,
    pendingSupplyUpgrades: 0,
    pendingSupplyChoices: 0,
    supplyPickupCount: 0,
    errorFx: {age:0,remaining:0,cooldown:7},
    supplies: [],
    errorNodes: [], errorClones: [], errorWaves: [], errorEchoes: [],
    errorHandDemo: null,
    rewardKeyLock: false,
    rewardsChosenHistory: [],

    debugInvincible: false,
    debugShowHitboxes: false,
    debugShowPlayerRange: false,
    debugShowBossRange: false,

    player: null,
    enemies: [],
    boss: null,
    escorts: [],        // Used in Tier_04 (2 destructible escorts) and Final_Revealed (4 invulnerable escorts)
    playerBullets: [],
    enemyBullets: [],
    electricVolleys: [],
    empWaves: [],
    electricSweeps: [],
    lasers: [],         // Active 3-stage lasers (Tier 07, Tier 08, Final_Revealed escorts)
    missiles: [],       // Active timed wing missiles (Tier 06 4-missile salvos)
    globalBlastWaves: [], // Tier_06 Phase 2 full-map random explosion waves (with guaranteed safe zones)
    afterimages: [],    // Tier_07 Phase 2 green silhouette blink afterimages
    cameraShake: { timer: 0, duration: 0, magnitude: 0 },
    explosions: [],     // Timed blast visual effects
    dashWarnings: [],   // Pre-warning trajectories for Tier_08 Enemy_04 dashers
    dashers: [],        // Active Tier_08 Enemy_04 high-speed dashers (all 8 directions)
    meteors: [],
    meteorWarnings: [],
    microBlackHoles: [],
    singularityDeath: null,
    chronosExecution: null,
    acidExecution: null,
    supernovaWhiteout: null,
    chronoZones: [],
    chronoArrows: [],
    chronoEchoBombs: [],
    chronoRewindBuffer: [],
    chronoPlayerTrail: [],
    chronoTimeline: [],
    chronoTimelineClock: 0,
    chronoTimeStop: null,
    chronoRewind: null,
    chronoRewindFx: null,
    acidSprays: [],
    acidJets: [],
    acidGasPuffs: [],
    acidBombs: [],
    acidDrums: [],
    acidExplosions: [],
    acidPools: [],
    acidGas: null,
    allyDrones: [],
    bossesDefeatedCount: 0,
    particles: [],
    floatingTexts: [],

    telemetry: {
      minEnemyLeftEdgeObserved: Infinity,
      minBossLeftEdgeObserved: Infinity,
      minEscortLeftEdgeObserved: Infinity,
      shadowEscortCountObserved: 0,
      revealedEscortCountObserved: 0,
      tier4EscortCountObserved: 0,
      escortHitDeflections: 0,
      tier8BulletsFired: 0,
      tier6NormalBulletsFired: 0,
      tier6SalvosFired: 0,
      tier6MissilesSpawned: 0,
      tier5MaxAbsVyDuringDash: 0,
      tier8DashersSpawned: 0,
      tier8DasherSpeeds: [],
      laserStartHeights: [],
      sweepingLasersFired: 0,
      maxBossFrameStepDuringLaser: 0,
      escortLasersByIdx: { 1: 0, 2: 0, 3: 0, 4: 0 },
      finalBossRushCount: 0,
      minFinalBossRushX: Infinity,
      minFinalEscortRushX: Infinity,
      dashDirectionsUsed: new Set(),
      rewardsOpenedForTiers: [],
      bossPhase2Triggered: { 5: 0, 6: 0, 7: 0, 8: 0 },
      tier6GlobalBlastWaves: 0,
      tier7AfterimagesSpawned: 0,
      tier7Phase2LasersFired: 0,
      tier8Phase2WavesFired: 0,
      cameraShakesTriggered: 0,
      autoWeaponUpgrades: 0,
      allyDronesDeployed: 0
    }
  };

  function triggerCameraShake(duration = 0.28, magnitude = 6.5) {
    state.cameraShake.duration = Math.max(0.01, duration);
    state.cameraShake.timer = Math.max(state.cameraShake.timer, duration);
    state.cameraShake.magnitude = Math.max(state.cameraShake.magnitude || 0, magnitude);
    state.telemetry.cameraShakesTriggered += 1;
  }

  function createPlayer() {
    const spec = SPRITE_SPECS['player/주인공.png'];
    return {
      path: 'player/주인공.png',
      spec,
      baseScale: CONFIG.SHIP_SCALE,
      scaleMultiplier: 1.0,
      scale: CONFIG.SHIP_SCALE,
      speedMultiplier: 1.0,
      hitboxRadius: CONFIG.PLAYER_BASE_HITBOX_RADIUS,
      x: 160,
      y: Math.round(CONFIG.CANVAS_HEIGHT / 2),
      prevX: 160,
      prevY: Math.round(CONFIG.CANVAS_HEIGHT / 2),
      hp: CONFIG.PLAYER_MAX_HP,
      maxHp: CONFIG.PLAYER_MAX_HP,
      vitalityLevel: 0,
      skillLevel: 0,
      skills: {
        laser: { cooldown: 0, remaining: 0, accumulator: 0, pendingTicks: 0, elapsed: 0, flashTimer: 0, cooldownDuration:120, damagePerTick:null },
        heal: { cooldown: 0, cooldownDuration:180 },
        shield: { cooldown: 0, remaining: 0, cooldownDuration:120 }
      },
      weaponLevel: 0,    // Only increases when 'equipment' is chosen at even-boss reward
      mobilityLevel: 0,  // Only increases when 'mobility' is chosen at even-boss reward
      shotCounter: 0,
      fireCooldown: 0.0,
      invulnTimer: 0.0,
      hitFlashTimer: 0.0,
      stunRemaining: 0.0,
      magneticSlowRemaining: 0.0,
      corruptionRemaining: 0,
      acidExposure: 0,
      acidExposureFlash: 0,
      electrocutionRemaining: 0.0,
      electrocutionColor: 'Blue',
      empRemaining: 0,
      empMap: null
    };
  }

  function syncPlayerUpgradeStats(p) {
    if (!p) return;
    p.scaleMultiplier = Math.max(0.74, Math.pow(0.93, p.mobilityLevel));
    p.scale = Number((p.baseScale * p.scaleMultiplier).toFixed(3));
    p.speedMultiplier = Number(Math.pow(1.06, p.mobilityLevel).toFixed(4));
    p.hitboxRadius = Number((CONFIG.PLAYER_BASE_HITBOX_RADIUS * p.scaleMultiplier).toFixed(2));
  }

  function clearAllCombatHazards() {
    state.errorNodes=[];state.errorClones=[];state.errorWaves=[];state.errorEchoes=[];
    stopErrorHandPreview();
    if(state.boss?.errorP3)state.boss.errorP3=null;
    if(state.boss?.tier8P3)state.boss.tier8P3=null;
    if(state.boss?.tier13P3)state.boss.tier13P3=null;
    if(state.boss?.singularityCore)state.boss.singularityCore=null;
    if(state.boss?.gravityRailgun)state.boss.gravityRailgun=null;
    if(state.boss?.tier14P3)state.boss.tier14P3=null;
    if(state.boss?.chronosSwords) {
      for(const sw of state.boss.chronosSwords) {
        sw.state='ORBIT'; sw.handBeam=null; sw.trail=[]; sw.slashArcTrail=[]; sw.auraProgress=0; sw.damageDealt=false; sw.vx=0; sw.vy=0; sw.stateTimer=0;
      }
    }
    if(state.player) {
      state.player.corruptionRemaining=0;
      state.player.magneticSlowRemaining=0;
    }
    for(const bullet of state.playerBullets) {bullet.corrupted=false;bullet.errorMiss=false;}
    state.enemyBullets = [];
    state.electricVolleys = [];
    state.electricSweeps = [];
    state.empWaves = [];
    state.lasers = [];
    state.missiles = [];
    state.globalBlastWaves = [];
    state.afterimages = [];
    state.cameraShake = { timer: 0, duration: 0, magnitude: 0 };
    state.explosions = [];
    state.dashWarnings = [];
    state.dashers = [];
    state.meteors = [];
    state.meteorWarnings = [];
    state.microBlackHoles = [];
    state.singularityDeath = null;
    state.chronosExecution = null;
    state.acidExecution = null;
    state.chronoZones = [];
    state.chronoArrows = [];
    state.chronoEchoBombs = [];
    state.chronoRewindBuffer = [];
    state.chronoPlayerTrail = [];
    state.chronoTimeline = [];
    state.chronoTimelineClock = 0;
    state.chronoTimeStop = null;
    state.chronoRewind = null;
    state.chronoRewindFx = null;
    state.acidSprays = [];
    state.acidJets = [];
    state.acidGasPuffs = [];
    state.acidBombs = [];
    state.acidDrums = [];
    state.acidExplosions = [];
    state.acidPools = [];
    state.acidGas = null;
    state.escorts = [];
    state.enemies = [];
  }

  function resetGame() {
    state.debugInvincible = false;
    state.debugShowPlayerRange=false;state.debugShowBossRange=false;
    const bossRangeButton=document.getElementById('btn-boss-range');
    if(bossRangeButton) {bossRangeButton.textContent='보스 이동 범위: OFF';bossRangeButton.classList.remove('active-toggle');}
    const rangeButton=document.getElementById('btn-player-range');
    if(rangeButton) {rangeButton.textContent='이동 범위: OFF';rangeButton.classList.remove('active-toggle');}
    const invincibleButton = document.getElementById('btn-invincible');
    if (invincibleButton) {
      invincibleButton.textContent = '무적: OFF';
      invincibleButton.classList.remove('active-toggle');
    }
    state.mode = 'PLAYING';
    state.score = 0;
    state.currentTier = 1;
    state.phase = 'WAVE';
    state.tierWaveElapsed = 0.0;
    state.cumulativeWaveTime = 0.0;
    state.waveDuration = CONFIG.WAVE_DURATION;
    state.enemySpawnTimer = 0.7;
    state.meteorSpawnTimer = 7.5;
    state.rewardPendingTier = null;
    state.rewardSource = null;
    state.pendingSupplyUpgrades = 0;
    state.pendingSupplyChoices = 0;
    state.supplyPickupCount = 0;
    state.bossesDefeatedCount = 0;
    state.allyDrones = [];
    state.errorFx = {age:0,remaining:0,cooldown:7};
    hideSupplyModal();
    state.supplies = [];
    state.rewardKeyLock = false;
    state.rewardsChosenHistory = [];

    state.player = createPlayer();
    clearAllCombatHazards();
    state.supernovaWhiteout = null;
    state.boss = null;
    state.playerBullets = [];
    state.particles = [];
    state.floatingTexts = [];

    state.telemetry.minEnemyLeftEdgeObserved = Infinity;
    state.telemetry.minBossLeftEdgeObserved = Infinity;
    state.telemetry.minEscortLeftEdgeObserved = Infinity;
    state.telemetry.shadowEscortCountObserved = 0;
    state.telemetry.revealedEscortCountObserved = 0;
    state.telemetry.tier4EscortCountObserved = 0;
    state.telemetry.escortHitDeflections = 0;
    state.telemetry.tier8BulletsFired = 0;
    state.telemetry.tier6NormalBulletsFired = 0;
    state.telemetry.tier6SalvosFired = 0;
    state.telemetry.tier6MissilesSpawned = 0;
    state.telemetry.tier5MaxAbsVyDuringDash = 0;
    state.telemetry.tier8DashersSpawned = 0;
    state.telemetry.tier8DasherSpeeds = [];
    state.telemetry.laserStartHeights = [];
    state.telemetry.sweepingLasersFired = 0;
    state.telemetry.maxBossFrameStepDuringLaser = 0;
    state.telemetry.escortLasersByIdx = { 1: 0, 2: 0, 3: 0, 4: 0 };
    state.telemetry.finalBossRushCount = 0;
    state.telemetry.minFinalBossRushX = Infinity;
    state.telemetry.minFinalEscortRushX = Infinity;
    state.telemetry.dashDirectionsUsed = new Set();
    state.telemetry.rewardsOpenedForTiers = [];
    state.telemetry.bossPhase2Triggered = { 5: 0, 6: 0, 7: 0, 8: 0 };
    state.telemetry.tier6GlobalBlastWaves = 0;
    state.telemetry.tier7AfterimagesSpawned = 0;
    state.telemetry.tier7Phase2LasersFired = 0;
    state.telemetry.tier8Phase2WavesFired = 0;
    state.telemetry.cameraShakesTriggered = 0;
    state.telemetry.autoWeaponUpgrades = 0;
    state.telemetry.allyDronesDeployed = 0;

    hideOverlay();
    hideRewardModal();
    updateHudBadges();
  }

  // ============================================================================
  // 7. EVEN-BOSS REWARD SELECTION SYSTEM (Tier 02, 04, 06, 08 ONLY)
  // ============================================================================
  function isEvenRewardTier(tier) {
    return tier>=2 && tier<=CONFIG.TOTAL_TIERS && tier%2===0;
  }

  function openRewardSelection(defeatedTier, source = 'boss') {
    if (state.mode === 'REWARD' || state.mode === 'SUPPLY') return;
    if(source==='boss') {clearAllCombatHazards();state.boss=null;}
    state.rewardSource=source;
    state.mode = 'REWARD';
    state.rewardPendingTier = defeatedTier;
    state.rewardKeyLock = false;
    if(source==='boss')state.telemetry.rewardsOpenedForTiers.push(defeatedTier);
    const title=document.getElementById('reward-title');
    if(title)title.textContent=source==='supply'?'보급품 강화 선택':'보스 격파 보상 선택';

    const p = state.player;
    const badgeEl = document.getElementById('reward-tier-badge');
    const statVitEl = document.getElementById('reward-stat-vitality');
    const statMobEl = document.getElementById('reward-stat-mobility');

    if (badgeEl) {
      badgeEl.textContent = source==='supply'?'SPACE SUPPLY — 강화 후 전투 재개':`TIER ${String(defeatedTier).padStart(2,'0')} BOSS DEFEATED — REWARD (${state.rewardsChosenHistory.length + 1}/${Math.floor(CONFIG.TOTAL_TIERS/2)})`;
    }
    if (p && statVitEl) {
      const nextMax = p.maxHp + 1;
      const nextHp = p.hp + 1;
      statVitEl.textContent = `현재: ${p.hp}/${p.maxHp} → 선택 후: ${nextHp}/${nextMax} (누적 +${p.vitalityLevel} · 무한)`;
    }
    if (p && statMobEl) {
      const curScale = (CONFIG.SHIP_SCALE * Math.max(0.74, Math.pow(0.93, p.mobilityLevel))).toFixed(2);
      const nxtScale = (CONFIG.SHIP_SCALE * Math.max(0.74, Math.pow(0.93, p.mobilityLevel + 1))).toFixed(2);
      const curSpd = Math.round(Math.pow(1.06, p.mobilityLevel) * 100);
      const nxtSpd = Math.round(Math.pow(1.06, p.mobilityLevel + 1) * 100);
      statMobEl.textContent = `배율: ${curScale}x → ${nxtScale}x / 속도: ${curSpd}% → ${nxtSpd}%`;
    }

    if(p) {
      const current=getSkillStats(p.skillLevel),next=getSkillStats(Math.min(4,p.skillLevel+1));
      const description=document.getElementById('reward-desc-skills');
      if(description) description.innerHTML=`세 스킬 함께 강화<br/>레이저 <strong>${Math.round(current.laserTotal)} → ${Math.round(next.laserTotal)}</strong> / 쿨 ${next.laserCooldown}초<br/>회복 <strong>${next.healAmount} HP</strong> / 쿨 ${next.healCooldown}초<br/>방어막 <strong>${next.shieldDuration}초</strong> / 쿨 ${next.shieldCooldown}초`;
      const stat=document.getElementById('reward-stat-skills');
      if(stat) stat.textContent=`스킬 +${p.skillLevel} → +${Math.min(4,p.skillLevel+1)}`;
      for(const [choice,id] of [['vitality',1],['mobility',2],['skills',3]]) {
        const card=document.getElementById(`reward-card-${id}`);
        if(card) {card.hidden=!canChooseReward(choice,p);card.disabled=card.hidden;}
      }
      const nextButton=document.getElementById('reward-continue');
      if(nextButton) {nextButton.hidden=true;nextButton.disabled=true;}
    }
    document.getElementById('reward-screen')?.classList.remove('hidden');
    updateHudBadges();
  }

  function hideRewardModal() {
    document.getElementById('reward-screen')?.classList.add('hidden');
  }

  function applyRewardChoice(choiceType) {
    if (state.mode !== 'REWARD' || state.rewardKeyLock) return;
    if (!canChooseReward(choiceType)) return;

    state.rewardKeyLock = true;
    const p = state.player;
    const defeatedTier = state.rewardPendingTier;
    const source=state.rewardSource;

    if (p) {
      if (choiceType === 'vitality') {
        p.vitalityLevel += 1;
        p.maxHp += 1;
        p.hp = Math.min(p.maxHp, p.hp + 1);
        state.floatingTexts.push({
          text: `체력 강화 +${p.vitalityLevel}! HP ${p.hp}/${p.maxHp}`,
          x: p.x,
          y: p.y - 36,
          color: '#ff6b86',
          timer: 2.0
        });
      } else if (choiceType === 'skills') {
        upgradePlayerSkills(p);
        state.floatingTexts.push({text:`스킬 강화 +${p.skillLevel}!`,x:p.x,y:p.y-36,color:'#b4a5ff',timer:2});
      } else if (choiceType === 'mobility') {
        p.mobilityLevel = Math.min(4, p.mobilityLevel + 1);
        syncPlayerUpgradeStats(p);
        state.floatingTexts.push({
          text: `기동성 강화! MOBILITY +${p.mobilityLevel}`,
          x: p.x,
          y: p.y - 36,
          color: '#a8ec46',
          timer: 2.0
        });
      }
    }

    if(source==='boss')state.rewardsChosenHistory.push({ tier: defeatedTier, choice: choiceType });
    state.rewardPendingTier = null;
    hideRewardModal();
    state.mode = 'PLAYING';

    state.rewardSource=null;
    if(source==='supply') {openPendingSupplyUpgrade();openPendingSupplyChoice();updateHudBadges();return;}

    // Proceed to the next stage after reward selection
    if (defeatedTier && defeatedTier < CONFIG.TOTAL_TIERS) {
      advanceToNextTierWave(getPatternTier(defeatedTier + 1));
    } else {
      // Last regular tier reward, if present, leads to the final boss.
      startShadowBoss();
    }
    updateHudBadges();
  }

  function advanceToNextTierWave(nextTier) {
    state.currentTier = nextTier;
    state.phase = 'WAVE';
    state.tierWaveElapsed = 0.0;
    state.cumulativeWaveTime = (getStageNumber(nextTier) - 1) * CONFIG.WAVE_DURATION;
    state.enemySpawnTimer = 0.85;
    if (nextTier !== 15 && state.player) {
      state.player.acidExposure = 0;
      state.player.acidExposureFlash = 0;
    }
    if(nextTier===11)startChainBoss({combat:false,campaign:true});
    state.floatingTexts.push({
      text: `TIER ${String(getStageNumber(state.currentTier)).padStart(2,'0')} WAVE START!`,
      x: CONFIG.CANVAS_WIDTH / 2,
      y: 190,
      color: '#50e5ff',
      timer: 1.8
    });
    updateHudBadges();
  }

  // ============================================================================
  // 8. SPAWNING ENEMIES, TIER BOSSES, ESCORTS, LASERS, MISSILES & DASHERS
  // ============================================================================
  function spawnWaveEnemy(tier, options = {}) {
    if(tier===12) {
      const variant=Math.max(1,Math.min(6,options.errorVariant || options.enemyIdx || 1+Math.floor(Math.random()*6)));
      const enemy=spawnWaveEnemy(ERROR_SOURCE_TIERS[variant-1],{...options,enemyIdx:4});
      enemy.path=`enemies/Tier_12/Enemy_0${variant}.png`;
      enemy.spec=SPRITE_SPECS[enemy.path];
      enemy.glitch=true;enemy.errorVariant=variant;enemy.stageTier=12;
      enemy.hp=enemy.maxHp=CONFIG.ERROR_ENEMY_HP_OVERRIDES[enemy.tier] ?? CONFIG.ERROR_ENEMY_HP;
      enforceRightThirdBound(enemy);
      return enemy;
    }
    const enemyIdx = options.enemyIdx || (1 + Math.floor(Math.random() * 4));
    const relPath = `enemies/Tier_${String(tier).padStart(2,'0')}/Enemy_0${enemyIdx}.png`;
    const spec = SPRITE_SPECS[relPath];
    const scale = CONFIG.SHIP_SCALE;
    const [, H] = spec.size;
    const [, by] = spec.visibleBounds;

    const leftRadius = Math.max(H / 2 - by, H / 2) * scale;
    const minHomeX = CONFIG.ENEMY_MIN_X + leftRadius + 16;
    const maxHomeX = CONFIG.CANVAS_WIDTH - 58;
    const homeX = Math.round(minHomeX + Math.random() * Math.max(20, maxHomeX - minHomeX));
    const homeY = Math.round(96 + Math.random() * (CONFIG.CANVAS_HEIGHT - 180));

    const maxHp = getEnemyMaxHp(tier, enemyIdx);
    const fireInterval = computeEnemyFireInterval(tier, enemyIdx);
    // Stagger initial shot cooldown so enemies of the same wave never fire in unison
    const initialCooldown = 1.15 + Math.random() * 1.55 + ( state.enemies.length * 0.32 );

    const enemy = {
      id: Math.random().toString(36).slice(2),
      tier,
      enemyIdx,
      path: relPath,
      spec,
      scale,
      x: CONFIG.CANVAS_WIDTH + 60,
      y: homeY,
      homeX,
      homeY,
      hp: maxHp,
      maxHp,
      entering: true,
      retreating: false,
      age: 0.0,
      phaseOffset: Math.random() * Math.PI * 2,
      moveAmpX: 14 + Math.random() * 22,
      moveAmpY: 26 + Math.random() * 50,
      moveFreqX: 1.0 + Math.random() * 1.1,
      moveFreqY: 1.2 + Math.random() * 1.3,
      fireCooldown: initialCooldown,
      fireInterval,
      hitFlash: 0.0
    };
    enemy.specialState = 'NORMAL';
    enemy.specialTimer = 0;
    enemy.specialCooldown = 3 + Math.random() * 2;
    enemy.summonedBy = options.summonedBy || null;
    if (tier === 8) prepareEnemyFlyby(enemy);
    enforceRightThirdBound(enemy);
    state.enemies.push(enemy);
    return enemy;
  }

  // V4: special movement belongs to the same enemy throughout its lifecycle.
  // No extra copies or independent timers can survive a wave/boss cleanup.
  function moveEnemyToward(e, x, y, speed, dt) {
    const dx = x - e.x, dy = y - e.y;
    const distance = Math.hypot(dx, dy);
    const step = Math.min(distance, speed * dt);
    if (distance > 0) { e.x += dx / distance * step; e.y += dy / distance * step; }
    return distance <= speed * dt + 0.01;
  }

  function prepareEnemyFlyby(e) {
    const W = CONFIG.CANVAS_WIDTH, H = CONFIG.CANVAS_HEIGHT;
    const direction = Math.floor(Math.random() * 8);
    const target = { x: 200 + Math.random() * (W - 400), y: 150 + Math.random() * (H - 300) };
    const starts = [
      [-85, 100 + Math.random() * (H - 200)], [W + 85, 100 + Math.random() * (H - 200)],
      [100 + Math.random() * (W - 200), -85], [100 + Math.random() * (W - 200), H + 85],
      [-85, -85], [W + 85, -85], [-85, H + 85], [W + 85, H + 85]
    ];
    [e.x, e.y] = starts[direction];
    const angle = Math.atan2(target.y - e.y, target.x - e.x);
    e.specialAngle = angle;
    e.specialVx = Math.cos(angle) * 1400;
    e.specialVy = Math.sin(angle) * 1400;
    e.warningX = e.x; e.warningY = e.y;
    e.specialState = 'FLYBY_WARN'; e.specialTimer = 0.85;
    e.exemptFromRightThird = true;
  }

  function startEnemyDash(e) {
    const p = state.player;
    if (!p) return;
    // Sweep fully past the left wall, then re-enter from outside the right wall.
    e.specialAngle = Math.PI;
    e.specialVx = -540;
    e.specialVy = 0;
    e.specialDuration = (e.x + 100) / 540;
    e.warningX = e.x; e.warningY = e.y;
    e.specialState = 'DASH_WARN'; e.specialTimer = 0.8;
    e.exemptFromRightThird = true;
  }

  function beginEnemySuicide(e) {
    if (e.deathHandled) return;
    e.deathHandled = true;
    maybeDropSupply(e);
    state.score += 100 * e.tier + 25 * e.enemyIdx;
    e.specialState = 'SUICIDE_APPROACH';
    e.specialTimer = 0;
    e.suicideAge = 0;
    e.suicideTrail = [];
    e.suicideTrailAccum = 0;
    e.entering = false;
    e.exemptFromRightThird = true;
    e.blastRadius = CONFIG.TIER6_SUICIDE_RADII[e.enemyIdx - 1];
    const p = state.player;
    const angle = Math.random() * Math.PI * 2;
    const offset = 12 + Math.random() * 24;
    e.targetX = Math.max(35, Math.min(CONFIG.CANVAS_WIDTH - 35, (p?.x || 200) + Math.cos(angle) * offset));
    e.targetY = Math.max(70, Math.min(CONFIG.CANVAS_HEIGHT - 35, (p?.y || 362) + Math.sin(angle) * offset));
    e.suicideStartDist = Math.max(1, Math.hypot(e.targetX - e.x, e.targetY - e.y));
    e.specialAngle = Math.atan2(e.targetY - e.y, e.targetX - e.x);
  }

  function removeEnemy(e) {
    if(e.hp<=0 && !e.retreating)maybeDropSupply(e);
    state.lasers = state.lasers.filter(b => b.followEnemyId !== e.id);
    const index = state.enemies.indexOf(e);
    if (index !== -1) state.enemies.splice(index, 1);
  }

  function stepOrdnanceTrail(trail, dt) {
    if (!trail || !trail.length) return;
    for (let i = trail.length - 1; i >= 0; i--) {
      const pt = trail[i];
      pt.age += dt;
      if (pt.age >= pt.maxAge) {
        trail.splice(i, 1);
        continue;
      }
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= Math.max(0, 1 - 2.6 * dt);
      pt.vy *= Math.max(0, 1 - 2.6 * dt);
    }
  }

  function pushOrdnanceTrailPuff(trail, x, y, moveAngle, speedScale = 1, maxPuffs = 16) {
    if (!trail) return;
    const backAng = moveAngle + Math.PI + (Math.random() - 0.5) * 0.55;
    const spd = (32 + Math.random() * 58) * speedScale;
    trail.push({
      x: x + (Math.random() - 0.5) * 6,
      y: y + (Math.random() - 0.5) * 6,
      vx: Math.cos(backAng) * spd,
      vy: Math.sin(backAng) * spd - 6,
      size: 6 + Math.random() * 6,
      age: 0,
      maxAge: 0.28 + Math.random() * 0.16,
      spark: Math.random() < 0.45
    });
    if (trail.length > maxPuffs) trail.shift();
  }

  function updateEnemySpecial(e, dt) {
    const s = e.specialState;
    if (s === 'NORMAL') return false;
    const previousX = e.x, previousY = e.y;
    e.specialTimer -= dt;
    if (s === 'SUICIDE_APPROACH') {
      e.suicideAge = (e.suicideAge || 0) + dt;
      e.specialAngle = Math.atan2(e.targetY - e.y, e.targetX - e.x);
      if (!e.suicideTrail) e.suicideTrail = [];
      stepOrdnanceTrail(e.suicideTrail, dt);
      e.suicideTrailAccum = (e.suicideTrailAccum || 0) + dt;
      if (e.suicideTrailAccum >= 0.024) {
        e.suicideTrailAccum %= 0.024;
        pushOrdnanceTrailPuff(
          e.suicideTrail,
          e.x - Math.cos(e.specialAngle) * 14,
          e.y - Math.sin(e.specialAngle) * 14,
          e.specialAngle,
          1.15,
          16
        );
      }
      if (moveEnemyToward(e, e.targetX, e.targetY, 480, dt)) {
        // The approach is the warning period; arrival detonates immediately.
        detonateMissile({ x: e.x, y: e.y, blastRadius: e.blastRadius, damageDealt: false, isSuicide: true });
        removeEnemy(e);
      }
    } else if (s === 'FLYBY_WARN' || s === 'DASH_WARN') {
      if (e.specialTimer <= 0) {
        e.specialState = s === 'FLYBY_WARN' ? 'FLYBY' : 'DASH';
        e.specialTimer = s === 'FLYBY_WARN' ? 3 : e.specialDuration;
      }
    } else if (s === 'FLYBY' || s === 'DASH') {
      e.x += e.specialVx * dt; e.y += e.specialVy * dt;
      const p = state.player;
      const radius = Math.min(e.spec.visibleBounds[2], e.spec.visibleBounds[3]) * e.scale * 0.3;
      if (p && distSqPointToSegment(p.x, p.y, previousX, previousY, e.x, e.y) <= (p.hitboxRadius + radius) ** 2) {
        damagePlayer(CONFIG.DASH_DAMAGE, 'ENEMY DASH');
      }
      const inScreen = e.x > -65 && e.x < CONFIG.CANVAS_WIDTH + 65 && e.y > -65 && e.y < CONFIG.CANVAS_HEIGHT + 65;
      if (inScreen) e.flybyEntered = true;
      if ((s === 'FLYBY' && e.flybyEntered && !inScreen) || e.specialTimer <= 0 ||
          (s === 'DASH' && !inScreen)) {
        e.specialState = 'RETURN'; e.specialTimer = 0.35;
      }
    } else if (s === 'RETURN') {
      // Wrap only outside the viewport, then visibly re-enter from the right.
      if ((e.tier === 8 || e.tier === 5) && !e.returnPrepared) {
        if (e.specialTimer > 0) return true;
        e.x = CONFIG.CANVAS_WIDTH + 100; e.y = e.homeY;
        e.returnPrepared = true;
      }
      if (moveEnemyToward(e, e.homeX, e.homeY, 650, dt)) {
        e.specialState = 'NORMAL'; e.exemptFromRightThird = false; e.entering = false;
        e.specialCooldown = 4.5 + Math.random() * 2;
        e.returnPrepared = false;
        e.fireCooldown = 0.9 + Math.random();
        e.age = 0; e.phaseOffset = Math.PI / 2;
      }
    }
    return true;
  }

  function fireSmallEnemyLaser(e) {
    const owned = state.lasers.filter(b => b.followEnemyId);
    if (owned.length >= CONFIG.ENEMY_SMALL_LASER_LIMIT || owned.some(b => b.followEnemyId === e.id)) return false;
    const m = getRotatedEntityMuzzles(e.x, e.y, e.spec, e.scale, -Math.PI / 2)[0];
    const p = state.player;
    const angle = Math.PI + Math.max(-0.3, Math.min(0.3,
      Math.atan2((p?.y || 362) - m.y, Math.max(1, m.x - (p?.x || 160))) * -1));
    e.rotation = angle + Math.PI / 2;
    const rm = getRotatedEntityMuzzles(e.x, e.y, e.spec, e.scale, e.rotation)[0];
    spawnLaserBeam({ color: 'Cyan', scale: 1, widthMultiplier: 0.85,
      stage1Time: 0.6, stage2Time: 0.25, stage3Time: 0.5,
      ox: rm.x, oy: rm.y, angle, followEnemyId: e.id, damage: 1 });
    return true;
  }

  function createTier4Escort(idx, boss) {
    const relPath = `bosses/Tier_04/Escorts/Escort_0${idx}.png`;
    const spec = SPRITE_SPECS[relPath];
    const isTop = idx === 1;
    const escort = {
      id: `t4_escort_${idx}_${Math.random().toString(36).slice(2, 6)}`,
      kind: 'TIER4_ESCORT',
      idx,
      path: relPath,
      spec,
      scale: CONFIG.SHIP_SCALE,
      x: boss.x + (isTop ? -70 : -50),
      y: boss.y + (isTop ? -115 : 115),
      hp: 240,
      maxHp: 240,
      invulnerable: false, // Destructible in Tier 04!
      respawnRemaining: 1,
      age: idx * 1.9,
      profile: {
        offsetX: isTop ? -85 : -65,
        offsetY: isTop ? -120 : 120,
        freqX1: isTop ? 2.1 : 1.7,
        freqX2: isTop ? 3.3 : 2.9,
        freqY1: isTop ? 1.8 : 2.4,
        freqY2: isTop ? 2.7 : 1.5,
        ampX: isTop ? 42 : 48,
        ampY: isTop ? 58 : 64,
        speed: isTop ? 235 : 250,
        fireInterval: isTop ? 1.85 : 2.15,
        bulletShape: isTop ? 'Diamond' : 'Needle',
        bulletColor: isTop ? 'Cyan' : 'Blue',
        patternType: isTop ? 'aimed_single' : 'spread2'
      },
      wanderOffsetX: 0,
      wanderOffsetY: 0,
      wanderTimer: 0.5,
      fireCooldown: 1.2 + idx * 0.45,
      hitFlash: 0.0,
      shieldFlash: 0.0,
      recoilX: 0.0,
      entering: false,
      retreating: false
    };
    enforceRightThirdBound(escort);
    return escort;
  }

  // Segmented stage-nine encounter (internal pattern 11), also available as an isolated preview.
  function chainHeadPosition(time) {
    return {x:CONFIG.CANVAS_WIDTH/2+(CONFIG.CANVAS_WIDTH/2+130)*Math.cos(time*0.34+0.5),
      y:CONFIG.CANVAS_HEIGHT/2+(CONFIG.CANVAS_HEIGHT/2+110)*Math.sin(time*0.53+0.2)};
  }

  function sampleChainBody(boss) {
    const trail=boss.trail,head=boss.segments[0];Object.assign(head,trail[0]);
    head.angle=Math.atan2(trail[0].y-trail[1].y,trail[0].x-trail[1].x);
    if(boss.phase2Triggered && boss.growthDone) {
      // Keep each hull at a fixed travelled distance. Re-solving circle intersections
      // through every offscreen bend re-phased the whole tail by a joint at a time.
      // Straight rush corridors retain exactly 42px center spacing.
      let cursor=0,along=0;
      for(let i=1;i<boss.segments.length;i++) {
        let remaining=42;
        while(remaining>1e-8) {
          if(cursor>=trail.length-1) {
            const last=trail.at(-1),before=trail.at(-2),angle=Math.atan2(last.y-before.y,last.x-before.x);
            trail.push({x:last.x+Math.cos(angle)*84,y:last.y+Math.sin(angle)*84});
          }
          const a=trail[cursor],b=trail[cursor+1],length=Math.hypot(b.x-a.x,b.y-a.y),available=length-along;
          if(available<remaining+1e-8){remaining-=Math.max(0,available);cursor++;along=0;}
          else {along+=remaining;remaining=0;}
        }
        const a=trail[cursor],b=trail[cursor+1]||a,length=Math.hypot(b.x-a.x,b.y-a.y)||1;
        const part=boss.segments[i],previous=boss.segments[i-1];
        part.x=a.x+(b.x-a.x)*along/length;part.y=a.y+(b.y-a.y)*along/length;
        part.angle=Math.atan2(previous.y-part.y,previous.x-part.x);
      }
      boss.x=head.x;boss.y=head.y;boss.rotation=head.angle+Math.PI/2;return;
    }
    let cursor=0,fraction=0;
    // Intersect the travelled path with a 42px circle around the preceding joint.
    // Arc-length sampling shortened the chord on turns; this keeps actual spacing rigid.
    for(let i=1;i<boss.segments.length;i++) {
      const previous=boss.segments[i-1];let point=null;
      while(cursor<trail.length-1) {
        const a=trail[cursor],b=trail[cursor+1],vx=b.x-a.x,vy=b.y-a.y,A=vx*vx+vy*vy;
        if(A<1e-10){cursor++;fraction=0;continue;}
        const dx=a.x-previous.x,dy=a.y-previous.y,B=2*(dx*vx+dy*vy),C=dx*dx+dy*dy-42*42,disc=B*B-4*A*C;
        if(disc>=0) {
          const t=(-B+Math.sqrt(disc))/(2*A);
          if(t>=fraction-1e-8&&t<=1+1e-8) {
            const u=Math.max(fraction,Math.min(1,t));point={x:a.x+vx*u,y:a.y+vy*u};fraction=u;
            if(fraction>=1-1e-9){cursor++;fraction=0;}break;
          }
        }
        cursor++;fraction=0;
      }
      if(!point) {
        const last=trail[trail.length-1],angle=Math.atan2(last.y-previous.y,last.x-previous.x);
        point={x:previous.x+Math.cos(angle)*42,y:previous.y+Math.sin(angle)*42};trail.push(point);
      }
      Object.assign(boss.segments[i],point,{angle:Math.atan2(previous.y-point.y,previous.x-point.x)});
    }
    boss.x=head.x;boss.y=head.y;boss.rotation=head.angle+Math.PI/2;
  }

  function seedChainEntry(boss) {
    boss.trail=[];
    for(let i=0;i<boss.segments.length+30;i++)boss.trail.push({x:CONFIG.CANVAS_WIDTH+(boss.phase2Triggered?2200:160)+i*42,y:CONFIG.CANVAS_HEIGHT/2});
    sampleChainBody(boss);boss.entering=true;
  }

  function pushChainHead(boss,point) {
    if(Math.hypot(point.x-boss.trail[0].x,point.y-boss.trail[0].y)>0.01)boss.trail.unshift({...point});
    let length=0;
    for(let i=1;i<boss.trail.length;i++) {
      length+=Math.hypot(boss.trail[i].x-boss.trail[i-1].x,boss.trail[i].y-boss.trail[i-1].y);
      if(length>(boss.segments.length-1)*42*1.7+300){boss.trail.length=i+1;break;}
    }
    sampleChainBody(boss);
  }

  function startChainBoss({combat=true,campaign=false,skipEntrance=false}={}) {
    if(state.boss?.kind==='CHAIN_BOSS' && !state.boss.combat && combat) {
      const b=state.boss;b.combat=true;b.pathState='RETREAT';b.entering=true;b.headLaserCooldown=7;
      planChainRetreat(b);
      state.lasers=state.lasers.filter(l=>l.chainOwnerId!==b.id);state.enemyBullets=[];
      state.phase='BOSS';updateHudBadges();return b;
    }
    clearAllCombatHazards();state.enemies=[];state.phase=combat?'BOSS':'WAVE';state.meteorSpawnTimer=1e6;
    if(campaign) {state.currentTier=11;state.cumulativeWaveTime=(getStageNumber(11)-1+(combat?1:0))*CONFIG.WAVE_DURATION;}
    const boss={id:'chain-boss',kind:'CHAIN_BOSS',tier:11,barId:'Chain_Boss',
      path:'bosses/Chain_Boss/Parts/Head_And_Saws.png',spec:{size:[16,16],visibleBounds:[0,0,16,16]},
      scale:3,x:0,y:0,prevX:0,prevY:0,hp:12000,maxHp:12000,age:0,hitFlash:0,
      entering:!skipEntrance,defeatedHandled:false,trail:[],segments:[],headLaserCooldown:7,laserStartGap:0,
      combat,campaign,travelTime:0,pathState:skipEntrance?'ROAM':combat?'BOSS_ENTER':'WAVE_ENTER',phase2Triggered:false};
    // Seed a long, already connected tail instead of stacking every segment at the entrance.
    const previewPhase=Math.random()*30;
    for(let t=previewPhase;t>=previewPhase-45;t-=0.025)boss.trail.push(chainHeadPosition(t));
    for(let i=0;i<82;i++)boss.segments.push(makeChainSegment(i));
    state.boss=boss;
    if(skipEntrance)sampleChainBody(boss);else seedChainEntry(boss);
    updateHudBadges();return boss;
  }

  function makeChainSegment(index) {
    const interval=24+Math.random()*12;
    return {kind:index===0?'HEAD':index%2?'GUN':'BLADE',fireCooldown:1.3+index*0.17,
      currentCooldown:4+Math.random()*30,currentWaveInterval:interval,currentBossInterval:interval};
  }


  function planChainRetreat(boss) {
    const h=boss.segments[0],outsideY=h.y<CONFIG.CANVAS_HEIGHT/2?-240:CONFIG.CANVAS_HEIGHT+240;
    setChainCurve(boss,[{x:h.x,y:h.y},{x:h.x+Math.cos(h.angle)*240,y:h.y+Math.sin(h.angle)*240},
      {x:CONFIG.CANVAS_WIDTH+340,y:outsideY},
      {x:CONFIG.CANVAS_WIDTH+boss.segments.length*42+450,y:outsideY},
      {x:CONFIG.CANVAS_WIDTH+boss.segments.length*42+650,y:CONFIG.CANVAS_HEIGHT/2}]);
  }

  function beginChainPhase2(boss) {
    if(boss.phase2Triggered || !boss.combat || boss.pathState!=='ROAM')return false;
    boss.phase2Triggered=true;boss.pathState='P2_RETREAT';boss.entering=true;boss.rushCount=0;
    const other=[0,2,3];for(let i=2;i>0;i--){const j=Math.floor(Math.random()*(i+1));[other[i],other[j]]=[other[j],other[i]];}
    // Front first, then every other edge; the fifth entry never repeats the previous edge.
    const fifth=[0,1,2,3].filter(edge=>edge!==other[2]);
    boss.rushZones=[1,...other,fifth[Math.floor(Math.random()*fifth.length)]];boss.usedRushZones=[];boss.corridors=[];boss.growthDone=false;
    planChainRetreat(boss);
    state.lasers=state.lasers.filter(l=>l.chainOwnerId!==boss.id);state.enemyBullets=[];
    triggerCameraShake(0.25,4);return true;
  }

  function planChainRoam(boss) {
    const h=boss.segments[0],p=state.player||{x:200,y:360};
    if(!boss.roamEdges?.length){boss.roamEdges=[0,1,2,3];for(let i=3;i>0;i--){const j=Math.floor(Math.random()*(i+1));[boss.roamEdges[i],boss.roamEdges[j]]=[boss.roamEdges[j],boss.roamEdges[i]];}}
    const edge=boss.roamEdges.pop(),margin=150+Math.random()*170;
    const x=100+Math.random()*(CONFIG.CANVAS_WIDTH-200),y=100+Math.random()*(CONFIG.CANVAS_HEIGHT-200);
    const outside=[{x:-margin,y},{x:CONFIG.CANVAS_WIDTH+margin,y},{x,y:-margin},{x,y:CONFIG.CANVAS_HEIGHT+margin}][edge];
    const side=Math.random()<0.5?-1:1;
    setChainCurve(boss,[{x:h.x,y:h.y},{x:h.x+Math.cos(h.angle)*240,y:h.y+Math.sin(h.angle)*240},
      {x:Math.max(120,Math.min(CONFIG.CANVAS_WIDTH-120,p.x+side*(220+Math.random()*250))),y:120+Math.random()*(CONFIG.CANVAS_HEIGHT-240)},outside]);
    boss.roamCurveReady=true;boss.roamRoutes=(boss.roamRoutes||0)+1;
  }

  function setChainCurve(boss,points) {
    const rounded=[points[0]],outsideDistance=p=>Math.hypot(Math.max(0,-p.x,p.x-CONFIG.CANVAS_WIDTH),Math.max(0,-p.y,p.y-CONFIG.CANVAS_HEIGHT));
    // Split near reversals into broad turns instead of a cusp at a single joint.
    for(let i=1;i<points.length-1;i++) {
      const a=points[i-1],v=points[i],b=points[i+1],incoming=Math.hypot(v.x-a.x,v.y-a.y),outgoing=Math.hypot(b.x-v.x,b.y-v.y);
      rounded.push(v);
      if(incoming>1&&outgoing>1) {
        const ux=(v.x-a.x)/incoming,uy=(v.y-a.y)/incoming,vx=(b.x-v.x)/outgoing,vy=(b.y-v.y)/outgoing;
        if(ux*vx+uy*vy<-0.85) {
          const r=200,one={x:v.x-uy*r,y:v.y+ux*r},two={x:v.x+uy*r,y:v.y-ux*r};
          const side=outsideDistance(one)>outsideDistance(two)?one:two;
          rounded.push(side,{x:side.x+vx*r,y:side.y+vy*r});
        }
      }
    }
    rounded.push(points[points.length-1]);
    const samples=[{...rounded[0],distance:0}];
    const append=point=>{const previous=samples[samples.length-1],d=Math.hypot(point.x-previous.x,point.y-previous.y);if(d>1e-6)samples.push({...point,distance:previous.distance+d});};
    // Rounded polyline corners keep long straight runs exactly straight and cannot overshoot.
    for(let i=1;i<rounded.length-1;i++) {
      const a=rounded[i-1],v=rounded[i],b=rounded[i+1],before=Math.hypot(v.x-a.x,v.y-a.y),after=Math.hypot(b.x-v.x,b.y-v.y);
      if(before<1e-6||after<1e-6)continue;
      const r=Math.min(260,before*0.48,after*0.48),entry={x:v.x-(v.x-a.x)/before*r,y:v.y-(v.y-a.y)/before*r},exit={x:v.x+(b.x-v.x)/after*r,y:v.y+(b.y-v.y)/after*r};
      append(entry);
      for(let j=1;j<=20;j++){const t=j/20,u=1-t;append({x:u*u*entry.x+2*u*t*v.x+t*t*exit.x,y:u*u*entry.y+2*u*t*v.y+t*t*exit.y});}
    }
    append(rounded[rounded.length-1]);boss.travelCurve=samples;boss.curveDistance=0;boss.curveCursor=0;
  }

  function chainRayAcrossScreen(origin,angle) {
    let near=0,far=Infinity;
    for(const [position,direction,limit] of [[origin.x,Math.cos(angle),CONFIG.CANVAS_WIDTH],[origin.y,Math.sin(angle),CONFIG.CANVAS_HEIGHT]]) {
      if(Math.abs(direction)<1e-9){if(position<0||position>limit)return null;continue;}
      const a=(0-position)/direction,b=(limit-position)/direction;
      near=Math.max(near,Math.min(a,b));far=Math.min(far,Math.max(a,b));
    }
    return far>=near&&far>=0?{near,far}:null;
  }

  function placeChainFrontHead(boss,point) {
    if(boss.frontNeck){moveChainFrontNeck(boss,point);return;}
    // A long straight neck reaches an offscreen joint; all spare bends stay outside.
    boss.trail=[{x:point.x,y:point.y},...boss.slackTrail];sampleChainBody(boss);
    boss.frontNeckCount=Math.ceil(Math.hypot(point.x-boss.slackTrail[0].x,point.y-boss.slackTrail[0].y)/42);
  }

  function reserveChainAimNeck(boss) {
    const head=boss.segments[0],W=CONFIG.CANVAS_WIDTH,H=CONFIG.CANVAS_HEIGHT;
    const sameOutsideSide=p=>head.x<0?p.x<-120:head.x>W?p.x>W+120:head.y<0?p.y<-120:p.y>H+120;
    let length=0,index=1;
    for(;index<boss.trail.length-1;index++) {
      const p=boss.trail[index],previous=boss.trail[index-1];
      if(!sameOutsideSide(p))break;
      length+=Math.hypot(p.x-previous.x,p.y-previous.y);if(length>=720)break;
    }
    index=Math.max(1,Math.min(index,boss.trail.length-2));
    if(!sameOutsideSide(boss.trail[index]))index=Math.max(1,index-1);
    boss.aimSlackTrail=boss.trail.slice(index).map(p=>({x:p.x,y:p.y}));
    boss.aimNeckCount=Math.ceil(Math.hypot(head.x-boss.aimSlackTrail[0].x,head.y-boss.aimSlackTrail[0].y)/42);
  }

  function isChainCorridorPart(boss,part,index) {
    if(['P2_FRONT_ENTER','P2_LASER'].includes(boss.pathState)&&index<=(boss.frontNeckCount||0))return false;
    return (boss.corridors||[]).some(lane=>{
      const dx=lane.end.x-lane.start.x,dy=lane.end.y-lane.start.y,length=dx*dx+dy*dy;
      const t=((part.x-lane.start.x)*dx+(part.y-lane.start.y)*dy)/(length||1);
      return t>=0&&t<=1&&Math.hypot(part.x-lane.start.x-t*dx,part.y-lane.start.y-t*dy)<3;
    });
  }

  function beginChainFrontBob(boss) {
    const head=boss.segments[0];
    boss.frontPatrol={goal:head.y<CONFIG.CANVAS_HEIGHT/2?CONFIG.CANVAS_HEIGHT-76:76,
      velocity:0,speed:300,targetSpeed:260+Math.random()*120,changeTimer:.8+Math.random()*.7};
  }

  function updateChainFrontPatrol(boss,dt) {
    if(!boss.frontPatrol)beginChainFrontBob(boss);
    const patrol=boss.frontPatrol,head=boss.segments[0],distance=Math.abs(patrol.goal-head.y),direction=Math.sign(patrol.goal-head.y);
    patrol.changeTimer-=dt;
    if(patrol.changeTimer<=0){patrol.targetSpeed=240+Math.random()*140;patrol.changeTimer=.8+Math.random()*.8;}
    patrol.speed+=(patrol.targetSpeed-patrol.speed)*(1-Math.exp(-2.2*dt));
    const desired=direction*Math.min(patrol.speed,Math.sqrt(2*700*distance));
    patrol.velocity+=Math.max(-700*dt,Math.min(700*dt,desired-patrol.velocity));
    const movement=direction*Math.max(0,direction*patrol.velocity*dt),y=distance<=Math.abs(movement)+1e-6?patrol.goal:head.y+movement;
    placeChainFrontHead(boss,{x:boss.frontAnchor.x,y});head.angle=Math.PI;
    if(y===patrol.goal){patrol.goal=patrol.goal===76?CONFIG.CANVAS_HEIGHT-76:76;patrol.velocity=0;patrol.targetSpeed=250+Math.random()*130;}
  }

  function reserveChainFrontNeck(boss) {
    if(boss.frontNeck)return;
    const head=boss.segments[0],first=(boss.frontNeckCount||48)+20;
    let count=first;
    for(;count<Math.min(boss.segments.length-1,first+180);count++) {
      const p=boss.segments[count];
      if(p.x>CONFIG.CANVAS_WIDTH+160 && count*42-Math.hypot(p.x-head.x,p.y-head.y)>850)break;
    }
    count=Math.min(count,boss.segments.length-1);
    boss.frontNeck={baseCount:boss.frontNeckCount,count,anchor:{x:boss.segments[count].x,y:boss.segments[count].y},
      rest:boss.segments.slice(0,count+1).map(p=>({x:p.x,y:p.y})),origin:{x:head.x,y:head.y}};
    boss.frontNeckCount=count;
  }

  function moveChainFrontNeck(boss,point) {
    const neck=boss.frontNeck,n=neck.count,parts=boss.segments;
    if(boss.frontStrike?.phase==='RECOVER'){restoreChainFrontNeck(boss);return;}
    // Guide the visible neck smoothly; solve the spare links only behind the screen.
    let bridgeIndex=1;while(bridgeIndex<n&&neck.rest[bridgeIndex].x<CONFIG.CANVAS_WIDTH+300)bridgeIndex++;
    const bridge=neck.rest[bridgeIndex],strike=boss.frontStrike,back=(strike?.recoilFacing??strike?.neckAimAngle??strike?.angle??Math.PI)+Math.PI;
    const control1={x:point.x+Math.cos(back)*170,y:point.y+Math.sin(back)*170};
    const control2={x:bridge.x-170,y:bridge.y},guide=[{...point,distance:0}];
    for(let step=1;step<=100;step++) {
      const t=step/100,u=1-t,x=u*u*u*point.x+3*u*u*t*control1.x+3*u*t*t*control2.x+t*t*t*bridge.x,
        y=u*u*u*point.y+3*u*u*t*control1.y+3*u*t*t*control2.y+t*t*t*bridge.y,previous=guide.at(-1);
      guide.push({x,y,distance:previous.distance+Math.hypot(x-previous.x,y-previous.y)});
    }
    Object.assign(parts[0],point);let cursor=0,rootIndex=1;
    for(let i=1;i<n;i++) {
      const targetDistance=i*42;
      while(cursor<guide.length-2&&guide[cursor+1].distance<targetDistance)cursor++;
      const a=guide[cursor],b=guide[cursor+1],fraction=(targetDistance-a.distance)/(b.distance-a.distance||1),previous=parts[i-1];
      const x=a.x+(b.x-a.x)*fraction,y=a.y+(b.y-a.y)*fraction,d=Math.hypot(x-previous.x,y-previous.y)||1;
      parts[i].x=previous.x+(x-previous.x)*42/d;parts[i].y=previous.y+(y-previous.y)*42/d;rootIndex=i;
      if(parts[i].x>=CONFIG.CANVAS_WIDTH+180)break;
    }
    const root={x:parts[rootIndex].x,y:parts[rootIndex].y};
    for(let i=rootIndex+1;i<n;i++)parts[i].x=Math.max(CONFIG.CANVAS_WIDTH+120,parts[i].x);
    for(let iteration=0;iteration<120;iteration++) {
      Object.assign(parts[n],neck.anchor);
      for(let i=n-1;i>=rootIndex;i--) {
        const a=parts[i+1],b=parts[i],d=Math.hypot(b.x-a.x,b.y-a.y)||1;
        b.x=a.x+(b.x-a.x)*42/d;b.y=a.y+(b.y-a.y)*42/d;
        if(i>rootIndex)b.x=Math.max(CONFIG.CANVAS_WIDTH+120,b.x);
      }
      Object.assign(parts[rootIndex],root);
      for(let i=rootIndex+1;i<=n;i++) {
        const a=parts[i-1],b=parts[i],d=Math.hypot(b.x-a.x,b.y-a.y)||1;
        b.x=Math.max(CONFIG.CANVAS_WIDTH+120,a.x+(b.x-a.x)*42/d);b.y=a.y+(b.y-a.y)*42/d;
      }
      if(Math.hypot(parts[n].x-neck.anchor.x,parts[n].y-neck.anchor.y)<.001)break;
    }
    for(let i=1;i<=n;i++)parts[i].angle=Math.atan2(parts[i-1].y-parts[i].y,parts[i-1].x-parts[i].x);
    boss.x=point.x;boss.y=point.y;neck.visibleRootIndex=rootIndex;
  }

  function restoreChainFrontNeck(boss) {
    const strike=boss.frontStrike,neck=boss.frontNeck,parts=boss.segments,n=neck.count;
    if(!strike.recoveryPoses)strike.recoveryPoses=parts.slice(0,n+1).map(p=>({x:p.x,y:p.y}));
    const t=Math.min(1,strike.elapsed),ease=t*t*(3-2*t),rest=neck.rest;
    let visibleEnd=1;
    while(visibleEnd<n&&rest[visibleEnd].x<CONFIG.CANVAS_WIDTH+180)visibleEnd++;
    Object.assign(parts[0],strike.start);
    // Restore the visible joints by angle, so links stay 42px and cannot fold up.
    for(let i=1;i<=visibleEnd;i++) {
      const oldA=strike.recoveryPoses[i-1],oldB=strike.recoveryPoses[i];
      const from=Math.atan2(oldB.y-oldA.y,oldB.x-oldA.x),to=Math.atan2(rest[i].y-rest[i-1].y,rest[i].x-rest[i-1].x);
      const delta=(to-from+Math.PI*3)%(Math.PI*2)-Math.PI,angle=from+delta*ease;
      parts[i].x=parts[i-1].x+Math.cos(angle)*42;parts[i].y=parts[i-1].y+Math.sin(angle)*42;
    }
    // The offscreen reserve absorbs the restoration while the laid corridors stay fixed.
    for(let i=visibleEnd+1;i<=n;i++) {
      parts[i].x=strike.recoveryPoses[i].x+(rest[i].x-strike.recoveryPoses[i].x)*ease;
      parts[i].y=strike.recoveryPoses[i].y+(rest[i].y-strike.recoveryPoses[i].y)*ease;
    }
    const root={x:parts[visibleEnd].x,y:parts[visibleEnd].y};
    for(let iteration=0;iteration<120;iteration++) {
      Object.assign(parts[n],neck.anchor);
      for(let i=n-1;i>=visibleEnd;i--) {
        const a=parts[i+1],b=parts[i],d=Math.hypot(b.x-a.x,b.y-a.y)||1;
        b.x=a.x+(b.x-a.x)*42/d;b.y=a.y+(b.y-a.y)*42/d;if(i>visibleEnd)b.x=Math.max(CONFIG.CANVAS_WIDTH+120,b.x);
      }
      Object.assign(parts[visibleEnd],root);
      for(let i=visibleEnd+1;i<=n;i++) {
        const a=parts[i-1],b=parts[i],d=Math.hypot(b.x-a.x,b.y-a.y)||1;
        b.x=a.x+(b.x-a.x)*42/d;b.y=a.y+(b.y-a.y)*42/d;if(i>visibleEnd)b.x=Math.max(CONFIG.CANVAS_WIDTH+120,b.x);
      }
      if(Math.hypot(parts[n].x-neck.anchor.x,parts[n].y-neck.anchor.y)<0.001)break;
    }
    if(t>=1)for(let i=0;i<=n;i++)Object.assign(parts[i],rest[i]);
    for(let i=1;i<=n;i++)parts[i].angle=Math.atan2(parts[i-1].y-parts[i].y,parts[i-1].x-parts[i].x);
    boss.x=parts[0].x;boss.y=parts[0].y;
  }

  function beginChainRecoil(boss,strike) {
    strike.phase='RECOIL';strike.elapsed=0;
    strike.recoilFacing=boss.segments[0].angle;
    strike.recoilVelocity={x:0,y:0};
  }

  function finishChainFrontAttack(boss,strike) {
    boss.frontNeckCount=boss.frontNeck.baseCount;boss.frontNeck=null;boss.segments[0].angle=Math.PI;
    boss.nextFrontAttack=strike.type==='WHIP'?'LUNGE':'WHIP';boss.frontStrike=null;
    boss.frontStrikeCooldown=11+Math.random()*3;boss.headLaserCooldown=Math.max(1,boss.headLaserCooldown);
    if(boss.frontPatrol)boss.frontPatrol.velocity=0;
  }

  function beginChainFrontStrike(boss,type=boss.nextFrontAttack||'LUNGE') {
    if(boss.pathState!=='P2_LASER'||boss.frontStrike)return false;
    reserveChainFrontNeck(boss);
    const head=boss.segments[0],p=state.player||{x:200,y:360},dx=p.x-head.x,dy=p.y-head.y,d=Math.hypot(dx,dy)||1;
    const distance=Math.max(0,Math.min(650,d-100));
    boss.frontStrike={type,neckAimAngle:Math.PI,phase:'WARN',timer:1.1,elapsed:0,speed:350,travelled:0,start:{x:head.x,y:head.y},
      end:{x:head.x+dx/d*distance,y:head.y+dy/d*distance},angle:Math.atan2(dy,dx),distance};
    if(type==='WHIP') {
      const strike=boss.frontStrike;strike.prepared={x:head.x-360,y:head.y};
      const pivot=boss.segments.find((part,i)=>i>0&&i<boss.frontNeck.count&&part.x>CONFIG.CANVAS_WIDTH+120)||boss.frontNeck.anchor;
      strike.previewPivot={x:pivot.x,y:pivot.y};strike.direction=head.y<CONFIG.CANVAS_HEIGHT/2?1:-1;
    }
    state.lasers=state.lasers.filter(l=>!(l.chainOwnerId===boss.id&&l.kind==='CHAIN_HEAD'));
    return true;
  }

  function getChainWhipDrive(strike,time) {
    const smooth=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u);};
    if(time<0.45)return -0.16*smooth(time/0.45);
    if(time<1.35)return -0.16+(strike.topDrive+0.16)*smooth((time-0.45)/0.9);
    if(time<1.7)return strike.topDrive;
    if(time<2.9)return strike.topDrive+(strike.bottomDrive-strike.topDrive)*smooth((time-1.7)/1.2);
    if(time<3.25)return strike.bottomDrive;
    return strike.bottomDrive*(1-smooth((time-3.25)/0.95));
  }

  function initializeChainWhipPhysics(strike) {
    const count=strike.pivotIndex;
    strike.whipAngles=new Float64Array(count);strike.whipVelocity=new Float64Array(count);strike.whipAcceleration=new Float64Array(count);
    strike.whipBaseAngles=new Float64Array(count);
    for(let j=0;j<count;j++) {
      const i=count-1-j,a=strike.poses[i+1],b=strike.poses[i];
      strike.whipBaseAngles[j]=Math.atan2(b.y-a.y,b.x-a.x);
    }
    const length=count*42,pivotY=strike.pivot.y;
    // Drive past both playable edges. Inertia may carry the tip farther, naturally.
    strike.topDrive=Math.min(1.1,Math.asin(Math.min(.9,Math.max(.1,(pivotY-32)/length)))+0.30);
    strike.bottomDrive=-Math.min(1.1,Math.asin(Math.min(.9,Math.max(.1,(CONFIG.CANVAS_HEIGHT-32-pivotY)/length)))+0.30);
    strike.whipClock=0;
  }

  function advanceChainWhipPhysics(boss,strike,dt) {
    const count=strike.pivotIndex,angle=strike.whipAngles,velocity=strike.whipVelocity;
    // Torsional springs exchange torque between neighbors. The free, heavier tip
    // lags and rebounds; only the hidden root is driven directly.
    let remaining=dt;
    while(remaining>1e-9) {
      const h=Math.min(1/240,remaining);strike.whipClock+=h;
      angle[0]=getChainWhipDrive(strike,strike.whipClock);velocity[0]=0;
      const acceleration=strike.whipAcceleration;
      for(let j=1;j<count;j++) {
        const settling=strike.phase==='SETTLE',pull=settling?65*Math.min(1,strike.elapsed/.4):0;
        const torque=1200*(angle[j-1]-angle[j])+(j<count-1?1200*(angle[j+1]-angle[j]):0)-pull*angle[j];
        acceleration[j]=(torque-(settling?22:3.8)*velocity[j])/(1+j/Math.max(1,count-1));
      }
      for(let j=1;j<count;j++) {
        velocity[j]=Math.max(-5.5,Math.min(5.5,velocity[j]+acceleration[j]*h));angle[j]+=velocity[j]*h;
        const delta=angle[j]-angle[j-1];
        if(Math.abs(delta)>0.65){angle[j]=angle[j-1]+Math.sign(delta)*0.65;velocity[j]*=0.6;}
      }
      remaining-=h;
    }
    for(let j=0;j<count;j++) {
      const i=count-1-j,next=boss.segments[i+1],rotation=strike.whipBaseAngles[j]+angle[j];
      boss.segments[i].x=next.x+Math.cos(rotation)*42;boss.segments[i].y=next.y+Math.sin(rotation)*42;
    }
    for(let i=0;i<count;i++) {
      const a=boss.segments[i],b=boss.segments[i+1];a.angle=Math.atan2(a.y-b.y,a.x-b.x);
    }
  }

  function updateChainFrontStrike(boss,dt) {
    const strike=boss.frontStrike,head=boss.segments[0];if(!strike)return;
    if(strike.phase==='WARN') {
      strike.timer=Math.max(0,strike.timer-dt);
      const progress=1-strike.timer/1.1,easeAim=progress*progress*(3-2*progress);
      const aimDelta=(strike.angle-Math.PI+Math.PI*3)%(Math.PI*2)-Math.PI;
      strike.neckAimAngle=strike.type==='WHIP'?Math.PI:Math.PI+aimDelta*easeAim;head.angle=strike.neckAimAngle;
      if(strike.type!=='WHIP')placeChainFrontHead(boss,strike.start);
      if(strike.type==='WHIP') {
        const t=1-strike.timer/1.1,ease=t*t*(3-2*t);
        placeChainFrontHead(boss,{x:strike.start.x+(strike.prepared.x-strike.start.x)*ease,y:strike.start.y});head.angle=Math.PI;
      }
      if(strike.timer<=0){
        strike.elapsed=0;triggerCameraShake(0.18,4);
        if(strike.type==='WHIP') {
          strike.phase='SWING';strike.pivotIndex=boss.segments.findIndex((part,i)=>i>0&&i<boss.frontNeck.count&&part.x>CONFIG.CANVAS_WIDTH+120);
          if(strike.pivotIndex<1)strike.pivotIndex=boss.frontNeck.count;
          const pivot=boss.segments[strike.pivotIndex];strike.pivot={x:pivot.x,y:pivot.y};
          strike.poses=boss.segments.slice(0,strike.pivotIndex+1).map(part=>({x:part.x,y:part.y,angle:part.angle}));
          initializeChainWhipPhysics(strike);
        } else strike.phase='OUT';
      }
      return;
    }
    if(strike.phase==='SWING') {
      const u=Math.max(0,Math.min(1,(strike.whipClock-3.5)/.7)),ease=u*u*(3-2*u),speedScale=1.45-.45*ease;
      const step=Math.min(dt,Math.max(0,(4.2-strike.whipClock)/speedScale));strike.elapsed+=step;
      advanceChainWhipPhysics(boss,strike,step*speedScale);
      if(!strike.crackShake&&strike.whipClock>=1.0){strike.crackShake=true;triggerCameraShake(0.16,5);}
      if(!strike.recoilShake&&strike.whipClock>=2.4){strike.recoilShake=true;triggerCameraShake(0.12,3);}
      boss.x=head.x;boss.y=head.y;
      if(strike.whipClock>=4.2-1e-9){strike.phase='SETTLE';strike.elapsed=0;}
      return;
    }
    if(strike.phase==='OUT') {
      const remaining=Math.max(0,strike.distance-strike.travelled),desired=Math.min(1100,Math.sqrt(2*3400*remaining));
      strike.speed+=Math.max(-4000*dt,Math.min(4000*dt,desired-strike.speed));
      strike.travelled=Math.min(strike.distance,strike.travelled+strike.speed*dt);
      placeChainFrontHead(boss,{x:strike.start.x+Math.cos(strike.angle)*strike.travelled,y:strike.start.y+Math.sin(strike.angle)*strike.travelled});head.angle=strike.angle;
      if(strike.travelled>=strike.distance){triggerCameraShake(0.12,2);beginChainRecoil(boss,strike);}
      return;
    }
    if(strike.phase==='SETTLE') {
      strike.elapsed+=dt;advanceChainWhipPhysics(boss,strike,dt);boss.x=head.x;boss.y=head.y;
      // Let the same chain settle under damping; never send it into a separate loop.
      const error=Math.hypot(head.x-strike.prepared.x,head.y-strike.prepared.y),speed=Math.max(...Array.from(strike.whipVelocity,Math.abs));
      if(error<.35&&speed<.015)beginChainRecoil(boss,strike);
      return;
    }
    if(strike.phase==='RECOIL') {
      strike.elapsed+=dt;let remaining=dt;
      while(remaining>1e-9) {
        const h=Math.min(1/120,remaining),v=strike.recoilVelocity;
        const u=Math.min(1,strike.elapsed/.45),pull=u*u*(3-2*u);
        v.x+=(12*pull*(strike.start.x-head.x)-8*v.x)*h;v.y+=(12*pull*(strike.start.y-head.y)-8*v.y)*h;
        const speed=Math.hypot(v.x,v.y);if(speed>340){v.x*=340/speed;v.y*=340/speed;}
        head.x+=v.x*h;head.y+=v.y*h;remaining-=h;
      }
      placeChainFrontHead(boss,{x:head.x,y:head.y});head.angle=strike.recoilFacing??strike.angle;
      if(Math.hypot(head.x-strike.start.x,head.y-strike.start.y)<.35&&Math.hypot(strike.recoilVelocity.x,strike.recoilVelocity.y)<3){strike.phase='RECOVER';strike.elapsed=0;}
      return;
    }
    strike.elapsed+=dt;placeChainFrontHead(boss,strike.start);
    let delta=(Math.PI-head.angle+Math.PI*3)%(Math.PI*2)-Math.PI;head.angle+=delta*Math.min(1,dt*8);
    if(strike.elapsed>=1)finishChainFrontAttack(boss,strike);
  }

  function followChainCurve(boss,dt,speed,brake=false) {
    const points=boss.travelCurve,last=points[points.length-1],remaining=last.distance-boss.curveDistance;
    if(brake)speed=Math.min(speed,Math.sqrt(Math.max(0,2*700*remaining)));
    boss.curveDistance=Math.min(last.distance,boss.curveDistance+speed*dt);
    while(boss.curveCursor<points.length-2&&points[boss.curveCursor+1].distance<boss.curveDistance)boss.curveCursor++;
    const a=points[boss.curveCursor],b=points[boss.curveCursor+1],t=(boss.curveDistance-a.distance)/(b.distance-a.distance||1);
    pushChainHead(boss,{x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});return boss.curveDistance>=last.distance;
  }

  function setChainTransit(boss,target,{arrival=null}={}) {
    const h=boss.segments[0],W=CONFIG.CANVAS_WIDTH,H=CONFIG.CANVAS_HEIGHT,margin=300+Math.random()*180;
    const corners=[{x:-margin,y:-margin},{x:W+margin,y:-margin},{x:W+margin,y:H+margin},{x:-margin,y:H+margin}];
    const adjacent=point=>point.x<0?[0,3]:point.x>W?[1,2]:point.y<0?[0,1]:[3,2];
    const nearest=(point,list)=>list.reduce((best,i)=>Math.hypot(point.x-corners[i].x,point.y-corners[i].y)<Math.hypot(point.x-corners[best].x,point.y-corners[best].y)?i:best,list[0]);
    const goal=arrival||{x:W+200,y:target.y},start=nearest(h,adjacent(h)),end=nearest(goal,adjacent(goal));
    const clockwise=(end-start+4)%4,counterclockwise=(start-end+4)%4;
    const direction=clockwise===counterclockwise?(Math.random()<0.5?-1:1):clockwise<counterclockwise?1:-1;
    const count=Math.min(clockwise,counterclockwise);
    const points=[{x:h.x,y:h.y},{x:h.x+Math.cos(h.angle)*180,y:h.y+Math.sin(h.angle)*180}];
    for(let i=0;i<=count;i++)points.push(corners[(start+direction*i+8)%4]);
    // Approach the far arrival from the side, never double back along the same line.
    const dx=target.x-goal.x,dy=target.y-goal.y,d=Math.hypot(dx,dy)||1;
    const left={x:goal.x-dy/d*600,y:goal.y+dx/d*600},right={x:goal.x+dy/d*600,y:goal.y-dx/d*600};
    const last=points.at(-1),elbow=Math.hypot(left.x-last.x,left.y-last.y)<Math.hypot(right.x-last.x,right.y-last.y)?left:right;
    points.push(elbow,goal,target);setChainCurve(boss,points);
  }


  function prepareChainRush(boss) {
    const zone=boss.rushZones[boss.rushCount];boss.usedRushZones.push(zone);
    const x=180+Math.random()*(CONFIG.CANVAS_WIDTH-360),y=140+Math.random()*(CONFIG.CANVAS_HEIGHT-280);
    const origins=[{source:{x:-180,y},arrival:{x:-1500,y}},{source:{x:CONFIG.CANVAS_WIDTH+180,y},arrival:{x:CONFIG.CANVAS_WIDTH+1500,y}},
      {source:{x,y:-180},arrival:{x,y:-1500}},{source:{x,y:CONFIG.CANVAS_HEIGHT+180},arrival:{x,y:CONFIG.CANVAS_HEIGHT+1500}}];
    boss.rushSource=origins[zone].source;boss.rushArrival=origins[zone].arrival;
    boss.pathState='P2_TRANSIT';boss.rushTimer=0;boss.rushAimLocked=false;
    if(boss.rushCount===0){const h=boss.segments[0];setChainCurve(boss,[{x:h.x,y:h.y},boss.rushArrival,boss.rushSource]);}
    else setChainTransit(boss,boss.rushSource,{arrival:boss.rushArrival});
  }

  function updateChainMotion(boss,dt) {
    boss.motionDt=dt;
    const head=boss.segments[0],phase=boss.pathState;
    if(phase==='WAVE_ENTER' || phase==='BOSS_ENTER') {
      pushChainHead(boss,{x:head.x-420*dt,y:CONFIG.CANVAS_HEIGHT/2});
      if(boss.x<=CONFIG.CANVAS_WIDTH-210) {boss.pathState='ROAM';boss.entering=false;boss.roamCurveReady=false;}
    } else if(phase==='RETREAT') {
      followChainCurve(boss,dt,420);
      if(boss.segments.every(p=>p.x>CONFIG.CANVAS_WIDTH+110)) {seedChainEntry(boss);boss.pathState='BOSS_ENTER';}
    } else if(phase==='ROAM') {
      if(!boss.roamCurveReady)planChainRoam(boss);
      if(followChainCurve(boss,dt,420))planChainRoam(boss);
    } else if(phase==='P2_RETREAT') {
      followChainCurve(boss,dt,420);
      if(boss.segments.every(p=>p.x>CONFIG.CANVAS_WIDTH+110)) {
        while(boss.segments.length<1400){const part=makeChainSegment(boss.segments.length);part.fireCooldown=3+Math.random()*8;part.currentCooldown=6+Math.random()*24;boss.segments.push(part);}
        boss.growthDone=true;boss.p2BulletGap=2.2;boss.p2BodyLaserGap=3.2;seedChainEntry(boss);prepareChainRush(boss);
      }
    } else if(phase==='P2_TRANSIT') {
      if(followChainCurve(boss,dt,560,true)){boss.pathState='P2_AIM';boss.rushTimer=0;boss.entering=false;reserveChainAimNeck(boss);}
    } else if(phase==='P2_AIM') {
      boss.rushTimer+=dt;const t=boss.rushTimer;
      const next={x:boss.rushSource.x+Math.sin(t*2)*12,y:boss.rushSource.y+Math.sin(t*2.4)*10};
      boss.trail=[next,...boss.aimSlackTrail];sampleChainBody(boss);
      if(!boss.rushAimLocked)head.angle=Math.atan2((state.player?.y??360)-head.y,(state.player?.x??200)-head.x);
      if(t>=1.05 && !boss.rushAimLocked){boss.rushAimLocked=true;boss.lockedRushAngle=head.angle;}
      if(boss.rushAimLocked)head.angle=boss.lockedRushAngle;
      if(t>=1.6) {
        boss.pathState='P2_DASH';boss.rushStart={x:head.x,y:head.y};boss.rushAngle=head.angle;boss.rushDistance=0;
        const crossing=chainRayAcrossScreen(head,head.angle),len=crossing?.far ?? 200;
        boss.rushEnd={x:head.x+Math.cos(head.angle)*len,y:head.y+Math.sin(head.angle)*len};boss.rushLength=len;
        boss.corridors.push({start:{x:head.x+Math.cos(head.angle)*(crossing?.near||0),y:head.y+Math.sin(head.angle)*(crossing?.near||0)},end:{...boss.rushEnd},edge:boss.usedRushZones.at(-1)});
        triggerCameraShake(0.15,3);
      }
    } else if(phase==='P2_DASH') {
      pushChainHead(boss,{x:head.x+Math.cos(boss.rushAngle)*1500*dt,y:head.y+Math.sin(boss.rushAngle)*1500*dt});head.angle=boss.rushAngle;boss.rushDistance+=1500*dt;
      if(boss.rushDistance>boss.rushLength+320) {
        boss.rushCount++;boss.pathState='P2_EXIT';boss.rushTimer=0;
      }
    } else if(phase==='P2_EXIT') {
      const a=Math.max(0,1-boss.rushTimer/0.65),b=Math.max(0,1-(boss.rushTimer+dt)/0.65),speed=560+940*(a*a+a*b+b*b)/3;
      pushChainHead(boss,{x:head.x+Math.cos(head.angle)*speed*dt,y:head.y+Math.sin(head.angle)*speed*dt});
      boss.rushTimer+=dt;
      if(boss.rushTimer>=0.65) {
        if(boss.rushCount===5){
          boss.pathState='P2_RETURN';
          boss.frontAnchor={x:CONFIG.CANVAS_WIDTH-140,y:Math.max(140,Math.min(CONFIG.CANVAS_HEIGHT-140,(state.player?.y||360)+(Math.random()-0.5)*180))};
          boss.frontJoint={x:CONFIG.CANVAS_WIDTH+1800,y:CONFIG.CANVAS_HEIGHT/2};
          setChainTransit(boss,boss.frontJoint,{arrival:{x:boss.frontJoint.x+400,y:boss.frontJoint.y}});
        } else prepareChainRush(boss);
      }
    } else if(phase==='P2_RETURN') {
      if(followChainCurve(boss,dt,560,true)){boss.pathState='P2_FRONT_ENTER';boss.slackTrail=boss.trail.map(p=>({x:p.x,y:p.y}));}
    } else if(phase==='P2_FRONT_ENTER') {
      const dx=boss.frontAnchor.x-head.x,dy=boss.frontAnchor.y-head.y,d=Math.hypot(dx,dy),speed=Math.min(560,Math.sqrt(2*700*d)),t=d?Math.min(1,speed*dt/d):1;
      placeChainFrontHead(boss,{x:head.x+dx*t,y:head.y+dy*t});
      if(t===1){boss.pathState='P2_LASER';boss.headLaserCooldown=1.5;boss.frontStrikeCooldown=7;beginChainFrontBob(boss);}
    } else if(phase==='P2_LASER') {
      if(!boss.frontStrike) {
        updateChainFrontPatrol(boss,dt);
        boss.frontStrikeCooldown=(boss.frontStrikeCooldown??7)-dt;
        if(boss.frontStrikeCooldown<=0)beginChainFrontStrike(boss);
      } else updateChainFrontStrike(boss,dt);
    }
    boss.x=head.x;boss.y=head.y;boss.rotation=head.angle+Math.PI/2;
    return !boss.entering;
  }

  function chainLocal(part,x,y) {
    const r=part.angle+Math.PI/2;
    return {x:part.x+(x*Math.cos(r)-y*Math.sin(r))*3,
      y:part.y+(x*Math.sin(r)+y*Math.cos(r))*3};
  }

  function getChainBladeCapsules(boss,visibleOnly=false) {
    const blades=[];
    for(let i=2;i<boss.segments.length;i+=2) {
      const part=boss.segments[i],extension=18+2*Math.sin(boss.age*5+i*0.7);
      if(visibleOnly&&(part.x<-100||part.x>CONFIG.CANVAS_WIDTH+100||part.y<-100||part.y>CONFIG.CANVAS_HEIGHT+100))continue;
      for(const side of [-1,1])blades.push({segmentIndex:i,a:chainLocal(part,side*(extension-10),0),
        b:chainLocal(part,side*(extension+10),0),radius:4});
    }
    for(const pose of getChainSawPoses(boss)) {
      const dx=Math.sin(pose.rotation)*16,dy=-Math.cos(pose.rotation)*16;
      blades.push({segmentIndex:0,a:{x:pose.x-dx,y:pose.y-dy},b:{x:pose.x+dx,y:pose.y+dy},radius:5});
    }
    return blades;
  }

  function getChainSawPoses(boss) {
    const head=boss.segments[0];
    return [-1,1].map(side=>{
      const sway=Math.sin(boss.age*8+side*0.6),p=chainLocal(head,side*4+2.5*sway,-17);
      return {...p,rotation:head.angle+Math.PI/2+0.28*sway,side};
    });
  }

  function fireChainLaser(boss,index=0) {
    const part=boss.segments[index],isHead=index===0;
    const origin=isHead?chainLocal(part,0,-22):part;
    const angle=!isHead && state.player?Math.atan2(state.player.y-origin.y,state.player.x-origin.x):part.angle;
    const beam=spawnLaserBeam({kind:isHead?'CHAIN_HEAD':'CHAIN_CURRENT',color:'Red',
      ox:origin.x,oy:origin.y,angle,length:2200,scale:1,widthMultiplier:2/3,
      damage:1,stunDuration:isHead?0:0.3,stage1Time:isHead?0.7:1.0,stage2Time:0.4,stage3Time:isHead?0.6:0.65,
      updateFn:beam=>{
        const p=isHead?chainLocal(part,0,-22):part;
        beam.ox=p.x;beam.oy=p.y;
        if(isHead)beam.angle=part.angle;
      }});
    beam.chainOwnerId=boss.id;beam.chainSegmentIndex=index;return beam;
  }

  function updateChainBoss(boss,dt) {
    if(boss.combat && boss.hp>0 && boss.hp<=boss.maxHp*0.4)beginChainPhase2(boss);
    const canAttack=updateChainMotion(boss,dt),phase2=boss.phase2Triggered;
    const visible=part=>part.x>=0&&part.x<=CONFIG.CANVAS_WIDTH&&part.y>=0&&part.y<=CONFIG.CANVAS_HEIGHT;
    for(let i=1;i<boss.segments.length;i+=2) {
      const part=boss.segments[i];if(!canAttack)continue;part.fireCooldown-=dt;
      if(phase2)continue;
      if(part.fireCooldown<=0) {
        part.fireCooldown+=(boss.combat?4.8:7.2)+i*0.025;
        if(state.enemyBullets.length>=(boss.combat?32:16))continue;
        for(const side of [-1,1]) {
          const m=chainLocal(part,side*10,0),angle=part.angle+Math.PI/2+(side<0?Math.PI:0);
          spawnEnemyBullet(m.x,m.y,Math.cos(angle)*220,Math.sin(angle)*220,'Orb','Red');
        }
      }
    }
    if(phase2&&canAttack) {
      boss.p2BulletGap=Math.max(0,(boss.p2BulletGap||0)-dt);
      boss.p2BodyLaserGap=Math.max(0,(boss.p2BodyLaserGap||0)-dt);
      if(boss.p2BulletGap<=0 && state.enemyBullets.length<=14) {
        const gun=boss.segments.slice(1).filter((p,n)=>p.kind==='GUN'&&visible(p)&&isChainCorridorPart(boss,p,n+1)&&p.fireCooldown<=0).sort((a,b)=>a.fireCooldown-b.fireCooldown)[0];
        if(gun) {
          for(const side of [-1,1]) {const m=chainLocal(gun,side*10,0),angle=gun.angle+Math.PI/2+(side<0?Math.PI:0);spawnEnemyBullet(m.x,m.y,Math.cos(angle)*220,Math.sin(angle)*220,'Orb','Red');}
          gun.fireCooldown=9+Math.random()*5;boss.p2BulletGap=0.8+Math.random()*0.4;
        }
      }
    }
    const headCanAttack=canAttack && (!phase2 || (boss.pathState==='P2_LASER'&&!boss.frontStrike));
    if(headCanAttack)boss.headLaserCooldown-=dt;
    boss.laserStartGap=Math.max(0,boss.laserStartGap-dt);
    const nextGap=()=>phase2?0.85+Math.random()*0.25:1.3+Math.random()*0.4;
    if(headCanAttack && boss.headLaserCooldown<=0 && boss.laserStartGap<=1e-9) {
      fireChainLaser(boss,0);boss.headLaserCooldown=10;boss.laserStartGap=nextGap();
    }
    // Personal cooldowns keep running; space new charges individually, never in groups.
    for(let i=1;i<boss.segments.length;i++) {
      if(canAttack)boss.segments[i].currentCooldown-=dt;
    }
    if(canAttack && (!phase2||boss.p2BodyLaserGap<=0) && !['OUT','RECOIL','SWING','SETTLE'].includes(boss.frontStrike?.phase) && boss.laserStartGap<=1e-9) {
      let ready=-1;
      for(let i=1;i<boss.segments.length;i++)if((!phase2||(visible(boss.segments[i])&&isChainCorridorPart(boss,boss.segments[i],i))) && boss.segments[i].currentCooldown<=0 &&
          (ready<0 || boss.segments[i].currentCooldown<boss.segments[ready].currentCooldown))ready=i;
      if(ready>=0) {
        const part=boss.segments[ready];fireChainLaser(boss,ready);
        part.currentCooldown=phase2?10+Math.random()*6:boss.combat?part.currentBossInterval:part.currentWaveInterval;
        if(phase2)boss.p2BodyLaserGap=1.6+Math.random()*0.6;
        boss.laserStartGap=nextGap();
      }
    }
    const p=state.player;
    if(p) {
      const harmlessNeck=boss.frontStrike?.phase==='WARN'?(boss.frontNeck?.count||0):-1;
      const bladeHit=getChainBladeCapsules(boss,true).some(blade=>blade.segmentIndex>harmlessNeck&&distSqPointToSegment(p.x,p.y,blade.a.x,blade.a.y,blade.b.x,blade.b.y)<(blade.radius+p.hitboxRadius)**2);
      if(bladeHit)damagePlayer(2,'CHAIN BLADE');
      else if(boss.segments.some((part,i)=>i>harmlessNeck&&Math.hypot(p.x-part.x,p.y-part.y)<21+p.hitboxRadius) ||
          ((boss.pathState==='P2_DASH'||['OUT','SWING'].includes(boss.frontStrike?.phase)) && distSqPointToSegment(p.x,p.y,boss.prevX,boss.prevY,boss.x,boss.y)<(21+p.hitboxRadius)**2))damagePlayer(1,'CHAIN BODY');
    }
  }

  function renderChainBoss(boss) {
    const crop=(path,source,x,y,angle)=>{
      const im=assets.images.get(`bosses/Chain_Boss/Parts/${path}.png`);if(!im)return;
      ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.rotate(angle);ctx.imageSmoothingEnabled=false;
      ctx.drawImage(im,...source,-source[2]*1.5,-source[3]*1.5,source[2]*3,source[3]*3);ctx.restore();
    };
    // Mechanical spine is drawn behind the original sprites, with no gaps at bends.
    ctx.save();ctx.lineWidth=9;ctx.strokeStyle='#263238';ctx.beginPath();
    boss.segments.forEach((p,i)=>{
      const previous=i?boss.segments[i-1]:null;
      if(previous&&Math.hypot(p.x-previous.x,p.y-previous.y)<70){ctx.moveTo(previous.x,previous.y);ctx.lineTo(p.x,p.y);}
    });ctx.stroke();ctx.restore();
    for(let i=boss.segments.length-1;i>=0;i--) {
      const part=boss.segments[i],rotation=part.angle+Math.PI/2;
      if(part.x<-100||part.x>CONFIG.CANVAS_WIDTH+100||part.y<-100||part.y>CONFIG.CANVAS_HEIGHT+100)continue;
      if(part.kind==='HEAD') {
        for(const pose of getChainSawPoses(boss)) {
          crop('Head_And_Saws',pose.side<0?[8,0,8,14]:[16,0,8,14],pose.x,pose.y,pose.rotation);
        }
        crop('Head_And_Saws',[8,16,16,16],part.x,part.y,rotation);
      } else {
        if(part.kind==='BLADE')for(const side of [-1,1]) {
          const p=chainLocal(part,side*(18+2*Math.sin(boss.age*5+i*0.7)),0);
          // The source contains TWO separate knives: use one half on each side.
          crop('Blade',side<0?[8,3,8,24]:[17,3,8,24],p.x,p.y,rotation+side*Math.PI/2);
        }
        crop(part.kind==='GUN'?'Body_Gun':'Body_Blade',[4,8,24,16],part.x,part.y,rotation);
      }
    }
    if(boss.pathState==='P2_AIM') {
      const h=boss.segments[0],length=2200;
      ctx.save();ctx.translate(h.x,h.y);ctx.rotate(h.angle);
      ctx.fillStyle=boss.rushAimLocked?'rgba(255,45,70,0.32)':'rgba(255,65,85,0.17)';ctx.fillRect(0,-35,length,70);
      ctx.strokeStyle='#ff6279';ctx.lineWidth=2;ctx.strokeRect(0,-35,length,70);ctx.fillStyle='#ffc3ca';ctx.fillRect(0,-1,length,2);ctx.restore();
      ctx.save();ctx.strokeStyle='#ff667c';ctx.lineWidth=3;ctx.beginPath();ctx.arc(h.x,h.y,40-12*Math.min(1,boss.rushTimer/1.6),0,Math.PI*2);ctx.stroke();ctx.restore();
    }
    if(boss.frontStrike?.phase==='WARN'&&boss.frontStrike.type==='WHIP') {
      const strike=boss.frontStrike,pivot=strike.previewPivot,radius=Math.hypot(strike.prepared.x-pivot.x,strike.prepared.y-pivot.y)+90;
      const angle=Math.atan2(strike.prepared.y-pivot.y,strike.prepared.x-pivot.x);
      ctx.save();ctx.fillStyle='rgba(255,55,80,0.15)';ctx.strokeStyle='#ff697f';ctx.lineWidth=2;ctx.beginPath();
      ctx.moveTo(pivot.x,pivot.y);ctx.arc(pivot.x,pivot.y,radius,angle-1.3,angle+1.3);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
    }
    if(boss.frontStrike?.phase==='WARN'&&boss.frontStrike.type!=='WHIP') {
      const strike=boss.frontStrike,progress=1-strike.timer/1.1;
      ctx.save();ctx.translate(strike.start.x,strike.start.y);ctx.rotate(strike.angle);
      ctx.fillStyle=`rgba(255,55,80,${0.12+progress*0.15})`;ctx.fillRect(0,-100,strike.distance+55,200);
      ctx.strokeStyle='#ff667d';ctx.lineWidth=2;ctx.strokeRect(0,-100,strike.distance+55,200);
      ctx.fillStyle='#ffd7de';ctx.fillRect(0,-1,strike.distance+55,2);
      ctx.restore();
      ctx.save();ctx.strokeStyle='#ff667d';ctx.lineWidth=3;ctx.beginPath();ctx.arc(strike.end.x,strike.end.y,42-10*progress,0,Math.PI*2);ctx.stroke();ctx.restore();
    }
    if(boss.phase2Triggered) {
      ctx.save();ctx.font='bold 13px monospace';ctx.textAlign='center';ctx.fillStyle=boss.entering?'#ffbd76':'#e8c6d0';
      ctx.fillText(boss.entering?'2페이즈 전환 중 · 무적':'탄환은 몸통 관통 · 약점은 머리',CONFIG.CANVAS_WIDTH/2,138);ctx.restore();
    }
  }

  function previewChainCorridors(boss) {
    const p=state.player;p.invulnTimer=1e6;p.fireCooldown=1e6;
    try {for(let t=0;t<150&&boss.pathState!=='P2_LASER';t+=0.04)updateGame(0.04);}
    finally {p.hp=p.maxHp;p.invulnTimer=0;p.hitFlashTimer=0;p.fireCooldown=0.15;state.debugInvincible=false;}
    const blades=getChainBladeCapsules(boss,true);
    outer:for(let x=100;x<CONFIG.CANVAS_WIDTH-100;x+=60)for(let y=100;y<CONFIG.CANVAS_HEIGHT-70;y+=45) {
      if(boss.segments.some(part=>Math.hypot(x-part.x,y-part.y)<42))continue;
      if(blades.some(blade=>distSqPointToSegment(x,y,blade.a.x,blade.a.y,blade.b.x,blade.b.y)<(blade.radius+p.hitboxRadius+10)**2))continue;
      if(state.lasers.some(beam=>checkLaserHitsPlayer({...beam,stage:3},{x,y,hitboxRadius:p.hitboxRadius+10})))continue;
      if(state.enemyBullets.some(b=>Math.hypot(b.x-x,b.y-y)<30))continue;
      p.x=p.prevX=x;p.y=p.prevY=y;break outer;
    }
  }

  function startTierBoss(tier) {
    stopErrorHandPreview();
    if(tier===11)return startChainBoss({combat:true,campaign:true});
    const preserveAcidExposure = state.phase === 'WAVE' && state.currentTier === 15 && tier === 15;
    state.phase = 'BOSS';
    state.errorNodes=[];state.errorClones=[];state.errorWaves=[];state.errorEchoes=[];
    if(state.player) {
      state.player.corruptionRemaining=0;
      state.player.magneticSlowRemaining=0;
      if (!preserveAcidExposure) {
        state.player.acidExposure = 0;
        state.player.acidExposureFlash = 0;
      }
    }
    state.errorFx.remaining=0;state.errorFx.cooldown=7;
    state.electricVolleys = [];
    state.electricSweeps = [];
    state.empWaves = [];
    // Clear previous special hazards and tell remaining wave enemies to retreat
    state.lasers = [];
    state.missiles = [];
    state.globalBlastWaves = [];
    state.afterimages = [];
    state.explosions = [];
    state.dashWarnings = [];
    state.dashers = [];
    state.microBlackHoles = [];
    state.singularityDeath = null;
    state.chronosExecution = null;
    state.acidExecution = null;
    state.chronoZones = [];
    state.chronoArrows = [];
    state.chronoEchoBombs = [];
    state.chronoRewindBuffer = [];
    state.chronoPlayerTrail = [];
    state.chronoTimeline = [];
    state.chronoTimelineClock = 0;
    state.chronoTimeStop = null;
    state.chronoRewind = null;
    state.chronoRewindFx = null;
    state.acidSprays = [];
    state.acidJets = [];
    state.acidGasPuffs = [];
    state.acidBombs = [];
    state.acidDrums = [];
    state.acidExplosions = [];
    state.acidPools = [];
    state.acidGas = null;
    state.escorts = [];
    state.enemies = state.enemies.filter(e => !e.deathHandled && !e.isTier8Phase2Raider);
    for (const e of state.enemies) {
      e.retreating = true;
      e.entering = false;
    }

    // Tier 04 uses separated Boss_Body.png so rear fighters are not duplicated on the hull
    const relPath = tier === 4
      ? 'bosses/Tier_04/Boss_Body.png'
      : `bosses/Tier_${String(tier).padStart(2,'0')}/Boss.png`;
    const spec = SPRITE_SPECS[relPath];
    const maxHp = tier === 10 ? 2300 : tier === 9 ? 9500 : BOSS_HP_TABLE[tier] || (600 + tier * 500);

    const boss = {
      id: `tier-boss-${tier}-${Math.random().toString(36).slice(2)}`,
      kind: 'TIER_BOSS',
      tier,
      glitch: tier===12,
      prototype: false,
      barId: `Tier_${String(tier).padStart(2,'0')}`,
      path: relPath,
      spec,
      scale: CONFIG.SHIP_SCALE,
      x: CONFIG.CANVAS_WIDTH + 75,
      y: Math.round(CONFIG.CANVAS_HEIGHT / 2),
      prevX: CONFIG.CANVAS_WIDTH + 75,
      prevY: Math.round(CONFIG.CANVAS_HEIGHT / 2),
      homeX: CONFIG.ENEMY_MIN_X + 245,
      homeY: Math.round(CONFIG.CANVAS_HEIGHT / 2),
      hp: maxHp,
      maxHp,
      defeatedHandled: false,
      entering: true,
      retreating: false,
      age: 0.0,
      rotation: -Math.PI / 2,
      // Continuous movement phase variables so speed adjustments never cause position jumps
      phaseX: 0.0,
      phaseY: 0.0,
      moveSpeedFactor: 1.0,
      attackTimer: 1.15,
      patternStep: 0,
      hitFlash: 0.0,

      // Phase 2 common flags (Tiers 5~8)
      phase2Triggered: false,
      phase2Active: false,

      // Tier 04 Escort respawn tracker
      t4EscortRespawnTimers: [],

      // Tier 05 High-Speed Horizontal Forward Dash & Phase 2 Omnidirectional 5-Dash state machine
      dashState: 'NORMAL', // 'NORMAL' | 'WARN' | 'DASH' | 'OFFSCREEN' | 'RETURN' | 'P2_WARN' | 'P2_DASH' | 'P2_WAIT' | 'P2_RETURN'
      dashCooldown: 4.0,
      dashTimer: 0.0,
      dashStartX: 0,
      dashY: Math.round(CONFIG.CANVAS_HEIGHT / 2),
      dashVx: -1320,
      dashVy: 0,
      dashSideShotTimer: 0.0,
      p2TotalDashes: CONFIG.TIER5_P2_DASH_COUNT,
      p2DashesCompleted: 0,
      p2DirQueue: [],
      p2DirKey: 'R_TO_L',
      p2DashAngle: Math.PI,
      p2WarnStartX: 0,
      p2WarnStartY: 0,
      p2WarnEndX: 0,
      p2WarnEndY: 0,
      p2EnteredScreen: false,
      p2DashElapsed: 0,

      // Tier 06 4-Wing Missile Salvo & Phase 2 Full-Map Explosion state machine
      missileState: 'LOAD',
      missileStateTimer: 0.75,
      missileVolleyIndex: 0,
      salvoTargets: [],
      salvoFiredCount: 0,
      salvoShotTimer: 0.0,
      p2ExplosionCooldown: CONFIG.TIER6_P2_EXPLOSION_INTERVAL,

      // Tier 07 & Tier 08 Laser, Dasher & Phase 2 state machine
      laserCycleCount: 0,
      laserVariant: 0,
      laserMode: 'IDLE', // 'IDLE' | 'PRIMARY' | 'ULTIMATE'
      laserModeTimer: 0.95,
      ultCorridorY: Math.round(CONFIG.CANVAS_HEIGHT / 2),
      ultSweepDir: 1,
      dasherSpawnTimer: 0.85,
      dasherWaveCount: 0,
      dasherDirQueue: [],
      p2BlinkCount: 0,
      p2ActiveBeamId: null,
      p2Cooldown: 0.0,
      p2TotalWaves: CONFIG.TIER8_P2_WAVE_COUNT,
      p2WavesFired: 0,
      p2WaveTimer: 0.0,
      p2LastSafeLane: -1,
      p2CurrentSafeLane: -1
    };

    enforceRightThirdBound(boss);
    state.boss = boss;
    if(tier===12)initErrorBoss(boss);
    if(tier===13)initTier13Boss(boss);
    if(tier===14)initTier14Boss(boss);
    if(tier===15)initTier15Boss(boss);

    if (tier === 4) {
      state.escorts = [
        createTier4Escort(1, boss),
        createTier4Escort(2, boss)
      ];
      state.telemetry.tier4EscortCountObserved = 2;
    }

    updateHudBadges();
  }

  function startShadowBoss() {
    state.phase = 'FINAL_SHADOW';
    clearAllCombatHazards();

    const relPath = 'bosses/Final_Boss/Final_Boss_Shadow.png';
    const spec = SPRITE_SPECS[relPath];
    const maxHp = BOSS_HP_TABLE[9]; // 6500
    const boss = {
      kind: 'FINAL_SHADOW',
      tier: 9,
      barId: 'Final_Shadow',
      path: relPath,
      spec,
      scale: CONFIG.FINAL_BOSS_SCALE,
      x: CONFIG.CANVAS_WIDTH + 90,
      y: Math.round(CONFIG.CANVAS_HEIGHT / 2),
      prevX: CONFIG.CANVAS_WIDTH + 90,
      prevY: Math.round(CONFIG.CANVAS_HEIGHT / 2),
      homeX: CONFIG.ENEMY_MIN_X + 255,
      homeY: Math.round(CONFIG.CANVAS_HEIGHT / 2),
      hp: maxHp,
      maxHp,
      defeatedHandled: false,
      entering: true,
      retreating: false,
      age: 0.0,
      phaseX: 0.0,
      phaseY: 0.0,
      moveSpeedFactor: 1.0,
      attackTimer: 1.0,
      patternStep: 0,
      hitFlash: 0.0
    };
    enforceRightThirdBound(boss);
    state.boss = boss;
    state.floatingTexts.push({
      text: 'SHADOW BOSS APPROACHING',
      x: CONFIG.CANVAS_WIDTH / 2,
      y: 190,
      color: '#a782ff',
      timer: 2.0
    });
    updateHudBadges();
  }

  function startRevealedFinalBoss() {
    state.phase = 'FINAL_REVEALED';
    clearAllCombatHazards();

    const relPath = 'bosses/Final_Boss/Final_Boss_Revealed_Body.png';
    const spec = SPRITE_SPECS[relPath];
    const maxHp = BOSS_HP_TABLE[10]; // 20000
    const boss = {
      kind: 'FINAL_REVEALED',
      tier: 10,
      barId: 'Final_Revealed',
      path: relPath,
      spec,
      scale: CONFIG.FINAL_BOSS_SCALE,
      x: CONFIG.ENEMY_MIN_X + 265,
      y: Math.round(CONFIG.CANVAS_HEIGHT / 2),
      prevX: CONFIG.ENEMY_MIN_X + 265,
      prevY: Math.round(CONFIG.CANVAS_HEIGHT / 2),
      homeX: CONFIG.ENEMY_MIN_X + 265,
      homeY: Math.round(CONFIG.CANVAS_HEIGHT / 2),
      hp: maxHp,
      maxHp,
      defeatedHandled: false,
      entering: true,
      revealTimer: 0.9,
      retreating: false,
      dyingTimer: 0.0,
      age: 0.0,
      phaseX: 0.0,
      phaseY: 0.0,
      moveSpeedFactor: 1.0,
      attackTimer: 1.1,
      patternStep: 0,
      hitFlash: 0.0,

      bulletTimer: 0.65,
      normalLaserTimer: 2.0,
      overdriveTimer: 10.0,
      sweepCount: 0,

      // V3 Slow Forward Rush state machine ('NORMAL' -> 'WARN' -> 'RUSH' -> 'RETURN' -> 'NORMAL')
      rushState: 'NORMAL',
      rushCooldown: 5.8,
      rushTimer: 0.0,
      rushY: Math.round(CONFIG.CANVAS_HEIGHT / 2),
      rushSpeed: 260,
      rushTargetX: 340
    };
    enforceRightThirdBound(boss);
    state.boss = boss;

    const escortProfiles = [
      {
        idx: 1,
        path: 'bosses/Final_Boss/Escorts/Final_Minion_01.png',
        offsetX: -115, offsetY: -135,
        freqX1: 2.3, freqX2: 3.7, freqY1: 1.9, freqY2: 3.1,
        ampX: 48, ampY: 66,
        speed: 350,
        fireInterval: 1.35,
        initialDelay: 1.0,
        laserColor: 'Lime',
        laserInitialDelay: 1.6,
        laserInterval: 5.4,
        bulletShape: 'Needle', bulletColor: 'Lime', patternType: 'aimed_double'
      },
      {
        idx: 2,
        path: 'bosses/Final_Boss/Escorts/Final_Minion_02.png',
        offsetX: -95, offsetY: 135,
        freqX1: 1.8, freqX2: 4.1, freqY1: 2.6, freqY2: 1.7,
        ampX: 52, ampY: 70,
        speed: 360,
        fireInterval: 1.50,
        initialDelay: 1.3,
        laserColor: 'Cyan',
        laserInitialDelay: 3.0,
        laserInterval: 5.9,
        bulletShape: 'Diamond', bulletColor: 'Cyan', patternType: 'fan3'
      },
      {
        idx: 3,
        path: 'bosses/Final_Boss/Escorts/Final_Minion_03.png',
        offsetX: 55, offsetY: -175,
        freqX1: 2.9, freqX2: 1.6, freqY1: 2.2, freqY2: 3.8,
        ampX: 45, ampY: 62,
        speed: 370,
        fireInterval: 1.60,
        initialDelay: 1.6,
        laserColor: 'Yellow',
        laserInitialDelay: 4.4,
        laserInterval: 6.3,
        bulletShape: 'Orb', bulletColor: 'Yellow', patternType: 'burst2'
      },
      {
        idx: 4,
        path: 'bosses/Final_Boss/Escorts/Final_Minion_04.png',
        offsetX: 65, offsetY: 175,
        freqX1: 2.1, freqX2: 3.3, freqY1: 2.8, freqY2: 2.0,
        ampX: 48, ampY: 64,
        speed: 355,
        fireInterval: 1.40,
        initialDelay: 1.85,
        laserColor: 'Pink',
        laserInitialDelay: 5.8,
        laserInterval: 6.8,
        bulletShape: 'Needle', bulletColor: 'Pink', patternType: 'spread2'
      }
    ];

    state.escorts = escortProfiles.map((p) => {
      const mSpec = SPRITE_SPECS[p.path];
      const escort = {
        id: `escort_${p.idx}`,
        kind: 'FINAL_ESCORT',
        idx: p.idx,
        path: p.path,
        spec: mSpec,
        scale: CONFIG.SHIP_SCALE,
        x: boss.x + p.offsetX,
        y: boss.y + p.offsetY,
        profile: p,
        age: p.idx * 1.37,
        wanderOffsetX: 0,
        wanderOffsetY: 0,
        wanderTimer: 0.4 + p.idx * 0.2,
        fireCooldown: p.initialDelay,
        laserCooldown: p.laserInitialDelay,
        laserColor: p.laserColor,
        activeLaserBeamId: null,
        invulnerable: true,
        hitFlash: 0.0,
        shieldFlash: 0.0,
        recoilX: 0.0,
        entering: false,
        retreating: false
      };
      enforceRightThirdBound(escort);
      return escort;
    });

    state.floatingTexts.push({
      text: 'TRUE FORM REVEALED! DEFEAT THE MAIN BODY!',
      x: CONFIG.CANVAS_WIDTH / 2,
      y: 190,
      color: '#ffcc45',
      timer: 2.4
    });
    updateHudBadges();
  }

  // ============================================================================
  // 9. PLAYER WEAPON EVOLUTION (Forms 1~8 / Lv0~Lv7) & ENEMY BULLET PATTERNS
  // ============================================================================
  function spawnPlayerBullet(opts) {
    const bullet = {
      path: opts.path,
      shape: opts.shape || 'Needle',
      size: opts.size || [9, 3],
      scale: opts.scale || CONFIG.BULLET_SCALE,
      radius: opts.radius || 5,
      x: opts.x,
      y: opts.y,
      prevX: opts.x,
      prevY: opts.y,
      vx: opts.vx,
      vy: opts.vy,
      angle: Math.atan2(opts.vy, opts.vx),
      damage: opts.damage,
      piercing: opts.piercing === true,
      isAllyShot: opts.isAllyShot === true,
      age: 0,
      animFps: opts.animFps || 0,
      animPhase: opts.animPhase || 0,
      frameCount: opts.frameCount || 1,
      hitTargets: opts.piercing ? new Set() : null
    };
    if (state.player?.corruptionRemaining > 0) infectPlayerBullet(bullet);
    state.playerBullets.push(bullet);
  }

  function firePlayerWeapon(p) {
    const muzzles = getWorldMuzzles(p.x, p.y, p.spec, true, p.scale);
    const m = muzzles[0];
    const lv = Math.max(0, Math.min(CONFIG.MAX_WEAPON_LEVEL, p.weaponLevel || 0));
    p.shotCounter += 1;
    const animPhase = (p.shotCounter * 1.35) % 6;

    const emitNeedle = (x, y, angDeg, speed, damage) => {
      const rad = (angDeg * Math.PI) / 180;
      spawnPlayerBullet({
        path: 'bullets/Colors/Cyan/Needle.png',
        shape: 'Needle',
        size: [9, 3],
        scale: CONFIG.BULLET_SCALE,
        radius: 4.5,
        x,
        y,
        vx: Math.cos(rad) * speed,
        vy: Math.sin(rad) * speed,
        damage
      });
    };

    const emitTwinDiagNeedles = (angDeg, baseSepY, speed, damage) => {
      const rad = (angDeg * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      const sideSign = angDeg < 0 ? -1 : 1;
      const bx = m.x;
      const by = m.y + sideSign * baseSepY;
      for (const perp of [-6.5, 6.5]) {
        spawnPlayerBullet({
          path: 'bullets/Colors/Cyan/Needle.png',
          shape: 'Needle',
          size: [9, 3],
          scale: CONFIG.BULLET_SCALE,
          radius: 4.5,
          x: bx - sin * perp,
          y: by + cos * perp,
          vx: cos * speed,
          vy: sin * speed,
          damage
        });
      }
    };

    const emitEnergyBolt = (x, y, angDeg, speed, damage) => {
      const rad = (angDeg * Math.PI) / 180;
      spawnPlayerBullet({
        path: 'bullets/Player_Energy_Bolt_Sheet.png',
        shape: 'EnergyBolt',
        size: [24, 12],
        scale: 3,
        radius: 9,
        x,
        y,
        vx: Math.cos(rad) * speed,
        vy: Math.sin(rad) * speed,
        damage,
        piercing: false,
        frameCount: 6,
        animFps: 20,
        animPhase
      });
    };

    const emitEnergyWave = (x, y, angDeg, speed, damage) => {
      const rad = (angDeg * Math.PI) / 180;
      spawnPlayerBullet({
        path: 'bullets/Player_Energy_Wave_Sheet.png',
        shape: 'EnergyWave',
        size: [30, 36],
        scale: 2,
        radius: 22,
        x,
        y,
        vx: Math.cos(rad) * speed,
        vy: Math.sin(rad) * speed,
        damage,
        piercing: true,
        frameCount: 6,
        animFps: 18,
        animPhase
      });
    };

    if (lv <= 0) {
      // Form 1 (Lv0): Single center Needle (~139 DPS)
      p.fireCooldown = 0.115;
      emitNeedle(m.x, m.y, 0, 790, 16);
    } else if (lv === 1) {
      // Form 2 (Lv1): Twin parallel center Needles (~200 DPS)
      p.fireCooldown = 0.125;
      for (const dy of [-8, 8]) emitNeedle(m.x, m.y + dy, 0, 800, 12.5);
    } else if (lv === 2) {
      // Form 3 (Lv2): Center animated Energy Bolt (~224 DPS)
      p.fireCooldown = 0.125;
      emitEnergyBolt(m.x, m.y, 0, 830, 28);
    } else if (lv === 3) {
      // Form 4 (Lv3): Center Energy Bolt + top/bottom parallel diagonal twin Needles (~368 total DPS)
      p.fireCooldown = 0.125;
      emitEnergyBolt(m.x, m.y, 0, 830, 28);
      emitTwinDiagNeedles(-14, 12, 800, 4.5);
      emitTwinDiagNeedles(14, 12, 800, 4.5);
    } else if (lv === 4) {
      // Form 5 (Lv4): Center piercing animated Energy Wave (~242 DPS)
      p.fireCooldown = 0.12;
      emitEnergyWave(m.x, m.y, 0, 850, 29);
    } else if (lv === 5) {
      // Form 6 (Lv5): Center piercing Energy Wave + top/bottom parallel diagonal twin Needles (~408 total DPS)
      p.fireCooldown = 0.12;
      emitEnergyWave(m.x, m.y, 0, 850, 29);
      emitTwinDiagNeedles(-15, 18, 810, 5);
      emitTwinDiagNeedles(15, 18, 810, 5);
    } else if (lv === 6) {
      // Form 7 (Lv6): Center piercing Energy Wave + top/bottom Energy Bolts (~500 total DPS)
      p.fireCooldown = 0.12;
      emitEnergyWave(m.x, m.y, 0, 860, 30);
      emitEnergyBolt(m.x - 4, m.y - 22, -10, 840, 15);
      emitEnergyBolt(m.x - 4, m.y + 22, 10, 840, 15);
    } else {
      // Form 8 (Lv7): Triple piercing Energy Waves (~667 total DPS)
      p.fireCooldown = 0.12;
      emitEnergyWave(m.x - 4, m.y - 14, -16, 860, 25);
      emitEnergyWave(m.x, m.y, 0, 860, 30);
      emitEnergyWave(m.x - 4, m.y + 14, 16, 860, 25);
    }
  }

  function spawnEnemyBullet(x, y, vx, vy, shape = 'Orb', color = 'Red') {
    if (state.phase === 'BOSS' && state.boss && state.boss.tier === 8) {
      // Safety guard: Tier 08 Boss & dashers must NEVER fire normal bullets
      state.telemetry.tier8BulletsFired += 1;
      return;
    }
    if (state.phase === 'BOSS' && state.boss && state.boss.tier === 6) {
      // Safety guard: Tier 06 Boss must ONLY use wing missiles
      state.telemetry.tier6NormalBulletsFired += 1;
      return;
    }
    const bSpec = BULLET_SHAPES[shape] || BULLET_SHAPES.Orb;
    const eb = {
      glitch: isErrorAttackContext(),
      path: `bullets/Colors/${color}/${shape === 'Needle' ? 'Needle' : 'Orb'}.png`,
      shape,
      color,
      size: bSpec.size,
      collision: bSpec.collision,
      scale: CONFIG.BULLET_SCALE,
      x: Math.round(x),
      y: Math.round(y),
      vx,
      vy,
      angle: Math.atan2(vy, vx)
    };
    state.enemyBullets.push(eb);
    return eb;
  }

  // Links exist only between launched orbs: one point, one line, then a closed triangle.
  function getElectricLinks(orbs) {
    const live=orbs.filter(o=>o.launched);
    if(live.length<2) return [];
    if(live.length===2) return [[live[0],live[1]]];
    return [[live[0],live[1]],[live[1],live[2]],[live[2],live[0]]];
  }

  function spawnElectricVolley(owner, isBoss = true) {
    if(isBoss && ['LASER','FIELD'].includes(owner.electricMode)) return null;
    const allPorts=getWorldMuzzles(owner.x,owner.y,owner.spec,false,owner.scale).sort((a,b)=>a.y-b.y);
    const ports=isBoss?allPorts:[allPorts[0],allPorts[allPorts.length-1]];
    if(ports.length!==(isBoss?3:2)) return null;
    const sides=Math.random()<0.5?[0,2]:[2,0];
    const order=isBoss?(Math.random()<0.5?[1,...sides]:[...sides,1]):(Math.random()<0.5?[0,1]:[1,0]);
    const volley={owner,glitch:owner.glitch===true,age:0,warning:0.65,active:false,isBoss,order,
      radius:isBoss?12:9,linkRadius:isBoss?5:3,damage:1,stunDuration:0.3,
      orbs:ports.map((m,i)=>{
        // Independent random draw on every shot. Bounded speeds keep the triangle readable.
        const speed=isBoss?215+Math.random()*70:190+Math.random()*65;
        const lane=isBoss?i-1:(i===0?-1:1);
        const vy=lane===0?(Math.random()-0.5)*16:lane*(isBoss?45+Math.random()*12:30+Math.random()*10);
        return {x:m.x,y:m.y,prevX:m.x,prevY:m.y,speed,
          vx:-Math.sqrt(speed*speed-vy*vy),vy,
          launched:false,chargeDuration:0.5,launchDelay:order.indexOf(i)*(isBoss?0.70:0.60)};
      })};
    state.electricVolleys.push(volley);
    return volley;
  }

  function updateElectricVolleys(dt) {
    const p=state.player;
    for(let i=state.electricVolleys.length-1;i>=0;i--) {
      const v=state.electricVolleys[i];
      if(!v.active) {
        if(v.owner.hp<=0 || v.owner.retreating ||
          (v.isBoss?state.boss!==v.owner:!state.enemies.includes(v.owner))) {
          state.electricVolleys.splice(i,1);continue;
        }
        const allPorts=getWorldMuzzles(v.owner.x,v.owner.y,v.owner.spec,false,v.owner.scale).sort((a,b)=>a.y-b.y);
        const ports=v.isBoss?allPorts:[allPorts[0],allPorts[allPorts.length-1]];
        v.orbs.forEach((o,j)=>{o.x=o.prevX=ports[j].x;o.y=o.prevY=ports[j].y;});
        v.warning-=dt;
        if(v.warning<=0) {v.active=true;triggerCameraShake(0.10,1.5);}
        continue;
      }
      v.age+=dt;
      const allPorts=getWorldMuzzles(v.owner.x,v.owner.y,v.owner.spec,false,v.owner.scale).sort((a,b)=>a.y-b.y);
      const ports=v.isBoss?allPorts:[allPorts[0],allPorts[allPorts.length-1]];
      v.orbs.forEach((o,j)=>{
        let moveTime=dt;
        if(!o.launched) {
          if(o.cancelled || v.owner.hp<=0 || v.owner.retreating ||
            (v.isBoss?state.boss!==v.owner:!state.enemies.includes(v.owner))) {o.cancelled=true;return;}
          o.x=o.prevX=ports[j].x;o.y=o.prevY=ports[j].y;
          if(v.age<o.launchDelay) return;
          o.launched=true;moveTime=Math.min(dt,Math.max(0,v.age-o.launchDelay));
        }
        o.prevX=o.x;o.prevY=o.y;o.x+=o.vx*moveTime;o.y+=o.vy*moveTime;
      });
      if(p) {
        const orbR=p.hitboxRadius+v.radius,linkR=p.hitboxRadius+v.linkRadius;
        const orbHit=v.orbs.some(o=>o.launched&&distSqPointToSegment(p.x,p.y,o.prevX,o.prevY,o.x,o.y)<=orbR*orbR);
        const linkHit=getElectricLinks(v.orbs).some(([a,b])=>distSqPointToSegment(p.x,p.y,a.x,a.y,b.x,b.y)<=linkR*linkR);
        if(orbHit||linkHit) damagePlayer(v.damage,'ELECTRIC',0.3,'Cyan');
      }
      if(v.age>9 || v.orbs.every(o=>o.launched&&o.x < -100)) state.electricVolleys.splice(i,1);
    }
  }

  function getElectricOrbCharge(v,o) {
    if(o.launched || o.cancelled) return null;
    const clock=v.active?v.age:-v.warning;
    const progress=(clock-(o.launchDelay-o.chargeDuration))/o.chargeDuration;
    return progress<0?null:Math.min(1,progress);
  }

  function renderElectricVolleys() {
    const sheet=assets.images.get('effects/Electric_Laser/Electric_Laser_Spritesheet.png');
    const orb=assets.images.get('bullets/Colors/Cyan/Orb.png');
    for(const v of state.electricVolleys) {
      if(v.glitch) {renderErrorVolley(v);continue;}
      const frame=Math.floor(v.age*12.5)%7;
      ctx.save();ctx.imageSmoothingEnabled=false;
      for(const [a,b] of getElectricLinks(v.orbs)) {
        const len=Math.hypot(b.x-a.x,b.y-a.y);
        ctx.save();ctx.translate(a.x,a.y);ctx.rotate(Math.atan2(b.y-a.y,b.x-a.x));
        const height=v.isBoss?46:30;
        if(sheet) ctx.drawImage(sheet,0,frame*152,1254,152,0,-height/2,len,height);
        ctx.restore();
      }
      for(const o of v.orbs) {
        const progress=getElectricOrbCharge(v,o);
        if(o.cancelled || (!o.launched && progress===null)) continue;
        if(!o.launched) {
          ctx.strokeStyle='#79edff';ctx.lineWidth=2;ctx.beginPath();
          ctx.arc(o.x,o.y,22-14*Math.min(1,progress),0,Math.PI*2);ctx.stroke();
        }
        if(orb) {
          const radius=o.launched?v.radius:3.2+2.8*Math.min(1,progress);
          ctx.drawImage(orb,Math.round(o.x-radius),Math.round(o.y-radius),2*radius,2*radius);
        }
      }
      ctx.restore();
    }
  }

  function fireElectricEnemyLaser(e) {
    const owned=state.lasers.filter(b=>b.followEnemyId);
    const ports=getWorldMuzzles(e.x,e.y,e.spec,false,e.scale);
    if(owned.some(b=>b.followEnemyId===e.id) || owned.length+ports.length>CONFIG.ENEMY_SMALL_LASER_LIMIT) return false;
    ports.forEach((m,index)=>spawnLaserBeam({kind:'ELECTRIC_ENEMY',color:'Cyan',scale:1.2,widthMultiplier:0.85,
      stage1Time:2.4,stage2Time:0.75,aimLockTime:0.5,stage3Time:0.85,
      ox:m.x,oy:m.y,angle:Math.atan2(state.player.y-m.y,state.player.x-m.x),
      followEnemyId:e.id,followEnemyMuzzleIndex:index,damage:1,stunDuration:0.3,
      updateFn:(beam,dt)=>{
        const target=Math.atan2(state.player.y-beam.oy,state.player.x-beam.ox);
        const delta=Math.atan2(Math.sin(target-beam.angle),Math.cos(target-beam.angle));
        const maxTurn=0.20*dt;
        beam.angle+=Math.max(-maxTurn,Math.min(maxTurn,delta));
      }}));
    return true;
  }

  function getElectricBossLaserMuzzles(boss) {
    const spec={...boss.spec,muzzles:[...boss.spec.muzzles,...boss.spec.laserMuzzles]};
    return getWorldMuzzles(boss.x,boss.y,spec,false,boss.scale);
  }

  function startElectricBossLasers(boss) {
    if(!boss || boss.tier!==9 || ['LASER','FIELD'].includes(boss.electricMode)) return false;
    state.electricVolleys=state.electricVolleys.filter(v=>v.owner!==boss);
    boss.electricMode='LASER';
    boss.electricFlashTimer=0;
    const ports=getElectricBossLaserMuzzles(boss);
    const aim=Math.atan2(state.player.y-boss.y,state.player.x-boss.x);
    const indices=[3,0,1,2,4];
    for(let i=0;i<5;i++) {
      const offset=(2-i)*0.26,index=indices[i],m=ports[index];
      const beam=spawnLaserBeam({kind:'ELECTRIC_BOSS',color:'Cyan',scale:1.2,
        ox:m.x,oy:m.y,angle:aim+offset,followBossMuzzleIndex:index,
        stage1Time:2.4,stage2Time:0.75,aimLockTime:0.5,stage3Time:5,
        damage:1,stunDuration:0.3,shakeOnStage3:i===0,
        updateFn:(b,dt)=>{
          const target=Math.atan2(state.player.y-boss.y,state.player.x-boss.x)+offset;
          const delta=Math.atan2(Math.sin(target-b.angle),Math.cos(target-b.angle));
          const turn=0.035*dt;
          b.angle+=Math.max(-turn,Math.min(turn,delta));
        }});
      beam.electricBossId=boss.id;
      beam.electricLeader=i===0;
    }
    return true;
  }

  function startElectricBossField(boss) {
    state.electricVolleys=state.electricVolleys.filter(v=>v.owner!==boss);
    state.lasers=state.lasers.filter(b=>b.electricBossId!==boss.id);
    boss.electricMode='FIELD';boss.phase2Active=true;
    const W=CONFIG.CANVAS_WIDTH,H=CONFIG.CANVAS_HEIGHT;
    const perimeter=[[12,12],[W/2,12],[W-12,12],[W-12,H/2],
      [W-12,H-12],[W/2,H-12],[12,H-12],[12,H/2]];
    const nodes=perimeter.map(([tx,ty])=>({tx,ty,perimeter:true}));
    for(let i=0;i<7;i++) {
      let tx,ty;
      for(let attempt=0;attempt<40;attempt++) {
        tx=W*(0.18+Math.random()*0.64);ty=H*(0.18+Math.random()*0.64);
        if(nodes.every(n=>Math.hypot(n.tx-tx,n.ty-ty)>=90)) break;
      }
      nodes.push({tx,ty,perimeter:false});
    }
    for(let i=nodes.length-1;i>0;i--) {const j=Math.floor(Math.random()*(i+1));[nodes[i],nodes[j]]=[nodes[j],nodes[i]];}
    nodes.forEach((n,i)=>Object.assign(n,{x:boss.x,y:boss.y,launchTime:i*0.08,
      flightTime:0.95+Math.random()*0.2,launched:false,arrived:false,port:i%3}));
    const distance=(a,b)=>Math.hypot(nodes[a].tx-nodes[b].tx,nodes[a].ty-nodes[b].ty);
    const route=[0],remaining=new Set(nodes.map((_,i)=>i).slice(1));
    while(remaining.size) {
      const last=route[route.length-1];let next=-1,best=Infinity;
      for(const i of remaining) if(distance(last,i)<best) {next=i;best=distance(last,i);}
      route.push(next);remaining.delete(next);
    }
    const edges=[],degree=nodes.map(()=>0),linked=new Set();
    const addEdge=(a,b)=>{edges.push([a,b]);degree[a]++;degree[b]++;linked.add(`${Math.min(a,b)},${Math.max(a,b)}`);};
    // A closed backbone guarantees that the entire field stays connected.
    route.forEach((n,i)=>addEdge(n,route[(i+1)%route.length]));
    const candidates=[];
    for(let a=0;a<nodes.length;a++) for(let b=a+1;b<nodes.length;b++) {
      if(!linked.has(`${a},${b}`)) candidates.push({a,b,score:distance(a,b)*(0.7+Math.random()*0.6)});
    }
    candidates.sort((a,b)=>a.score-b.score);
    for(const {a,b} of candidates) if(degree[a]<5&&degree[b]<5) addEdge(a,b);
    boss.electricField={nodes,edges,age:0,stage:'DEPLOY',timer:0};
  }

  function updateElectricBossField(boss,dt) {
    const f=boss.electricField;if(!f) return;
    f.age+=dt;
    if(f.stage==='DEPLOY') {
      const ports=getWorldMuzzles(boss.x,boss.y,boss.spec,false,boss.scale);
      for(const n of f.nodes) {
        if(f.age<n.launchTime) continue;
        if(!n.launched) {const m=ports[n.port];n.sx=m.x;n.sy=m.y;n.launched=true;}
        const t=Math.min(1,(f.age-n.launchTime)/n.flightTime),ease=1-Math.pow(1-t,3);
        n.x=n.sx+(n.tx-n.sx)*ease;n.y=n.sy+(n.ty-n.sy)*ease;n.arrived=t===1;
      }
      if(f.nodes.every(n=>n.arrived)) {f.stage='WARNING';f.timer=1.4;}
    } else if(f.stage==='WARNING') {
      f.timer-=dt;
      if(f.timer<=0) {
        f.stage='ACTIVE';f.timer=6;boss.electricFlashTimer=0.20;triggerCameraShake(0.28,5);
      }
    } else {
      f.timer-=dt;
      if(f.timer<=0) {
        boss.electricField=null;boss.electricMode='TRIANGLE';boss.phase2Active=false;
        boss.electricFieldCooldown=20;boss.electricVolleyCount=0;boss.attackTimer=1.5;return;
      }
      const p=state.player,r=p.hitboxRadius+5;
      if(f.edges.some(([i,j])=>{const a=f.nodes[i],b=f.nodes[j];return distSqPointToSegment(p.x,p.y,a.x,a.y,b.x,b.y)<=r*r;})) {
        damagePlayer(1,'ELECTRIC NET',0.3,'Cyan');
      }
    }
  }

  function renderElectricBossField() {
    const f=state.boss?.electricField;if(!f) return;
    const sheet=assets.images.get('effects/Electric_Laser/Electric_Laser_Spritesheet.png');
    const orb=assets.images.get('bullets/Colors/Cyan/Orb.png');
    ctx.save();ctx.imageSmoothingEnabled=false;
    if(f.stage!=='DEPLOY') for(const [i,j] of f.edges) {
      const a=f.nodes[i],b=f.nodes[j],length=Math.hypot(b.x-a.x,b.y-a.y);
      ctx.save();ctx.translate(a.x,a.y);ctx.rotate(Math.atan2(b.y-a.y,b.x-a.x));
      if(f.stage==='WARNING') {
        ctx.fillStyle='rgba(255,90,120,0.18)';ctx.fillRect(0,-5,length,10);
        ctx.strokeStyle='#ff92b4';ctx.lineWidth=1;ctx.strokeRect(0,-5,length,10);
      } else if(sheet) ctx.drawImage(sheet,0,Math.floor(f.age*12.5)%7*152,1254,152,0,-23,length,46);
      ctx.restore();
    }
    for(const n of f.nodes) {
      if(f.stage==='DEPLOY'&&!n.arrived) {
        ctx.strokeStyle='rgba(105,232,255,0.35)';ctx.strokeRect(n.tx-8,n.ty-8,16,16);
      }
      if(n.launched&&orb) ctx.drawImage(orb,Math.round(n.x-12),Math.round(n.y-12),24,24);
    }
    ctx.restore();
  }

  function spawnElectricSweep(boss, color = Math.random()<0.5?'Blue':'Red') {
    const direction=Math.random()<0.5?1:-1;
    const x=direction===1?-140:CONFIG.CANVAS_WIDTH+140;
    const sweep={ownerId:boss.id,color,direction,delay:0,warning:0.75,active:false,age:0,
      x,prevX:x,tilt:0,speed:direction*(700+Math.random()*100),hitPlayer:false,flashTimer:0};
    state.electricSweeps.push(sweep);return sweep;
  }

  function updateElectricSweepScheduler(boss,dt) {
    if(!boss.electricSweepsUnlocked) {
      if(boss.hp>boss.maxHp*0.60) return;
      boss.electricSweepsUnlocked=true;
    }
    if(!boss.electricSweepCooldowns) {
      boss.electricSweepCooldowns={Blue:6+Math.random()*2,Red:6+Math.random()*2};return;
    }
    boss.electricSweepSpacing=Math.max(0,(boss.electricSweepSpacing || 0)-dt);
    for(const color of ['Blue','Red']) boss.electricSweepCooldowns[color]-=dt;
    if(boss.electricSweepSpacing>0) return;
    const ready=['Blue','Red'].filter(color=>boss.electricSweepCooldowns[color]<=0)
      .sort((a,b)=>boss.electricSweepCooldowns[a]-boss.electricSweepCooldowns[b]);
    if(ready.length) {
      const color=ready[0];
      spawnElectricSweep(boss,color);
      boss.electricSweepCooldowns[color]=6+Math.random()*2;
      boss.electricSweepSpacing=3+Math.random();
    }
  }

  function updateElectricSweeps(dt) {
    const p=state.player;
    for(let i=state.electricSweeps.length-1;i>=0;i--) {
      const s=state.electricSweeps[i];
      if(!state.boss || state.boss.id!==s.ownerId || state.boss.hp<=0) {state.electricSweeps.splice(i,1);continue;}
      if(s.delay>0) {s.delay=Math.max(0,s.delay-dt);continue;}
      s.age+=dt;s.flashTimer=Math.max(0,(s.flashTimer || 0)-dt);
      if(!s.active) {
        s.warning-=dt;
        if(s.warning<=0) {s.active=true;s.flashTimer=0.20;triggerCameraShake(0.35,5.5);}
        continue;
      }
      s.prevX=s.x;s.x+=s.speed*dt;
      if(p&&!s.hitPlayer) {
        const oldX=p.prevX ?? p.x,oldY=p.prevY ?? p.y;
        const before=oldX-s.prevX,now=p.x-s.x;
        const radius=p.hitboxRadius+5;
        const contact=before*now<=0 || Math.min(Math.abs(before),Math.abs(now))<=radius;
        // Use actual displacement: opposite keys, pushing into a wall, or stun do not count as moving.
        const moving=Math.hypot(p.x-oldX,p.y-oldY)>0.01;
        const unsafe=s.color==='Blue'?moving:!moving;
        if(contact&&unsafe) {
          s.hitPlayer=damagePlayer(1,s.color==='Blue'?'BLUE: STOP':'RED: MOVE',0.3,s.color);
        }
      }
      if((s.speed>0&&s.x>CONFIG.CANVAS_WIDTH+80)||(s.speed<0&&s.x< -80)) state.electricSweeps.splice(i,1);
    }
  }

  function renderElectricSweeps() {
    const H=CONFIG.CANVAS_HEIGHT;
    for(const s of state.electricSweeps) {
      if(s.delay>0) continue;
      const color=s.color==='Blue'?'#6398ff':'#ff4b65';
      ctx.save();ctx.imageSmoothingEnabled=false;
      if(!s.active) {
        ctx.save();
        if(s.direction<0) {ctx.translate(CONFIG.CANVAS_WIDTH,0);ctx.scale(-1,1);}
        ctx.fillStyle=color;ctx.globalAlpha=0.35+0.35*(1-s.warning/0.75);
        ctx.fillRect(0,0,7,H);
        for(let y=110;y<H;y+=110) {
          ctx.beginPath();ctx.moveTo(12,y-8);ctx.lineTo(25,y);ctx.lineTo(12,y+8);ctx.fill();
        }
        ctx.restore();
      } else {
        const img=assets.images.get(`effects/Electric_Laser/Electric_Laser_${s.color}_Spritesheet.png`);
        const length=H,frame=Math.floor(s.age*12.5)%7;
        ctx.save();ctx.translate(s.x,0);ctx.rotate(Math.PI/2);
        if(img) {
          const width=img.naturalWidth || 1362,height=(img.naturalHeight || 1155)/7;
          ctx.drawImage(img,0,frame*height,width,height,0,-27,length,54);
        }
        ctx.restore();
      }
      if(s.flashTimer>0) {
        ctx.save();ctx.globalAlpha=0.14*s.flashTimer/0.20;ctx.fillStyle=color;
        ctx.fillRect(0,0,CONFIG.CANVAS_WIDTH,H);ctx.restore();
      }
      ctx.fillStyle='rgba(4,10,25,0.85)';ctx.fillRect(18,72+(s.color==='Blue'?0:30),178,26);
      ctx.globalAlpha=1;ctx.fillStyle=color;ctx.font='bold 16px sans-serif';
      ctx.fillText(s.color==='Blue'?'파란 전기: 멈추기':'빨간 전기: 움직이기',26,91+(s.color==='Blue'?0:30));
      ctx.restore();
    }
  }

  function firePurpleCoreCurrent(owner,isBoss=false) {
    if(state.lasers.some(l=>isBoss?l.kind==='EMP_CURRENT'&&l.followBossMuzzleIndex!==null:l.followEnemyId===owner.id)) return false;
    if(!isBoss&&state.lasers.filter(l=>l.kind==='EMP_CURRENT'&&l.followEnemyId).length>=4) return false;
    const m=getWorldMuzzles(owner.x,owner.y,owner.spec,false,owner.scale)[0];
    const angle=Math.atan2(state.player.y-m.y,state.player.x-m.x);
    owner.rotation=angle+Math.PI/2;
    const rm=getRotatedEntityMuzzles(owner.x,owner.y,owner.spec,owner.scale,owner.rotation)[0];
    spawnLaserBeam({kind:'EMP_CURRENT',color:'Violet',empLarge:isBoss,
      ox:rm.x,oy:rm.y,angle,
      followBossMuzzleIndex:isBoss?0:null,followEnemyId:isBoss?null:owner.id,
      stage1Time:isBoss?1.15:0.85,stage2Time:0.7,aimLockTime:0.5,stage3Time:isBoss?1.5:0.65,
      damage:1,stunDuration:0,
      updateFn:(l)=>{if(l.stage<3) l.angle=Math.atan2(state.player.y-l.oy,state.player.x-l.ox);}});
    return true;
  }

  function applyEmpScramble() {
    const p=state.player;
    if(!p||p.hp<=0||state.mode!=='PLAYING'||p.skills.shield.remaining>0||state.debugInvincible) return false;
    let map;
    for(let attempt=0;attempt<32;attempt++) {
      map=[0,1,2,3];
      for(let i=3;i>0;i--) {const j=Math.floor(Math.random()*(i+1));[map[i],map[j]]=[map[j],map[i]];}
      if(map.every((v,i)=>v!==i)) break;
    }
    if(map.some((v,i)=>v===i)) map=[1,2,3,0];
    p.empMap=map;p.empRemaining=8;
    state.floatingTexts.push({text:'EMP · 이동키 교란!',x:p.x,y:p.y-45,color:'#d39bff',timer:1.5});
    return true;
  }

  function emitEmpWave(boss) {
    const m=getWorldMuzzles(boss.x,boss.y,boss.spec,false,boss.scale)[0];
    state.empWaves.push({ownerId:boss.id,x:m.x,y:m.y,radius:0,previousRadius:0,speed:1100,hitPlayer:false});
    boss.empFlashTimer=0.25;triggerCameraShake(0.4,7);
  }

  function updateEmpWaves(dt) {
    const p=state.player;
    for(let i=state.empWaves.length-1;i>=0;i--) {
      const w=state.empWaves[i];
      if(state.boss?.id!==w.ownerId) {state.empWaves.splice(i,1);continue;}
      w.previousRadius=w.radius;w.radius+=w.speed*dt;
      if(p&&!w.hitPlayer) {
        const before=Math.hypot((p.prevX??p.x)-w.x,(p.prevY??p.y)-w.y)-w.previousRadius;
        const now=Math.hypot(p.x-w.x,p.y-w.y)-w.radius;
        if(before*now<=0 || Math.min(Math.abs(before),Math.abs(now))<=p.hitboxRadius+8) {
          w.hitPlayer=true;applyEmpScramble();
        }
      }
      if(w.radius>Math.hypot(CONFIG.CANVAS_WIDTH,CONFIG.CANVAS_HEIGHT)+100) state.empWaves.splice(i,1);
    }
  }

  function renderEmpWaves() {
    for(const w of state.empWaves) {
      ctx.save();
      for(let i=0;i<3;i++) {
        const radius=w.radius-i*24;if(radius<=0) continue;
        ctx.strokeStyle=i===0?'#efc8ff':'#a95aff';ctx.globalAlpha=(1-i*0.25)*Math.max(0.15,1-w.radius/1700);
        ctx.lineWidth=i===0?6:3;ctx.beginPath();ctx.arc(w.x,w.y,radius,0,Math.PI*2);ctx.stroke();
      }
      ctx.restore();
    }
  }

  function renderEmpScreenEffect() {
    const p=state.player,W=CONFIG.CANVAS_WIDTH,H=CONFIG.CANVAS_HEIGHT;
    const flash=state.boss?.empFlashTimer || 0;
    if(flash>0) {ctx.save();ctx.fillStyle=`rgba(191,100,255,${0.23*flash/0.25})`;ctx.fillRect(0,0,W,H);ctx.restore();}
    if(!p||p.empRemaining<=0) return;
    ctx.save();ctx.fillStyle='rgba(112,32,175,0.12)';ctx.fillRect(0,0,W,H);
    ctx.strokeStyle='rgba(187,95,255,0.8)';ctx.lineWidth=8;ctx.strokeRect(4,4,W-8,H-8);
    ctx.fillStyle='rgba(141,70,207,0.07)';
    for(let y=0;y<H;y+=24) ctx.fillRect(0,y,W,2);
    ctx.fillStyle='#edcdff';ctx.font='bold 18px sans-serif';ctx.textAlign='center';
    ctx.fillText(`EMP 이동키 교란 · ${p.empRemaining.toFixed(1)}초`,W/2,H-58);
    const names=['왼쪽','오른쪽','위','아래'],m=p.empMap;
    ctx.font='bold 16px sans-serif';
    ctx.fillText(`W → ${names[m[2]]}   A → ${names[m[0]]}   S → ${names[m[3]]}   D → ${names[m[1]]}`,W/2,H-30);
    ctx.restore();
  }

  function fireEnemyPattern(enemy) {
    if(enemy.tier===10) {firePurpleCoreCurrent(enemy,false);return;}
    if (enemy.tier === 13) {
      fireTier13MinionPattern(enemy);
      return;
    }
    if (enemy.tier === 14) {
      fireTier14MinionPattern(enemy);
      return;
    }
    if (enemy.tier === 15) {
      fireTier15MinionPattern(enemy);
      return;
    }
    if (enemy.tier === 9) {
      // Stages 1/2 fire orbs, stage 3 a slow-tracking laser, stage 4 a linked pair.
      if (enemy.enemyIdx === 4) {
        if(state.electricVolleys.length<3) spawnElectricVolley(enemy,false);
      } else if (enemy.enemyIdx === 3) {
        fireElectricEnemyLaser(enemy);
      } else {
        for (const m of getWorldMuzzles(enemy.x,enemy.y,enemy.spec,false,enemy.scale)) {
          const a=Math.atan2(state.player.y-m.y,state.player.x-m.x);
          spawnEnemyBullet(m.x,m.y,Math.cos(a)*245,Math.sin(a)*245,'Orb','Cyan');
          const b=state.enemyBullets[state.enemyBullets.length-1];
          if (b) Object.assign(b,{scale:4,stunDuration:0.3,electrocutionColor:'Cyan'});
        }
      }
      return;
    }
    if (enemy.tier === 7 && enemy.enemyIdx >= 3) {
      fireSmallEnemyLaser(enemy);
      return;
    }
    // Cap total regular wave bullets so screen never gets flooded
    if (state.enemyBullets.length >= 40) return;

    const muzzles = getWorldMuzzles(enemy.x, enemy.y, enemy.spec, false, enemy.scale);
    const pal = TIER_PALETTES[enemy.tier] || TIER_PALETTES[1];
    const px = state.player ? state.player.x : 160;
    const py = state.player ? state.player.y : CONFIG.CANVAS_HEIGHT / 2;

    const baseSpeed = 215 + enemy.tier * 18;
    const aimAngle = Math.atan2(py - enemy.y, px - enemy.x);

    if (enemy.enemyIdx === 1) {
      const m = muzzles[0];
      const ang = enemy.tier <= 2 ? Math.PI : aimAngle;
      spawnEnemyBullet(m.x, m.y, Math.cos(ang) * baseSpeed, Math.sin(ang) * baseSpeed, 'Orb', pal.primary);
    } else if (enemy.enemyIdx === 2) {
      const m = muzzles[0];
      const count = 2;
      const spread = 0.22;
      for (let i = 0; i < count; i++) {
        const offset = (i - (count - 1) / 2) * spread;
        const ang = aimAngle + offset;
        spawnEnemyBullet(m.x, m.y, Math.cos(ang) * baseSpeed, Math.sin(ang) * baseSpeed, 'Diamond', pal.secondary);
      }
    } else if (enemy.enemyIdx === 3) {
      const m = muzzles[0];
      const ang = Math.atan2(py - m.y, px - m.x);
      spawnEnemyBullet(m.x, m.y, Math.cos(ang) * (baseSpeed + 40), Math.sin(ang) * (baseSpeed + 40), 'Needle', pal.accent);
    } else {
      for (let i = 0; i < muzzles.length; i++) {
        const m = muzzles[i];
        const offset = (i - (muzzles.length - 1) / 2) * 0.16;
        const ang = Math.PI + offset;
        spawnEnemyBullet(m.x, m.y, Math.cos(ang) * baseSpeed, Math.sin(ang) * baseSpeed, 'Orb', pal.primary);
      }
    }
  }

  /**
   * Standard Boss Bullet Pattern (Preserved for Tier 01~03, Tier 04 main body, Tier 05 NORMAL state, Tier 07 non-laser interval)
   */
  function fireTierBossPattern(boss) {
    if (boss.tier === 6 || boss.tier === 8 || boss.tier === 13 || boss.tier === 14 || boss.tier === 15) return; // Strictly excluded for Tier 06, Tier 08, Tier 13, Tier 14, and Tier 15!

    const muzzles = getWorldMuzzles(boss.x, boss.y, boss.spec, false, boss.scale);
    const pal = TIER_PALETTES[boss.tier] || TIER_PALETTES[1];
    const px = state.player ? state.player.x : 160;
    const py = state.player ? state.player.y : CONFIG.CANVAS_HEIGHT / 2;

    const step = boss.patternStep++;
    const tier = boss.tier;
    const baseSpeed = 235 + tier * 16;
    const primaryMuzzle = muzzles[0];

    if (step % 3 === 0) {
      const fanCount = Math.min(7, 4 + Math.floor(tier / 2));
      const arc = 0.90;
      for (let i = 0; i < fanCount; i++) {
        const t = fanCount === 1 ? 0 : (i / (fanCount - 1)) - 0.5;
        const ang = Math.PI + t * arc;
        spawnEnemyBullet(
          primaryMuzzle.x,
          primaryMuzzle.y,
          Math.cos(ang) * baseSpeed,
          Math.sin(ang) * baseSpeed,
          'Orb',
          pal.primary
        );
      }
    } else if (step % 3 === 1) {
      for (const m of muzzles) {
        const aim = Math.atan2(py - m.y, px - m.x);
        for (let k = -1; k <= 1; k++) {
          if (tier < 4 && k !== 0) continue;
          const ang = aim + k * 0.20;
          spawnEnemyBullet(
            m.x,
            m.y,
            Math.cos(ang) * (baseSpeed + 35),
            Math.sin(ang) * (baseSpeed + 35),
            'Needle',
            pal.accent
          );
        }
      }
    } else {
      const count = 4 + Math.floor(tier / 2);
      const baseAng = Math.PI + Math.sin(step * 0.7) * 0.24;
      for (let i = 0; i < count; i++) {
        const ang = baseAng + ((i - (count - 1) / 2) * 0.22);
        const m = muzzles[i % muzzles.length];
        spawnEnemyBullet(
          m.x,
          m.y,
          Math.cos(ang) * (baseSpeed - 15),
          Math.sin(ang) * (baseSpeed - 15),
          'Diamond',
          pal.secondary
        );
      }
    }
  }

  // ============================================================================
  // 10. SPECIAL V2/V3 BOSS MECHANICS (Lasers, Tier 5 Dash, Tier 6 4-Missiles, Tier 8 Ultimate & Fast Dashers, Final Escort Lasers)
  // ============================================================================

  /**
   * Creates a 3-stage laser beam (Stage_01 -> Stage_02 -> Stage_03 -> Expire).
   * Supports per-beam widthMultiplier (e.g., 2x thickness for Tier_07 = 16/32/48px)
   * and continuous attachment to either the active boss muzzle or an escort minion muzzle.
   */
  function spawnLaserBeam(opts) {
    const beam = {
      glitch: isErrorAttackContext(),
      id: Math.random().toString(36).slice(2),
      color: opts.color || 'Blue',
      stage: 1,
      elapsed: 0.0,
      stageTimer: opts.stage1Time ?? CONFIG.LASER_STAGE1_TIME,
      stage1Time: opts.stage1Time ?? CONFIG.LASER_STAGE1_TIME,
      stage2Time: opts.stage2Time ?? CONFIG.LASER_STAGE2_TIME,
      aimLockTime: opts.aimLockTime || 0,
      stage3Time: opts.stage3Time ?? CONFIG.LASER_STAGE3_TIME,
      ox: opts.ox,
      oy: opts.oy,
      angle: opts.angle ?? Math.PI,
      followBossMuzzleIndex: opts.followBossMuzzleIndex ?? null,
      followEscortId: opts.followEscortId ?? null,
      followEnemyId: opts.followEnemyId ?? null,
      followEnemyMuzzleIndex: opts.followEnemyMuzzleIndex ?? 0,
      empLarge: opts.empLarge===true,
      stunDuration: opts.stunDuration || 0,
      damage: opts.damage ?? CONFIG.LASER_DAMAGE,
      shakeOnStage3: opts.shakeOnStage3 === true,
      shakeTriggered: false,
      laneIndex: opts.laneIndex ?? null,
      followEscortMuzzleIndex: opts.followEscortMuzzleIndex ?? 0,
      updateFn: opts.updateFn || null,
      length: opts.length ?? null,
      kind: opts.kind || 'STANDARD',
      scale: opts.scale ?? CONFIG.LASER_SCALE,
      widthMultiplier: opts.widthMultiplier ?? 1
    };

    // Sync initial origin immediately to the attached entity muzzle
    syncLaserBeamOrigin(beam);
    state.telemetry.laserStartHeights.push(Math.round(beam.oy));
    state.lasers.push(beam);
    return beam;
  }

  function getRotatedEntityMuzzles(x, y, spec, scale = CONFIG.SHIP_SCALE, rotation = -Math.PI / 2) {
    if (!spec?.muzzles?.length) {
      return getWorldMuzzles(x, y, spec, false, scale);
    }
    const delta = Math.atan2(Math.sin(rotation + Math.PI / 2), Math.cos(rotation + Math.PI / 2));
    if (Math.abs(delta) < 1e-6) {
      return getWorldMuzzles(x, y, spec, false, scale);
    }
    const cos = Math.cos(rotation);
    const sin = Math.sin(rotation);
    return spec.muzzles.map(m => {
      const lx = (m.x - spec.size[0] / 2) * scale;
      const ly = (m.y - spec.size[1] / 2) * scale;
      return {
        x: x + lx * cos - ly * sin,
        y: y + lx * sin + ly * cos,
        kind: m.kind || 'muzzle'
      };
    });
  }

  function isSingleAimBossLaser(beam) {
    return beam &&
      beam.followBossMuzzleIndex !== null &&
      !beam.glitch &&
      !['FINAL_VOLLEY', 'ELECTRIC_BOSS', 'CHAIN_HEAD', 'CHAIN_CURRENT'].includes(beam.kind);
  }

  function getFacingBossMuzzles(boss) {
    return getRotatedEntityMuzzles(boss.x, boss.y, boss.spec, boss.scale, boss.rotation ?? -Math.PI / 2);
  }

  function syncLaserBeamOrigin(beam) {
    if (beam.followEnemyId) {
      const enemy = state.enemies.find(e => e.id === beam.followEnemyId && e.hp > 0 && !e.retreating);
      if (enemy) {
        const muzzles = beam.kind === 'ELECTRIC_ENEMY'
          ? getWorldMuzzles(enemy.x, enemy.y, enemy.spec, false, enemy.scale)
          : getRotatedEntityMuzzles(enemy.x, enemy.y, enemy.spec, enemy.scale, enemy.rotation ?? -Math.PI / 2);
        const m = muzzles[beam.followEnemyMuzzleIndex || 0] || muzzles[0];
        beam.ox = m.x;
        beam.oy = m.y;
      }
      return;
    }
    if (beam.followBossMuzzleIndex !== null && state.boss) {
      const muzzles = beam.kind === 'ELECTRIC_BOSS'
        ? getElectricBossLaserMuzzles(state.boss)
        : (beam.kind === 'FINAL_VOLLEY'
          ? getWorldMuzzles(state.boss.x, state.boss.y, state.boss.spec, false, state.boss.scale)
          : getFacingBossMuzzles(state.boss));
      const m = muzzles[beam.followBossMuzzleIndex] || muzzles[0];
      if (m) {
        beam.ox = m.x;
        beam.oy = m.y;
      }
    } else if (beam.followEscortId !== null) {
      const esc = state.escorts.find((e) => e.id === beam.followEscortId);
      if (esc) {
        const muzzles = getRotatedEntityMuzzles(esc.x, esc.y, esc.spec, esc.scale, esc.rotation ?? -Math.PI / 2);
        const m = muzzles[beam.followEscortMuzzleIndex] || muzzles[0];
        if (m) {
          beam.ox = m.x;
          beam.oy = m.y;
        }
      }
    }
  }

  /**
   * Fires a dynamic primary laser from Tier_07 (2x thickness = 16/32/48px) or Tier_08 (1x thickness = 8/16/24px).
   * Cycles between:
   * - Variant 0: Varied-height horizontal beam translating smoothly with the boss's vertical glide
   * - Variant 1: Pre-telegraphed smooth angular sweep beam (constant angular velocity from Stage 1 through Stage 3)
   * - Variant 2: Off-center locked-angle slanted beam aimed during Stage 1 telegraph
   */
  function fireBossPrimaryLaser(boss, color, widthMultiplier, s1, s2, s3) {
    const muzzles = getWorldMuzzles(boss.x, boss.y, boss.spec, false, boss.scale);
    const m = muzzles[0];
    const variant = boss.laserVariant % 3;
    boss.laserVariant += 1;

    const px = state.player ? state.player.x : 200;
    const py = state.player ? state.player.y : CONFIG.CANVAS_HEIGHT / 2;

    if (variant === 1) {
      // Smooth Angular Sweep: begins sweeping during Stage 1 warning and continues at constant rate through Stage 3
      const startUpper = m.y < CONFIG.CANVAS_HEIGHT / 2;
      const startOffset = startUpper ? -0.22 : 0.22;
      const sweepRate = startUpper ? 0.21 : -0.21; // rad/s
      const startAngle = Math.PI + startOffset;
      boss.rotation = startAngle + Math.PI / 2;
      const rm = getFacingBossMuzzles(boss)[0];
      state.telemetry.sweepingLasersFired += 1;

      spawnLaserBeam({
        color,
        widthMultiplier,
        stage1Time: s1,
        stage2Time: s2,
        stage3Time: s3,
        ox: rm.x,
        oy: rm.y,
        angle: startAngle,
        followBossMuzzleIndex: 0,
        updateFn: (beam) => {
          const rawOffset = startOffset + sweepRate * beam.elapsed;
          const clampedOffset = Math.max(-0.30, Math.min(0.30, rawOffset));
          beam.angle = Math.PI + clampedOffset;
        }
      });
    } else if (variant === 2) {
      // Pre-telegraphed slanted lane locked at Stage 1 creation (never re-aimed at Stage 3!)
      const rawAim = Math.atan2(py - m.y, px - m.x);
      const diff = Math.atan2(Math.sin(rawAim - Math.PI), Math.cos(rawAim - Math.PI));
      const lockedAngle = Math.PI + Math.max(-0.24, Math.min(0.24, diff));
      boss.rotation = lockedAngle + Math.PI / 2;
      const rm = getFacingBossMuzzles(boss)[0];

      spawnLaserBeam({
        color,
        widthMultiplier,
        stage1Time: s1,
        stage2Time: s2,
        stage3Time: s3,
        ox: rm.x,
        oy: rm.y,
        angle: lockedAngle,
        followBossMuzzleIndex: 0
      });
    } else {
      // Variant 0: Horizontal beam from current off-center boss height while boss continues gliding vertically
      boss.rotation = -Math.PI / 2;
      spawnLaserBeam({
        color,
        widthMultiplier,
        stage1Time: s1,
        stage2Time: s2,
        stage3Time: s3,
        ox: m.x,
        oy: m.y,
        angle: Math.PI,
        followBossMuzzleIndex: 0
      });
    }
  }

  /**
   * Fires a 3-stage laser from one of the 4 Revealed Final Boss escorts.
   * Origin remains continuously attached to the escort's nose muzzle.
   */
  function spawnEscortLaser(escort) {
    const muzzles = getWorldMuzzles(escort.x, escort.y, escort.spec, false, escort.scale);
    const m = muzzles[0];
    const px = state.player ? state.player.x : 200;
    const py = state.player ? state.player.y : CONFIG.CANVAS_HEIGHT / 2;

    // Alternate between straight horizontal and slight pre-telegraphed slant (locked at Stage 1)
    let angle = Math.PI;
    if ((state.telemetry.escortLasersByIdx[escort.idx] || 0) % 2 === 1) {
      const rawAim = Math.atan2(py - m.y, px - m.x);
      const diff = Math.atan2(Math.sin(rawAim - Math.PI), Math.cos(rawAim - Math.PI));
      angle = Math.PI + Math.max(-0.18, Math.min(0.18, diff));
    }

    escort.rotation = angle + Math.PI / 2;
    const rm = getRotatedEntityMuzzles(escort.x, escort.y, escort.spec, escort.scale, escort.rotation)[0];

    const beam = spawnLaserBeam({
      color: escort.laserColor || 'Lime',
      damage: 1,
      widthMultiplier: 1,
      stage1Time: 0.65,
      stage2Time: 0.35,
      stage3Time: 0.75,
      ox: rm.x,
      oy: rm.y,
      angle,
      followEscortId: escort.id,
      followEscortMuzzleIndex: 0
    });

    escort.activeLaserBeamId = beam.id;
    state.telemetry.escortLasersByIdx[escort.idx] =
      (state.telemetry.escortLasersByIdx[escort.idx] || 0) + 1;
    return beam;
  }

  function startFinalSweep(boss) {
    if (boss.finalSweep || state.lasers.some(b => b.kind === 'FINAL_VOLLEY')) return null;
    boss.rotation = -Math.PI / 2;
    // Four normal-width rainbow beams fire together from the photographed ports.
    // Their shared timing preserves the existing descent and escape corridors.
    const upward = (boss.sweepCount || 0) % 2 === 1;
    boss.sweepCount = (boss.sweepCount || 0) + 1;
    const nativeCenterX = boss.spec.size[0] / 2;
    const bottomRadius = (nativeCenterX - boss.spec.visibleBounds[0]) * boss.scale;
    const upperPortOffset = Math.max(...boss.spec.muzzles.map(m => (m.x - nativeCenterX) * boss.scale));
    // Upward sweeps start flush with the lower edge and preserve the top quarter, including core-hitbox clearance.
    const upwardEndY = Math.ceil(CONFIG.CANVAS_HEIGHT / 4 + upperPortOffset +
      12 + CONFIG.PLAYER_BASE_HITBOX_RADIUS + 2);
    boss.finalSweep = { phase: 'POSITION', upward,
      startY: upward ? CONFIG.CANVAS_HEIGHT - bottomRadius : 150,
      endY: upward ? upwardEndY : CONFIG.CANVAS_HEIGHT * 0.65,
      warningTimer: 1.1, activeElapsed: 0, beamIds: [] };
    state.floatingTexts.push({ text: upward ? 'OVERDRIVE ↑' : 'OVERDRIVE ↓',
      x: CONFIG.CANVAS_WIDTH / 2, y: 200, color: '#ffe366', timer: 2.2 });
    boss.attackTimer = 2.2;
    return boss.finalSweep;
  }

  function updateFinalSweep(boss, dt) {
    const sweep = boss.finalSweep;
    if (!sweep) return false;
    if (sweep.phase === 'POSITION') {
      if (moveEnemyToward(boss, boss.homeX, sweep.startY, 180, dt)) sweep.phase = 'WARNING';
    } else if (sweep.phase === 'WARNING') {
      sweep.warningTimer -= dt;
      if (sweep.warningTimer <= 0) {
        const muzzles = getWorldMuzzles(boss.x, boss.y, boss.spec, false, boss.scale);
        const rainbow = ['Red', 'Orange', 'Yellow', 'Lime', 'Cyan', 'Blue', 'Violet', 'Pink'];
        const offset = boss.rainbowVolleyCount || 0;
        sweep.beamIds = muzzles.map((m, index) => {
          const beam = spawnLaserBeam({
            kind: 'FINAL_VOLLEY', color: rainbow[(offset + index * 2) % rainbow.length],
            length: computeRayDistanceToScreenEdge(m.x, m.y, Math.PI),
            scale: CONFIG.LASER_SCALE, widthMultiplier: 1,
            stage1Time: 0.85, stage2Time: 0.4, stage3Time: CONFIG.FINAL_VOLLEY_ACTIVE_TIME,
            ox: m.x, oy: m.y, angle: Math.PI, followBossMuzzleIndex: index,
            updateFn: current => {
              current.length = computeRayDistanceToScreenEdge(current.ox, current.oy, current.angle);
            }
          });
          return beam.id;
        });
        boss.rainbowVolleyCount = (offset + 1) % rainbow.length;
        sweep.phase = 'FIRING';
      }
    } else if (sweep.phase === 'FIRING') {
      const beams = state.lasers.filter(b => sweep.beamIds.includes(b.id));
      if (!beams.length) sweep.phase = 'RETURN';
      else if (beams.every(b => b.stage === 3)) {
        sweep.activeElapsed = Math.min(CONFIG.FINAL_VOLLEY_ACTIVE_TIME, sweep.activeElapsed + dt);
        boss.y = sweep.startY + (sweep.endY - sweep.startY) *
          sweep.activeElapsed / CONFIG.FINAL_VOLLEY_ACTIVE_TIME;
      }
    } else if (moveEnemyToward(boss, boss.homeX, boss.homeY, 160, dt)) {
      boss.finalSweep = null;
      boss.phaseX = 0; boss.phaseY = 0;
      boss.bulletTimer = 0.65;
      boss.normalLaserTimer = 1.8;
      boss.overdriveTimer = 10;
      boss.attackTimer = 2.2;
    }
    enforceRightThirdBound(boss);
    return true;
  }

  /**
   * Computes 4 distinct target coordinates surrounding the player's position at salvo start.
   * Clamps the formation center first so all 4 points remain inside the arena without collapsing onto one point.
   */
  function prepareTier6SalvoTargets(boss) {
    const px = state.player ? state.player.x : 220;
    const py = state.player ? state.player.y : CONFIG.CANVAS_HEIGHT / 2;

    // The first blast threatens a stationary player; the other three are randomized.
    // All points stay within 180px, leaving a reachable escape beyond the warned cluster.
    boss.salvoTargets = [];
    for (let i = 0; i < 4; i++) {
      let point;
      for (let attempt = 0; attempt < 32; attempt++) {
        const angle = Math.random() * Math.PI * 2;
        const radius = i === 0 ? Math.random() * 24 : 85 + Math.random() * 95;
        point = {
          x: Math.round(Math.max(30, Math.min(CONFIG.CANVAS_WIDTH - 30, px + Math.cos(angle) * radius))),
          y: Math.round(Math.max(60, Math.min(CONFIG.CANVAS_HEIGHT - 30, py + Math.sin(angle) * radius)))
        };
        if (boss.salvoTargets.every(t => Math.hypot(t.x - point.x, t.y - point.y) > 60)) break;
      }
      boss.salvoTargets.push(point);
    }
    boss.salvoFiredCount = 0;
    boss.salvoShotTimer = 0.0;
    boss.missileVolleyIndex += 1;
    state.telemetry.tier6SalvosFired += 1;
  }

  /**
   * Launches a single fast wing missile (from muzzles[slotIdx]) toward boss.salvoTargets[slotIdx].
   * Flies visibly from a wing pod at 875px/s, with 0.35s after arrival before the blast.
   */
  function fireSingleTier6WingMissile(boss, slotIdx, customTarget) {
    const muzzles = getWorldMuzzles(boss.x, boss.y, boss.spec, false, boss.scale);
    const m = muzzles[slotIdx % muzzles.length] || muzzles[0];
    const target = customTarget || (boss.salvoTargets && boss.salvoTargets[slotIdx]) || {
      x: 220 + (slotIdx % 2) * 140,
      y: 260 + Math.floor(slotIdx / 2) * 160
    };

    // Targets are random around the player, but every missile visibly flies from a wing pod.
    const dx = target.x - m.x;
    const dy = target.y - m.y;
    const dist = Math.max(1, Math.hypot(dx, dy));
    const speed = CONFIG.TIER6_MISSILE_SPEED;
    const flightTime = dist / speed;
    const detonateDelay = 0.35; // Visible flight plus a short arrival warning.
    const totalFuse = flightTime + detonateDelay;
    const angle = Math.atan2(dy, dx);

    state.missiles.push({
      id: Math.random().toString(36).slice(2),
      slotIdx,
      proximityOnly: false,
      x: m.x,
      y: m.y,
      prevX: m.x,
      prevY: m.y,
      targetX: target.x,
      targetY: target.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      speed,
      angle,
      flightRemaining: flightTime,
      detonateDelay,
      arrived: false,
      fuse: totalFuse,
      maxFuse: totalFuse,
      age: 0,
      trail: [],
      trailAccum: 0,
      radius: 10,
      blastRadius: CONFIG.TIER6_BOSS_BLAST_RADIUS,
      damageDealt: false
    });

    spawnExplosion(m.x, m.y, '#ffae3d', 8);
    state.telemetry.tier6MissilesSpawned += 1;
  }

  function detonateMissile(m) {
    if (m.detonated) return;
    m.detonated = true;

    const kind = m.isSuicide ? 'SUICIDE' : 'MISSILE';
    // Visual explosion effect (does NOT deal per-frame damage!)
    state.explosions.push({
      glitch: isErrorAttackContext(),
      kind,
      x: m.x,
      y: m.y,
      radius: m.blastRadius,
      timer: 0.48,
      maxTimer: 0.48,
      rot: (Math.random() - 0.5) * 0.65,
      flip: Math.random() < 0.5 ? -1 : 1
    });
    spawnExplosion(m.x, m.y, m.isSuicide ? '#ff4d6d' : '#ff9b3d', m.isSuicide ? 26 : 22);

    // Single instantaneous damage check (2 damage) if direct impact didn't already apply it
    if (!m.damageDealt && state.player) {
      const dx = state.player.x - m.x;
      const dy = state.player.y - m.y;
      const hitR = m.blastRadius + state.player.hitboxRadius;
      if (dx * dx + dy * dy <= hitR * hitR) {
        m.damageDealt = true;
        damagePlayer(CONFIG.MISSILE_DAMAGE, 'MISSILE BLAST');
      }
    }
  }

  /**
   * Tier 08 4-Laser Ultimate:
   * Spawns 4 Blue lasers from 4 separate emitter nodes behind (to the right of) the boss.
   * Sweeps continuously to narrow the player's space while strictly preserving a reachable safe corridor.
   */
  function startTier8UltimateLasers(boss) {
    boss.laserMode = 'ULTIMATE';
    const s1 = 0.75;
    const s2 = 0.40;
    const s3 = 1.55;
    boss.laserModeTimer = s1 + s2 + s3 + 1.25;

    // Choose a corridor center Y that the player can genuinely reach from their current position
    const playerY = state.player ? state.player.y : CONFIG.CANVAS_HEIGHT / 2;
    const offset = (boss.ultSweepDir *= -1) * 75;
    const corridorCenterY = Math.max(195, Math.min(CONFIG.CANVAS_HEIGHT - 195, playerY + offset));
    boss.ultCorridorY = corridorCenterY;

    // Compute guaranteed safe corridor gap based on enlarged 3x player dimensions + Stage 3 beam thickness
    const p = state.player;
    const pBounds = p ? getRotatedBounds(p.x, p.y, p.spec, true, p.scale) : { width: 60, height: 60 };
    const playerMaxVisible = Math.max(pBounds.width, pBounds.height);
    const beamHalfThick = 6 * CONFIG.LASER_SCALE; // 12px
    const pHitR = p ? p.hitboxRadius : CONFIG.PLAYER_BASE_HITBOX_RADIUS;

    // Visual safe gap >= max(120, playerMaxVisible * 1.5), plus collision margins on both sides
    const minSafeVisualGap = Math.max(125, playerMaxVisible * 1.55);
    const minCenterToCenterGap = minSafeVisualGap + 2 * beamHalfThick + 2 * pHitR;
    const halfGap = minCenterToCenterGap / 2;

    const emitterX = CONFIG.CANVAS_WIDTH - 22;
    const emitters = [
      { idx: 0, startY: 78,  finalY: Math.max(66, corridorCenterY - halfGap - 88) },
      { idx: 1, startY: 165, finalY: corridorCenterY - halfGap },
      { idx: 2, startY: CONFIG.CANVAS_HEIGHT - 165, finalY: corridorCenterY + halfGap },
      { idx: 3, startY: CONFIG.CANVAS_HEIGHT - 78,  finalY: Math.min(CONFIG.CANVAS_HEIGHT - 66, corridorCenterY + halfGap + 88) }
    ];

    emitters.forEach((em) => {
      const totalDur = s1 + s2 + s3;
      let elapsed = 0;
      spawnLaserBeam({
        color: 'Blue',
        widthMultiplier: 1,
        stage1Time: s1,
        stage2Time: s2,
        stage3Time: s3,
        ox: emitterX,
        oy: em.startY,
        angle: Math.PI,
        updateFn: (beam, dt) => {
          elapsed += dt;
          // Smoothly converge from startY toward finalY, never crossing halfGap!
          const progress = Math.min(1, elapsed / (totalDur * 0.82));
          const smooth = progress * progress * (3 - 2 * progress);
          beam.ox = emitterX;
          beam.oy = em.startY + (em.finalY - em.startY) * smooth;
          beam.angle = Math.PI;
        }
      });
    });

    state.floatingTexts.push({
      text: 'ULTIMATE: CONVERGING 4-LASER ARRAY!',
      x: CONFIG.CANVAS_WIDTH / 2,
      y: 185,
      color: '#43d8fa',
      timer: 1.8
    });
  }

  /**
   * Tier 08 Omnidirectional Dasher Warning & Spawner (8 directions including Left & Diagonals)
   * V3: 2~3x faster dash speed (1340~1540 px/s, avg ~1440 px/s) and supports multi-dasher burst offsets.
   */
  const TIER8_DASH_DIRECTIONS = [
    'R_TO_L', 'L_TO_R', 'T_TO_B', 'B_TO_T',
    'TR_TO_BL', 'BR_TO_TL', 'TL_TO_BR', 'BL_TO_TR'
  ];

  function scheduleTier8Dasher(boss, forcedDirection = null, burstSlot = 0, burstTotal = 1) {
    if (!boss.dasherDirQueue || boss.dasherDirQueue.length === 0) {
      boss.dasherDirQueue = [...TIER8_DASH_DIRECTIONS];
      // Fisher-Yates shuffle so all 8 directions appear evenly
      for (let i = boss.dasherDirQueue.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [boss.dasherDirQueue[i], boss.dasherDirQueue[j]] = [boss.dasherDirQueue[j], boss.dasherDirQueue[i]];
      }
    }

    const dirKey = typeof forcedDirection === 'number'
      ? TIER8_DASH_DIRECTIONS[forcedDirection % TIER8_DASH_DIRECTIONS.length]
      : (forcedDirection || boss.dasherDirQueue.pop());
    state.telemetry.dashDirectionsUsed.add(dirKey);

    const W = CONFIG.CANVAS_WIDTH;
    const H = CONFIG.CANVAS_HEIGHT;
    const margin = 76;
    const px = state.player ? state.player.x : 220;
    const py = state.player ? state.player.y : H / 2;

    // Spread multiple burst dashers across distinct lanes so they never form an unavoidable wall
    const laneOffset = burstTotal > 1 ? (burstSlot - (burstTotal - 1) / 2) * 145 : 0;
    let tx = Math.round(Math.max(180, Math.min(W - 220, 260 + Math.random() * (W - 500) + laneOffset)));
    let ty = Math.round(Math.max(110, Math.min(H - 110, 140 + Math.random() * (H - 280) + laneOffset)));
    if (Math.hypot(tx - px, ty - py) < 85) {
      ty = ty < H / 2 ? Math.min(H - 100, ty + 120) : Math.max(100, ty - 120);
    }

    let startX = 0;
    let startY = 0;
    let angle = Math.PI;
    const jitterAngle = (Math.random() - 0.5) * 0.12;

    switch (dirKey) {
      case 'R_TO_L':
        startX = W + margin;
        startY = ty;
        angle = Math.PI + jitterAngle;
        break;
      case 'L_TO_R':
        startX = -margin;
        startY = Math.abs(ty - py) < 75 ? (py < H / 2 ? py + 115 : py - 115) : ty;
        angle = 0 + jitterAngle;
        break;
      case 'T_TO_B':
        startX = Math.abs(tx - px) < 75 ? tx + 115 : tx;
        startY = -margin;
        angle = Math.PI / 2 + jitterAngle;
        break;
      case 'B_TO_T':
        startX = Math.abs(tx - px) < 75 ? tx + 115 : tx;
        startY = H + margin;
        angle = -Math.PI / 2 + jitterAngle;
        break;
      case 'TR_TO_BL':
        startX = W + margin;
        startY = -margin + 40 + burstSlot * 55;
        angle = Math.atan2((H * 0.72) - startY, (W * 0.25) - startX) + jitterAngle;
        break;
      case 'BR_TO_TL':
        startX = W + margin;
        startY = H + margin - 40 - burstSlot * 55;
        angle = Math.atan2((H * 0.28) - startY, (W * 0.25) - startX) + jitterAngle;
        break;
      case 'TL_TO_BR':
        startX = -margin;
        startY = -margin + 40 + burstSlot * 55;
        angle = Math.atan2((H * 0.75) - startY, (W * 0.72) - startX) + jitterAngle;
        break;
      case 'BL_TO_TR':
      default:
        startX = -margin;
        startY = H + margin - 40 - burstSlot * 55;
        angle = Math.atan2((H * 0.25) - startY, (W * 0.72) - startX) + jitterAngle;
        break;
    }

    // V3 Speed: 1340 ~ 1540 px/s (~2.5x of V2's 560 px/s, strictly inside 1120~1680 px/s)
    const speed = Math.round(1340 + Math.random() * 200);
    const endDist = 1800;
    state.dashWarnings.push({
      dirKey,
      startX,
      startY,
      endX: startX + Math.cos(angle) * endDist,
      endY: startY + Math.sin(angle) * endDist,
      angle,
      speed,
      timer: 0.85,
      maxTimer: 0.85
    });
  }

  function spawnDasherFromWarning(w) {
    const relPath = 'enemies/Tier_08/Enemy_04.png';
    const spec = SPRITE_SPECS[relPath];
    state.dashers.push({
      dirKey: w.dirKey,
      path: relPath,
      spec,
      scale: CONFIG.SHIP_SCALE,
      x: w.startX,
      y: w.startY,
      prevX: w.startX,
      prevY: w.startY,
      vx: Math.cos(w.angle) * w.speed,
      vy: Math.sin(w.angle) * w.speed,
      speed: w.speed,
      angle: w.angle,
      age: 0.0,
      radius: 20,
      exemptFromRightThird: true,
      enteredScreen: false
    });
    state.telemetry.tier8DashersSpawned += 1;
    state.telemetry.tier8DasherSpeeds.push(w.speed);
  }

  // ============================================================================
  // 10B. TIER 5~8 BOSS PHASE 2 & TIER 5 DASH SIDE-BULLET MECHANICS
  // ============================================================================

  /**
   * Fires 1 bullet to each perpendicular side (dashAngle - PI/2 and dashAngle + PI/2)
   * at a rapid interval during both Phase 1 horizontal dash and Phase 2 omnidirectional dashes.
   */
  function fireTier5DashSideBullets(boss, dashAngle = Math.PI) {
    const sideSpeed = CONFIG.TIER5_DASH_SIDE_SPEED;
    for (const side of [-1, 1]) {
      const perpAngle = dashAngle + side * (Math.PI / 2);
      const cosA = Math.cos(perpAngle);
      const sinA = Math.sin(perpAngle);
      const vx = Math.abs(cosA) < 1e-9 ? 0 : cosA * sideSpeed;
      const vy = Math.abs(sinA) < 1e-9 ? 0 : sinA * sideSpeed;
      spawnEnemyBullet(boss.x, boss.y, vx, vy, 'Diamond', 'Orange');
    }
  }

  /**
   * Checks whether an active Tier 5~8 boss has reached its Phase 2 HP threshold
   * and triggers Phase 2 at most once per boss instance (never if boss.hp <= 0).
   */
  function checkAndTriggerBossPhase2(boss) {
    if (!boss || boss.kind !== 'TIER_BOSS') return false;
    if (boss.hp <= 0 || boss.defeatedHandled || boss.phase2Triggered) return false;
    const threshold = CONFIG.BOSS_PHASE2_THRESHOLDS[boss.tier];
    if (!threshold) return false;
    if (boss.hp / boss.maxHp > threshold + 1e-9) return false;

    boss.phase2Triggered = true;
    boss.phase2Active = true;
    if (boss.entering) {
      boss.entering = false;
      boss.x = boss.homeX;
      enforceRightThirdBound(boss);
    }
    state.telemetry.bossPhase2Triggered[boss.tier] =
      (state.telemetry.bossPhase2Triggered[boss.tier] || 0) + 1;

    if (boss.tier === 5) enterTier5Phase2(boss);
    else if (boss.tier === 6) enterTier6Phase2(boss);
    else if (boss.tier === 7) enterTier7Phase2(boss);
    else if (boss.tier === 8) enterTier8Phase2(boss);
    else if (boss.tier === 9) startElectricBossField(boss);
    else if (boss.tier === 12) enterErrorPhase2(boss);
    else if (boss.tier === 13) enterTier13Phase2(boss);
    else if (boss.tier === 14) enterTier14Phase2(boss);
    else if (boss.tier === 15) enterTier15Phase2(boss);
    return true;
  }

  /**
   * Tier 05 Phase 2 (<= 30% HP):
   * High-speed omnidirectional 5-dash sequence with 2.0s post-dash wait and 1-per-side rapid bullets.
   */
  function enterTier5Phase2(boss) {
    boss.phase2Active = true;
    boss.p2TotalDashes = CONFIG.TIER5_P2_DASH_COUNT;
    boss.p2DashesCompleted = 0;
    // Include horizontal, vertical, and diagonal directions across the 5 dashes
    boss.p2DirQueue = ['R_TO_L', 'T_TO_B', 'BL_TO_TR', 'B_TO_T', 'TR_TO_BL'];
    boss.exemptFromRightThird = true;

    state.floatingTexts.push({
      text: 'TIER 05 PHASE 2: OMNIDIRECTIONAL 5-DASH!',
      x: CONFIG.CANVAS_WIDTH / 2,
      y: 185,
      color: '#ff7e00',
      timer: 2.0
    });

    prepareTier5Phase2Dash(boss);
  }

  function prepareTier5Phase2Dash(boss, forcedDirKey = null) {
    if (!boss.p2DirQueue || boss.p2DirQueue.length === 0) {
      boss.p2DirQueue = [...TIER8_DASH_DIRECTIONS];
    }
    const dirKey = forcedDirKey || boss.p2DirQueue.shift() || 'R_TO_L';
    boss.p2DirKey = dirKey;
    state.telemetry.dashDirectionsUsed.add(dirKey);

    const W = CONFIG.CANVAS_WIDTH;
    const H = CONFIG.CANVAS_HEIGHT;
    const margin = 84;
    const px = state.player ? Math.max(160, Math.min(W - 180, state.player.x)) : 320;
    const py = state.player ? Math.max(120, Math.min(H - 120, state.player.y)) : H / 2;

    let startX = W + margin;
    let startY = py;
    let targetX = px;
    let targetY = py;
    let angle = Math.PI;

    switch (dirKey) {
      case 'R_TO_L':
        startX = W + margin;
        startY = py;
        angle = Math.PI;
        break;
      case 'L_TO_R':
        startX = -margin;
        startY = py;
        angle = 0;
        break;
      case 'T_TO_B':
        startX = px;
        startY = -margin;
        angle = Math.PI / 2;
        break;
      case 'B_TO_T':
        startX = px;
        startY = H + margin;
        angle = -Math.PI / 2;
        break;
      case 'TR_TO_BL':
        startX = W + margin;
        startY = -margin + 36;
        targetX = Math.max(180, Math.min(W * 0.45, px));
        targetY = Math.max(H * 0.55, Math.min(H - 110, py));
        angle = Math.atan2(targetY - startY, targetX - startX);
        break;
      case 'BR_TO_TL':
        startX = W + margin;
        startY = H + margin - 36;
        targetX = Math.max(180, Math.min(W * 0.45, px));
        targetY = Math.max(110, Math.min(H * 0.45, py));
        angle = Math.atan2(targetY - startY, targetX - startX);
        break;
      case 'TL_TO_BR':
        startX = -margin;
        startY = -margin + 36;
        targetX = Math.max(W * 0.55, Math.min(W - 180, px + 260));
        targetY = Math.max(H * 0.55, Math.min(H - 110, py));
        angle = Math.atan2(targetY - startY, targetX - startX);
        break;
      case 'BL_TO_TR':
      default:
        startX = -margin;
        startY = H + margin - 36;
        targetX = Math.max(W * 0.55, Math.min(W - 180, px + 260));
        targetY = Math.max(110, Math.min(H * 0.45, py));
        angle = Math.atan2(targetY - startY, targetX - startX);
        break;
    }

    const speed = CONFIG.TIER5_P2_DASH_SPEED;
    const endDist = 1850;
    boss.exemptFromRightThird = true;
    boss.x = startX;
    boss.y = startY;
    boss.prevX = startX;
    boss.prevY = startY;
    boss.p2DashAngle = angle;
    boss.rotation = angle + Math.PI / 2;
    boss.p2WarnStartX = startX;
    boss.p2WarnStartY = startY;
    boss.p2WarnEndX = startX + Math.cos(angle) * endDist;
    boss.p2WarnEndY = startY + Math.sin(angle) * endDist;
    boss.dashVx = Math.cos(angle) * speed;
    boss.dashVy = Math.sin(angle) * speed;
    boss.p2EnteredScreen = false;
    boss.p2DashElapsed = 0.0;
    boss.dashState = 'P2_WARN';
    boss.dashTimer = CONFIG.TIER5_P2_WARN_TIME;
  }

  /**
   * Tier 06 Phase 2 (<= 40% HP):
   * Triggers a full-map random explosion wave immediately and every 10.0s thereafter,
   * always pre-reserving reachable safe zones before populating random blast circles.
   */
  function enterTier6Phase2(boss) {
    boss.p2ExplosionCooldown = CONFIG.TIER6_P2_EXPLOSION_INTERVAL;
    state.floatingTexts.push({
      text: 'TIER 06 PHASE 2: FULL-MAP CARPET BOMBARDMENT!',
      x: CONFIG.CANVAS_WIDTH / 2,
      y: 185,
      color: '#ff9b3d',
      timer: 2.0
    });
    startTier6BlastBurst(boss);
  }

  function startTier6BlastBurst(boss) {
    boss.p2BlastRemaining = 2;
    boss.p2BlastTimer = 1;
    triggerTier6GlobalExplosionWave(boss);
  }

  function triggerTier6GlobalExplosionWave(boss) {
    const W = CONFIG.CANVAS_WIDTH;
    const H = CONFIG.CANVAS_HEIGHT;
    const px = state.player ? state.player.x : 220;
    const py = state.player ? state.player.y : H / 2;
    const blastRadius = CONFIG.TIER6_P2_BLAST_RADIUS;
    const safeRadius = CONFIG.TIER6_P2_SAFE_RADIUS;
    const minSafeDistFromBlast = blastRadius + safeRadius + 6; // Guarantees 0 overlap inside safe zone disk

    // 1. Pre-select 3 guaranteed safe zones (Safe Zone 0 is always reachable within ~115..150px of player)
    const safeZones = [];
    const baseAngle = Math.random() * Math.PI * 2;
    for (let k = 0; k < 16; k++) {
      const ang = baseAngle + (k * Math.PI) / 8;
      const dist = 120;
      const sx = Math.round(Math.max(115, Math.min(CONFIG.ENEMY_MIN_X - 95, px + Math.cos(ang) * dist)));
      const sy = Math.round(Math.max(120, Math.min(H - 105, py + Math.sin(ang) * dist)));
      if (Math.hypot(sx - px, sy - py) >= 75 && Math.hypot(sx - px, sy - py) <= 165) {
        safeZones.push({ x: sx, y: sy, radius: safeRadius });
        break;
      }
    }
    if (safeZones.length === 0) {
      safeZones.push({
        x: Math.round(Math.max(115, Math.min(CONFIG.ENEMY_MIN_X - 95, px + (px < 420 ? 125 : -125)))),
        y: Math.round(Math.max(120, Math.min(H - 105, py))),
        radius: safeRadius
      });
    }

    // Add 2 additional well-separated safe zones across the arena
    const candidateRegions = [
      { xMin: 140, xMax: 420, yMin: 130, yMax: 320 },
      { xMin: 430, xMax: 760, yMin: 380, yMax: 610 },
      { xMin: 180, xMax: 680, yMin: 220, yMax: 540 }
    ];
    for (const reg of candidateRegions) {
      if (safeZones.length >= 3) break;
      for (let attempt = 0; attempt < 20; attempt++) {
        const sx = Math.round(reg.xMin + Math.random() * (reg.xMax - reg.xMin));
        const sy = Math.round(reg.yMin + Math.random() * (reg.yMax - reg.yMin));
        if (safeZones.every(sz => Math.hypot(sz.x - sx, sz.y - sy) >= 210)) {
          safeZones.push({ x: sx, y: sy, radius: safeRadius });
          break;
        }
      }
    }

    // 2. Populate random explosion circles across the full map while strictly respecting all safeZones
    const blasts = [];
    const sz0 = safeZones[0];
    const awayAng = Math.atan2(py - sz0.y, px - sz0.x);
    const threatX = Math.round(Math.max(85, Math.min(W - 85, sz0.x + Math.cos(awayAng) * (minSafeDistFromBlast + 8))));
    const threatY = Math.round(Math.max(95, Math.min(H - 65, sz0.y + Math.sin(awayAng) * (minSafeDistFromBlast + 8))));
    if (safeZones.every(sz => Math.hypot(threatX - sz.x, threatY - sz.y) >= minSafeDistFromBlast)) {
      blasts.push({ x: threatX, y: threatY, radius: blastRadius });
    }

    const cols = 6;
    const rows = 4;
    const cellW = (W - 160) / cols;
    const cellH = (H - 160) / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        for (let attempt = 0; attempt < 10; attempt++) {
          const bx = Math.round(80 + (c + 0.15 + Math.random() * 0.7) * cellW);
          const by = Math.round(90 + (r + 0.15 + Math.random() * 0.7) * cellH);
          const clearOfSafe = safeZones.every(sz => Math.hypot(bx - sz.x, by - sz.y) >= minSafeDistFromBlast);
          const clearOfBlasts = blasts.every(b => Math.hypot(bx - b.x, by - b.y) >= 82);
          if (clearOfSafe && clearOfBlasts) {
            blasts.push({ x: bx, y: by, radius: blastRadius });
            break;
          }
        }
      }
    }

    // Pause regular 4-wing missile launch briefly so wing missiles do not invalidate safe zones
    if (boss && boss.missileState === 'LOAD') {
      boss.missileStateTimer = Math.max(boss.missileStateTimer, CONFIG.TIER6_P2_WARN_TIME + 0.35);
    }

    const wave = {
      id: Math.random().toString(36).slice(2),
      bossId: boss ? boss.id : null,
      timer: CONFIG.TIER6_P2_WARN_TIME,
      maxTimer: CONFIG.TIER6_P2_WARN_TIME,
      blastRadius,
      damage: CONFIG.MISSILE_DAMAGE,
      safeZones,
      blasts,
      circles: blasts,
      detonated: false,
      damageDealt: false
    };
    state.globalBlastWaves.push(wave);
    state.telemetry.tier6GlobalBlastWaves += 1;
    return wave;
  }

  function detonateGlobalBlastWave(wave) {
    if (!wave || wave.detonated) return;
    wave.detonated = true;
    triggerCameraShake(0.30, 7);

    for (const b of wave.blasts) {
      state.explosions.push({
        kind: 'MISSILE',
        x: b.x,
        y: b.y,
        radius: b.radius,
        timer: 0.50,
        maxTimer: 0.50,
        rot: (Math.random() - 0.5) * 0.85,
        flip: Math.random() < 0.5 ? -1 : 1
      });
      spawnExplosion(b.x, b.y, '#ff9b3d', 10);
    }

    // Apply instantaneous 2 damage at most once even if multiple blast circles overlap the player
    if (!wave.damageDealt && state.player) {
      const p = state.player;
      const hitAny = wave.blasts.some(b => {
        const hitR = b.radius + p.hitboxRadius;
        const dx = p.x - b.x;
        const dy = p.y - b.y;
        return dx * dx + dy * dy <= hitR * hitR;
      });
      if (hitAny) {
        wave.damageDealt = true;
        damagePlayer(wave.damage ?? CONFIG.MISSILE_DAMAGE, 'FULL-MAP BLAST');
      }
    }
  }

  /**
   * Tier 07 Phase 2 (<= 10% HP):
   * Immediately clears all Tier 7 regular/summoned enemies and their lasers, stops all summons & normal bullets,
   * and loops: green silhouette afterimage -> blink inside right 1/3 -> rapid short-pulse aimed laser (damage: 1) + camera shake.
   */
  function enterTier7Phase2(boss) {
    state.enemies = [];
    state.enemyBullets = [];
    state.lasers = [];
    boss.laserMode = 'PHASE2_BLINK';
    boss.p2BlinkCount = 0;
    boss.p2ActiveBeamId = null;
    boss.p2Cooldown = 0.0;

    state.floatingTexts.push({
      text: 'TIER 07 PHASE 2: OVERCLOCK BLINK LASER!',
      x: CONFIG.CANVAS_WIDTH / 2,
      y: 185,
      color: '#a8ec46',
      timer: 2.0
    });

    performTier7Phase2BlinkAndLaser(boss);
  }

  function performTier7Phase2BlinkAndLaser(boss) {
    if (!boss || boss.hp <= 0) return null;

    // 1. Leave green Boss.png silhouette afterimage at departure position
    state.afterimages.push({
      path: boss.path,
      size: boss.spec.size,
      scale: boss.scale,
      x: boss.x,
      y: boss.y,
      rotation: boss.rotation ?? -Math.PI / 2,
      color: '#39ff6a',
      tintColor: '#39ff6a',
      timer: 0.55,
      maxTimer: 0.55
    });
    state.telemetry.tier7AfterimagesSpawned += 1;

    // 2. Teleport to a random valid coordinate inside the right 1/3 combat zone (X >= 856)
    const [W, H] = boss.spec.size;
    const [bx, by, bw, bh] = boss.spec.visibleBounds;
    const leftRadius = Math.max(H / 2 - by, H / 2) * boss.scale;
    const rightRadius = (by + bh - H / 2) * boss.scale;
    const topRadius = (bx + bw - W / 2) * boss.scale;
    const bottomRadius = (W / 2 - bx) * boss.scale;

    const minX = CONFIG.ENEMY_MIN_X + leftRadius + 12;
    const maxX = CONFIG.CANVAS_WIDTH - rightRadius - 18;
    const minY = 66 + topRadius;
    const maxY = CONFIG.CANVAS_HEIGHT - 22 - bottomRadius;

    let nx = boss.x;
    let ny = boss.y;
    for (let attempt = 0; attempt < 24; attempt++) {
      const candX = Math.round(minX + Math.random() * Math.max(20, maxX - minX));
      const candY = Math.round(minY + Math.random() * Math.max(40, maxY - minY));
      if (Math.hypot(candX - boss.x, candY - boss.y) >= 85) {
        nx = candX;
        ny = candY;
        break;
      }
    }
    boss.x = nx;
    boss.y = ny;
    boss.prevX = nx;
    boss.prevY = ny;
    enforceRightThirdBound(boss);

    // 3. Rotate the hull and muzzle to the locked aim direction before the fast charge.
    const px = state.player ? state.player.x : 200;
    const py = state.player ? state.player.y : CONFIG.CANVAS_HEIGHT / 2;
    const rawAim = Math.atan2(py - boss.y, px - boss.x);
    const diff = Math.atan2(Math.sin(rawAim - Math.PI), Math.cos(rawAim - Math.PI));
    const lockedAngle = Math.PI + Math.max(-0.62, Math.min(0.62, diff));
    boss.rotation = lockedAngle + Math.PI / 2;
    const m = getFacingBossMuzzles(boss)[0];

    const beam = spawnLaserBeam({
      kind: 'TIER7_PHASE2_LASER',
      color: 'Lime',
      widthMultiplier: 2,
      stage1Time: CONFIG.TIER7_P2_STAGE1_TIME,
      stage2Time: CONFIG.TIER7_P2_STAGE2_TIME,
      stage3Time: CONFIG.TIER7_P2_STAGE3_TIME,
      damage: CONFIG.TIER7_P2_LASER_DAMAGE,
      shakeOnStage3: true,
      ox: m.x,
      oy: m.y,
      angle: lockedAngle,
      followBossMuzzleIndex: 0
    });

    boss.p2ActiveBeamId = beam.id;
    boss.p2Cooldown = 0.4;
    boss.p2BlinkCount += 1;
    state.telemetry.tier7Phase2LasersFired += 1;
    return beam;
  }

  /**
   * Tier 08 Phase 2 (<= 20% HP):
   * 10 Enemy_04 units shuffle on the right; 8 fire and 2 red units leave safe lanes,
   * leaving 2 safe corridors per wave for 6 waves on a 3.0s cycle, then returning to Phase 1.
   */
  function getTier8Phase2LaneCenterY(laneIndex) {
    return CONFIG.TIER8_P2_TOP_Y + (laneIndex + 0.5) * CONFIG.TIER8_P2_LANE_HEIGHT;
  }

  function enterTier8Phase2(boss) {
    boss.phase2Active = true;
    clearAllCombatHazards();
    boss.laserMode = 'PHASE2_RAID';
    boss.p2TotalWaves = CONFIG.TIER8_P2_WAVE_COUNT;
    boss.p2WavesFired = 0; boss.p2WaveCount = 0;
    state.floatingTexts.push({ text: 'DESTROY THE WEAK SHIP!',
      x: CONFIG.CANVAS_WIDTH / 2, y: 185, color: '#ffe366', timer: 2 });
    prepareTier8RaidWave(boss);
    boss.p2WaveTimer = CONFIG.TIER8_P2_WAVE_INTERVAL;
  }

  function prepareTier8RaidWave(boss) {
    const count = CONFIG.TIER8_P2_LANE_COUNT;
    const playerY = state.player ? state.player.y : CONFIG.CANVAS_HEIGHT / 2;
    const reachable = Array.from({ length: count }, (_, lane) => lane)
      .filter(lane => Math.abs(getTier8Phase2LaneCenterY(lane) - playerY) < 200);
    const first = reachable[Math.floor(Math.random() * reachable.length)];
    boss.p2WeakLanes = [first];
    boss.p2WavesFired += 1; boss.p2WaveCount = boss.p2WavesFired;
    state.telemetry.tier8Phase2WavesFired += 1;
    state.enemies = state.enemies.filter(e => !e.isTier8Phase2Raider);
    const duration = 0.75;
    for (let lane=0; lane<count; lane++) {
      const weak = boss.p2WeakLanes.includes(lane), idx = weak ? 1 : 4;
      const path = `enemies/Tier_08/Enemy_0${idx}.png`;
      const homeY = getTier8Phase2LaneCenterY(lane);
      const hp = weak ? getEnemyMaxHp(1,1) : getEnemyMaxHp(8,4);
      const x = CONFIG.CANVAS_WIDTH + 100 + Math.random()*100;
      state.enemies.push({
        id: `t8-raid-${boss.p2WaveCount}-${lane}`, tier:8, enemyIdx:idx,
        isTier8Phase2Raider:true, isWeakRaider:weak, invulnerable:false,
        laneIndex:lane, path, spec:SPRITE_SPECS[path], scale:CONFIG.SHIP_SCALE,
        x, y:homeY+(Math.random()-0.5)*30, prevX:x, prevY:homeY,
        homeX:CONFIG.CANVAS_WIDTH-110, homeY, hp, maxHp:hp,
        entering:false, retreating:false, age:0, hitFlash:0, shieldFlash:0,
        specialState:'RAID_FORM', fireCooldown:1e9, summonedBy:boss.id,
        shuffleStartX:x, shuffleStartY:homeY+(Math.random()-0.5)*40,
        shuffleArc:-35-Math.random()*30, shuffleLift:(Math.random()-0.5)*24
      });
    }
    boss.p2FormationDuration = duration;
    boss.p2FormationTimer = duration;
    boss.p2RaidWait = 0.6;
    boss.p2FormationPending = true;
    return boss.p2WeakLanes;
  }

  function launchTier8Raid(boss) {
    boss.p2FormationPending = false;
    for (const unit of state.enemies.filter(e=>e.isTier8Phase2Raider)) {
      unit.specialState = 'RAID_DASH';
      unit.prevX=unit.x; unit.prevY=unit.y;
      unit.vx=-1600;
    }
    triggerCameraShake(0.25,5);
    boss.p2FlashTimer=0.12;
  }

  function finishTier8Phase2(boss) {
    state.enemies = state.enemies.filter(e => !e.isTier8Phase2Raider);
    boss.phase2Active = false; boss.p2FormationPending=false;
    boss.p2RepeatCooldown = CONFIG.AWAKEN_REPEAT_COOLDOWN;
    boss.laserMode = 'IDLE'; boss.laserModeTimer=1.05; boss.dasherSpawnTimer=0.9;
  }

  // ============================================================================
  // 10C. TIER 08 (DISPLAYED STAGE 11) PHASE 3 — 60s AWAKENED FLEET SURVIVAL
  // ============================================================================
  const tier8AwakenedCache = new Map();

  function recolorTier8BlueToRedPixels(data) {
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 10) continue;
      const r = data[i], b = data[i + 2];
      // Strictly convert ONLY blue/cyan accents; keep all black/grey/white pixels intact.
      if (b > r + 25 && b > 100) {
        data[i] = Math.min(255, 220 + Math.round(r * 0.7));
        data[i + 1] = Math.min(255, 18 + Math.round(r * 0.52));
        data[i + 2] = Math.min(255, 32 + Math.round(r * 0.54));
      }
    }
    return data;
  }

  function applyTier8CrippledDamagePixels(data, w, h) {
    const idx = (x, y) => (y * w + x) * 4;
    const isHole = (x, y) => {
      // Torn upper-right prong (top side of boss in world -PI/2 rotation)
      if (x >= 21 && y >= 1 && y <= 11 && (x + y <= 39)) return true;
      if (x >= 25 && y >= 12 && y <= 18 && (x - y >= 11)) return true;
      // Damaged lower-right engine thruster notch
      if (x >= 23 && x <= 29 && y >= 31 && y <= 37 && (x + y >= 57)) return true;
      // Chipped lower-left wing tip & armor crack
      if (x >= 5 && x <= 10 && y >= 2 && y <= 6) return true;
      if (x >= 1 && x <= 4 && y >= 19 && y <= 24) return true;
      if (x >= 9 && x <= 12 && y >= 24 && y <= 26 && (x - y <= -13)) return true;
      return false;
    };
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (isHole(x, y)) data[idx(x, y) + 3] = 0;
      }
    }
    const fractureChar = [];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const j = idx(x, y);
        if (data[j + 3] < 10) continue;
        let touchesHole = false;
        for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
          const nx = x + dx, ny = y + dy;
          if (nx >= 0 && nx < w && ny >= 0 && ny < h && isHole(nx, ny)) {
            touchesHole = true; break;
          }
        }
        if (touchesHole) fractureChar.push([x, y]);
      }
    }
    for (const [x, y] of fractureChar) {
      const j = idx(x, y);
      const ember = (x + y) % 5 === 0 || (x >= 20 && y === 12);
      if (ember) {
        data[j] = 255; data[j + 1] = (x + y) % 2 ? 42 : 124; data[j + 2] = 36;
      } else {
        data[j] = 30; data[j + 1] = 20; data[j + 2] = 24;
      }
    }
    return data;
  }

  function getTier8AwakenedSprite(relPath) {
    if (tier8AwakenedCache.has(relPath)) return tier8AwakenedCache.get(relPath);
    const src = assets.images.get(relPath);
    if (!src) return null;
    const spec = SPRITE_SPECS[relPath];
    const [w, h] = spec ? spec.size : [src.width || 32, src.height || 40];
    const cvs = document.createElement('canvas');
    cvs.width = w; cvs.height = h;
    const g = cvs.getContext('2d');
    if (!g || typeof g.getImageData !== 'function') {
      tier8AwakenedCache.set(relPath, src);
      return src;
    }
    g.imageSmoothingEnabled = false;
    g.drawImage(src, 0, 0, w, h);
    const imgData = g.getImageData(0, 0, w, h);
    if (!imgData || !imgData.data) {
      tier8AwakenedCache.set(relPath, src);
      return src;
    }
    recolorTier8BlueToRedPixels(imgData.data);
    g.putImageData(imgData, 0, 0);
    tier8AwakenedCache.set(relPath, cvs);
    return cvs;
  }

  function getTier8CrippledBossSprite() {
    const cacheKey = 'bosses/Tier_08/Boss.png#crippled';
    if (tier8AwakenedCache.has(cacheKey)) return tier8AwakenedCache.get(cacheKey);
    const redBase = getTier8AwakenedSprite('bosses/Tier_08/Boss.png');
    if (!redBase) return null;
    const [w, h] = SPRITE_SPECS['bosses/Tier_08/Boss.png'].size;
    const cvs = document.createElement('canvas');
    cvs.width = w; cvs.height = h;
    const g = cvs.getContext('2d');
    if (!g || typeof g.getImageData !== 'function') {
      tier8AwakenedCache.set(cacheKey, redBase);
      return redBase;
    }
    g.imageSmoothingEnabled = false;
    g.drawImage(redBase, 0, 0, w, h);
    const imgData = g.getImageData(0, 0, w, h);
    if (!imgData || !imgData.data) {
      tier8AwakenedCache.set(cacheKey, redBase);
      return redBase;
    }
    applyTier8CrippledDamagePixels(imgData.data, w, h);
    g.putImageData(imgData, 0, 0);
    tier8AwakenedCache.set(cacheKey, cvs);
    return cvs;
  }

  function clipRayToRect(px, py, angle, minX, maxX, minY, maxY) {
    const dx = Math.cos(angle), dy = Math.sin(angle);
    let tMin = -Infinity, tMax = Infinity;
    for (const [p0, d, lo, hi] of [[px, dx, minX, maxX], [py, dy, minY, maxY]]) {
      if (Math.abs(d) < 1e-8) {
        if (p0 < lo || p0 > hi) return null;
      } else {
        const t1 = (lo - p0) / d, t2 = (hi - p0) / d;
        tMin = Math.max(tMin, Math.min(t1, t2));
        tMax = Math.min(tMax, Math.max(t1, t2));
        if (tMin > tMax) return null;
      }
    }
    return {
      entryX: px + dx * tMin, entryY: py + dy * tMin,
      exitX: px + dx * tMax, exitY: py + dy * tMax,
      length: tMax - tMin
    };
  }

  function spawnAwakenedDasher({
    anchorX, anchorY, angle, speed = 1560, path = 'enemies/Tier_08/Enemy_04.png',
    windupDuration = 0.56, pullBackDist = 34, surgeDist = 34,
    delay = 0, radius = 20, formation = false, wheelShot = false
  }) {
    const spec = SPRITE_SPECS[path] || SPRITE_SPECS['enemies/Tier_08/Enemy_04.png'];
    const dasher = {
      id: `t8-p3-${Math.random().toString(36).slice(2, 8)}`,
      awakened: true,
      formation,
      wheelShot,
      phase: 'WINDUP',
      dirKey: 'AWAKENED',
      path,
      spec,
      scale: CONFIG.SHIP_SCALE,
      anchorX,
      anchorY,
      x: anchorX,
      y: anchorY,
      prevX: anchorX,
      prevY: anchorY,
      vx: 0,
      vy: 0,
      speed,
      angle,
      delayTimer: delay,
      windupDuration: Math.max(0.2, windupDuration),
      windupTimer: Math.max(0.2, windupDuration),
      windupElapsed: 0,
      pullBackDist,
      surgeDist,
      lungeAge: 0,
      age: 0,
      radius,
      exemptFromRightThird: true,
      enteredScreen: false,
      trail: []
    };
    state.dashers.push(dasher);
    state.telemetry.tier8DashersSpawned += 1;
    state.telemetry.tier8DasherSpeeds.push(speed);
    return dasher;
  }

  function pickAwakenedShipPath(weighted = true) {
    const pool = weighted
      ? ['enemies/Tier_08/Enemy_04.png', 'enemies/Tier_08/Enemy_04.png', 'enemies/Tier_08/Enemy_03.png', 'enemies/Tier_08/Enemy_02.png']
      : ['enemies/Tier_08/Enemy_02.png', 'enemies/Tier_08/Enemy_03.png', 'enemies/Tier_08/Enemy_04.png'];
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function scheduleTier8P3RandomDasher(boss, p3) {
    const activeCount = state.dashers.filter(d => d.awakened).length;
    if (activeCount >= CONFIG.TIER8_P3_MAX_DASHERS) return;
    const W = CONFIG.CANVAS_WIDTH, H = CONFIG.CANVAS_HEIGHT;
    const dirKey = TIER8_DASH_DIRECTIONS[Math.floor(Math.random() * TIER8_DASH_DIRECTIONS.length)];
    state.telemetry.dashDirectionsUsed.add(dirKey);

    const px = state.player ? state.player.x : 260;
    const py = state.player ? state.player.y : H / 2;
    const tx = 90 + Math.random() * (W - 180);
    const ty = 100 + Math.random() * (H - 190);
    const jitter = (Math.random() - 0.5) * 0.14;
    let anchorX = W - 26, anchorY = ty, angle = Math.PI;

    switch (dirKey) {
      case 'R_TO_L':
        anchorX = W - 22; anchorY = ty; angle = Math.PI + jitter; break;
      case 'L_TO_R':
        anchorX = 22;
        anchorY = Math.abs(ty - py) < 60 ? (py < H / 2 ? py + 95 : py - 95) : ty;
        angle = 0 + jitter; break;
      case 'T_TO_B':
        anchorX = Math.abs(tx - px) < 60 ? tx + 95 : tx;
        anchorY = 74; angle = Math.PI / 2 + jitter; break;
      case 'B_TO_T':
        anchorX = Math.abs(tx - px) < 60 ? tx + 95 : tx;
        anchorY = H - 24; angle = -Math.PI / 2 + jitter; break;
      case 'TR_TO_BL':
        anchorX = W - 26; anchorY = 80 + Math.random() * 140;
        angle = Math.atan2((H * 0.72) - anchorY, (W * 0.20) - anchorX) + jitter; break;
      case 'BR_TO_TL':
        anchorX = W - 26; anchorY = H - 30 - Math.random() * 140;
        angle = Math.atan2((H * 0.25) - anchorY, (W * 0.20) - anchorX) + jitter; break;
      case 'TL_TO_BR':
        anchorX = 28 + Math.random() * 160; anchorY = 76;
        angle = Math.atan2((H * 0.75) - anchorY, (W * 0.65) - anchorX) + jitter; break;
      case 'BL_TO_TR':
      default:
        anchorX = 28 + Math.random() * 160; anchorY = H - 26;
        angle = Math.atan2((H * 0.24) - anchorY, (W * 0.65) - anchorX) + jitter; break;
    }

    spawnAwakenedDasher({
      anchorX,
      anchorY,
      angle,
      speed: Math.round(1460 + Math.random() * 240),
      path: pickAwakenedShipPath(true),
      windupDuration: 0.48 + Math.random() * 0.16,
      pullBackDist: 32,
      surgeDist: 30,
      delay: Math.random() * 0.16
    });
  }

  function pushTier8P3Banner(text, x, y, color, timer) {
    state.floatingTexts = state.floatingTexts.filter(ft => !ft.t8Banner);
    state.floatingTexts.push({ text, x, y, color, timer, t8Banner: true, stationary: true });
  }

  function nextTier8P3SpecialEntry(p3) {
    if (!p3.specialQueue || p3.specialQueue.length === 0) {
      const bag = [
        { kind: 'VERTICAL_HALF', side: 'LEFT', dir: 'UP' },
        { kind: 'VERTICAL_HALF', side: 'RIGHT', dir: 'UP' },
        { kind: 'HORIZONTAL_HALF', side: 'TOP', dir: 'RIGHT' },
        { kind: 'HORIZONTAL_HALF', side: 'BOTTOM', dir: 'RIGHT' },
        { kind: 'DIAGONAL_HALF', flipY: false, half: 'UPPER' },
        { kind: 'DIAGONAL_HALF', flipY: true, half: 'LOWER' }
      ];
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
      p3.specialQueue = bag;
    }
    return p3.specialQueue.shift();
  }

  function triggerTier8P3Formation(boss, forcedKind = null, forcedVariant = null) {
    const p3 = boss?.tier8P3;
    if (!p3) return null;
    const W = CONFIG.CANVAS_WIDTH, H = CONFIG.CANVAS_HEIGHT;
    const playLeft = 24, playRight = W - 24, playTop = 58, playBottom = H - 14;
    const splitX = Math.round(W / 2), splitY = 384;

    let cfg;
    if (forcedKind) {
      if (forcedKind === 'VERTICAL_HALF') {
        cfg = { kind: 'VERTICAL_HALF', side: forcedVariant || (Math.random() < 0.5 ? 'LEFT' : 'RIGHT'), dir: 'UP' };
      } else if (forcedKind === 'HORIZONTAL_HALF') {
        cfg = { kind: 'HORIZONTAL_HALF', side: forcedVariant || (Math.random() < 0.5 ? 'TOP' : 'BOTTOM'), dir: 'RIGHT' };
      } else {
        const flipY = forcedVariant === 'FLIPPED';
        cfg = { kind: 'DIAGONAL_HALF', flipY, half: flipY ? 'LOWER' : 'UPPER' };
      }
    } else {
      cfg = nextTier8P3SpecialEntry(p3);
    }

    const totalTimer = 1.48;
    const special = {
      ...cfg,
      timer: totalTimer,
      maxTimer: totalTimer,
      splitX,
      splitY,
      playLeft,
      playRight,
      playTop,
      playBottom
    };

    if (cfg.kind === 'VERTICAL_HALF') {
      const isLeft = cfg.side === 'LEFT';
      const up = cfg.dir !== 'DOWN';
      const angle = up ? -Math.PI / 2 : Math.PI / 2;
      const lanes = isLeft
        ? [64, 142, 220, 298, 376, 454, 532, 608]
        : [676, 754, 832, 910, 988, 1066, 1144, 1220];
      const anchorY = up ? H - 24 : 78;
      special.anchorAngle = angle;
      special.dangerRect = isLeft
        ? { x: 0, y: playTop, w: splitX, h: playBottom - playTop }
        : { x: splitX, y: playTop, w: W - splitX, h: playBottom - playTop };
      lanes.forEach((lx, idx) => {
        spawnAwakenedDasher({
          anchorX: lx,
          anchorY,
          angle,
          speed: 1580,
          path: pickAwakenedShipPath(false),
          windupDuration: 0.66 + (idx % 2) * 0.08 + Math.random() * 0.05,
          pullBackDist: 36,
          surgeDist: 36,
          formation: true
        });
      });
    } else if (cfg.kind === 'HORIZONTAL_HALF') {
      const isTop = cfg.side === 'TOP';
      const right = cfg.dir !== 'LEFT';
      const angle = right ? 0 : Math.PI;
      const lanes = isTop ? [90, 154, 218, 282, 344] : [424, 488, 552, 616, 678];
      const anchorX = right ? 28 : W - 28;
      special.anchorAngle = angle;
      special.dangerRect = isTop
        ? { x: 0, y: playTop, w: W, h: splitY - playTop }
        : { x: 0, y: splitY, w: W, h: playBottom - splitY };
      lanes.forEach((ly, idx) => {
        spawnAwakenedDasher({
          anchorX,
          anchorY: ly,
          angle,
          speed: 1620,
          path: pickAwakenedShipPath(false),
          windupDuration: 0.66 + (idx % 2) * 0.08 + Math.random() * 0.05,
          pullBackDist: 36,
          surgeDist: 36,
          formation: true
        });
      });
    } else if (cfg.kind === 'DIAGONAL_HALF') {
      const flipY = Boolean(cfg.flipY);
      const p1 = flipY ? { x: playLeft, y: playTop } : { x: playLeft, y: playBottom };
      const p2 = flipY ? { x: playRight, y: playBottom } : { x: playRight, y: playTop };
      const diagAngle = Math.atan2(p2.y - p1.y, p2.x - p1.x);
      // Normal pointing into the designated danger triangle so all lanes keep >48px clearance from diagonal line
      const sideSign = flipY
        ? (cfg.half === 'LOWER' ? 1 : -1)
        : (cfg.half === 'UPPER' ? 1 : -1);
      // For '/' (diagAngle < 0), (+sin(a), -cos(a)) points UP-LEFT (upper triangle).
      // For '\' (diagAngle > 0), (-sin(a), +cos(a)) points DOWN-LEFT (lower-left triangle, exact Y-flip of Sketch 4).
      const nx = flipY ? -Math.sin(diagAngle) * sideSign : Math.sin(diagAngle) * sideSign;
      const ny = flipY ? Math.cos(diagAngle) * sideSign : -Math.cos(diagAngle) * sideSign;
      const midX = (p1.x + p2.x) / 2, midY = (p1.y + p2.y) / 2;

      special.p1 = p1; special.p2 = p2; special.angle = diagAngle;
      special.flipY = flipY; special.half = cfg.half;
      special.poly = flipY
        ? (cfg.half === 'LOWER'
          ? [{ x: 0, y: playTop }, p1, p2, { x: W, y: H }, { x: 0, y: H }]
          : [p1, { x: W, y: playTop }, { x: W, y: playBottom }, p2])
        : (cfg.half === 'UPPER'
          ? [{ x: 0, y: playTop }, { x: playRight, y: playTop }, p2, p1, { x: 0, y: playBottom }]
          : [p1, p2, { x: W, y: playTop }, { x: W, y: playBottom }, { x: playLeft, y: playBottom }]);

      for (let k = 0; k < 7; k++) {
        const offset = 52 + k * 74;
        const qx = midX + nx * offset, qy = midY + ny * offset;
        const span = clipRayToRect(qx, qy, diagAngle, 26, W - 24, playTop + 14, playBottom - 10);
        if (!span || span.length < 130) continue;
        spawnAwakenedDasher({
          anchorX: span.entryX,
          anchorY: span.entryY,
          angle: diagAngle,
          speed: 1600,
          path: pickAwakenedShipPath(false),
          windupDuration: 0.68 + (k % 2) * 0.07 + Math.random() * 0.05,
          pullBackDist: 34,
          surgeDist: 34,
          formation: true
        });
      }
    }

    p3.activeSpecial = special;
    p3.formationsLaunched = (p3.formationsLaunched || 0) + 1;
    pushTier8P3Banner(
      cfg.kind === 'VERTICAL_HALF'
        ? (cfg.side === 'LEFT' ? 'ALERT · LEFT SECTOR FLEET SWEEP' : 'ALERT · RIGHT SECTOR FLEET SWEEP')
        : cfg.kind === 'HORIZONTAL_HALF'
          ? (cfg.side === 'TOP' ? 'ALERT · UPPER SECTOR FLEET SWEEP' : 'ALERT · LOWER SECTOR FLEET SWEEP')
          : 'ALERT · DIAGONAL FLEET SWEEP',
      splitX,
      202,
      '#ff485e',
      1.35
    );
    return special;
  }

  function startTier8P3Wheel(boss) {
    const p3 = boss?.tier8P3;
    if (!p3 || p3.wheelStarted) return;
    p3.wheelStarted = true;
    p3.activeSpecial = null;
    // Cancel queued/windup non-wheel dashers so the final 10s encirclement starts cleanly
    state.dashers = state.dashers.filter(d => d.wheelShot || (d.phase === 'LUNGE' && d.delayTimer <= 0));
    p3.remaining = Math.min(p3.remaining, CONFIG.TIER8_P3_WHEEL_TIME);
    p3.wheelElapsed = 0;
    p3.wheelAngle = -Math.PI / 2;
    p3.wheelSpawnAccum = 0;
    p3.wheelIndex = 0;
    p3.wheelCenterX = Math.round(CONFIG.CANVAS_WIDTH / 2);
    p3.wheelCenterY = 384;

    // Surround all 4 outer borders of the full map symmetrically around (642, 384)
    const cx = Math.round(CONFIG.CANVAS_WIDTH / 2), cy = 384;
    p3.wheelCenterX = cx;
    p3.wheelCenterY = cy;
    const minX = 34, maxX = CONFIG.CANVAS_WIDTH - 34, minY = 72, maxY = CONFIG.CANVAS_HEIGHT - 26;
    const ring = [];
    const totalSlots = 36;
    for (let i = 0; i < totalSlots; i++) {
      const theta = -Math.PI / 2 + (i / totalSlots) * Math.PI * 2;
      const cos = Math.cos(theta), sin = Math.sin(theta);
      const tx = Math.abs(cos) > 1e-6 ? ((cos > 0 ? maxX : minX) - cx) / cos : 1e6;
      const ty = Math.abs(sin) > 1e-6 ? ((sin > 0 ? maxY : minY) - cy) / sin : 1e6;
      const tHit = Math.min(tx, ty);
      const sx = cx + cos * tHit, sy = cy + sin * tHit;
      ring.push({
        slot: i,
        theta,
        baseX: sx,
        baseY: sy,
        x: sx + cos * 68,
        y: sy + sin * 68,
        angle: Math.atan2(cy - sy, cx - sx),
        phase: (i / totalSlots) * Math.PI * 4,
        reentryTimer: 0,
        activeDashId: null,
        path: i % 3 === 0 ? 'enemies/Tier_08/Enemy_02.png' : i % 3 === 1 ? 'enemies/Tier_08/Enemy_03.png' : 'enemies/Tier_08/Enemy_04.png'
      });
    }
    p3.perimeterShips = ring;
    triggerCameraShake(0.32, 6.0);
    pushTier8P3Banner('FINAL 10s · FLEET ENCIRCLEMENT VORTEX!', cx, 202, '#ff2e44', 2.0);
  }

  function fireWheelPerimeterShip(boss, p3, ship) {
    const cx = p3.wheelCenterX, cy = p3.wheelCenterY;
    const dist = Math.hypot(cx - ship.baseX, cy - ship.baseY);
    // Synchronize exact center-arrival time (lungeAge = 0.28s) across rectangular edges & corners
    const speed = Math.round((dist - 8.6) / 0.25);
    const d = spawnAwakenedDasher({
      anchorX: ship.baseX,
      anchorY: ship.baseY,
      angle: Math.atan2(cy - ship.baseY, cx - ship.baseX),
      speed,
      path: ship.path,
      windupDuration: 0.36,
      pullBackDist: 32,
      surgeDist: 28,
      wheelShot: true
    });
    ship.activeDashId = d.id;
    ship.reentryTimer = 0.62;
  }

  function updateTier8P3Wheel(boss, p3, dt) {
    p3.wheelElapsed = (p3.wheelElapsed || 0) + dt;
    const cx = p3.wheelCenterX, cy = p3.wheelCenterY;
    const ring = p3.perimeterShips;
    const shotInterval = 0.065;
    const omega = ring.length ? (Math.PI * 2 / ring.length) / shotInterval : 2.685;
    p3.wheelAngle += omega * dt;

    for (const ship of ring) {
      ship.phase += dt * 4.5;
      if (ship.reentryTimer > 0) ship.reentryTimer = Math.max(0, ship.reentryTimer - dt);
      const entry = Math.min(1, p3.wheelElapsed / 0.42);
      const easeOut = 1 - Math.pow(1 - entry, 3);
      const outDirX = Math.cos(ship.theta), outDirY = Math.sin(ship.theta);
      const respawnPull = ship.reentryTimer > 0 ? (ship.reentryTimer / 0.62) * 58 : 0;
      const hover = Math.sin(ship.phase) * 5.0;
      ship.x = ship.baseX + outDirX * ((1 - easeOut) * 68 + respawnPull + hover);
      ship.y = ship.baseY + outDirY * ((1 - easeOut) * 68 + respawnPull + hover);
      ship.angle = Math.atan2(cy - ship.y, cx - ship.x);
      if (ship.activeDashId && !state.dashers.some(d => d.id === ship.activeDashId)) {
        ship.activeDashId = null;
      }
    }

    if (p3.wheelElapsed < 0.45 || !ring.length) return;
    p3.wheelSpawnAccum += dt;
    while (p3.wheelSpawnAccum >= shotInterval) {
      p3.wheelSpawnAccum -= shotInterval;
      const ship = ring[p3.wheelIndex % ring.length];
      p3.wheelIndex = (p3.wheelIndex + 1) % ring.length;
      p3.wheelAngle = ship.theta;
      fireWheelPerimeterShip(boss, p3, ship);
    }
  }

  function enterTier8Phase3(boss) {
    if (!boss || boss.tier !== 8 || boss.tier8P3 || boss.tier8P3Complete) return false;
    clearAllCombatHazards();
    state.enemies = [];
    state.supplies = [];
    boss.hp = 1;
    boss.entering = false;
    boss.phase2Triggered = true;
    boss.phase2Active = false;
    boss.laserMode = 'PHASE3_SURVIVAL';
    boss.x = boss.homeX;
    boss.y = boss.homeY;
    boss.prevX = boss.x;
    boss.prevY = boss.y;

    boss.tier8P3 = {
      duration: CONFIG.TIER8_P3_DURATION,
      remaining: CONFIG.TIER8_P3_DURATION,
      elapsed: 0.0,
      irregularTimer: 0.40,
      specialTimer: 4.8,
      specialQueue: [],
      activeSpecial: null,
      formationsLaunched: 0,
      wheelStarted: false,
      wheelElapsed: 0,
      wheelAngle: -Math.PI / 2,
      wheelSpawnAccum: 0,
      wheelCenterX: Math.round(CONFIG.CANVAS_WIDTH / 2),
      wheelCenterY: 384,
      perimeterShips: [],
      smokeTimer: 0
    };
    boss.p2FlashTimer = 0.25;
    triggerCameraShake(0.35, 6.5);
    pushTier8P3Banner(
      'FINAL PHASE · AWAKENED FLEET SURVIVAL (60s)!',
      CONFIG.CANVAS_WIDTH / 2,
      202,
      '#ff2e44',
      2.2
    );
    updateHudBadges();
    return true;
  }

  function startTier8Phase3Ending(boss) {
    const p3 = boss?.tier8P3;
    if (!p3 || p3.ending) return;
    p3.ending = true;
    p3.endingElapsed = 0;
    p3.endingDuration = 1.65;
    p3.bossBlastIndex = 0;
    p3.activeSpecial = null;
    p3.downedShips = [];

    const cx = p3.wheelCenterX || Math.round(CONFIG.CANVAS_WIDTH / 2);
    const cy = p3.wheelCenterY || 384;
    const perim = p3.perimeterShips || [];
    const totalPerim = Math.max(1, perim.length);
    for (let i = 0; i < perim.length; i++) {
      const sh = perim[i];
      if (sh.activeDashId && state.dashers.some(d => d.id === sh.activeDashId && d.phase === 'WINDUP')) continue;
      const outX = Math.cos(sh.theta), outY = Math.sin(sh.theta);
      p3.downedShips.push({
        x: sh.x,
        y: sh.y,
        vx: outX * (45 + (i % 3) * 18) + (Math.random() - 0.5) * 40,
        vy: outY * 30 - 35 + Math.random() * 40,
        angle: sh.angle,
        rotVel: (i % 2 ? 1 : -1) * (3.2 + (i % 4) * 1.1),
        path: sh.path,
        scale: CONFIG.SHIP_SCALE,
        explodeAt: 0.16 + (i / totalPerim) * 0.94,
        exploded: false,
        smokeCd: (i % 5) * 0.03
      });
    }
    const visibleDashers = state.dashers.filter(d => d.awakened && d.delayTimer <= 0);
    for (let i = 0; i < visibleDashers.length; i++) {
      const d = visibleDashers[i];
      const ang = Math.atan2(d.y - cy, d.x - cx);
      p3.downedShips.push({
        x: d.x,
        y: d.y,
        vx: Math.cos(d.angle) * 180 + Math.cos(ang) * 40,
        vy: Math.sin(d.angle) * 180 - 25,
        angle: d.angle,
        rotVel: (i % 2 ? -1 : 1) * (4.6 + Math.random() * 2.5),
        path: d.path,
        scale: d.scale || CONFIG.SHIP_SCALE,
        explodeAt: 0.12 + Math.min(0.95, (i / Math.max(1, visibleDashers.length)) * 0.72),
        exploded: false,
        smokeCd: 0.02
      });
    }

    p3.perimeterShips = [];
    state.dashers = [];
    state.dashWarnings = [];
    triggerCameraShake(0.35, 5.0);
    pushTier8P3Banner('FLEET SYSTEM DOWN · ALL UNITS CRITICAL!', cx, 202, '#ff6278', 1.6);
  }

  function updateTier8Phase3Ending(boss, p3, dt) {
    p3.endingElapsed += dt;
    boss.rotation = -Math.PI / 2 + 0.22 + Math.sin(p3.endingElapsed * 32) * 0.11;
    boss.x = boss.homeX + 26 + Math.sin(p3.endingElapsed * 44) * 6;
    boss.y = boss.homeY + Math.min(28, p3.endingElapsed * 18) + Math.cos(p3.endingElapsed * 37) * 5;
    enforceRightThirdBound(boss);

    for (const s of p3.downedShips) {
      if (s.exploded) continue;
      if (p3.endingElapsed >= s.explodeAt) {
        s.exploded = true;
        spawnExplosion(s.x, s.y, '#ff384c', 10);
        continue;
      }
      const drag = Math.exp(-2.2 * dt);
      s.vx *= drag;
      s.vy = s.vy * drag + 240 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.angle += s.rotVel * dt;
      s.smokeCd -= dt;
      if (s.smokeCd <= 0) {
        s.smokeCd = 0.085;
        state.particles.push({
          x: s.x,
          y: s.y,
          vx: -s.vx * 0.15 + (Math.random() - 0.5) * 28,
          vy: -35 - Math.random() * 35,
          size: 4,
          color: Math.random() < 0.45 ? '#ff384c' : '#2c2228',
          life: 0.34
        });
      }
    }

    const blastTimes = [1.20, 1.36, 1.50];
    while (p3.bossBlastIndex < blastTimes.length && p3.endingElapsed >= blastTimes[p3.bossBlastIndex]) {
      const idx = p3.bossBlastIndex++;
      const ox = (idx - 1) * 18;
      const oy = idx === 1 ? -16 : 14;
      spawnExplosion(boss.x + ox, boss.y + oy, '#ff384c', 18);
      triggerCameraShake(0.24, 6.2);
    }

    if (p3.endingElapsed >= p3.endingDuration) {
      finishTier8Phase3(boss);
    }
  }

  function finishTier8Phase3(boss) {
    if (!boss || !boss.tier8P3) return;
    for (const d of state.dashers) {
      spawnExplosion(d.x, d.y, '#ff384c', 8);
    }
    for (const ship of boss.tier8P3.perimeterShips || []) {
      spawnExplosion(ship.x, ship.y, '#ff384c', 6);
    }
    for (const s of boss.tier8P3.downedShips || []) {
      if (!s.exploded) spawnExplosion(s.x, s.y, '#ff384c', 8);
    }
    spawnExplosion(boss.x, boss.y, '#ff2e44', 36);
    triggerCameraShake(0.45, 7.5);
    boss.tier8P3Complete = true;
    boss.tier8P3 = null;
    boss.hp = 0;
    state.dashers = [];
    state.dashWarnings = [];
    handleBossDefeated();
  }

  function updateTier8Phase3(boss, dt) {
    const p3 = boss.tier8P3;
    if (!p3) return;

    if (p3.ending) {
      updateTier8Phase3Ending(boss, p3, dt);
      return;
    }

    // Crippled boss hovers precariously with heavy structural damage & red cross glare
    p3.elapsed += dt;
    p3.remaining = Math.max(0, p3.remaining - dt);
    boss.phaseX = (boss.phaseX || 0) + dt * 0.52;
    boss.phaseY = (boss.phaseY || 0) + dt * 0.68;
    boss.x = boss.homeX + 26 + Math.sin(boss.phaseX) * 14;
    boss.y = boss.homeY + Math.sin(boss.phaseY) * 42;
    boss.rotation = -Math.PI / 2 + 0.16 + Math.sin(p3.elapsed * 2.4) * 0.08 + Math.sin(p3.elapsed * 19) * 0.02;
    enforceRightThirdBound(boss);

    p3.smokeTimer -= dt;
    if (p3.smokeTimer <= 0) {
      p3.smokeTimer = 0.085;
      state.particles.push({
        x: boss.x + (Math.random() - 0.5) * 34,
        y: boss.y - 26 + (Math.random() - 0.5) * 16,
        vx: 25 + Math.random() * 45,
        vy: -25 - Math.random() * 40,
        size: Math.random() < 0.35 ? 6 : 4,
        color: Math.random() < 0.35 ? '#ff384c' : '#2a2228',
        life: 0.45 + Math.random() * 0.35
      });
    }

    if (p3.remaining <= 0) {
      startTier8Phase3Ending(boss);
      return;
    }

    // Final 10 seconds: Pattern 3 — Sans-style perimeter fleet wheel
    if (p3.remaining <= CONFIG.TIER8_P3_WHEEL_TIME) {
      if (!p3.wheelStarted) startTier8P3Wheel(boss);
      updateTier8P3Wheel(boss, p3, dt);
      return;
    }

    // First 50 seconds: Periodic half-arena formations (Patterns 1, 2, 4) + 2x irregular dashers
    if (p3.activeSpecial) {
      p3.activeSpecial.timer -= dt;
      if (p3.activeSpecial.timer <= 0) p3.activeSpecial = null;
    } else if (p3.remaining > 12.2) {
      p3.specialTimer -= dt;
      if (p3.specialTimer <= 0) {
        triggerTier8P3Formation(boss);
        p3.specialTimer = 7.0 + Math.random() * 1.4;
      }
    }

    // Irregular 2x awakened fleet rushers (burst sizes 1..4, uneven timing, all 8 directions)
    if (p3.remaining > 11.6 && (!p3.activeSpecial || p3.activeSpecial.timer < 0.4)) {
      p3.irregularTimer -= dt;
      if (p3.irregularTimer <= 0) {
        const roll = Math.random();
        const burst = roll < 0.32 ? 1 : roll < 0.66 ? 2 : roll < 0.88 ? 3 : 4;
        for (let k = 0; k < burst; k++) {
          scheduleTier8P3RandomDasher(boss, p3);
        }
        p3.irregularTimer = 0.28 + Math.random() * 0.52;
      }
    }
  }

  // ============================================================================
  // 11. FINAL BOSS & ESCORT PATTERNS
  // ============================================================================
  function fireShadowBossPattern(boss) {
    const muzzles = getWorldMuzzles(boss.x, boss.y, boss.spec, false, boss.scale);
    const step = boss.patternStep++;
    const px = state.player ? state.player.x : 160;
    const py = state.player ? state.player.y : CONFIG.CANVAS_HEIGHT / 2;

    if (step % 2 === 0) {
      const centerMuzzle = muzzles[1] || muzzles[0];
      for (let i = -2; i <= 2; i++) {
        const ang = Math.PI + i * 0.21;
        spawnEnemyBullet(centerMuzzle.x, centerMuzzle.y, Math.cos(ang) * 280, Math.sin(ang) * 280, 'Orb', 'Violet');
      }
    } else {
      const leftMuzzle = muzzles[0];
      const rightMuzzle = muzzles[2] || muzzles[0];
      for (const m of [leftMuzzle, rightMuzzle]) {
        const aim = Math.atan2(py - m.y, px - m.x);
        spawnEnemyBullet(m.x, m.y, Math.cos(aim) * 310, Math.sin(aim) * 310, 'Diamond', 'Lime');
      }
    }
  }

  function fireRevealedBossPattern(boss) {
    const muzzles = getWorldMuzzles(boss.x, boss.y, boss.spec, false, boss.scale);
    const step = boss.patternStep++;
    const px = state.player ? state.player.x : 160;
    const py = state.player ? state.player.y : CONFIG.CANVAS_HEIGHT / 2;

    const leftCannon = muzzles[0];
    const centerCore = muzzles[1] || muzzles[0];
    const rightCannon = muzzles[2] || muzzles[0];

    if (step % 3 === 0) {
      const count = 7;
      for (let i = 0; i < count; i++) {
        const offset = (i - (count - 1) / 2) * 0.17;
        const ang = Math.PI + offset + Math.sin(step) * 0.06;
        spawnEnemyBullet(centerCore.x, centerCore.y, Math.cos(ang) * 300, Math.sin(ang) * 300, 'Orb', i % 2 === 0 ? 'Yellow' : 'Orange');
      }
    } else if (step % 3 === 1) {
      for (const m of [leftCannon, rightCannon]) {
        const aim = Math.atan2(py - m.y, px - m.x);
        for (const delta of [-0.15, 0.15]) {
          const ang = aim + delta;
          spawnEnemyBullet(m.x, m.y, Math.cos(ang) * 340, Math.sin(ang) * 340, 'Needle', 'Red');
        }
      }
    } else {
      for (let i = 0; i < muzzles.length; i++) {
        const m = muzzles[i];
        const ang = Math.PI + (i - 2) * 0.16;
        spawnEnemyBullet(m.x, m.y, Math.cos(ang) * 285, Math.sin(ang) * 285, 'Diamond', i % 2 === 0 ? 'Violet' : 'Pink');
      }
    }
  }

  function fireFinalPrimaryLasers(boss) {
    if (state.lasers.some(b => b.kind === 'FINAL_PRIMARY')) return;
    const ports = getWorldMuzzles(boss.x, boss.y, boss.spec, false, boss.scale);
    const cycle = boss.primaryLaserCount || 0;
    boss.primaryLaserCount = cycle + 1;
    const index = cycle % ports.length;
    const direction = cycle % 2 === 0 ? 1 : -1;
    const startOffset = -direction * 0.25;
    const startAngle = Math.PI + startOffset;
    boss.rotation = startAngle + Math.PI / 2;
    const m = getFacingBossMuzzles(boss)[index] || ports[index];
    const colors = ['Cyan', 'Violet', 'Red', 'Yellow'];
    // A single sustained beam sweeps at a constant rate through charging and firing.
    spawnLaserBeam({ kind: 'FINAL_PRIMARY', color: colors[index],
      ox: m.x, oy: m.y, angle: startAngle, followBossMuzzleIndex: index,
      stage1Time: 0.9, stage2Time: 0.3, stage3Time: 2.4,
      updateFn: beam => {
        beam.angle = Math.PI + startOffset + direction * 0.14 * beam.elapsed;
      } });
  }

  function fireEscortMinionPattern(escort) {
    if (escort.kind === 'FINAL_ESCORT') return; // True-form escorts use lasers exclusively.
    const muzzles = getWorldMuzzles(escort.x, escort.y, escort.spec, false, escort.scale);
    const m = muzzles[0];
    const p = escort.profile;
    const px = state.player ? state.player.x : 160;
    const py = state.player ? state.player.y : CONFIG.CANVAS_HEIGHT / 2;
    const aim = Math.atan2(py - m.y, px - m.x);

    if (p.patternType === 'aimed_single') {
      spawnEnemyBullet(m.x, m.y, Math.cos(aim) * 280, Math.sin(aim) * 280, p.bulletShape, p.bulletColor);
    } else if (p.patternType === 'aimed_double') {
      spawnEnemyBullet(m.x, m.y, Math.cos(aim - 0.09) * 315, Math.sin(aim - 0.09) * 315, p.bulletShape, p.bulletColor);
      spawnEnemyBullet(m.x, m.y, Math.cos(aim + 0.09) * 315, Math.sin(aim + 0.09) * 315, p.bulletShape, p.bulletColor);
    } else if (p.patternType === 'fan3') {
      for (let i = -1; i <= 1; i++) {
        const ang = Math.PI + i * 0.22;
        spawnEnemyBullet(m.x, m.y, Math.cos(ang) * 275, Math.sin(ang) * 275, p.bulletShape, p.bulletColor);
      }
    } else if (p.patternType === 'burst2') {
      spawnEnemyBullet(m.x, m.y, Math.cos(aim) * 300, Math.sin(aim) * 300, p.bulletShape, p.bulletColor);
      spawnEnemyBullet(m.x, m.y, Math.cos(Math.PI) * 255, 0, 'Orb', 'Orange');
    } else {
      for (const d of [-0.16, 0.16]) {
        const ang = aim + d;
        spawnEnemyBullet(m.x, m.y, Math.cos(ang) * 305, Math.sin(ang) * 305, p.bulletShape, p.bulletColor);
      }
    }
  }

  // ============================================================================
  // 10D. TIER 13 SINGULARITY / BLACK HOLE / NEUTRON STAR BOSS & GRAVITY RAILGUN
  // ============================================================================
  function getLoadedSheetInfo(relPath, frameW, frameH = frameW) {
    const img = assets.images.get(relPath);
    if (!img) return null;
    if (typeof img.complete === 'boolean' && !img.complete) return null;
    const totalW = img.naturalWidth || img.width || 0;
    const totalH = img.naturalHeight || img.height || 0;
    if (totalW <= 0 && totalH <= 0) return null;
    const horizFrames = totalW > 0 ? Math.floor(totalW / frameW) : 0;
    const vertFrames = totalH > 0 ? Math.floor(totalH / frameH) : 0;
    if (vertFrames >= horizFrames && vertFrames > 1) {
      return { img, frameCount: vertFrames, vertical: true };
    }
    return { img, frameCount: Math.max(1, horizFrames), vertical: false };
  }

  function drawSpriteSheetFrame(relPath, frameIdx, frameW, frameH, x, y, scale = CONFIG.SHIP_SCALE, rotation = 0, alpha = 1) {
    const info = getLoadedSheetInfo(relPath, frameW, frameH);
    if (!info) return false;
    const idx = ((Math.floor(frameIdx) % info.frameCount) + info.frameCount) % info.frameCount;
    const sx = info.vertical ? 0 : idx * frameW;
    const sy = info.vertical ? idx * frameH : 0;
    const dw = Math.round(frameW * scale);
    const dh = Math.round(frameH * scale);
    ctx.save();
    if (alpha < 1) ctx.globalAlpha *= alpha;
    ctx.translate(Math.round(x), Math.round(y));
    if (rotation) ctx.rotate(rotation);
    ctx.drawImage(info.img, sx, sy, frameW, frameH, -Math.round(dw / 2), -Math.round(dh / 2), dw, dh);
    ctx.restore();
    return true;
  }

  function drawTiledBeamSheet(relPath, frameIdx, tileW, tileH, ox, oy, angle, length, scale = CONFIG.LASER_SCALE, alpha = 1) {
    const info = getLoadedSheetInfo(relPath, tileW, tileH);
    if (!info || length <= 0) return false;
    const idx = ((Math.floor(frameIdx) % info.frameCount) + info.frameCount) % info.frameCount;
    const sxFrame = info.vertical ? 0 : idx * tileW;
    const syFrame = info.vertical ? idx * tileH : 0;
    const drawH = Math.round(tileH * scale);
    const drawTileW = Math.round(tileW * scale);
    ctx.save();
    if (alpha < 1) ctx.globalAlpha *= alpha;
    ctx.translate(Math.round(ox), Math.round(oy));
    ctx.rotate(angle);
    for (let dx = 0; dx < length; dx += drawTileW) {
      const segW = Math.min(drawTileW, length - dx);
      const srcSegW = Math.max(1, Math.round((segW / drawTileW) * tileW));
      ctx.drawImage(info.img, sxFrame, syFrame, srcSegW, tileH, Math.round(dx), -Math.round(drawH / 2), Math.ceil(segW), drawH);
    }
    ctx.restore();
    return true;
  }

  function clampPlayerToArena(p) {
    if (!p) return;
    const pBounds = getRotatedBounds(p.x, p.y, p.spec, true, p.scale);
    const halfW = pBounds.width / 2;
    const halfH = pBounds.height / 2;
    const rightLimit = state.boss?.errorP3
      ? Math.min(state.boss.errorP3.playerMaxRight, CONFIG.PLAYER_MAX_RIGHT_X) - (pBounds.right - p.x)
      : isPlayerSectorRestricted()
        ? CONFIG.PLAYER_MAX_RIGHT_X - (pBounds.right - p.x)
        : CONFIG.CANVAS_WIDTH - 24 - halfW;
    p.x = Math.max(24 + halfW, Math.min(rightLimit, p.x));
    p.y = Math.max(54 + halfH, Math.min(CONFIG.CANVAS_HEIGHT - 16 - halfH, p.y));
  }

  function applyRadialForceToPlayer(cx, cy, radialSpeed, dt, tangentSpeed = 0) {
    const p = state.player;
    if (!p || p.hp <= 0) return Infinity;
    const dx = cx - p.x;
    const dy = cy - p.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 1e-3 || radialSpeed < 0) {
      const rx = dist > 1e-3 ? dx / dist : 1;
      const ry = dist > 1e-3 ? dy / dist : 0;
      const tx = -ry;
      const ty = rx;
      p.x += (rx * radialSpeed + tx * tangentSpeed) * dt;
      p.y += (ry * radialSpeed + ty * tangentSpeed) * dt;
      clampPlayerToArena(p);
    }
    return dist;
  }

  function getTier13LocalRotatedPoint(entity, nx, ny) {
    const [W, H] = entity.spec.size;
    const scale = entity.scale || CONFIG.SHIP_SCALE;
    const lx = (nx - W / 2) * scale;
    const ly = (ny - H / 2) * scale;
    const rot = entity.rotation ?? -Math.PI / 2;
    const cosR = Math.cos(rot);
    const sinR = Math.sin(rot);
    return {
      x: entity.x + lx * cosR - ly * sinR,
      y: entity.y + lx * sinR + ly * cosR
    };
  }

  const tier13SpriteCache = new Map();

  function recolorTier13PurpleToLightSkyPixels(data) {
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 10) continue;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      // Strictly target painted purple pixels (#d500f9 and #673ab7) only
      if (r > g + 25 && b > g + 80) {
        if (r > 150) {
          data[i] = 146; data[i + 1] = 242; data[i + 2] = 255; // #92f2ff light sky-blue
        } else {
          data[i] = 75; data[i + 1] = 202; data[i + 2] = 245;  // #4bcaf5 soft light sky-blue
        }
      }
    }
    return data;
  }

  function getTier13WhiteHoleBossSprite() {
    const cacheKey = 'bosses/Tier_13/Boss.png#whitehole';
    if (tier13SpriteCache.has(cacheKey)) return tier13SpriteCache.get(cacheKey);
    const src = assets.images.get('bosses/Tier_13/Boss.png');
    if (!src) return null;
    const spec = SPRITE_SPECS['bosses/Tier_13/Boss.png'];
    const [w, h] = spec ? spec.size : [src.width || 32, src.height || 48];
    const cvs = document.createElement('canvas');
    cvs.width = w; cvs.height = h;
    const g = cvs.getContext('2d');
    if (!g || typeof g.getImageData !== 'function') {
      tier13SpriteCache.set(cacheKey, src);
      return src;
    }
    g.imageSmoothingEnabled = false;
    g.drawImage(src, 0, 0, w, h);
    const imgData = g.getImageData(0, 0, w, h);
    if (!imgData || !imgData.data) {
      tier13SpriteCache.set(cacheKey, src);
      return src;
    }
    recolorTier13PurpleToLightSkyPixels(imgData.data);
    g.putImageData(imgData, 0, 0);
    tier13SpriteCache.set(cacheKey, cvs);
    return cvs;
  }

  function isTier13WhiteHoleActive(boss) {
    if (!boss || boss.tier !== 13 || boss.tier13P3 || !boss.singularityCore) return false;
    const core = boss.singularityCore;
    if (core.phase === 'WHITE_HOLE') return true;
    if (core.phase === 'MORPH_TO_WHITE' && core.timer >= core.morphDuration * 0.48) return true;
    return false;
  }

  function getTier13BossCorePos(boss) {
    const isBerserk = !!(boss?.tier === 13 && boss?.tier13P3);
    const spec = isBerserk
      ? (SPRITE_SPECS['bosses/Tier_13/Boss_Berserk.png'] || boss.spec)
      : boss.spec;
    const off = spec?.coreOffset || { x: 15.5, y: 26.5 };
    return getTier13LocalRotatedPoint({ ...boss, spec }, off.x, off.y);
  }

  function getTier13RailgunMuzzle(boss) {
    return getTier13LocalRotatedPoint(boss, 16.0, 5.0);
  }

  function spawnTier13Bullet(x, y, vx, vy, variant = 'orb', extra = {}) {
    const cfg = variant === 'crescent'
      ? { sheet: 'effects/Singularity_BlackHole/Warped_Crescent_Shot_Sheet.png', w: 11, h: 7, fps: 14, radius: 4.0, fallbackColor: 'Violet', fallbackShape: 'Diamond' }
      : variant === 'white_star'
      ? { sheet: 'effects/Singularity_BlackHole/WhiteHole_Repulse_Star_Sheet.png', w: 9, h: 9, fps: 14, radius: 3.8, fallbackColor: 'Cyan', fallbackShape: 'Orb' }
      : { sheet: 'effects/Singularity_BlackHole/Void_Singularity_Orb_Sheet.png', w: 11, h: 11, fps: 14, radius: 3.4, fallbackColor: 'Violet', fallbackShape: 'Orb' };
    const bullet = {
      glitch: false,
      sheetPath: cfg.sheet,
      sheetSize: [cfg.w, cfg.h],
      sheetFps: cfg.fps,
      age: 0,
      path: `bullets/Colors/${cfg.fallbackColor}/${cfg.fallbackShape === 'Needle' ? 'Needle' : 'Orb'}.png`,
      shape: variant === 'crescent' ? 'Needle' : 'Orb',
      color: cfg.fallbackColor,
      size: [cfg.w, cfg.h],
      collision: { type: 'circle', radius: cfg.radius },
      scale: extra.scale ?? CONFIG.BULLET_SCALE,
      x: Math.round(x),
      y: Math.round(y),
      vx,
      vy,
      angle: Math.atan2(vy, vx),
      ...extra
    };
    state.enemyBullets.push(bullet);
    return bullet;
  }

  function initTier13Boss(boss) {
    boss.coreSpinAngle = 0;
    boss.coreSpinSpeed = 3.6;
    boss.gravityWaveTimer = 1.65;
    boss.meteorSpawnTimer = 0.35;
    boss.railgunCooldown = 1.85;
    boss.gravityRailgun = null;
    boss.singularityCore = null;
    boss.tier13P3 = null;
    boss.tier13P3Complete = false;
    state.meteors = state.meteors.filter(m => m.isPurpleGravity);
    state.meteorWarnings = [];
    for (let i = 0; i < 6; i++) {
      spawnPurpleGravityMeteor({ initialSpreadIdx: i });
    }
  }

  function spawnMicroBlackHole(x, y, vx, vy, ownerVariant = 1) {
    if (state.microBlackHoles.length >= 4) state.microBlackHoles.shift();
    const mbh = {
      id: `mbh-${Math.random().toString(36).slice(2)}`,
      x,
      y,
      prevX: x,
      prevY: y,
      vx,
      vy,
      age: 0,
      life: 6.8,
      radius: 19,
      pullRadius: 165,
      pullStrength: 76 + ownerVariant * 5,
      damage: 2
    };
    state.microBlackHoles.push(mbh);
    return mbh;
  }

  function fireTier13MinionPattern(enemy) {
    const muzzles = getWorldMuzzles(enemy.x, enemy.y, enemy.spec, false, enemy.scale);
    const m = muzzles[0] || { x: enemy.x - 24, y: enemy.y };
    const px = state.player ? state.player.x : 180;
    const py = state.player ? state.player.y : CONFIG.CANVAS_HEIGHT / 2;
    const aim = Math.atan2(py - m.y, px - m.x);
    enemy.castAnimTimer = 0.34;
    enemy.castAnimMax = 0.34;
    enemy.castAnimStage = enemy.enemyIdx;

    if (enemy.enemyIdx === 1) {
      // Stage 1: animated rotating singularity orb with mild gravity pull
      if (state.enemyBullets.length < 18) {
        spawnTier13Bullet(m.x, m.y, Math.cos(aim) * 255, Math.sin(aim) * 255, 'orb', {
          gravityPullRadius: 96,
          gravityPullStrength: 32,
          scale: CONFIG.BULLET_SCALE
        });
      }
      spawnExplosion(m.x, m.y, '#d500f9', 7);
    } else if (enemy.enemyIdx === 2) {
      // Stage 2: single evolved animated gravity orb (reduced count, slightly stronger mild pull)
      if (state.enemyBullets.length < 18) {
        spawnTier13Bullet(m.x, m.y, Math.cos(aim) * 280, Math.sin(aim) * 280, 'orb', {
          gravityPullRadius: 118,
          gravityPullStrength: 44,
          scale: CONFIG.BULLET_SCALE * 1.15
        });
      }
      spawnExplosion(m.x, m.y, '#ff80fc', 9);
    } else if (enemy.enemyIdx === 3) {
      // Stage 3: swirling Micro Black Hole (mild pull + 2 damage on contact)
      const mbhAng = aim + (Math.random() - 0.5) * 0.22;
      spawnMicroBlackHole(m.x, m.y, Math.cos(mbhAng) * 140, Math.sin(mbhAng) * 140, 3);
      spawnExplosion(m.x, m.y, '#d500f9', 12);
    } else {
      // Stage 4: front-mounted mini Gravity Railgun (1 damage)
      fireEnemyMiniRailgun(enemy);
    }
  }

  function renderTier13MinionAttackFx(e) {
    if (!e || e.tier !== 13 || e.retreating) return;
    const m = e.enemyIdx === 4 && e.miniRailgun
      ? getEnemy04MiniRailgunMuzzle(e)
      : (getWorldMuzzles(e.x, e.y, e.spec, false, e.scale)[0] || { x: e.x - 24, y: e.y });

    // 1. Pre-fire gravity vortex charge animation
    if (!e.entering && !e.miniRailgun && e.fireCooldown < 0.60) {
      const prog = Math.max(0, Math.min(1, 1 - e.fireCooldown / 0.60));
      ctx.save();
      ctx.strokeStyle = `rgba(213, 0, 249, ${(0.35 + prog * 0.55).toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(Math.round(m.x), Math.round(m.y), 22 - prog * 14, 0, Math.PI * 2);
      ctx.stroke();

      const moteCount = e.enemyIdx === 3 ? 4 : 3;
      const moteBaseR = (1 - prog) * 18 + 3;
      for (let k = 0; k < moteCount; k++) {
        const a = (e.age || 0) * 7 + (k * Math.PI * 2) / moteCount;
        const mx = Math.round(m.x + Math.cos(a) * moteBaseR);
        const my = Math.round(m.y + Math.sin(a) * moteBaseR);
        ctx.fillStyle = k % 2 === 0 ? '#ff80fc' : '#ffffff';
        ctx.fillRect(mx - 2, my - 2, 4, 4);
      }

      const coreR = 2 + prog * (e.enemyIdx === 3 ? 6 : 4);
      if (e.enemyIdx === 3) {
        ctx.fillStyle = '#d500f9';
        ctx.beginPath();
        ctx.arc(Math.round(m.x), Math.round(m.y), coreR + 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#090218';
        ctx.beginPath();
        ctx.arc(Math.round(m.x), Math.round(m.y), coreR * 0.72, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = e.enemyIdx === 2 ? '#ff80fc' : '#d500f9';
        ctx.beginPath();
        ctx.arc(Math.round(m.x), Math.round(m.y), coreR + 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(Math.round(m.x), Math.round(m.y), Math.max(1.5, coreR * 0.55), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 2. Post-shot launch shockwave + rotating 4-point muzzle flare animation
    if (e.castAnimTimer > 0) {
      const t = Math.max(0, Math.min(1, 1 - e.castAnimTimer / (e.castAnimMax || 0.34)));
      const fade = 1 - t;
      const maxR = (e.castAnimStage || e.enemyIdx) >= 3 ? 34 : 24;
      ctx.save();
      ctx.strokeStyle = `rgba(213, 0, 249, ${(fade * 0.85).toFixed(2)})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(Math.round(m.x), Math.round(m.y), 6 + t * maxR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.translate(Math.round(m.x), Math.round(m.y));
      ctx.rotate((e.age || 0) * 14);
      const flareArm = (1 - t * 0.65) * ((e.castAnimStage || e.enemyIdx) >= 3 ? 18 : 13);
      ctx.fillStyle = `rgba(255, 128, 252, ${(fade * 0.92).toFixed(2)})`;
      for (let k = 0; k < 4; k++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(-2, 0);
        ctx.lineTo(0, -flareArm);
        ctx.lineTo(2, 0);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = `rgba(255, 255, 255, ${fade.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(1.5, 4 * fade), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function updateMicroBlackHoles(dt) {
    const p = state.player;
    for (let i = state.microBlackHoles.length - 1; i >= 0; i--) {
      const m = state.microBlackHoles[i];
      m.prevX = m.x;
      m.prevY = m.y;
      m.age += dt;
      m.life -= dt;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.y < 70 || m.y > CONFIG.CANVAS_HEIGHT - 44) m.vy *= -1;
      m.y = Math.max(66, Math.min(CONFIG.CANVAS_HEIGHT - 40, m.y));

      if (p && p.hp > 0) {
        const dx = m.x - p.x;
        const dy = m.y - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 1 && dist < m.pullRadius) {
          const factor = 1 - dist / m.pullRadius;
          applyRadialForceToPlayer(m.x, m.y, factor * m.pullStrength, dt);
        }
        const hitR = m.radius + p.hitboxRadius;
        if (distSqPointToSegment(p.x, p.y, m.prevX, m.prevY, m.x, m.y) <= hitR * hitR) {
          spawnExplosion(m.x, m.y, '#d500f9', 22);
          spawnExplosion(m.x, m.y, '#ffffff', 8);
          triggerCameraShake(0.18, 4.5);
          damagePlayer(m.damage || 2, 'MICRO BLACK HOLE');
          state.microBlackHoles.splice(i, 1);
          continue;
        }
      }

      if (m.life <= 0 || m.x < -70 || m.x > CONFIG.CANVAS_WIDTH + 90) {
        if (m.life <= 0) spawnExplosion(m.x, m.y, '#9d3bff', 8);
        state.microBlackHoles.splice(i, 1);
      }
    }
  }

  function renderMicroBlackHoles() {
    const p = state.player;
    for (const m of state.microBlackHoles) {
      ctx.save();
      // Subtle gravitational obstruction perimeter when close to player or gently pulsing
      const nearPlayer = p ? Math.hypot(p.x - m.x, p.y - m.y) < m.pullRadius : false;
      ctx.strokeStyle = nearPlayer ? 'rgba(213, 0, 249, 0.34)' : 'rgba(157, 59, 255, 0.16)';
      ctx.lineWidth = nearPlayer ? 1.6 : 1;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.arc(Math.round(m.x), Math.round(m.y), m.pullRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      const drawn = drawSpriteSheetFrame('effects/Singularity_BlackHole/Micro_BlackHole_Sheet.png', m.age * 16, 20, 20, m.x, m.y, CONFIG.SHIP_SCALE, -m.age * 3.2, Math.min(1, m.life * 2));
      if (!drawn) {
        ctx.fillStyle = '#05020d';
        ctx.strokeStyle = '#d500f9';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(Math.round(m.x), Math.round(m.y), m.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function spawnPurpleGravityMeteor(options = {}) {
    const variant = options.variant || (1 + Math.floor(Math.random() * 10));
    const relPath = `effects/Singularity_BlackHole/Meteor_Purple_${String(variant).padStart(2, '0')}.png`;
    const spec = SPRITE_SPECS[relPath] || { size: [32, 32], rockRadius: 7.0, visibleBounds: [8, 8, 16, 16], muzzles: [] };
    const scale = CONFIG.SHIP_SCALE; // Match ship pixel scale (3x)!
    const rockRadius = spec.rockRadius || 7.0;
    const edge = options.fromEdge || (Math.random() < 0.65 ? 'right' : Math.random() < 0.5 ? 'top' : 'bottom');
    let x, y, vx, vy;
    if (options.initialSpreadIdx !== undefined) {
      const idx = options.initialSpreadIdx;
      x = 980 + (idx % 3) * 110;
      y = 95 + Math.floor(idx / 3) * 265 + Math.random() * 120;
      vx = -(210 + Math.random() * 90);
      vy = (Math.random() - 0.5) * 110;
    } else if (edge === 'right') {
      x = CONFIG.CANVAS_WIDTH + 34;
      y = 75 + Math.random() * (CONFIG.CANVAS_HEIGHT - 150);
      vx = -(215 + Math.random() * 115);
      vy = (Math.random() - 0.5) * 120;
    } else if (edge === 'top') {
      x = 560 + Math.random() * 640;
      y = -32;
      vx = -(155 + Math.random() * 95);
      vy = 135 + Math.random() * 85;
    } else {
      x = 560 + Math.random() * 640;
      y = CONFIG.CANVAS_HEIGHT + 32;
      vx = -(155 + Math.random() * 95);
      vy = -(135 + Math.random() * 85);
    }
    const meteor = {
      isPurpleGravity: true,
      variant,
      path: relPath,
      spec,
      scale,
      x,
      y,
      prevX: x,
      prevY: y,
      vx,
      vy,
      age: 0,
      hasBent: false,
      bendDelay: 0.45 + Math.random() * 0.40,
      bendTurnRemaining: 0,
      bendTargetAngle: null,
      bendFlashTimer: 0,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() < 0.5 ? -1 : 1) * (1.8 + Math.random() * 2.4),
      radius: rockRadius * scale
    };
    state.meteors.push(meteor);
    return meteor;
  }

  function bendPurpleMeteorTowardPlayer(m) {
    if (!m || m.hasBent) return false;
    m.hasBent = true;
    m.bendFlashTimer = 0.45;
    if (!state.player) return true;
    const desired = Math.atan2(state.player.y - m.y, state.player.x - m.x);
    const cur = Math.atan2(m.vy, m.vx);
    let diff = desired - cur;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    const clampedDiff = Math.max(-0.78, Math.min(0.78, diff));
    m.bendTargetAngle = cur + clampedDiff;
    m.bendTurnRemaining = 0.22;
    m.bendTurnTotal = 0.22;
    // Slight slingshot impulse along the newly deflected course
    const curSpeed = Math.hypot(m.vx, m.vy) || 240;
    m.bendTargetSpeed = Math.max(255, Math.min(410, curSpeed * 1.12));
    return true;
  }

  function triggerTier13GravityWave(boss) {
    const core = getTier13BossCorePos(boss);
    boss.gravityPulseTimer = 0.55;
    spawnExplosion(core.x, core.y, '#d500f9', 14);
    for (const m of state.meteors) {
      if (!m.isPurpleGravity || m.hasBent) continue;
      if (m.x < CONFIG.CANVAS_WIDTH - 40) {
        bendPurpleMeteorTowardPlayer(m);
      }
    }
  }

  function updateLinearRailgun(beam, getMuzzleFn, aimOrigin, ownerRotateObj, dt, opts) {
    beam.timer += dt;
    beam.age += dt;
    const p = state.player;
    if (beam.phase === 'CHARGE') {
      if (p) {
        const targetAng = Math.atan2(p.y - aimOrigin.y, p.x - aimOrigin.x);
        let diff = targetAng - beam.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        const turnRate = opts.turnRate ?? 2.4;
        beam.angle += Math.max(-turnRate * dt, Math.min(turnRate * dt, diff));
      }
      if (ownerRotateObj) ownerRotateObj.rotation = beam.angle + Math.PI / 2;
      if (beam.timer >= beam.chargeDuration) {
        const m = getMuzzleFn();
        beam.phase = 'LOCK_DANGER';
        beam.timer = 0;
        beam.ox = m.x;
        beam.oy = m.y;
        beam.length = computeRayDistanceToScreenEdge(m.x, m.y, beam.angle) + 80;
      }
      return true;
    }
    if (beam.phase === 'LOCK_DANGER') {
      if (ownerRotateObj) ownerRotateObj.rotation = beam.angle + Math.PI / 2;
      const m = getMuzzleFn();
      beam.ox = m.x;
      beam.oy = m.y;
      if (beam.timer >= beam.lockDuration) {
        const mFire = getMuzzleFn();
        beam.phase = 'FIRE';
        beam.timer = 0;
        beam.headDist = opts.initialHeadDist ?? 95;
        beam.hitPlayer = false;
        triggerCameraShake(opts.shakeDur ?? 0.24, opts.shakeMag ?? 6.0);
        spawnExplosion(mFire.x, mFire.y, opts.burstColor || '#ff80fc', opts.burstCount ?? 16);
        if (opts.onFireStart) opts.onFireStart(mFire);
      }
      return true;
    }
    if (beam.phase === 'FIRE') {
      if (ownerRotateObj) ownerRotateObj.rotation = beam.angle + Math.PI / 2;
      const m = getMuzzleFn();
      beam.ox = m.x;
      beam.oy = m.y;
      if (opts.pulseLength > 0) {
        beam.headDist += (opts.headSpeed ?? 3800) * dt;
        const segStart = Math.max(0, beam.headDist - opts.pulseLength);
        const segEnd = Math.min(beam.length, beam.headDist);
        beam.tailDist = segStart;
        beam.visEndDist = segEnd;
        if (p && p.hp > 0 && !beam.hitPlayer && segEnd > segStart + 4) {
          const cos = Math.cos(beam.angle);
          const sin = Math.sin(beam.angle);
          const ax = beam.ox + cos * segStart;
          const ay = beam.oy + sin * segStart;
          const bx = beam.ox + cos * segEnd;
          const by = beam.oy + sin * segEnd;
          const hitR = (opts.hitHalfThick ?? 24) + p.hitboxRadius;
          if (distSqPointToSegment(p.x, p.y, ax, ay, bx, by) <= hitR * hitR) {
            beam.hitPlayer = true;
            if (opts.onHitPlayer) opts.onHitPlayer(p);
          }
        }
        return segStart < beam.length && beam.timer < beam.fireDuration;
      }
      beam.headDist = Math.min(beam.length, beam.headDist + (opts.headSpeed ?? 4600) * dt);
      const activeWindow = beam.timer <= beam.fireDuration * (opts.activeHitFraction ?? 0.68);
      if (activeWindow && p && p.hp > 0 && !beam.hitPlayer) {
        const hx = beam.ox + Math.cos(beam.angle) * beam.headDist;
        const hy = beam.oy + Math.sin(beam.angle) * beam.headDist;
        const hitR = (opts.hitHalfThick ?? 20) + p.hitboxRadius;
        if (distSqPointToSegment(p.x, p.y, beam.ox, beam.oy, hx, hy) <= hitR * hitR) {
          beam.hitPlayer = true;
          if (opts.onHitPlayer) opts.onHitPlayer(p);
        }
      }
      return beam.timer < beam.fireDuration;
    }
    return false;
  }

  function renderLinearRailgun(beam, fallbackMuzzle, opts) {
    if (!beam) return;
    const muzzle = beam.ox !== undefined ? { x: beam.ox, y: beam.oy } : fallbackMuzzle;
    const len = beam.length || 1200;
    const ex = muzzle.x + Math.cos(beam.angle) * len;
    const ey = muzzle.y + Math.sin(beam.angle) * len;
    const halfW = opts.corridorHalfW ?? 24;
    const primaryCol = opts.primaryColor || '#d500f9';
    const dangerCol = opts.dangerColor || '#ff2a6d';
    const chargeScaleMult = opts.chargeScaleMult ?? 1.0;

    ctx.save();
    if (beam.phase === 'CHARGE') {
      const prog = Math.min(1, beam.timer / beam.chargeDuration);
      ctx.strokeStyle = opts.sightRgba
        ? opts.sightRgba(0.25 + prog * 0.45)
        : `rgba(213, 0, 249, ${(0.25 + prog * 0.45).toFixed(2)})`;
      ctx.lineWidth = opts.sightWidth ?? 2;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.moveTo(muzzle.x, muzzle.y);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.setLineDash([]);
      if (opts.isMagneticWave) {
        for (let r = 0; r < 2; r++) {
          const cyc = ((beam.age * 2.4) + r * 0.5) % 1;
          ctx.strokeStyle = r === 0 ? 'rgba(125, 249, 255, 0.72)' : 'rgba(213, 0, 249, 0.65)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(muzzle.x, muzzle.y, 14 + (1 - cyc) * 28, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else {
        const drawn = drawSpriteSheetFrame('effects/Singularity_BlackHole/Gravity_Railgun_Charge_Sheet.png', beam.age * 16, 32, 32, muzzle.x, muzzle.y, (1.3 + prog * 1.4) * chargeScaleMult, beam.age * 3.5);
        if (!drawn) {
          ctx.fillStyle = primaryCol;
          ctx.beginPath();
          ctx.arc(muzzle.x, muzzle.y, (12 + prog * 18) * chargeScaleMult, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (beam.phase === 'LOCK_DANGER') {
      const prog = Math.min(1, beam.timer / beam.lockDuration);
      const blink = Math.floor(beam.age * 24) % 2 === 0;
      ctx.translate(muzzle.x, muzzle.y);
      ctx.rotate(beam.angle);
      ctx.fillStyle = blink
        ? (opts.corridorFillA || 'rgba(255, 36, 118, 0.24)')
        : (opts.corridorFillB || 'rgba(213, 0, 249, 0.16)');
      ctx.fillRect(0, -halfW, len, halfW * 2);
      const railOff = halfW * (1 - prog * 0.72);
      ctx.strokeStyle = blink ? '#ffffff' : dangerCol;
      ctx.lineWidth = halfW < 18 ? 2 : 2.5;
      ctx.beginPath();
      ctx.moveTo(0, -railOff);
      ctx.lineTo(len, -railOff);
      ctx.moveTo(0, railOff);
      ctx.lineTo(len, railOff);
      ctx.stroke();
      ctx.strokeStyle = opts.chevronColor || '#ff80fc';
      ctx.lineWidth = 2;
      const step = halfW < 18 ? 56 : 72;
      const chevOffset = (beam.age * 520) % step;
      const chevSpan = halfW * 0.45;
      for (let x = chevOffset; x < Math.min(len, 1150); x += step) {
        ctx.beginPath();
        if (opts.isMagneticWave) {
          ctx.arc(x, 0, chevSpan * 1.25, -0.85, 0.85);
        } else {
          ctx.moveTo(x - chevSpan, -chevSpan);
          ctx.lineTo(x + chevSpan * 0.6, 0);
          ctx.lineTo(x - chevSpan, chevSpan);
        }
        ctx.stroke();
      }
      ctx.restore();

      const badgeDist = opts.badgeDist ?? 260;
      const bx = muzzle.x + Math.cos(beam.angle) * badgeDist;
      const by = muzzle.y + Math.sin(beam.angle) * badgeDist;
      ctx.save();
      ctx.fillStyle = blink ? dangerCol : primaryCol;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bx, by - 20);
      ctx.lineTo(bx + 16, by + 9);
      ctx.lineTo(bx - 16, by + 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('!', bx, by + 3);
      ctx.fillText(opts.badgeLabel || '! DANGER !', bx, by - 25);
      ctx.restore();
      if (!opts.isMagneticWave) {
        drawSpriteSheetFrame('effects/Singularity_BlackHole/Gravity_Railgun_Charge_Sheet.png', beam.age * 20, 32, 32, muzzle.x, muzzle.y, 2.7 * chargeScaleMult, beam.age * 5);
      }
    } else if (beam.phase === 'FIRE') {
      const fade = 1 - Math.min(1, beam.timer / beam.fireDuration);
      const beamLen = beam.headDist || len;
      const drawn = drawTiledBeamSheet(opts.beamSheet || 'effects/Singularity_BlackHole/Gravity_Railgun_Beam_Sheet.png', beam.age * 22, 48, 24, muzzle.x, muzzle.y, beam.angle, beamLen, opts.beamScale ?? 2.5, Math.min(1, fade * 1.4));
      if (!drawn) {
        ctx.strokeStyle = primaryCol;
        ctx.lineWidth = (opts.beamScale ?? 2.5) * 15;
        ctx.beginPath();
        ctx.moveTo(muzzle.x, muzzle.y);
        ctx.lineTo(muzzle.x + Math.cos(beam.angle) * beamLen, muzzle.y + Math.sin(beam.angle) * beamLen);
        ctx.stroke();
      }
      if (opts.isMagneticWave) {
        ctx.save();
        ctx.translate(muzzle.x, muzzle.y);
        ctx.rotate(beam.angle);
        ctx.strokeStyle = `rgba(125, 249, 255, ${(fade * 0.9).toFixed(2)})`;
        ctx.lineWidth = 2.5;
        for (let wx = (beam.age * 1600) % 90; wx < beamLen; wx += 90) {
          ctx.beginPath();
          ctx.arc(wx, 0, 22, -0.95, 0.95);
          ctx.stroke();
        }
        ctx.restore();
      }
      if (beam.timer < 0.16) {
        const ringR = (14 + beam.timer * 300) * chargeScaleMult;
        ctx.strokeStyle = opts.flareRgba || `rgba(255, 190, 255, ${(1 - beam.timer / 0.16).toFixed(2)})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(Math.round(muzzle.x), Math.round(muzzle.y), ringR, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }
    ctx.restore();
  }

  function getEnemy04MiniRailgunMuzzle(enemy) {
    return getTier13LocalRotatedPoint(enemy, 16.0, 8.0);
  }

  function fireEnemyMiniRailgun(enemy) {
    if (!enemy || enemy.tier !== 13 || enemy.enemyIdx !== 4) return null;
    const p = state.player;
    const muzzle = getEnemy04MiniRailgunMuzzle(enemy);
    const angle = p ? Math.atan2(p.y - enemy.y, p.x - enemy.x) : Math.PI;
    enemy.miniRailgun = {
      phase: 'CHARGE',
      timer: 0,
      chargeDuration: 0.52,
      lockDuration: 0.42,
      fireDuration: 0.28,
      angle,
      length: computeRayDistanceToScreenEdge(muzzle.x, muzzle.y, angle) + 60,
      headDist: 0,
      hitPlayer: false,
      age: 0
    };
    return enemy.miniRailgun;
  }

  function updateEnemyMiniRailgun(enemy, dt) {
    if (!enemy?.miniRailgun) return;
    const alive = updateLinearRailgun(enemy.miniRailgun, () => getEnemy04MiniRailgunMuzzle(enemy), enemy, enemy, dt, {
      turnRate: 2.2,
      initialHeadDist: 75,
      headSpeed: 4200,
      hitHalfThick: 12,
      shakeDur: 0.14,
      shakeMag: 3.2,
      burstColor: '#d500f9',
      burstCount: 10,
      onFireStart: () => {
        enemy.castAnimTimer = 0.32;
        enemy.castAnimMax = 0.32;
        enemy.castAnimStage = 4;
      },
      onHitPlayer: () => {
        damagePlayer(CONFIG.MINI_RAILGUN_DAMAGE, 'MINI GRAVITY RAILGUN');
        if (state.player) spawnExplosion(state.player.x, state.player.y, '#ff80fc', 14);
      }
    });
    if (!alive) {
      enemy.miniRailgun = null;
      enemy.fireCooldown = Math.max(enemy.fireCooldown, computeEnemyFireInterval(13, 4));
    }
  }

  function renderEnemyMiniRailgun(enemy) {
    if (!enemy?.miniRailgun) return;
    renderLinearRailgun(enemy.miniRailgun, getEnemy04MiniRailgunMuzzle(enemy), {
      corridorHalfW: 14,
      chargeScaleMult: 0.54,
      beamScale: 1.4,
      badgeDist: 175,
      badgeLabel: '! -1 HP !',
      primaryColor: '#9d3bff',
      dangerColor: '#ff3ca8'
    });
  }

  function fireTier13GravityRailgun(boss) {
    if (!boss || boss.tier !== 13 || boss.tier13P3) return null;
    const p = state.player;
    const muzzle = getTier13RailgunMuzzle(boss);
    const angle = p ? Math.atan2(p.y - boss.y, p.x - boss.x) : Math.PI;
    boss.gravityRailgun = {
      phase: 'CHARGE', // 'CHARGE' -> 'LOCK_DANGER' -> 'FIRE'
      timer: 0,
      chargeDuration: 0.68,
      lockDuration: 0.52,
      fireDuration: 0.36,
      angle,
      length: computeRayDistanceToScreenEdge(muzzle.x, muzzle.y, angle) + 60,
      headDist: 0,
      hitPlayer: false,
      age: 0
    };
    return boss.gravityRailgun;
  }

  function updateTier13GravityRailgun(boss, dt) {
    const rg = boss?.gravityRailgun;
    if (!rg) return;
    const alive = updateLinearRailgun(rg, () => getTier13RailgunMuzzle(boss), boss, boss, dt, {
      turnRate: 2.4,
      initialHeadDist: 110,
      headSpeed: 4800,
      hitHalfThick: 20,
      shakeDur: 0.32,
      shakeMag: 8.5,
      burstColor: '#ff80fc',
      burstCount: 20,
      onFireStart: (m) => {
        boss.x = Math.min(CONFIG.CANVAS_WIDTH - 58, boss.x + 14);
        enforceRightThirdBound(boss);
        for (const met of state.meteors) {
          if (!met.isPurpleGravity) continue;
          const ex = m.x + Math.cos(rg.angle) * rg.length;
          const ey = m.y + Math.sin(rg.angle) * rg.length;
          if (distSqPointToSegment(met.x, met.y, m.x, m.y, ex, ey) <= 130 * 130) {
            met.vx = Math.cos(rg.angle) * 460;
            met.vy = Math.sin(rg.angle) * 460;
          }
        }
      },
      onHitPlayer: (p) => {
        damagePlayer(CONFIG.GRAVITY_RAILGUN_DAMAGE, 'GRAVITY RAILGUN');
        spawnExplosion(p.x, p.y, '#ff80fc', 24);
      }
    });
    if (!alive) boss.gravityRailgun = null;
  }

  function renderTier13GravityRailgun(boss) {
    if (!boss?.gravityRailgun) return;
    renderLinearRailgun(boss.gravityRailgun, getTier13RailgunMuzzle(boss), {
      corridorHalfW: 24,
      chargeScaleMult: 1.0,
      beamScale: 2.5,
      badgeDist: 260,
      badgeLabel: '! DANGER -3 HP !'
    });
  }

  function renderTier13BossCoreGlare(boss) {
    if (!boss || boss.tier !== 13) return;
    const core = getTier13BossCorePos(boss);
    const spin = boss.coreSpinAngle || 0;
    const isBerserk = !!boss.tier13P3;
    const isWhite = !isBerserk && isTier13WhiteHoleActive(boss);
    const p2Burst = boss.singularityCore?.phase === 'SPAWNING';

    let haloColor, outerColor, innerColor, diagColor, haloR, armLen, coreR;
    if (isBerserk) {
      haloColor = 'rgba(56, 246, 255, 0.44)';
      outerColor = '#00b8ff';
      innerColor = '#7df9ff';
      diagColor = '#d6fcff';
      haloR = 22;
      armLen = 38 + Math.sin((boss.age || 0) * 18) * 6;
      coreR = 6;
    } else if (isWhite) {
      haloColor = 'rgba(130, 242, 255, 0.34)';
      outerColor = '#5ce4ff';
      innerColor = '#b4f7ff';
      diagColor = '#e6fdff';
      haloR = 16;
      armLen = 26;
      coreR = 4.5;
    } else {
      haloColor = p2Burst ? 'rgba(213, 0, 249, 0.36)' : 'rgba(157, 59, 255, 0.24)';
      outerColor = '#d500f9';
      innerColor = '#ff80fc';
      diagColor = '#e8c4ff';
      haloR = p2Burst ? 22 : 14;
      armLen = p2Burst ? 42 : 24;
      coreR = p2Burst ? 6 : 4;
    }

    ctx.save();
    ctx.translate(Math.round(core.x), Math.round(core.y));
    // Soft glowing core halo
    ctx.fillStyle = haloColor;
    ctx.beginPath();
    ctx.arc(0, 0, haloR, 0, Math.PI * 2);
    ctx.fill();
    // Primary rotating 4-point cross glare
    ctx.rotate(spin);
    for (let k = 0; k < 4; k++) {
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = outerColor;
      ctx.beginPath();
      ctx.moveTo(-4, 0);
      ctx.lineTo(0, -armLen);
      ctx.lineTo(4, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = innerColor;
      ctx.beginPath();
      ctx.moveTo(-2, 0);
      ctx.lineTo(0, -armLen * 0.72);
      ctx.lineTo(2, 0);
      ctx.closePath();
      ctx.fill();
    }
    // Secondary diagonal glint
    ctx.rotate(Math.PI / 4);
    const diagLen = armLen * 0.54;
    for (let k = 0; k < 4; k++) {
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = diagColor;
      ctx.beginPath();
      ctx.moveTo(-1.5, 0);
      ctx.lineTo(0, -diagLen);
      ctx.lineTo(1.5, 0);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, coreR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function updateTier13Phase1(boss, dt) {
    const railgunLocked = boss.gravityRailgun && boss.gravityRailgun.phase !== 'CHARGE';
    if (!railgunLocked) {
      const moveRate = boss.gravityRailgun ? 0.35 : 1.0;
      boss.phaseX += dt * 0.85 * moveRate;
      boss.phaseY += dt * 0.65 * moveRate;
      boss.x = boss.homeX + Math.sin(boss.phaseX) * 42;
      boss.y = boss.homeY + Math.sin(boss.phaseY) * 145;
      enforceRightThirdBound(boss);
    }

    if (!boss.gravityRailgun) {
      // Relax rotation smoothly back toward left-facing (-PI/2)
      let diff = (-Math.PI / 2) - boss.rotation;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      boss.rotation += diff * Math.min(1, dt * 6);
    }

    // Keep up to 10 random-sized purple meteors active & curve them with gravity!
    boss.meteorSpawnTimer -= dt;
    const purpleCount = state.meteors.filter(m => m.isPurpleGravity).length;
    if (purpleCount < 10 && boss.meteorSpawnTimer <= 0) {
      spawnPurpleGravityMeteor();
      boss.meteorSpawnTimer = 0.42;
    }

    boss.gravityWaveTimer -= dt;
    if (boss.gravityWaveTimer <= 0) {
      triggerTier13GravityWave(boss);
      boss.gravityWaveTimer = 2.35;
    }

    if (!boss.gravityRailgun) {
      boss.railgunCooldown -= dt;
      if (boss.railgunCooldown <= 0) {
        fireTier13GravityRailgun(boss);
        boss.railgunCooldown = 4.6;
      }
    }
  }

  function enterTier13Phase2(boss) {
    boss.phase2Active = true;
    boss.gravityRailgun = null;
    state.meteors = state.meteors.filter(m => m.isPurpleGravity);
    state.meteorWarnings = [];
    startTier13Phase2Cycle(boss);
  }

  function startTier13Phase2Cycle(boss) {
    const cx = 600;
    const cy = Math.round(CONFIG.CANVAS_HEIGHT / 2);
    // Keep player just outside the center seed radius if standing dead center during spawn
    if (state.player) {
      const dx = state.player.x - cx;
      const dy = state.player.y - cy;
      const dist = Math.hypot(dx, dy);
      if (dist < 110) {
        const pushAng = dist > 1 ? Math.atan2(dy, dx) : Math.PI;
        state.player.x = cx + Math.cos(pushAng) * 115;
        state.player.y = cy + Math.sin(pushAng) * 115;
        clampPlayerToArena(state.player);
      }
    }
    boss.singularityCore = {
      x: cx,
      y: cy,
      phase: 'SPAWNING', // 'SPAWNING' -> 'BLACK_HOLE' -> 'MORPH_TO_WHITE' -> 'WHITE_HOLE'
      timer: 0,
      age: 0,
      spawnDuration: 1.65,
      blackDuration: 4.2,
      morphDuration: 1.0,
      whiteDuration: 3.6,
      killRadius: 46, // LETHAL core contact inside 180x180px (3x player hull)
      shotTimer: 0.45,
      whiteBurstWave: 0,
      capturedProjectiles: [],
      railgunFiredThisCycle: false
    };
    boss.coreSpinSpeed = 18.0;
    spawnExplosion(cx, cy, '#d500f9', 24);
    triggerCameraShake(0.26, 5.5);
  }

  function killPlayerBySingularity(core) {
    const p = state.player;
    if (!p || p.hp <= 0 || state.debugInvincible || state.singularityDeath) return false;
    p.hp = 0;
    p.invulnTimer = 0;
    p.hitFlashTimer = 0.35;
    const isWhite = core.phase === 'WHITE_HOLE';
    state.singularityDeath = {
      kind: isWhite ? 'WHITE_HOLE' : 'BLACK_HOLE',
      cx: core.x,
      cy: core.y,
      startX: p.x,
      startY: p.y,
      curX: p.x,
      curY: p.y,
      startAngle: Math.atan2(p.y - core.y, p.x - core.x),
      startDist: Math.max(24, Math.hypot(p.x - core.x, p.y - core.y)),
      elapsed: 0,
      duration: isWhite ? 0.85 : 1.25,
      shipSpin: Math.PI / 2,
      stretchRadial: 1,
      squashPerp: 1,
      scaleMult: 1,
      gulped: false,
      sparkTimer: 0,
      trailTimer: 0,
      afterimages: []
    };
    spawnExplosion(p.x, p.y, isWhite ? '#7df9ff' : '#d500f9', 24);
    triggerCameraShake(0.45, 7.5);
    updateHudBadges();
    return true;
  }

  function updateSingularityDeath(dt) {
    const d = state.singularityDeath;
    const p = state.player;
    if (!d || !p) return;
    d.elapsed += dt;
    if (state.boss?.singularityCore) {
      state.boss.singularityCore.age += dt * 2.2;
    }
    if (state.boss) {
      state.boss.coreSpinAngle = (state.boss.coreSpinAngle || 0) + 18 * dt;
    }
    if (state.cameraShake.timer > 0) {
      state.cameraShake.timer = Math.max(0, state.cameraShake.timer - dt);
    }
    if (d.kind === 'BLACK_HOLE') {
      for (let i = state.particles.length - 1; i >= 0; i--) {
        const pt = state.particles[i];
        const dx = d.cx - pt.x;
        const dy = d.cy - pt.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 6) {
          pt.vx += (dx / dist) * 520 * dt;
          pt.vy += (dy / dist) * 520 * dt;
        }
      }
    }
    stepParticles(dt);

    const u = Math.min(1, d.elapsed / d.duration);
    if (d.kind === 'BLACK_HOLE') {
      const pullU = Math.min(1, u / 0.82);
      const dist = d.startDist * Math.pow(Math.max(0, 1 - pullU), 1.35);
      const orbitAngle = d.startAngle - (pullU * pullU * 11.5 + pullU * 3.5);
      d.curX = d.cx + Math.cos(orbitAngle) * dist;
      d.curY = d.cy + Math.sin(orbitAngle) * dist;
      d.shipSpin = Math.PI / 2 - pullU * 18;
      d.stretchRadial = 1 + pullU * 2.3;
      d.squashPerp = Math.max(0.16, 1 - pullU * 0.84);
      d.scaleMult = Math.max(0.05, 1 - Math.pow(pullU, 1.75));

      for (const af of d.afterimages) {
        af.alpha = Math.max(0, af.alpha - dt * 2.2);
      }
      d.trailTimer -= dt;
      if (pullU < 0.96 && d.trailTimer <= 0) {
        d.trailTimer = 0.035;
        d.afterimages.unshift({
          x: d.curX,
          y: d.curY,
          toCenter: Math.atan2(d.cy - d.curY, d.cx - d.curX),
          shipSpin: d.shipSpin,
          stretchRadial: d.stretchRadial,
          squashPerp: d.squashPerp,
          scaleMult: d.scaleMult,
          alpha: 0.65
        });
        if (d.afterimages.length > 10) d.afterimages.length = 10;
      }

      d.sparkTimer -= dt;
      if (pullU < 0.95 && d.sparkTimer <= 0) {
        d.sparkTimer = 0.04;
        const toC = Math.atan2(d.cy - d.curY, d.cx - d.curX);
        state.particles.push({
          x: d.curX + (Math.random() - 0.5) * 18,
          y: d.curY + (Math.random() - 0.5) * 18,
          vx: Math.cos(toC) * 260,
          vy: Math.sin(toC) * 260,
          size: Math.random() < 0.45 ? 4 : 3,
          color: Math.random() < 0.5 ? '#ff80fc' : '#d500f9',
          life: 0.25 + Math.random() * 0.2
        });
      }

      if (u >= 0.82 && !d.gulped) {
        d.gulped = true;
        spawnExplosion(d.cx, d.cy, '#d500f9', 30);
        spawnExplosion(d.cx, d.cy, '#ffffff', 14);
        triggerCameraShake(0.32, 9.5);
      }
    } else {
      // WHITE_HOLE rapid outward expulsion & whiteout disintegration
      const blast = Math.pow(u, 0.72) * 145;
      d.curX = d.startX + Math.cos(d.startAngle) * blast;
      d.curY = d.startY + Math.sin(d.startAngle) * blast;
      d.shipSpin = Math.PI / 2 + u * 10;
      d.stretchRadial = 1 + u * 1.4;
      d.squashPerp = Math.max(0.25, 1 - u * 0.75);
      d.scaleMult = Math.max(0, 1 - u * 1.4);
      d.sparkTimer -= dt;
      if (d.sparkTimer <= 0) {
        d.sparkTimer = 0.045;
        state.particles.push({
          x: d.curX,
          y: d.curY,
          vx: Math.cos(d.startAngle + (Math.random() - 0.5) * 0.8) * 360,
          vy: Math.sin(d.startAngle + (Math.random() - 0.5) * 0.8) * 360,
          size: 4,
          color: Math.random() < 0.5 ? '#7df9ff' : '#ffffff',
          life: 0.25
        });
      }
    }

    if (d.elapsed >= d.duration) {
      state.singularityDeath = null;
      triggerGameOver();
    }
  }

  function renderSingularityDeath() {
    const d = state.singularityDeath;
    const p = state.player;
    if (!d || !p) return;
    const u = Math.min(1, d.elapsed / d.duration);
    const shipImg = assets.images.get(p.path);
    const [pw, ph] = p.spec.size;
    const dw = Math.round(pw * p.scale);
    const dh = Math.round(ph * p.scale);

    ctx.save();
    if (d.kind === 'BLACK_HOLE') {
      // Contracting purple/magenta distortion rings pulling into event horizon
      for (let rIdx = 0; rIdx < 3; rIdx++) {
        const cyc = ((d.elapsed * 2.2) + rIdx / 3) % 1;
        const r = 135 - cyc * 112;
        ctx.strokeStyle = rIdx === 0
          ? `rgba(255, 128, 252, ${(cyc * 0.72).toFixed(2)})`
          : `rgba(213, 0, 249, ${(cyc * 0.55).toFixed(2)})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(d.cx, d.cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Violet stretched spiral afterimage trails
      for (const af of d.afterimages) {
        if (af.alpha <= 0.02) continue;
        ctx.save();
        ctx.globalAlpha = af.alpha * 0.55;
        ctx.translate(Math.round(af.x), Math.round(af.y));
        ctx.rotate(af.toCenter);
        ctx.scale(af.stretchRadial * af.scaleMult, af.squashPerp * af.scaleMult);
        ctx.rotate(af.shipSpin - af.toCenter);
        if (shipImg) {
          ctx.drawImage(shipImg, -Math.round(dw / 2), -Math.round(dh / 2), dw, dh);
        } else {
          ctx.fillStyle = '#d500f9';
          ctx.fillRect(-10, -10, 20, 20);
        }
        ctx.restore();
      }

      if (u < 0.84) {
        const toCenter = Math.atan2(d.cy - d.curY, d.cx - d.curX);
        // Glowing tidal gravitational filament stretching from ship into black hole center
        ctx.strokeStyle = 'rgba(255, 128, 252, 0.78)';
        ctx.lineWidth = Math.max(1.5, 4 * (1 - u));
        ctx.beginPath();
        ctx.moveTo(d.curX, d.curY);
        ctx.lineTo(d.cx, d.cy);
        ctx.stroke();

        // Spaghettified spiraling player hull
        ctx.save();
        ctx.translate(Math.round(d.curX), Math.round(d.curY));
        ctx.rotate(toCenter);
        ctx.scale((d.stretchRadial || 1) * (d.scaleMult || 1), (d.squashPerp || 1) * (d.scaleMult || 1));
        ctx.rotate((d.shipSpin || 0) - toCenter);
        if (shipImg) {
          ctx.drawImage(shipImg, -Math.round(dw / 2), -Math.round(dh / 2), dw, dh);
        } else {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(-12, -12, 24, 24);
        }
        ctx.restore();
      }

      if (d.gulped) {
        const gulpU = Math.min(1, (u - 0.82) / 0.18);
        const flareR = Math.max(4, (1 - gulpU) * 72);
        ctx.fillStyle = `rgba(255, 255, 255, ${((1 - gulpU) * 0.92).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(d.cx, d.cy, flareR * 0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = `rgba(213, 0, 249, ${(1 - gulpU * 0.6).toFixed(2)})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(d.cx, d.cy, flareR, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else {
      // WHITE_HOLE shattering cyan/white disintegration burst
      ctx.strokeStyle = `rgba(125, 249, 255, ${(1 - u).toFixed(2)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(d.cx, d.cy);
      ctx.lineTo(d.curX, d.curY);
      ctx.stroke();

      if (d.scaleMult > 0.02) {
        const toCenter = Math.atan2(d.cy - d.curY, d.cx - d.curX);
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - u * 1.15);
        ctx.translate(Math.round(d.curX), Math.round(d.curY));
        ctx.rotate(toCenter);
        ctx.scale(d.stretchRadial * d.scaleMult, d.squashPerp * d.scaleMult);
        ctx.rotate(d.shipSpin - toCenter);
        if (shipImg) {
          ctx.drawImage(shipImg, -Math.round(dw / 2), -Math.round(dh / 2), dw, dh);
        }
        ctx.restore();
      }
    }
    ctx.restore();
  }

  function updateTier13Phase2(boss, dt) {
    const railgunLocked = boss.gravityRailgun && boss.gravityRailgun.phase !== 'CHARGE';
    if (!railgunLocked) {
      boss.phaseX += dt * 0.72;
      boss.phaseY += dt * 0.55;
      boss.x = boss.homeX + Math.sin(boss.phaseX) * 32;
      boss.y = boss.homeY + Math.sin(boss.phaseY) * 135;
      enforceRightThirdBound(boss);
    }

    if (!boss.singularityCore) {
      startTier13Phase2Cycle(boss);
    }
    const core = boss.singularityCore;
    core.timer += dt;
    core.age += dt;
    const p = state.player;

    if (core.phase === 'SPAWNING') {
      boss.coreSpinSpeed = 18.0;
      if (!boss.gravityRailgun) {
        const ang = Math.atan2(core.y - boss.y, core.x - boss.x);
        boss.rotation = ang + Math.PI / 2;
      }
      const prog = Math.min(1, core.timer / core.spawnDuration);
      if (prog >= 0.80 && p && p.hp > 0) {
        if (Math.hypot(p.x - core.x, p.y - core.y) <= core.killRadius + p.hitboxRadius) {
          if (killPlayerBySingularity(core)) return;
        }
      }
      if (core.timer >= core.spawnDuration) {
        core.phase = 'BLACK_HOLE';
        core.timer = 0;
        boss.coreSpinSpeed = 8.0;
        spawnExplosion(core.x, core.y, '#d500f9', 26);
        triggerCameraShake(0.22, 5.0);
      }
    } else if (core.phase === 'BLACK_HOLE') {
      if (p && p.hp > 0) {
        const dist = Math.hypot(p.x - core.x, p.y - core.y);
        const pull = 165 + (1 - Math.min(1, dist / 620)) * 145;
        applyRadialForceToPlayer(core.x, core.y, pull, dt);
        if (Math.hypot(p.x - core.x, p.y - core.y) <= core.killRadius + p.hitboxRadius) {
          if (killPlayerBySingularity(core)) return;
        }
      }
      // Spawn outer violet orbs & meteors spiraling into the black hole's accretion ring
      core.shotTimer -= dt;
      if (core.shotTimer <= 0 && core.capturedProjectiles.length < 24) {
        core.shotTimer = 0.24;
        const ang = Math.random() * Math.PI * 2;
        const startR = 520 + Math.random() * 140;
        const x = core.x + Math.cos(ang) * startR;
        const y = Math.max(70, Math.min(CONFIG.CANVAS_HEIGHT - 60, core.y + Math.sin(ang) * 340));
        core.capturedProjectiles.push({
          angle: Math.atan2(y - core.y, x - core.x),
          dist: Math.hypot(x - core.x, y - core.y),
          angVel: 1.9 + Math.random() * 0.9,
          inwardSpeed: 290 + Math.random() * 90,
          variant: Math.random() < 0.28 ? 'crescent' : 'orb'
        });
      }
      for (const cp of core.capturedProjectiles) {
        cp.angle += cp.angVel * dt;
        if (cp.dist > 82) {
          cp.dist = Math.max(78, cp.dist - cp.inwardSpeed * dt);
        }
      }
      if (!core.railgunFiredThisCycle && core.timer >= 1.8 && !boss.gravityRailgun) {
        core.railgunFiredThisCycle = true;
        fireTier13GravityRailgun(boss);
      }
      if (core.timer >= core.blackDuration) {
        core.phase = 'MORPH_TO_WHITE';
        core.timer = 0;
        boss.coreSpinSpeed = 20.0;
        triggerCameraShake(0.24, 6.0);
      }
    } else if (core.phase === 'MORPH_TO_WHITE') {
      const prog = Math.min(1, core.timer / core.morphDuration);
      if (p && p.hp > 0) {
        const dist = Math.hypot(p.x - core.x, p.y - core.y);
        // Smooth gravity inversion cross-fade through center flash
        const force = prog < 0.45 ? 110 * (1 - prog / 0.45) : -140 * ((prog - 0.45) / 0.55);
        applyRadialForceToPlayer(core.x, core.y, force, dt);
        if (dist <= core.killRadius + p.hitboxRadius) {
          if (killPlayerBySingularity(core)) return;
        }
      }
      for (const cp of core.capturedProjectiles) {
        cp.angle += cp.angVel * (1 + prog * 1.6) * dt;
        cp.dist = Math.max(38, cp.dist - 65 * dt);
      }
      if (core.timer >= core.morphDuration) {
        core.phase = 'WHITE_HOLE';
        core.timer = 0;
        core.whiteBurstWave = 0;
        core.shotTimer = 0.08;
        boss.coreSpinSpeed = 7.5;
        triggerCameraShake(0.32, 8.0);
        spawnExplosion(core.x, core.y, '#58f0ff', 30);
        // Eject all captured accretion projectiles outward as high-velocity star bursts
        for (const cp of core.capturedProjectiles) {
          const sx = core.x + Math.cos(cp.angle) * 56;
          const sy = core.y + Math.sin(cp.angle) * 56;
          spawnTier13Bullet(sx, sy, Math.cos(cp.angle) * 320, Math.sin(cp.angle) * 320, 'white_star');
        }
        core.capturedProjectiles = [];
      }
    } else if (core.phase === 'WHITE_HOLE') {
      if (p && p.hp > 0) {
        const dist = Math.hypot(p.x - core.x, p.y - core.y);
        const push = 185 + (1 - Math.min(1, dist / 620)) * 165;
        applyRadialForceToPlayer(core.x, core.y, -push, dt);
        if (Math.hypot(p.x - core.x, p.y - core.y) <= core.killRadius + p.hitboxRadius) {
          if (killPlayerBySingularity(core)) return;
        }
      }
      core.shotTimer -= dt;
      if (core.shotTimer <= 0 && core.whiteBurstWave < 4) {
        const count = 14;
        const rotOff = core.whiteBurstWave * (Math.PI / count);
        for (let k = 0; k < count; k++) {
          const ang = rotOff + (k * Math.PI * 2) / count;
          spawnTier13Bullet(core.x + Math.cos(ang) * 52, core.y + Math.sin(ang) * 52, Math.cos(ang) * 310, Math.sin(ang) * 310, 'white_star');
        }
        core.whiteBurstWave += 1;
        core.shotTimer = 0.78;
      }
      if (core.timer >= core.whiteDuration) {
        startTier13Phase2Cycle(boss);
      }
    }
  }

  function renderTier13SingularityCore(boss) {
    const core = boss?.singularityCore;
    if (!core || boss.tier13P3) return;
    ctx.save();
    // During spawn, draw energy tether streams arcing from Boss spinning core into center seed
    if (core.phase === 'SPAWNING') {
      const bCore = getTier13BossCorePos(boss);
      const prog = Math.min(1, core.timer / core.spawnDuration);
      ctx.strokeStyle = `rgba(213, 0, 249, ${(0.40 + prog * 0.5).toFixed(2)})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(bCore.x, bCore.y);
      const midX = (bCore.x + core.x) / 2;
      const midY = (bCore.y + core.y) / 2 + Math.sin(core.age * 16) * 28;
      ctx.quadraticCurveTo(midX, midY, core.x, core.y);
      ctx.stroke();

      // 4 rotating collapsing vortex ribbons drawing inward toward center
      for (let arm = 0; arm < 4; arm++) {
        const aBase = -core.age * 3.8 + (arm * Math.PI) / 2;
        ctx.strokeStyle = arm % 2 === 0 ? 'rgba(213, 0, 249, 0.58)' : 'rgba(255, 128, 252, 0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let s = 0; s <= 12; s++) {
          const t = s / 12;
          const r = (145 * (1 - prog * 0.45)) * (1 - t * 0.78);
          const a = aBase + t * 2.1;
          const sx = core.x + Math.cos(a) * r;
          const sy = core.y + Math.sin(a) * r;
          if (s === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
      }

      // Gradual emergence growth up to full 180x180px (scale = 3.0)
      const frame = Math.min(11, Math.floor(prog * 12));
      const growScale = CONFIG.SHIP_SCALE * (0.28 + 0.72 * prog);
      ctx.strokeStyle = prog >= 0.80 ? 'rgba(255, 60, 168, 0.78)' : 'rgba(213, 0, 249, 0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(core.x, core.y, core.killRadius * growScale / CONFIG.SHIP_SCALE, 0, Math.PI * 2);
      ctx.stroke();
      const drawn = drawSpriteSheetFrame('effects/Singularity_BlackHole/BlackHole_Spawn_Sheet.png', frame, 60, 60, core.x, core.y, growScale, -core.age * 2.4, 0.35 + 0.65 * prog);
      if (!drawn) {
        ctx.fillStyle = '#05020d';
        ctx.beginPath();
        ctx.arc(core.x, core.y, core.killRadius * prog, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return;
    }

    // Orbiting captured accretion projectiles during BLACK_HOLE / MORPH_TO_WHITE
    if (core.capturedProjectiles.length > 0) {
      const morphing = core.phase === 'MORPH_TO_WHITE';
      for (const cp of core.capturedProjectiles) {
        const px = core.x + Math.cos(cp.angle) * cp.dist;
        const py = core.y + Math.sin(cp.angle) * cp.dist;
        const sheet = morphing
          ? 'effects/Singularity_BlackHole/WhiteHole_Repulse_Star_Sheet.png'
          : cp.variant === 'crescent'
          ? 'effects/Singularity_BlackHole/Warped_Crescent_Shot_Sheet.png'
          : 'effects/Singularity_BlackHole/Void_Singularity_Orb_Sheet.png';
        const w = morphing ? 9 : 11;
        const h = morphing ? 9 : cp.variant === 'crescent' ? 7 : 11;
        drawSpriteSheetFrame(sheet, core.age * 14, w, h, px, py, CONFIG.BULLET_SCALE, cp.angle);
      }
    }

    // Dynamic surrounding spiral streams / outward repulsion rays per phase!
    const isWhite = core.phase === 'WHITE_HOLE';
    const isMorph = core.phase === 'MORPH_TO_WHITE';
    const morphProg = isMorph ? Math.min(1, core.timer / core.morphDuration) : 0;

    if (!isMorph && !isWhite) {
      // BLACK_HOLE: 6 animated inward-spiraling accretion suction arms + 3 collapsing rings
      for (let arm = 0; arm < 6; arm++) {
        const baseA = -core.age * 2.6 + (arm * Math.PI) / 3;
        ctx.strokeStyle = arm % 2 === 0 ? 'rgba(213, 0, 249, 0.42)' : 'rgba(255, 128, 252, 0.30)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let s = 0; s <= 14; s++) {
          const t = s / 14;
          const r = 168 - t * 124;
          const a = baseA + t * 2.45;
          const sx = core.x + Math.cos(a) * r;
          const sy = core.y + Math.sin(a) * r;
          if (s === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
      }
      for (let rIdx = 0; rIdx < 3; rIdx++) {
        const cyc = ((core.age * 1.25) + rIdx / 3) % 1;
        const r = 215 - cyc * 165;
        ctx.strokeStyle = `rgba(213, 0, 249, ${(cyc * 0.42).toFixed(2)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(core.x, core.y, r, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (isWhite) {
      // WHITE_HOLE: 8 outward-streaming repulsion flare rays + 3 expanding shockwave rings
      for (let ray = 0; ray < 8; ray++) {
        const a = core.age * 2.8 + (ray * Math.PI) / 4;
        const innerR = 52;
        const outerR = 135 + Math.sin(core.age * 9 + ray) * 24;
        ctx.strokeStyle = ray % 2 === 0 ? 'rgba(255, 255, 255, 0.45)' : 'rgba(88, 240, 255, 0.36)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(core.x + Math.cos(a) * innerR, core.y + Math.sin(a) * innerR);
        ctx.lineTo(core.x + Math.cos(a) * outerR, core.y + Math.sin(a) * outerR);
        ctx.stroke();
      }
      for (let rIdx = 0; rIdx < 3; rIdx++) {
        const cyc = ((core.age * 1.35) + rIdx / 3) % 1;
        const r = 52 + cyc * 175;
        ctx.strokeStyle = `rgba(88, 240, 255, ${((1 - cyc) * 0.48).toFixed(2)})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(core.x, core.y, r, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    let sheetPath = 'effects/Singularity_BlackHole/BlackHole_Core_Vortex_Sheet.png';
    let frameIdx = core.age * 16;
    let rotAngle = -core.age * 2.8;
    let drawScale = CONFIG.SHIP_SCALE;
    if (isMorph) {
      sheetPath = 'effects/Singularity_BlackHole/Black_To_White_Morph_Sheet.png';
      frameIdx = Math.min(11, Math.floor(morphProg * 12));
      rotAngle = morphProg < 0.45 ? -core.age * 6.0 : core.age * 4.5;
      drawScale = morphProg < 0.45
        ? CONFIG.SHIP_SCALE * (1 - morphProg * 0.9)
        : CONFIG.SHIP_SCALE * (0.62 + (morphProg - 0.45) * 0.69);
    } else if (isWhite) {
      sheetPath = 'effects/Singularity_BlackHole/WhiteHole_Core_Burst_Sheet.png';
      frameIdx = core.age * 16;
      rotAngle = core.age * 3.2;
      drawScale = CONFIG.SHIP_SCALE * (0.98 + Math.sin(core.age * 12) * 0.04);
    }
    const drawn = drawSpriteSheetFrame(sheetPath, frameIdx, 60, 60, core.x, core.y, drawScale, rotAngle);
    if (!drawn) {
      ctx.fillStyle = isWhite ? '#ffffff' : '#05020d';
      ctx.strokeStyle = isWhite ? '#58f0ff' : '#d500f9';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(core.x, core.y, core.killRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Morph inversion blinding cross-flare & shockwave burst
    if (isMorph && morphProg >= 0.38 && morphProg <= 0.68) {
      const pFlare = 1 - Math.abs(morphProg - 0.52) / 0.16;
      const armLen = 65 + Math.max(0, pFlare) * 125;
      ctx.save();
      ctx.translate(core.x, core.y);
      ctx.rotate(core.age * 3.5);
      ctx.fillStyle = `rgba(232, 252, 255, ${(Math.max(0, pFlare) * 0.85).toFixed(2)})`;
      for (let k = 0; k < 4; k++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(-6, 0);
        ctx.lineTo(0, -armLen);
        ctx.lineTo(6, 0);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    } else if (isMorph && morphProg > 0.55) {
      const burstProg = (morphProg - 0.55) / 0.45;
      ctx.strokeStyle = `rgba(166, 251, 255, ${((1 - burstProg) * 0.85).toFixed(2)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(core.x, core.y, 40 + burstProg * 185, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Crisp lethal boundary ring hint inside the core so players respect touching instant death
    ctx.strokeStyle = isWhite ? 'rgba(88, 240, 255, 0.55)' : 'rgba(255, 60, 168, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(core.x, core.y, core.killRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function enterTier13Phase3(boss) {
    if (!boss || boss.tier !== 13 || boss.tier13P3) return;
    boss.entering = false;
    boss.phase2Active = true;
    boss.singularityCore = null;
    boss.gravityRailgun = null;
    state.meteors = [];
    state.meteorWarnings = [];
    state.microBlackHoles = [];
    state.enemyBullets = [];
    const cx = Math.round(CONFIG.CANVAS_WIDTH / 2);
    const cy = Math.round(CONFIG.CANVAS_HEIGHT / 2);
    // Keep the Berserk sky-blue Boss hovering menacingly on the right while Neutron Star collapses at center
    boss.x = boss.homeX + 18;
    boss.y = boss.homeY;
    boss.prevX = boss.x;
    boss.prevY = boss.y;
    boss.rotation = -Math.PI / 2;
    boss.coreSpinSpeed = 24.0;
    boss.hp = 1;
    // Clear player safely outside center Neutron Star radius when full-map movement unlocks
    if (state.player) {
      const dx = state.player.x - cx;
      const dy = state.player.y - cy;
      if (Math.hypot(dx, dy) < 130) {
        state.player.x = cx - 220;
        state.player.y = cy;
      }
      clampPlayerToArena(state.player);
    }
    boss.tier13P3 = {
      x: cx,
      y: cy,
      berserk: true,
      elapsed: 0,
      remaining: CONFIG.TIER13_P3_DURATION,
      duration: CONFIG.TIER13_P3_DURATION,
      spinAngle: 0,
      spinRate: 20.0,
      laserTimer: 0.45,
      magneticWaveTimer: 1.6,
      magneticWave: null,
      lightBeams: [],
      sparkTimer: 0,
      ending: false,
      endingElapsed: 0,
      endingDuration: 2.05,
      endingBoomStep: 0,
      supernovaDetonated: false,
      bossObliterated: false,
      bossObliterateStart: 0,
      bossShards: []
    };
    spawnExplosion(cx, cy, '#7df9ff', 36);
    spawnExplosion(boss.x, boss.y, '#38f6ff', 30);
    triggerCameraShake(0.4, 7.5);
    state.floatingTexts.push({
      text: 'FINAL PHASE · BERSERK OVERDRIVE — NEUTRON STAR!',
      x: cx,
      y: 224,
      color: '#5ceeff',
      timer: 2.2
    });
    updateHudBadges();
  }

  function startTier13Phase3Ending(boss) {
    const p3 = boss?.tier13P3;
    if (!p3 || p3.ending) return;
    p3.ending = true;
    p3.endingElapsed = 0;
    p3.endingDuration = 2.05;
    p3.endingBoomStep = 0;
    p3.supernovaDetonated = false;
    p3.bossObliterated = false;
    p3.bossObliterateStart = 0;
    p3.bossShards = [];
    p3.magneticWave = null;
    p3.lightBeams = [];
    state.enemyBullets = [];
    spawnExplosion(p3.x, p3.y, '#ffffff', 36);
    spawnExplosion(boss.x, boss.y, '#38f6ff', 32);
    triggerCameraShake(0.55, 8.5);
    state.floatingTexts.push({
      text: 'CRITICAL COLLAPSE — SUPERNOVA!',
      x: p3.x,
      y: 224,
      color: '#ffffff',
      timer: 1.2
    });
  }

  function finishTier13Phase3(boss) {
    if (!boss || !boss.tier13P3) return;
    const p3 = boss.tier13P3;
    spawnExplosion(p3.x, p3.y, '#7df9ff', 42);
    spawnExplosion(p3.x, p3.y, '#d500f9', 36);
    spawnExplosion(boss.x, boss.y, '#38f6ff', 36);
    triggerCameraShake(0.45, 8.0);
    boss.tier13P3Complete = true;
    boss.tier13P3 = null;
    boss.hp = 0;
    handleBossDefeated();
    state.supernovaWhiteout = {
      elapsed: 0,
      hold: 0.25,
      fade: 0.95,
      duration: 1.20
    };
  }

  function spawnPulsarLightLaser(p3, angle, isPrimary = false) {
    const rimX = p3.x + Math.cos(angle) * 44;
    const rimY = p3.y + Math.sin(angle) * 44;
    const wave = {
      phase: 'CHARGE', // 'CHARGE' -> 'LOCK_DANGER' -> 'FIRE'
      stage: 1,
      timer: 0,
      elapsed: 0,
      age: 0,
      chargeDuration: 0.34,
      lockDuration: 0.38,
      fireDuration: 0.65,
      angle,
      trackPlayer: isPrimary,
      length: computeRayDistanceToScreenEdge(rimX, rimY, angle) + 80,
      headDist: 0,
      tailDist: 0,
      visEndDist: 0,
      hitPlayer: false
    };
    p3.lightBeams.push(wave);
    return wave;
  }

  function fireTier13MagneticWave(boss) {
    const p3 = boss?.tier13P3;
    if (!p3 || p3.ending) return null;
    const p = state.player;
    const angle = p ? Math.atan2(p.y - p3.y, p.x - p3.x) : Math.PI;
    const wave = spawnPulsarLightLaser(p3, angle, true);
    p3.magneticWave = wave;
    return wave;
  }

  function updateTier13Phase3(boss, dt) {
    const p3 = boss.tier13P3;
    if (!p3) return;
    if (p3.ending) {
      p3.endingElapsed += dt;
      p3.spinAngle += (34 + p3.endingElapsed * 42) * dt;
      if (p3.endingElapsed < 0.72) {
        boss.x = boss.homeX + 18 + Math.sin(p3.endingElapsed * 55) * (5 + p3.endingElapsed * 6);
        const step = Math.floor(p3.endingElapsed / 0.13);
        if (step > p3.endingBoomStep) {
          p3.endingBoomStep = step;
          const a = Math.random() * Math.PI * 2;
          const r = 18 + Math.random() * 76;
          spawnExplosion(p3.x + Math.cos(a) * r, p3.y + Math.sin(a) * r, step % 2 === 0 ? '#ffffff' : '#7df9ff', 18);
          spawnExplosion(boss.x + (Math.random() - 0.5) * 60, boss.y + (Math.random() - 0.5) * 80, '#7df9ff', 14);
        }
      } else {
        if (!p3.supernovaDetonated) {
          p3.supernovaDetonated = true;
          triggerCameraShake(0.85, 13.5);
          for (let i = 0; i < 90; i++) {
            const ang = (i / 90) * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
            const spd = 240 + Math.random() * 680;
            state.particles.push({
              x: p3.x,
              y: p3.y,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              size: i % 3 === 0 ? 6 : 4,
              color: i % 3 === 0 ? '#ffffff' : (i % 2 === 0 ? '#aef9ff' : '#38f6ff'),
              life: 0.45 + Math.random() * 0.4
            });
          }
        }
        const blastProg = Math.min(1, (p3.endingElapsed - 0.72) / 0.85);
        const blastR = 48 + Math.pow(blastProg, 1.15) * 1450;
        const bossDist = Math.hypot(boss.x - p3.x, boss.y - p3.y);
        if (!p3.bossObliterated && blastR >= bossDist - 55) {
          p3.bossObliterated = true;
          p3.bossObliterateStart = p3.endingElapsed;
          p3.bossShards = [];
          triggerCameraShake(0.65, 12.0);
          const shardColors = ['#ffffff', '#ccfaff', '#7df9ff', '#38f6ff'];
          for (let i = 0; i < 32; i++) {
            p3.bossShards.push({
              x: boss.x + (Math.random() - 0.5) * 95,
              y: boss.y + (Math.random() - 0.5) * 135,
              vx: 420 + Math.random() * 580,
              vy: (Math.random() - 0.5) * 300,
              w: 6 + Math.random() * 14,
              h: 4 + Math.random() * 8,
              color: shardColors[i % 4],
              age: 0,
              life: 0.65 + Math.random() * 0.40
            });
          }
          for (let i = 0; i < 55; i++) {
            const ang = (Math.random() - 0.5) * 0.9;
            const spd = 280 + Math.random() * 520;
            state.particles.push({
              x: boss.x + (Math.random() - 0.5) * 65,
              y: boss.y + (Math.random() - 0.5) * 110,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              size: i % 2 === 0 ? 6 : 4,
              color: i % 3 === 0 ? '#ffffff' : '#7df9ff',
              life: 0.45 + Math.random() * 0.35
            });
          }
        }
        if (p3.bossObliterated) {
          boss.x += 130 * dt;
          boss.rotation += 0.85 * dt;
          for (const sh of p3.bossShards || []) {
            sh.x += sh.vx * dt;
            sh.y += sh.vy * dt;
            sh.vx *= 1 + dt * 0.9;
            sh.age += dt;
          }
          if (p3.endingElapsed - p3.bossObliterateStart < 0.48) {
            for (let s = 0; s < 3; s++) {
              state.particles.push({
                x: boss.x + (Math.random() - 0.5) * 70,
                y: boss.y + (Math.random() - 0.5) * 120,
                vx: 360 + Math.random() * 440,
                vy: (Math.random() - 0.5) * 200,
                size: 4 + Math.floor(Math.random() * 3) * 2,
                color: s === 0 ? '#ffffff' : '#7df9ff',
                life: 0.25 + Math.random() * 0.25
              });
            }
          }
        }
      }
      if (p3.endingElapsed >= p3.endingDuration) {
        finishTier13Phase3(boss);
      }
      return;
    }

    p3.elapsed += dt;
    p3.remaining = Math.max(0, p3.remaining - dt);
    const ratio = p3.elapsed / p3.duration;
    p3.spinRate = 20.0 + ratio * 12.0;
    p3.spinAngle += p3.spinRate * dt;

    // Berserk sky-blue boss violently trembles on right flank while aiming toward center star
    boss.phaseX = (boss.phaseX || 0) + dt * 1.1;
    boss.phaseY = (boss.phaseY || 0) + dt * 1.35;
    boss.x = boss.homeX + 18 + Math.sin(boss.phaseX) * 14 + Math.sin(p3.elapsed * 38) * 1.6;
    boss.y = boss.homeY + Math.sin(boss.phaseY) * 68;
    boss.rotation = Math.atan2(p3.y - boss.y, p3.x - boss.x) + Math.PI / 2 + Math.sin(p3.elapsed * 30) * 0.025;
    enforceRightThirdBound(boss);
    boss.coreSpinSpeed = 24.0 + ratio * 12.0;

    // Continuous sky-blue overdrive plasma sparks venting from Berserk Boss
    p3.sparkTimer -= dt;
    if (p3.sparkTimer <= 0) {
      p3.sparkTimer = 0.065;
      const a = Math.random() * Math.PI * 2;
      const spd = 65 + Math.random() * 140;
      const palette = ['#38f6ff', '#aef9ff', '#ffffff'];
      state.particles.push({
        x: boss.x + (Math.random() - 0.5) * 70,
        y: boss.y + (Math.random() - 0.5) * 90,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: Math.random() < 0.45 ? 5 : 3,
        color: palette[Math.floor(Math.random() * palette.length)],
        life: 0.25 + Math.random() * 0.25
      });
    }

    // Rotating gravitational/magnetic field pull toward the spinning sphere (pull only, no movement slow)
    const p = state.player;
    if (p && p.hp > 0) {
      const magPull = 125 + ratio * 75;
      const dist = applyRadialForceToPlayer(p3.x, p3.y, magPull, dt, 54);
      if (dist <= 44 + p.hitboxRadius) {
        damagePlayer(2, 'NEUTRON STAR CORE');
        applyRadialForceToPlayer(p3.x, p3.y, -2600 * Math.max(0.016, dt), 1);
      }
    }

    // Fire Railgun-style Sky-Blue Magnetic Field Waves instead of lasers!
    p3.laserTimer -= dt;
    if (p3.laserTimer <= 0) {
      const burstCount = ratio > 0.66
        ? (Math.random() < 0.25 ? 3 : Math.random() < 0.55 ? 2 : 1)
        : (Math.random() < 0.35 ? 2 : 1);
      const playerAng = p ? Math.atan2(p.y - p3.y, p.x - p3.x) : Math.PI;
      for (let b = 0; b < burstCount; b++) {
        const isPrimary = b === 0 && Math.random() < 0.72;
        const ang = isPrimary
          ? playerAng + (Math.random() - 0.5) * 0.25
          : Math.random() * Math.PI * 2;
        const w = spawnPulsarLightLaser(p3, ang, isPrimary);
        if (isPrimary) p3.magneticWave = w;
      }
      p3.laserTimer = (0.48 + Math.random() * 0.48) * (1 - ratio * 0.22);
    }

    const getRim = (ang) => ({ x: p3.x + Math.cos(ang) * 44, y: p3.y + Math.sin(ang) * 44 });
    for (let i = p3.lightBeams.length - 1; i >= 0; i--) {
      const wave = p3.lightBeams[i];
      const alive = updateLinearRailgun(wave, () => getRim(wave.angle), p3, null, dt, {
        turnRate: wave.trackPlayer ? 2.8 : 0,
        initialHeadDist: 70,
        headSpeed: 3800,
        pulseLength: 460,
        hitHalfThick: 24,
        shakeDur: 0.20,
        shakeMag: 5.0,
        burstColor: '#38f6ff',
        burstCount: 14,
        onHitPlayer: (pl) => {
          spawnExplosion(pl.x, pl.y, '#38f6ff', 18);
          damagePlayer(CONFIG.LASER_DAMAGE, 'MAGNETIC WAVE');
        }
      });
      wave.elapsed += dt;
      wave.stage = wave.phase === 'CHARGE' ? 1 : wave.phase === 'LOCK_DANGER' ? 2 : 3;
      if (!alive) {
        if (p3.magneticWave === wave) p3.magneticWave = null;
        p3.lightBeams.splice(i, 1);
      }
    }

    if (p3.remaining <= 0) {
      startTier13Phase3Ending(boss);
    }
  }

  function renderTier13BerserkAura(boss) {
    if (!boss || boss.tier !== 13 || !boss.tier13P3) return;
    const t = boss.age || 0;
    const pulse = (Math.sin(t * 14) + 1) / 2;
    const spec = SPRITE_SPECS['bosses/Tier_13/Boss_Berserk.png'] || { size: [44, 56] };
    const bx = Math.round(boss.x);
    const by = Math.round(boss.y);
    ctx.save();

    // Pulsing sky-blue overdrive plasma halos
    ctx.fillStyle = `rgba(0, 184, 255, ${(0.18 + pulse * 0.08).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(bx, by, 96 + pulse * 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(125, 249, 255, ${(0.20 + pulse * 0.08).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(bx, by, 72 + pulse * 6, 0, Math.PI * 2);
    ctx.fill();

    // Expanding overdrive shockwave ring
    const waveCyc = (t * 1.9) % 1;
    ctx.strokeStyle = `rgba(125, 249, 255, ${((1 - waveCyc) * 0.65).toFixed(2)})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(bx, by, 68 + waveCyc * 54, 0, Math.PI * 2);
    ctx.stroke();

    // Rotating 8-point jagged overdrive crown behind boss
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(-t * 2.8);
    ctx.strokeStyle = 'rgba(56, 246, 255, 0.72)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8;
      const r = i % 2 === 0 ? 104 : 74;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();

    // Trembling cyan afterimage echoes
    for (const [ox, oy] of [[-5, -3], [5, 3]]) {
      ctx.save();
      ctx.globalAlpha *= 0.22;
      drawRotatedSprite('bosses/Tier_13/Boss_Berserk.png', boss.x + ox, boss.y + oy, spec.size, boss.scale, boss.rotation ?? -Math.PI / 2, false);
      ctx.restore();
    }

    ctx.restore();
  }

  function renderTier13BerserkLightning(boss) {
    if (!boss || boss.tier !== 13 || !boss.tier13P3) return;
    const tick = Math.floor((boss.age || 0) * 16);
    const seedVal = (n) => Math.abs(Math.sin(n * 12.9898 + tick * 78.233) * 43758.5453) % 1;
    const rot = boss.rotation ?? -Math.PI / 2;
    const localPts = [
      [{ x: -19, y: -11 }, { x: 0, y: 2.5 }, 1],
      [{ x: 19, y: -11 }, { x: 0, y: 2.5 }, 2],
      [{ x: -7.5, y: -26 }, { x: 0, y: -15 }, 3],
      [{ x: 7.5, y: -26 }, { x: 0, y: -15 }, 4]
    ];
    ctx.save();
    for (const [pA, pB, sid] of localPts) {
      const a = {
        x: boss.x + (pA.x * Math.cos(rot) - pA.y * Math.sin(rot)) * boss.scale,
        y: boss.y + (pA.x * Math.sin(rot) + pA.y * Math.cos(rot)) * boss.scale
      };
      const b = {
        x: boss.x + (pB.x * Math.cos(rot) - pB.y * Math.sin(rot)) * boss.scale,
        y: boss.y + (pB.x * Math.sin(rot) + pB.y * Math.cos(rot)) * boss.scale
      };
      const pts = [a];
      for (let s = 1; s <= 3; s++) {
        const u = s / 4;
        const jx = (seedVal(sid * 17 + s) - 0.5) * 16;
        const jy = (seedVal(sid * 31 + s) - 0.5) * 16;
        pts.push({ x: a.x + (b.x - a.x) * u + jx, y: a.y + (b.y - a.y) * u + jy });
      }
      pts.push(b);
      ctx.strokeStyle = 'rgba(0, 184, 255, 0.85)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      pts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      pts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
      ctx.stroke();
    }
    ctx.restore();
  }

  function renderTier13BossObliteration(boss) {
    const p3 = boss?.tier13P3;
    if (!p3 || !p3.ending) return;
    const berserkSpec = SPRITE_SPECS['bosses/Tier_13/Boss_Berserk.png'] || boss.spec;
    const rot = boss.rotation ?? -Math.PI / 2;

    if (!p3.bossObliterated) {
      const flash = p3.endingElapsed > 0.55 && Math.floor(p3.endingElapsed * 24) % 2 === 0;
      renderTier13BerserkAura(boss);
      drawRotatedSprite('bosses/Tier_13/Boss_Berserk.png', boss.x, boss.y, berserkSpec.size, boss.scale, rot, flash);
      renderTier13BossCoreGlare(boss);
      renderTier13BerserkLightning(boss);
      return;
    }

    const oblitU = Math.min(1, (p3.endingElapsed - p3.bossObliterateStart) / 0.48);
    ctx.save();
    if (oblitU < 0.96) {
      const erodeX = boss.x - 84 + oblitU * 172;
      // Expanding obliteration shockwave ring centered on the Boss
      ctx.strokeStyle = `rgba(125, 249, 255, ${(Math.max(0, 1 - oblitU) * 0.92).toFixed(2)})`;
      ctx.lineWidth = Math.max(2, 7 * (1 - oblitU));
      ctx.beginPath();
      ctx.arc(Math.round(boss.x), Math.round(boss.y), 36 + oblitU * 185, 0, Math.PI * 2);
      ctx.stroke();

      // White-hot eroding silhouette swept away left-to-right by the blast
      ctx.save();
      ctx.beginPath();
      ctx.rect(erodeX, boss.y - 110, 260, 220);
      ctx.clip();
      ctx.globalAlpha = Math.max(0, 1 - oblitU * 0.95);
      drawRotatedSprite('bosses/Tier_13/Boss_Berserk.png', boss.x, boss.y, berserkSpec.size, boss.scale, rot, true);
      ctx.restore();

      // Luminous vaporization streaks peeling off the erosion boundary
      for (let k = -5; k <= 5; k++) {
        const sy = boss.y + k * 14 + Math.sin((p3.endingElapsed * 40) + k) * 4;
        const streakW = 14 + ((Math.abs(k) * 7 + Math.floor(p3.endingElapsed * 30)) % 22);
        ctx.fillStyle = k % 2 === 0 ? 'rgba(255, 255, 255, 0.92)' : 'rgba(56, 246, 255, 0.85)';
        ctx.fillRect(Math.round(erodeX - 4), Math.round(sy - 2), streakW, 4);
      }
    }

    // Blazing white/sky-blue shards blasted rightward as the Boss vaporizes
    for (const sh of p3.bossShards || []) {
      if (sh.age >= sh.life) continue;
      const alpha = Math.max(0, 1 - sh.age / sh.life);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = sh.color;
      ctx.fillRect(Math.round(sh.x - sh.w / 2), Math.round(sh.y - sh.h / 2), Math.round(sh.w), Math.round(sh.h));
    }
    ctx.restore();
  }

  function renderTier13Phase3(boss) {
    const p3 = boss?.tier13P3;
    if (!p3) return;
    ctx.save();
    const fadeOut = p3.ending ? Math.max(0, 1 - p3.endingElapsed / p3.endingDuration) : 1;
    ctx.globalAlpha = fadeOut;

    // Crackling sky-blue overdrive energy tethers arcing from Berserk Boss into center Neutron Star
    if (!p3.bossObliterated) {
      const bCore = getTier13BossCorePos(boss);
      const tick = Math.floor(p3.elapsed * 18);
      for (let tIdx = 0; tIdx < 2; tIdx++) {
        ctx.save();
        const midX = (bCore.x + p3.x) / 2;
        const midY = (bCore.y + p3.y) / 2 + Math.sin(tick * 2.1 + tIdx * 3.1) * 32;
        ctx.strokeStyle = tIdx === 0 ? 'rgba(56, 246, 255, 0.55)' : 'rgba(180, 251, 255, 0.45)';
        ctx.lineWidth = tIdx === 0 ? 3 : 1.5;
        ctx.beginPath();
        ctx.moveTo(bCore.x, bCore.y);
        ctx.quadraticCurveTo(midX, midY, p3.x, p3.y);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Subtle circular pull ripples converging on the sphere (clean sphere aesthetic)
    for (let i = 0; i < 2; i++) {
      const cyc = ((p3.elapsed * 0.9) + i * 0.5) % 1;
      const r = 135 - cyc * 88;
      ctx.strokeStyle = `rgba(125, 249, 255, ${(cyc * 0.28).toFixed(2)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(p3.x, p3.y, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Railgun-style Sky-Blue Magnetic Field Waves (crescent pulse waves replacing laser bars!)
    for (const wave of p3.lightBeams) {
      const rimX = p3.x + Math.cos(wave.angle) * 44;
      const rimY = p3.y + Math.sin(wave.angle) * 44;
      const ox = wave.ox ?? rimX;
      const oy = wave.oy ?? rimY;
      const len = wave.length || 1200;
      const ex = ox + Math.cos(wave.angle) * len;
      const ey = oy + Math.sin(wave.angle) * len;

      if (wave.phase === 'CHARGE') {
        const prog = Math.min(1, wave.timer / wave.chargeDuration);
        ctx.save();
        ctx.strokeStyle = `rgba(56, 246, 255, ${(0.25 + prog * 0.45).toFixed(2)})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 8]);
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(ex, ey);
        ctx.stroke();
        ctx.setLineDash([]);
        for (let r = 0; r < 2; r++) {
          const cyc = ((wave.age * 2.6) + r * 0.5) % 1;
          ctx.strokeStyle = r === 0 ? 'rgba(125, 249, 255, 0.8)' : 'rgba(56, 246, 255, 0.75)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(ox, oy, 10 + (1 - cyc) * 24, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      } else if (wave.phase === 'LOCK_DANGER') {
        const prog = Math.min(1, wave.timer / wave.lockDuration);
        const blink = Math.floor(wave.age * 24) % 2 === 0;
        ctx.save();
        ctx.translate(ox, oy);
        ctx.rotate(wave.angle);
        ctx.fillStyle = blink ? 'rgba(56, 246, 255, 0.22)' : 'rgba(0, 153, 204, 0.14)';
        ctx.fillRect(0, -25, len, 50);
        const railOff = 25 * (1 - prog * 0.72);
        ctx.strokeStyle = blink ? '#ffffff' : '#38f6ff';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(0, -railOff);
        ctx.lineTo(len, -railOff);
        ctx.moveTo(0, railOff);
        ctx.lineTo(len, railOff);
        ctx.stroke();
        // Animated sky-blue wave-front crescents ) ) ) down warning lane
        ctx.strokeStyle = '#7df9ff';
        ctx.lineWidth = 2;
        const wStep = 64;
        const wOff = (wave.age * 520) % wStep;
        for (let wx = wOff; wx < Math.min(len, 1150); wx += wStep) {
          ctx.beginPath();
          ctx.arc(wx, 0, 14, -0.85, 0.85);
          ctx.stroke();
        }
        ctx.restore();
        if (wave.trackPlayer) {
          const bx = ox + Math.cos(wave.angle) * 220;
          const by = oy + Math.sin(wave.angle) * 220;
          ctx.save();
          ctx.fillStyle = blink ? '#00b4d8' : '#0077b6';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(bx, by - 18);
          ctx.lineTo(bx + 15, by + 8);
          ctx.lineTo(bx - 15, by + 8);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 12px monospace';
          ctx.textAlign = 'center';
          ctx.fillText('!', bx, by + 3);
          ctx.fillText('! 자기장 파장 !', bx, by - 24);
          ctx.restore();
        }
      } else if (wave.phase === 'FIRE') {
        const headDist = wave.headDist || 120;
        const tailStart = wave.tailDist ?? Math.max(0, headDist - 460);
        const visEnd = wave.visEndDist ?? Math.min(len, headDist);
        const segLen = visEnd - tailStart;
        if (segLen <= 4) continue;
        const exitFade = Math.min(1, segLen / 120);
        // Optional subtle tiled crescent wave sheet along wave body (transparent wave ribbons!)
        drawTiledBeamSheet('effects/Singularity_BlackHole/Magnetic_Wave_Beam_Sheet.png', wave.age * 22, 48, 32, ox + Math.cos(wave.angle) * tailStart, oy + Math.sin(wave.angle) * tailStart, wave.angle, Math.max(16, segLen), 2, Math.min(1, exitFade * 0.95));

        ctx.save();
        ctx.translate(ox, oy);
        ctx.rotate(wave.angle);
        ctx.globalAlpha *= Math.min(1, exitFade * 1.1);

        // 2 intertwining sky-blue sinusoidal wave ribbons trailing within active wave pulse [tailStart, visEnd]
        for (const sgn of [-1, 1]) {
          ctx.strokeStyle = sgn > 0 ? '#38f6ff' : '#80f8ff';
          ctx.lineWidth = 3;
          ctx.beginPath();
          for (let x = tailStart; x <= visEnd; x += 14) {
            const wy = sgn * Math.sin(x * 0.055 - wave.age * 28) * 18;
            if (x === tailStart) ctx.moveTo(x, wy);
            else ctx.lineTo(x, wy);
          }
          ctx.stroke();
        }

        // Train of 5 crisp sky-blue crescent shockwave arcs ())) surging forward within active segment
        for (let k = 0; k < 5; k++) {
          const arcX = headDist - k * 65;
          if (arcX < tailStart || arcX > visEnd + 16) continue;
          const arcAlpha = Math.max(0.2, 1 - k * 0.16) * exitFade;
          const arcR = 26 + k * 2;
          ctx.strokeStyle = `rgba(0, 153, 204, ${(arcAlpha * 0.55).toFixed(2)})`;
          ctx.lineWidth = 8;
          ctx.beginPath();
          ctx.arc(arcX - 24, 0, arcR, -0.78, 0.78);
          ctx.stroke();

          ctx.strokeStyle = `rgba(56, 246, 255, ${(arcAlpha * 0.95).toFixed(2)})`;
          ctx.lineWidth = 4.5;
          ctx.beginPath();
          ctx.arc(arcX - 24, 0, arcR, -0.78, 0.78);
          ctx.stroke();

          ctx.strokeStyle = `rgba(255, 255, 255, ${(arcAlpha * 0.95).toFixed(2)})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(arcX - 23, 0, arcR, -0.58, 0.58);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    // Pure ultra-fast spinning Neutron Star Sphere (56x56 at 3x = 168x168px)
    const starScale = p3.ending ? CONFIG.SHIP_SCALE * (1 + p3.endingElapsed * 1.1) : CONFIG.SHIP_SCALE;
    const drawn = drawSpriteSheetFrame('effects/Singularity_BlackHole/Neutron_Star_Core_Sheet.png', p3.elapsed * 22, 56, 56, p3.x, p3.y, starScale, p3.spinAngle, fadeOut);
    if (!drawn) {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#7df9ff';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(p3.x, p3.y, 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // Crisp high-speed circular motion blur arcs skimming the sphere perimeter
    for (let k = 0; k < 3; k++) {
      const a0 = p3.spinAngle * 1.3 + (k * Math.PI * 2) / 3;
      ctx.strokeStyle = k === 0 ? 'rgba(255, 255, 255, 0.65)' : 'rgba(125, 249, 255, 0.50)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(p3.x, p3.y, 52 * (starScale / CONFIG.SHIP_SCALE), a0, a0 + 0.85);
      ctx.stroke();
    }
    ctx.restore();
  }

  function updateTier13Boss(boss, dt) {
    boss.coreSpinAngle = (boss.coreSpinAngle || 0) + (boss.coreSpinSpeed || 3.6) * dt;
    if (boss.gravityPulseTimer > 0) boss.gravityPulseTimer = Math.max(0, boss.gravityPulseTimer - dt);

    if (boss.tier13P3) {
      updateTier13Phase3(boss, dt);
      return;
    }

    if (boss.gravityRailgun) {
      updateTier13GravityRailgun(boss, dt);
    }

    if (boss.hp > 0 && !boss.phase2Triggered) {
      checkAndTriggerBossPhase2(boss);
    }

    if (boss.phase2Triggered && boss.phase2Active) {
      updateTier13Phase2(boss, dt);
    } else {
      boss.coreSpinSpeed = boss.gravityRailgun ? 11.0 : 3.6;
      updateTier13Phase1(boss, dt);
    }
  }

  // ============================================================================
  // 10E. TIER 14 CHRONOS TIME BOSS, CLOCKWORK GEARS & TWIN FLOATING SWORDS
  // ============================================================================
  const TIER14_GEAR_RIG_E1 = [
    { key: 'bottom', path: 'bosses/Tier_14/Gear_Hollow_Crop.png', size: [12, 12], lx: 0.0, ly: 8.0, ratio: -1.0 }
  ];

  const TIER14_GEAR_RIG_FULL = [
    { key: 'bottom', path: 'bosses/Tier_14/Gear_Hollow_Crop.png', size: [12, 12], lx: 0.0, ly: 8.0, ratio: -1.0 },
    { key: 'left',   path: 'bosses/Tier_14/Gear_Solid_Crop.png',  size: [11, 11], lx: -5.5, ly: 0.5, ratio: -0.85 },
    { key: 'right',  path: 'bosses/Tier_14/Gear_Hollow_Crop.png', size: [12, 12], lx: 6.0, ly: 1.0, ratio: 1.0 },
    { key: 'miniL',  path: 'bosses/Tier_14/Gear_Mini_Crop.png',   size: [5, 5],   lx: -7.5, ly: 7.5, ratio: 1.8 },
    { key: 'miniR',  path: 'bosses/Tier_14/Gear_Mini_Crop.png',   size: [5, 5],   lx: 6.5, ly: 8.5, ratio: -1.8 }
  ];

  const TIER14_P2_EDGE_GEARS = [
    { x: 12,   y: 205, path: 'bosses/Tier_14/Gear_Hollow_Crop.png', size: [12, 12], scale: 7.5, ratio: -0.55 },
    { x: -2,   y: 440, path: 'bosses/Tier_14/Gear_Solid_Crop.png',  size: [11, 11], scale: 8.5, ratio: 0.44 },
    { x: 24,   y: 702, path: 'bosses/Tier_14/Gear_Hollow_Crop.png', size: [12, 12], scale: 8.0, ratio: -0.50 },
    { x: 342,  y: 724, path: 'bosses/Tier_14/Gear_Solid_Crop.png',  size: [11, 11], scale: 6.8, ratio: 0.65 },
    { x: 1264, y: 92,  path: 'bosses/Tier_14/Gear_Hollow_Crop.png', size: [12, 12], scale: 8.0, ratio: -0.52 },
    { x: 1188, y: 54,  path: 'bosses/Tier_14/Gear_Solid_Crop.png',  size: [11, 11], scale: 6.2, ratio: 0.72 },
    { x: 1260, y: 700, path: 'bosses/Tier_14/Gear_Hollow_Crop.png', size: [12, 12], scale: 8.5, ratio: -0.48 },
    { x: 1182, y: 724, path: 'bosses/Tier_14/Gear_Mini_Crop.png',   size: [5, 5],   scale: 9.5, ratio: 0.85 }
  ];

  const silhouetteTintCache = new Map();

  function makeSafeRadialGradient(x0, y0, r0, x1, y1, r1, stops) {
    if (typeof ctx.createRadialGradient !== 'function') return null;
    const grad = ctx.createRadialGradient(x0, y0, r0, x1, y1, r1);
    if (!grad || typeof grad.addColorStop !== 'function') return null;
    for (const [offset, col] of stops) grad.addColorStop(offset, col);
    return grad;
  }

  function makeSafeLinearGradient(x0, y0, x1, y1, stops) {
    if (typeof ctx.createLinearGradient !== 'function') return null;
    const grad = ctx.createLinearGradient(x0, y0, x1, y1);
    if (!grad || typeof grad.addColorStop !== 'function') return null;
    for (const [offset, col] of stops) grad.addColorStop(offset, col);
    return grad;
  }

  let chronoAudioCtx = null;
  function playChronosBellSound(kind = 'HOUR') {
    try {
      const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
      if (!AC) return;
      if (!chronoAudioCtx) chronoAudioCtx = new AC();
      if (chronoAudioCtx.state === 'suspended' && typeof chronoAudioCtx.resume === 'function') {
        chronoAudioCtx.resume().catch(() => {});
      }
      const ac = chronoAudioCtx;
      const now = ac.currentTime;
      const playTone = (freq, endFreq, type, gainPeak, dur, delay = 0) => {
        const osc = ac.createOscillator();
        const g = ac.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now + delay);
        if (endFreq && endFreq !== freq) {
          osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + delay + dur);
        }
        g.gain.setValueAtTime(0.0001, now + delay);
        g.gain.linearRampToValueAtTime(gainPeak, now + delay + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
        osc.connect(g);
        g.connect(ac.destination);
        osc.start(now + delay);
        osc.stop(now + delay + dur + 0.03);
      };

      if (kind === 'MIDNIGHT' || kind === 'MIDNIGHT_ECHO') {
        const vol = kind === 'MIDNIGHT' ? 0.14 : 0.10;
        playTone(146.83, 145.5, 'sine', vol, 2.15, 0);
        playTone(174.61, 173.2, 'triangle', vol * 0.48, 1.75, 0.01);
        playTone(293.66, 292.0, 'sine', vol * 0.65, 1.65, 0);
        playTone(440.0, 438.0, 'sine', vol * 0.38, 1.15, 0.01);
        playTone(587.33, 585.0, 'sine', vol * 0.24, 0.90, 0.02);
      } else if (kind === 'SLASH') {
        playTone(1480, 240, 'triangle', 0.13, 0.52, 0);
        playTone(880, 140, 'sawtooth', 0.05, 0.42, 0.03);
        playTone(72, 36, 'sine', 0.14, 0.65, 0);
      } else if (kind === 'REVIVE') {
        playTone(293.66, 293.66, 'sine', 0.075, 0.85, 0);
        playTone(440.0, 440.0, 'sine', 0.06, 0.85, 0.18);
        playTone(587.33, 587.33, 'sine', 0.06, 0.95, 0.36);
      } else {
        playTone(587.33, 585.0, 'sine', 0.065, 0.55, 0);
        playTone(880.0, 876.0, 'sine', 0.032, 0.42, 0.01);
      }
    } catch {
      // Headless / Node VM or autoplay-restricted environments silently ignore audio synthesis
    }
  }

  function getTintedSilhouetteCanvas(relPath, img, w, h, fillStyle = 'rgba(255, 255, 255, 0.70)') {
    if (!img) return null;
    const key = `${relPath}|${w}x${h}|${fillStyle}`;
    if (silhouetteTintCache.has(key)) return silhouetteTintCache.get(key);
    try {
      const cvs = document.createElement('canvas');
      cvs.width = w;
      cvs.height = h;
      const g = cvs.getContext('2d');
      if (!g || typeof g.clearRect !== 'function') return img;
      g.imageSmoothingEnabled = false;
      g.clearRect(0, 0, w, h);
      g.drawImage(img, 0, 0, w, h);
      g.globalCompositeOperation = 'source-atop';
      g.fillStyle = fillStyle;
      g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = 'source-over';
      if (silhouetteTintCache.size >= 96) silhouetteTintCache.delete(silhouetteTintCache.keys().next().value);
      silhouetteTintCache.set(key, cvs);
      return cvs;
    } catch {
      return img;
    }
  }

  function getWhiteSilhouetteCanvas(relPath, img, w, h) {
    return getTintedSilhouetteCanvas(relPath, img, w, h, 'rgba(255, 255, 255, 0.70)');
  }

  function getTier14GearRig(entity) {
    if (!entity) return TIER14_GEAR_RIG_FULL;
    return (entity.kind !== 'TIER_BOSS' && entity.enemyIdx === 1) ? TIER14_GEAR_RIG_E1 : TIER14_GEAR_RIG_FULL;
  }

  function getTier14LayerPaths(entity) {
    if (entity.kind === 'TIER_BOSS') {
      return { back: 'bosses/Tier_14/Boss_Body_Back.png', front: 'bosses/Tier_14/Boss_Body_Front.png' };
    }
    const idx = Math.max(1, Math.min(4, entity.enemyIdx || 1));
    return {
      back: `enemies/Tier_14/Enemy_0${idx}_Body_Back.png`,
      front: `enemies/Tier_14/Enemy_0${idx}_Body_Front.png`
    };
  }

  function renderChronosClockworkShip(entity, rotation = -Math.PI / 2, flashWhite = false) {
    const layers = getTier14LayerPaths(entity);
    const rig = getTier14GearRig(entity);
    const backImg = assets.images.get(layers.back);
    const frontImg = assets.images.get(layers.front);
    const gearImgs = rig.map(g => assets.images.get(g.path));
    if (!backImg || !frontImg || gearImgs.some(im => !im)) {
      drawRotatedSprite(entity.path, entity.x, entity.y, entity.spec.size, entity.scale, rotation, flashWhite);
      return;
    }

    const scale = entity.scale || CONFIG.SHIP_SCALE;
    const [w, h] = entity.spec?.size || [32, 48];
    const dw = Math.round(w * scale);
    const dh = Math.round(h * scale);
    const isBossCrimson = entity.kind === 'TIER_BOSS' && entity.tier === 14 && entity.phase2Triggered;
    const snapBoost = isBossCrimson && entity.rewindJerkTimer > 0 ? Math.min(1, entity.rewindJerkTimer / 0.55) : 0;
    const drawLayer = (relPath, im, dx, dy, rw, rh) => {
      const src = flashWhite ? getWhiteSilhouetteCanvas(relPath, im, Math.max(1, Math.round(rw)), Math.max(1, Math.round(rh))) : im;
      ctx.drawImage(src || im, dx, dy, rw, rh);
    };

    ctx.save();
    ctx.translate(Math.round(entity.x), Math.round(entity.y));
    if (rotation) ctx.rotate(rotation);
    ctx.imageSmoothingEnabled = false;

    // 0. Phase 2 Crimson Aura around Chronos core & gear assembly
    if (isBossCrimson) {
      const pulse = 0.5 + 0.5 * Math.sin((entity.age || 0) * 6.5);
      const auraR = 26 * scale + snapBoost * 24;
      const grad = makeSafeRadialGradient(0, 3 * scale, 4, 0, 3 * scale, auraR, [
        [0, `rgba(255, 36, 74, ${(0.42 + pulse * 0.16 + snapBoost * 0.25).toFixed(2)})`],
        [0.55, `rgba(215, 16, 56, ${(0.24 + pulse * 0.10 + snapBoost * 0.16).toFixed(2)})`],
        [1, 'rgba(180, 0, 40, 0)']
      ]);
      ctx.save();
      ctx.fillStyle = grad || `rgba(255, 36, 74, ${(0.28 + snapBoost * 0.22).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(0, 3 * scale, auraR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 1. Structural back frame / brackets / inter-gear dark socket
    drawLayer(layers.back, backImg, -dw / 2, -dh / 2, dw, dh);

    // 2. Interlocking embedded clockwork gears spinning seamlessly around their exact axles
    if (!entity.gearsDetached) {
      const phase = entity.gearPhase || 0;
      const crimsonPulse = isBossCrimson ? (0.58 + 0.24 * Math.sin((entity.age || 0) * 8) + snapBoost * 0.18) : 0;
      for (let i = 0; i < rig.length; i++) {
        const g = rig[i];
        const gw = g.size[0] * scale;
        const gh = g.size[1] * scale;
        ctx.save();
        ctx.translate(g.lx * scale, g.ly * scale);
        ctx.rotate(phase * g.ratio);
        if (isBossCrimson && !flashWhite) {
          const haloW = gw * 1.24;
          const haloH = gh * 1.24;
          const crimsonHalo = getTintedSilhouetteCanvas(
            g.path,
            gearImgs[i],
            Math.max(1, Math.round(haloW)),
            Math.max(1, Math.round(haloH)),
            'rgba(255, 28, 68, 0.94)'
          );
          if (crimsonHalo) {
            ctx.save();
            ctx.globalAlpha = Math.min(0.95, crimsonPulse);
            ctx.drawImage(crimsonHalo, -haloW / 2, -haloH / 2, haloW, haloH);
            ctx.restore();
          }
          drawLayer(g.path, gearImgs[i], -gw / 2, -gh / 2, gw, gh);
          const crimsonCoat = getTintedSilhouetteCanvas(
            g.path,
            gearImgs[i],
            Math.max(1, Math.round(gw)),
            Math.max(1, Math.round(gh)),
            'rgba(255, 42, 82, 0.42)'
          );
          if (crimsonCoat) {
            ctx.save();
            ctx.globalAlpha = Math.min(0.85, 0.45 + snapBoost * 0.40);
            ctx.drawImage(crimsonCoat, -gw / 2, -gh / 2, gw, gh);
            ctx.restore();
          }
        } else {
          drawLayer(g.path, gearImgs[i], -gw / 2, -gh / 2, gw, gh);
        }
        ctx.restore();
      }
    }

    // 3. Foreground golden pendulum clasp bridging across gear seam
    drawLayer(layers.front, frontImg, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();
  }

  function renderTier14Phase2EdgeGears(boss) {
    if (!boss || boss.tier !== 14 || (boss.tier14P3 && boss.tier14P3.phase !== 'COMBAT')) return;
    const fade = Math.max(0, Math.min(1, boss.p2EdgeFade || 0));
    if (fade <= 0.01) return;

    const W = CONFIG.CANVAS_WIDTH, H = CONFIG.CANVAS_HEIGHT;
    const age = boss.age || 0;
    const phase = boss.gearPhase || 0;
    const snapBoost = boss.rewindJerkTimer > 0 ? Math.min(1, boss.rewindJerkTimer / 0.55) : 0;
    const warnBoost = state.chronoRewind?.phase === 'WARN' ? 0.35 : 0;
    const intensity = Math.min(1, 0.7 + snapBoost * 0.5 + warnBoost);

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.beginPath();
    ctx.rect(0, 50, W, H - 50);
    ctx.clip();

    // Subtle crimson arena-perimeter atmosphere lines (never blocks center playfield)
    const edgeAlpha = fade * (0.14 + snapBoost * 0.22 + warnBoost * 0.12);
    ctx.strokeStyle = `rgba(255, 36, 76, ${edgeAlpha.toFixed(2)})`;
    ctx.lineWidth = 4 + snapBoost * 4;
    ctx.strokeRect(2, 52, W - 4, H - 54);

    for (let i = 0; i < TIER14_P2_EDGE_GEARS.length; i++) {
      const eg = TIER14_P2_EDGE_GEARS[i];
      const img = assets.images.get(eg.path);
      if (!img) continue;
      const gw = Math.round(eg.size[0] * eg.scale);
      const gh = Math.round(eg.size[1] * eg.scale);
      const spinRot = phase * eg.ratio;
      const pulse = 0.5 + 0.5 * Math.sin(age * 4.2 + i * 1.1);
      const glowR = Math.max(gw, gh) * (0.86 + snapBoost * 0.18);

      ctx.save();
      ctx.globalAlpha = fade * (0.62 + intensity * 0.20);
      ctx.translate(eg.x, eg.y);

      const grad = makeSafeRadialGradient(0, 0, gw * 0.15, 0, 0, glowR, [
        [0, `rgba(255, 28, 68, ${(0.38 + pulse * 0.14 + snapBoost * 0.26).toFixed(2)})`],
        [0.65, `rgba(210, 12, 48, ${(0.20 + snapBoost * 0.14).toFixed(2)})`],
        [1, 'rgba(150, 0, 32, 0)']
      ]);
      ctx.fillStyle = grad || 'rgba(255, 28, 68, 0.24)';
      ctx.beginPath();
      ctx.arc(0, 0, glowR, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(spinRot);
      const haloW = Math.round(gw * 1.16);
      const haloH = Math.round(gh * 1.16);
      const crimsonHalo = getTintedSilhouetteCanvas(eg.path, img, haloW, haloH, 'rgba(255, 28, 66, 0.92)');
      if (crimsonHalo) {
        ctx.save();
        ctx.globalAlpha = fade * (0.55 + pulse * 0.22 + snapBoost * 0.22);
        ctx.drawImage(crimsonHalo, -haloW / 2, -haloH / 2, haloW, haloH);
        ctx.restore();
      }
      ctx.drawImage(img, -gw / 2, -gh / 2, gw, gh);
      const crimsonTint = getTintedSilhouetteCanvas(eg.path, img, gw, gh, 'rgba(255, 32, 74, 0.48)');
      if (crimsonTint) {
        ctx.save();
        ctx.globalAlpha = fade * (0.52 + snapBoost * 0.35);
        ctx.drawImage(crimsonTint, -gw / 2, -gh / 2, gw, gh);
        ctx.restore();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function spawnChronoBullet(x, y, vx, vy, variant = 'needle', extra = {}) {
    const map = {
      needle: { sheet: 'effects/Chronos_Time/Chrono_Hand_Needle_Sheet.png', w: 13, h: 5, fps: 14, col: { type: 'capsule', radius: 2.0, length: 9.0 }, fallbackColor: 'Yellow', fallbackShape: 'Needle' },
      gear:   { sheet: 'effects/Chronos_Time/Chrono_Gear_Bullet_Sheet.png',  w: 9,  h: 9, fps: 14, col: { type: 'circle', radius: 3.4 }, fallbackColor: 'Yellow', fallbackShape: 'Orb' },
      rewind: { sheet: 'effects/Chronos_Time/Rewind_Ghost_Orb_Sheet.png',   w: 7,  h: 7, fps: 14, col: { type: 'circle', radius: 3.2 }, fallbackColor: 'Cyan', fallbackShape: 'Orb' },
      arrow:  { sheet: 'effects/Chronos_Time/Time_Stop_Arrow_Sheet.png',    w: 15, h: 9, fps: 12, col: { type: 'capsule', radius: 2.4, length: 10.0 }, fallbackColor: 'Red', fallbackShape: 'Needle' }
    };
    const cfg = map[variant] || map.needle;
    const bullet = {
      glitch: false,
      isTier14: true,
      variant,
      sheetPath: cfg.sheet,
      sheetSize: [cfg.w, cfg.h],
      sheetFps: cfg.fps,
      age: 0,
      spinAngle: extra.spinAngle ?? 0,
      spinSpeed: extra.spinSpeed ?? (variant === 'rewind' ? -4.8 : 4.2),
      rewindFlash: extra.rewindFlash ?? 0,
      path: `bullets/Colors/${cfg.fallbackColor}/${cfg.fallbackShape === 'Needle' ? 'Needle' : 'Orb'}.png`,
      shape: cfg.fallbackShape,
      color: cfg.fallbackColor,
      size: [cfg.w, cfg.h],
      collision: cfg.col,
      scale: extra.scale ?? CONFIG.BULLET_SCALE,
      x: Math.round(x),
      y: Math.round(y),
      vx,
      vy,
      angle: Math.atan2(vy, vx),
      ...extra
    };
    state.enemyBullets.push(bullet);
    return bullet;
  }

  function spawnChronoZone(x, y, kind = 'SLOW', options = {}) {
    const isMinion = !!options.isMinion;
    const radius = options.radius ?? (isMinion ? (CONFIG.TIER14_ZONE_RADIUS_MINION || 115) : (CONFIG.TIER14_ZONE_RADIUS_BOSS || 155));
    const life = options.life ?? (isMinion ? 5.5 : 9.5);
    const limit = isMinion ? 1 : (options.limit ?? (state.boss?.tier14P3?.zoneDoubleActive ? 4 : 2));
    const samePool = state.chronoZones.filter(z => !!z.isMinion === isMinion);
    while (samePool.length >= limit) {
      const oldest = samePool.shift();
      state.chronoZones = state.chronoZones.filter(z => z !== oldest);
    }
    const zone = {
      id: `cz-${Math.random().toString(36).slice(2)}`,
      x: Math.max(radius + 36, Math.min(820, x)),
      y: Math.max(radius + 62, Math.min(CONFIG.CANVAS_HEIGHT - radius - 22, y)),
      kind: kind === 'HASTE' ? 'HASTE' : 'SLOW',
      radius,
      life,
      maxLife: life,
      age: 0,
      isMinion
    };
    state.chronoZones.push(zone);
    return zone;
  }

  function getTier14Phase3Multipliers(boss = state.boss) {
    const p3 = boss?.tier === 14 ? boss.tier14P3 : null;
    if (!p3 || p3.phase !== 'COMBAT') {
      return {
        normalStacks: 0,
        bossMoveMult: 1.0,
        bossAttackRateMult: 1.0,
        bulletSpeedMult: 1.0,
        extraBullets: 0,
        swordSpeedMult: 1.0,
        swordCooldownMult: 1.0,
        gearSpinMult: 1.0,
        zoneCount: 2,
        rewindBuffed: false,
        arenaWarpActive: false,
        playerWarpSpeedMult: 1.0
      };
    }
    const s = p3.normalBuffStacks || 0;
    const warp = !!p3.arenaWarpActive;
    return {
      normalStacks: s,
      bossMoveMult: Number(((1 + s * 0.10) * (warp ? 1.38 : 1.0)).toFixed(4)),
      bossAttackRateMult: Number(((1 + s * 0.09) * (warp ? 1.25 : 1.0)).toFixed(4)),
      bulletSpeedMult: Number(((1 + s * 0.065) * (warp ? 1.35 : 1.0)).toFixed(4)),
      extraBullets: Math.floor((s + 1) / 2),
      swordSpeedMult: Number(((1 + s * 0.05) * (warp ? 1.30 : 1.0)).toFixed(4)),
      swordCooldownMult: Number(((1 + s * 0.06) * (warp ? 1.22 : 1.0)).toFixed(4)),
      gearSpinMult: Number(((1 + s * 0.08) * (warp ? 1.45 : 1.0)).toFixed(4)),
      zoneCount: p3.zoneDoubleActive ? 4 : 2,
      rewindBuffed: !!p3.rewindBuffActive,
      arenaWarpActive: warp,
      playerWarpSpeedMult: warp ? 0.64 : 1.0
    };
  }

  function getTier14ArenaWarpPlayerMult(x) {
    const p3 = state.boss?.tier === 14 ? state.boss.tier14P3 : null;
    if (!p3 || p3.phase !== 'COMBAT' || !p3.arenaWarpActive) return 1.0;
    return x <= CONFIG.PLAYER_MAX_RIGHT_X ? 0.64 : 1.0;
  }

  function getTier14ArenaWarpEnemyBulletMult() {
    const p3 = state.boss?.tier === 14 ? state.boss.tier14P3 : null;
    if (!p3 || p3.phase !== 'COMBAT' || !p3.arenaWarpActive) return 1.0;
    return 1.35;
  }

  function getChronoZonePlayerSpeedMult(x, y) {
    let mult = 1.0;
    for (const z of state.chronoZones) {
      if (Math.hypot(x - z.x, y - z.y) <= z.radius) {
        mult = z.kind === 'HASTE' ? 1.24 : 0.70;
      }
    }
    return mult;
  }

  function getChronoZoneBulletSpeedMult(x, y) {
    let mult = 1.0;
    for (const z of state.chronoZones) {
      if (Math.hypot(x - z.x, y - z.y) <= z.radius) {
        mult = z.kind === 'HASTE' ? 1.95 : 0.38;
      }
    }
    return mult;
  }

  function updateChronoZones(dt) {
    const stopped = state.chronoTimeStop?.phase === 'ACTIVE';
    const rewinding = state.chronoRewind?.phase === 'ACTIVE';
    for (let i = state.chronoZones.length - 1; i >= 0; i--) {
      const z = state.chronoZones[i];
      if (!stopped) {
        z.age += rewinding ? -dt * 1.4 : dt;
        z.life -= dt;
      }
      if (z.life <= 0) state.chronoZones.splice(i, 1);
    }
  }

  function renderChronoZones() {
    for (const z of state.chronoZones) {
      const isHaste = z.kind === 'HASTE';
      const age = Math.abs(z.age || 0);
      const fade = Math.min(1, (age + 0.35) / 0.35) * Math.min(1, z.life / 0.55);
      const cx = Math.round(z.x);
      const cy = Math.round(z.y);
      const r = z.radius;
      const primary = isHaste ? '#ffd54a' : '#38f6ff';
      const secondary = isHaste ? '#ff9b3d' : '#1890ff';

      ctx.save();
      ctx.globalAlpha = Math.max(0.18, fade);

      // 1. Sleek translucent radial rim glow (keeps interior crystal-clear so bullets remain readable)
      const rimGrad = makeSafeRadialGradient(cx, cy, r * 0.20, cx, cy, r, [
        [0, isHaste ? 'rgba(255, 200, 60, 0.02)' : 'rgba(56, 246, 255, 0.02)'],
        [0.68, isHaste ? 'rgba(255, 180, 48, 0.07)' : 'rgba(56, 246, 255, 0.07)'],
        [0.94, isHaste ? 'rgba(255, 213, 74, 0.22)' : 'rgba(56, 246, 255, 0.22)'],
        [1, 'rgba(0, 0, 0, 0)']
      ]);
      ctx.fillStyle = rimGrad || (isHaste ? 'rgba(255, 213, 74, 0.09)' : 'rgba(56, 246, 255, 0.09)');
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      // 2. Crisp glowing double outer clock bezel
      ctx.strokeStyle = isHaste ? 'rgba(255, 213, 74, 0.85)' : 'rgba(56, 246, 255, 0.85)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = isHaste ? 'rgba(255, 165, 58, 0.42)' : 'rgba(140, 235, 255, 0.42)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, r - 9, 0, Math.PI * 2);
      ctx.stroke();

      // 3. Three rotating orbital kinetic arcs along the outer bezel
      const arcBase = age * (isHaste ? 2.4 : -0.55);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.0;
      for (let k = 0; k < 3; k++) {
        const a0 = arcBase + (k * Math.PI * 2) / 3;
        ctx.beginPath();
        ctx.arc(cx, cy, r + 4, a0, a0 + 0.55);
        ctx.stroke();
      }

      // 4. Clean 12-hour cardinal markers & hairline ticks
      const dialRot = age * (isHaste ? 0.35 : -0.10);
      for (let k = 0; k < 12; k++) {
        const a = dialRot + (k / 12) * Math.PI * 2;
        const cos = Math.cos(a), sin = Math.sin(a);
        const major = k % 3 === 0;
        const rIn = major ? r - 15 : r - 7;
        ctx.strokeStyle = major ? '#ffffff' : primary;
        ctx.lineWidth = major ? 2 : 1;
        ctx.beginPath();
        ctx.moveTo(cx + cos * rIn, cy + sin * rIn);
        ctx.lineTo(cx + cos * (r - 1), cy + sin * (r - 1));
        ctx.stroke();
      }

      // 5. Smooth rhythmic pulse ring (SLOW contracts smoothly inward, HASTE accelerates outward)
      const pulsePhase = isHaste ? ((age * 1.15) % 1) : (1 - ((age * 0.48) % 1));
      const pulseR = 18 + pulsePhase * (r - 22);
      ctx.strokeStyle = isHaste
        ? `rgba(255, 224, 110, ${((1 - pulsePhase * 0.75) * 0.48).toFixed(2)})`
        : `rgba(123, 250, 255, ${(Math.sin(pulsePhase * Math.PI) * 0.46).toFixed(2)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, cy, pulseR, 0, Math.PI * 2);
      ctx.stroke();

      // 6. Minimal sleek dual clock hands in translucent center hub
      const handAngA = -Math.PI / 2 + age * (isHaste ? 3.8 : 0.42);
      const handAngB = -Math.PI / 2 + age * (isHaste ? 1.1 : 0.12);
      ctx.strokeStyle = primary;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(handAngA) * (r * 0.56), cy + Math.sin(handAngA) * (r * 0.56));
      ctx.stroke();

      ctx.strokeStyle = secondary;
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(handAngB) * (r * 0.34), cy + Math.sin(handAngB) * (r * 0.34));
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx, cy, 4, 0, Math.PI * 2);
      ctx.fill();

      // 7. Crisp top-inner indicator label
      ctx.fillStyle = isHaste ? 'rgba(34, 18, 2, 0.78)' : 'rgba(6, 22, 38, 0.78)';
      ctx.fillRect(cx - 56, cy - r + 14, 112, 16);
      ctx.strokeStyle = primary;
      ctx.lineWidth = 1;
      ctx.strokeRect(cx - 56, cy - r + 14, 112, 16);
      ctx.fillStyle = primary;
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(isHaste ? 'HASTE · x1.95' : 'SLOW · x0.38', cx, cy - r + 26);

      ctx.restore();
    }
  }

  function spawnRandomBossChronoZones(boss, count = null) {
    if (boss?.tier14P3?.arenaWarpActive) return [];
    const zoneCount = count ?? (boss?.tier14P3?.zoneDoubleActive ? 4 : 2);
    const randBetween = (a, b) => a + Math.random() * Math.max(1, b - a);
    if (boss) boss.zoneFlip = (boss.zoneFlip || 0) + 1;

    if (zoneCount >= 4) {
      // Hour 3 (III) doubled zone generation: 4 separated randomized zones across jittered quadrants
      const rZone = 132;
      const quadrants = [
        [175, 385, 196, 316],
        [520, 745, 196, 316],
        [175, 385, 424, 562],
        [520, 745, 424, 562]
      ];
      const kinds = ['SLOW', 'HASTE', 'SLOW', 'HASTE'];
      for (let i = kinds.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [kinds[i], kinds[j]] = [kinds[j], kinds[i]];
      }
      const placed = [];
      for (let q = 0; q < 4; q++) {
        const [xMin, xMax, yMin, yMax] = quadrants[q];
        let bestX = Math.round(randBetween(xMin, xMax));
        let bestY = Math.round(randBetween(yMin, yMax));
        for (let attempt = 0; attempt < 24; attempt++) {
          const cx = Math.round(randBetween(xMin, xMax));
          const cy = Math.round(randBetween(yMin, yMax));
          if (placed.every(p => Math.hypot(cx - p.x, cy - p.y) >= 205)) {
            bestX = cx;
            bestY = cy;
            break;
          }
        }
        placed.push(spawnChronoZone(bestX, bestY, kinds[q], { radius: rZone, life: 9.5, isMinion: false, limit: 4 }));
      }
      return placed;
    }

    const rBoss = CONFIG.TIER14_ZONE_RADIUS_BOSS || 155;
    const minX = 195;
    const maxX = 745;
    const minY = rBoss + 70;
    const maxY = CONFIG.CANVAS_HEIGHT - rBoss - 16;

    const x1 = Math.round(randBetween(minX, maxX));
    const y1 = Math.round(randBetween(minY, maxY));

    // Deterministic opposite-corner fallback is guaranteed >= 320px from any (x1, y1) inside bounds
    const midX = (minX + maxX) / 2;
    const midY = (minY + maxY) / 2;
    let x2 = x1 <= midX ? maxX : minX;
    let y2 = y1 <= midY ? maxY : minY;
    const minDist = Math.round(rBoss * 1.77); // ~275px separation
    for (let attempt = 0; attempt < 36; attempt++) {
      const cx = Math.round(randBetween(minX, maxX));
      const cy = Math.round(randBetween(minY, maxY));
      if (Math.hypot(cx - x1, cy - y1) >= minDist) {
        x2 = cx;
        y2 = cy;
        break;
      }
    }

    let kind1, kind2;
    if (Math.random() < 0.70) {
      kind1 = Math.random() < 0.5 ? 'SLOW' : 'HASTE';
      kind2 = kind1 === 'SLOW' ? 'HASTE' : 'SLOW';
    } else {
      kind1 = Math.random() < 0.5 ? 'SLOW' : 'HASTE';
      kind2 = Math.random() < 0.5 ? 'SLOW' : 'HASTE';
    }
    const z1 = spawnChronoZone(x1, y1, kind1, { radius: rBoss, life: 9.5, isMinion: false, limit: 2 });
    const z2 = spawnChronoZone(x2, y2, kind2, { radius: rBoss, life: 9.5, isMinion: false, limit: 2 });
    return [z1, z2];
  }

  function fireTier14MinionPattern(enemy) {
    const muzzles = getWorldMuzzles(enemy.x, enemy.y, enemy.spec, false, enemy.scale);
    const m = muzzles[0] || { x: enemy.x - 24, y: enemy.y };
    const px = state.player ? state.player.x : 180;
    const py = state.player ? state.player.y : CONFIG.CANVAS_HEIGHT / 2;
    const aim = Math.atan2(py - m.y, px - m.x);
    enemy.castAnimTimer = 0.36;
    enemy.castAnimMax = 0.36;
    enemy.castAnimStage = enemy.enemyIdx;

    if (enemy.enemyIdx === 1) {
      if (state.enemyBullets.length < 28) {
        spawnChronoBullet(m.x, m.y, Math.cos(aim) * 285, Math.sin(aim) * 285, 'needle');
      }
      spawnExplosion(m.x, m.y, '#ffd54a', 6);
    } else if (enemy.enemyIdx === 2) {
      if (state.enemyBullets.length < 28) {
        for (const off of [-0.10, 0.10]) {
          const ang = aim + off;
          spawnChronoBullet(m.x, m.y, Math.cos(ang) * 320, Math.sin(ang) * 320, 'needle');
        }
      }
      spawnExplosion(m.x, m.y, '#38f6ff', 7);
    } else if (enemy.enemyIdx === 3) {
      if (state.enemyBullets.length < 30) {
        for (let k = -1; k <= 1; k++) {
          const ang = aim + k * 0.22;
          spawnChronoBullet(m.x, m.y, Math.cos(ang) * 245, Math.sin(ang) * 245, 'needle', {
            hitchDelay: 0.45,
            hitchDuration: 0.32,
            postHitchSpeedMult: 1.52
          });
        }
      }
      spawnExplosion(m.x, m.y, '#ffd54a', 10);
    } else {
      enemy.chronoCastCycle = (enemy.chronoCastCycle || 0) + 1;
      if (enemy.chronoCastCycle % 2 === 1) {
        for (let k = -1; k <= 1; k++) {
          const port = muzzles[Math.abs(k) % muzzles.length] || m;
          const ang = aim + k * 0.18;
          spawnChronoBullet(port.x, port.y, Math.cos(ang) * 335, Math.sin(ang) * 335, 'needle');
        }
        spawnExplosion(m.x, m.y, '#ffd54a', 10);
      } else {
        const kind = (enemy.chronoCastCycle / 2) % 2 === 1 ? 'SLOW' : 'HASTE';
        const zx = Math.max(190, Math.min(720, px + (Math.random() - 0.5) * 140));
        const zy = Math.max(190, Math.min(CONFIG.CANVAS_HEIGHT - 150, py + (Math.random() - 0.5) * 110));
        spawnChronoZone(zx, zy, kind, { radius: CONFIG.TIER14_ZONE_RADIUS_MINION || 115, life: 5.5, isMinion: true });
        spawnExplosion(m.x, m.y, kind === 'HASTE' ? '#ffd54a' : '#38f6ff', 12);
      }
    }
  }

  function renderTier14MinionAttackFx(e) {
    if (!e || e.tier !== 14 || e.retreating) return;
    const m = getWorldMuzzles(e.x, e.y, e.spec, false, e.scale)[0] || { x: e.x - 24, y: e.y };

    if (!e.entering && e.fireCooldown < 0.58) {
      const prog = Math.max(0, Math.min(1, 1 - e.fireCooldown / 0.58));
      ctx.save();
      ctx.strokeStyle = `rgba(255, 213, 74, ${(0.35 + prog * 0.55).toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(Math.round(m.x), Math.round(m.y), 20 - prog * 12, 0, Math.PI * 2);
      ctx.stroke();

      const dots = e.enemyIdx >= 3 ? 4 : 3;
      const rDot = (1 - prog) * 16 + 3;
      for (let k = 0; k < dots; k++) {
        const a = (e.age || 0) * 6 + (k * Math.PI * 2) / dots;
        ctx.fillStyle = k % 2 === 0 ? '#ffd54a' : '#38f6ff';
        ctx.fillRect(Math.round(m.x + Math.cos(a) * rDot - 2), Math.round(m.y + Math.sin(a) * rDot - 2), 4, 4);
      }
      ctx.restore();
    }

    if (e.castAnimTimer > 0) {
      const t = Math.max(0, Math.min(1, 1 - e.castAnimTimer / (e.castAnimMax || 0.36)));
      const fade = 1 - t;
      const maxR = (e.castAnimStage || e.enemyIdx) >= 3 ? 30 : 22;
      ctx.save();
      ctx.strokeStyle = `rgba(255, 213, 74, ${(fade * 0.85).toFixed(2)})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(Math.round(m.x), Math.round(m.y), 6 + t * maxR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.translate(Math.round(m.x), Math.round(m.y));
      ctx.rotate((e.age || 0) * 12);
      const flareArm = (1 - t * 0.65) * 14;
      ctx.fillStyle = `rgba(56, 246, 255, ${(fade * 0.88).toFixed(2)})`;
      for (let k = 0; k < 4; k++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(-2, 0);
        ctx.lineTo(0, -flareArm);
        ctx.lineTo(2, 0);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // Asymmetric Companion Swords: upper Minute Sword (full Sword.png) & lower Hour Sword (shorter Sword_Short.png)
  // Both perform (1) High-Speed Fleet-Style Dashes and (2) Yellow-Aura-Extended Wide Slashes!
  function createTier14Sword(boss, side) {
    const isHour = side > 0;
    const path = isHour ? 'bosses/Tier_14/Sword_Short.png' : 'bosses/Tier_14/Sword.png';
    return {
      side,
      role: isHour ? 'HOUR' : 'MINUTE',
      path,
      spec: SPRITE_SPECS[path] || { size: [32, 48], coreOffset: { x: 15.5, y: 29.0 } },
      scale: boss.scale || CONFIG.SHIP_SCALE,
      state: 'ORBIT', // 'ORBIT' | 'THRUST_WARN' | 'THRUST_DASH' | 'THRUST_RETURN' | 'SLASH_CHARGE' | 'SLASH_SWEEP' | 'SLASH_RECOVER' | 'TIMESTOP_CAGE' | 'CLOCK_HAND' | 'SHATTERED'
      x: boss.x - 14,
      y: boss.y + side * 90,
      prevX: boss.x - 14,
      prevY: boss.y + side * 90,
      vx: 0,
      vy: 0,
      angle: Math.PI,
      prevAngle: Math.PI,
      clockAngle: isHour ? 0.35 : -Math.PI * 0.65,
      clockSpeed: isHour ? 0.34 : 0.88,
      homeOffsetX: -14,
      homeOffsetY: side * 90,
      stateTimer: 0,
      anchorX: boss.x - 14,
      anchorY: boss.y + side * 90,
      trail: [],
      slashArcTrail: [],
      auraProgress: 0,
      auraMaxReach: isHour ? (CONFIG.TIER14_SWORD_SLASH_REACH_HOUR || 255) : (CONFIG.TIER14_SWORD_SLASH_REACH_MINUTE || 330),
      slashStartAngle: Math.PI,
      slashEndAngle: Math.PI,
      slashDir: isHour ? 1 : -1,
      slashDuration: isHour ? 0.22 : 0.26,
      damageDealt: false,
      handBeam: null,
      handBeamTimer: isHour ? 3.2 : 1.7
    };
  }

  function initTier14Swords(boss) {
    boss.chronosSwords = [createTier14Sword(boss, -1), createTier14Sword(boss, 1)];
    return boss.chronosSwords;
  }

  function getTier14SwordHomePose(boss, sword) {
    if (boss?.tier14P3?.phase === 'COMBAT') {
      const p3 = boss.tier14P3;
      const targetAngle = sword.role === 'MINUTE' ? p3.minuteAngle : p3.hourAngle;
      const orbitR = sword.role === 'MINUTE' ? 84 : 62;
      return {
        x: boss.x + Math.cos(targetAngle) * orbitR,
        y: boss.y + Math.sin(targetAngle) * orbitR,
        angle: targetAngle
      };
    }
    const bob = Math.sin((boss.age || 0) * 2.5 + (sword.side < 0 ? 0 : Math.PI * 0.75)) * 8;
    const hx = boss.x + sword.homeOffsetX + Math.cos((boss.age || 0) * 1.4 + sword.side) * 5;
    const hy = boss.y + sword.homeOffsetY + bob;
    const px = state.player ? state.player.x : 180;
    const py = state.player ? state.player.y : CONFIG.CANVAS_HEIGHT / 2;
    const rawAim = Math.atan2(py - hy, px - hx);
    let diff = rawAim - Math.PI;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    diff = Math.max(-0.38, Math.min(0.38, diff));
    return { x: hx, y: hy, angle: Math.PI + diff };
  }

  function getTier14SwordHub(sw, angle = sw.angle) {
    return getTier13LocalRotatedPoint({
      x: sw.x,
      y: sw.y,
      spec: sw.spec,
      scale: sw.scale,
      rotation: angle + Math.PI / 2
    }, 15.5, 29.0);
  }

  function triggerTier14SwordThrust(boss, side = null) {
    if (!boss || boss.tier !== 14 || (boss.tier14P3 && boss.tier14P3.phase !== 'COMBAT')) return null;
    if (!boss.chronosSwords || boss.chronosSwords.length === 0) initTier14Swords(boss);
    const chosenSide = side ?? (boss.nextSwordSide || -1);
    boss.nextSwordSide = -chosenSide;
    const sword = boss.chronosSwords.find(sw => sw.side === chosenSide && sw.state === 'ORBIT')
      || boss.chronosSwords.find(sw => sw.state === 'ORBIT');
    if (!sword) return null;

    const px = state.player ? state.player.x : 220;
    const py = state.player ? state.player.y : CONFIG.CANVAS_HEIGHT / 2;
    const inP3 = boss.tier14P3?.phase === 'COMBAT';
    const flankX = inP3 ? (boss.x - 28) : sword.x;
    const flankY = inP3 ? Math.max(96, Math.min(CONFIG.CANVAS_HEIGHT - 96, boss.y + sword.side * 96)) : sword.y;
    sword.state = 'THRUST_WARN';
    sword.stateTimer = 0.68;
    sword.startX = sword.x;
    sword.startY = sword.y;
    sword.anchorX = flankX;
    sword.anchorY = flankY;
    sword.angle = Math.atan2(py - flankY, px - flankX);
    sword.prevAngle = sword.angle;
    sword.vx = 0;
    sword.vy = 0;
    sword.auraProgress = 0;
    sword.damageDealt = false;
    sword.trail = [];
    return sword;
  }

  function triggerTier14SwordSlash(boss, side = null) {
    if (!boss || boss.tier !== 14 || (boss.tier14P3 && boss.tier14P3.phase !== 'COMBAT')) return null;
    if (!boss.chronosSwords || boss.chronosSwords.length === 0) initTier14Swords(boss);
    const chosenSide = side ?? (boss.nextSwordSide || -1);
    boss.nextSwordSide = -chosenSide;
    const sword = boss.chronosSwords.find(sw => sw.side === chosenSide && sw.state === 'ORBIT')
      || boss.chronosSwords.find(sw => sw.state === 'ORBIT');
    if (!sword) return null;

    const px = state.player ? state.player.x : 260;
    const py = state.player ? state.player.y : CONFIG.CANVAS_HEIGHT / 2;
    const targetX = Math.max(460, Math.min(835, px + 215));
    const targetY = Math.max(150, Math.min(CONFIG.CANVAS_HEIGHT - 150, py + sword.side * 66));
    const centerAim = Math.atan2(py - targetY, px - targetX);
    const dir = sword.side < 0 ? -1 : 1; // Upper cuts top->bottom (-1); Lower cuts bottom->top (+1)
    const halfArc = 1.40; // ~160 deg wide crescent slash

    sword.state = 'SLASH_CHARGE';
    sword.chargeDuration = 1.35;
    sword.stateTimer = 1.35;
    sword.anchorX = targetX;
    sword.anchorY = targetY;
    sword.slashDir = dir;
    sword.slashStartAngle = centerAim - dir * halfArc;
    sword.slashEndAngle = centerAim + dir * halfArc;
    sword.slashDuration = sword.role === 'HOUR' ? 0.30 : 0.34;
    sword.auraMaxReach = sword.role === 'HOUR'
      ? (CONFIG.TIER14_SWORD_SLASH_REACH_HOUR || 255)
      : (CONFIG.TIER14_SWORD_SLASH_REACH_MINUTE || 330);
    sword.auraProgress = 0.15;
    sword.damageDealt = false;
    sword.slashArcTrail = [];
    sword.trail = [];
    sword.vx = 0;
    sword.vy = 0;
    return sword;
  }

  function updateTier14Swords(boss, dt) {
    if (!boss?.chronosSwords) return;
    const p = state.player;
    const p3 = boss.tier14P3;
    const p3Mult = getTier14Phase3Multipliers(boss);
    const swSpd = p3Mult.swordSpeedMult;
    const swTimerDt = dt * Math.min(1.45, swSpd);
    const stopped = state.chronoTimeStop?.phase === 'ACTIVE';

    for (const sw of boss.chronosSwords) {
      sw.prevX = sw.x;
      sw.prevY = sw.y;
      sw.prevAngle = sw.angle;
      for (let ti = sw.trail.length - 1; ti >= 0; ti--) {
        sw.trail[ti].alpha -= dt * 4.2;
        if (sw.trail[ti].alpha <= 0) sw.trail.splice(ti, 1);
      }
      if (sw.slashArcTrail) {
        for (let si = sw.slashArcTrail.length - 1; si >= 0; si--) {
          sw.slashArcTrail[si].alpha -= dt * 3.4;
          if (sw.slashArcTrail[si].alpha <= 0) sw.slashArcTrail.splice(si, 1);
        }
      }

      if (p3?.phase === 'REVIVING' || sw.state === 'REVIVE_SPIN') {
        sw.state = 'REVIVE_SPIN';
        const u = Math.min(1, (p3?.reviveElapsed || 0) / Math.max(0.01, p3?.reviveDuration || 2.4));
        const angVel = sw.role === 'MINUTE' ? (12.5 + u * 8.0) : (7.8 + u * 5.2);
        sw.reviveAngle = (sw.reviveAngle ?? (sw.role === 'MINUTE' ? -Math.PI / 2 : Math.PI / 2)) + angVel * dt;
        const orbitR = (sw.role === 'MINUTE' ? 124 : 100) - u * 26;
        sw.x = boss.x + Math.cos(sw.reviveAngle) * orbitR;
        sw.y = boss.y + Math.sin(sw.reviveAngle) * orbitR;
        sw.angle = sw.reviveAngle;
        sw.auraProgress = 0.55 + 0.40 * Math.sin((p3?.reviveElapsed || 0) * 14);
        sw.trail.push({ x: sw.x, y: sw.y, angle: sw.angle, alpha: 0.78 });
        if (sw.trail.length > 10) sw.trail.shift();
        if (Math.random() < 0.75) {
          const toBossA = Math.atan2(boss.y - sw.y, boss.x - sw.x);
          state.particles.push({
            x: sw.x,
            y: sw.y,
            vx: Math.cos(toBossA) * 210,
            vy: Math.sin(toBossA) * 210,
            size: 3,
            color: sw.role === 'HOUR' ? '#ff3864' : '#ffd54a',
            life: 0.28 + Math.random() * 0.14
          });
        }
        continue;
      }

      if (p3?.phase === 'EXECUTING') {
        continue;
      }

      if (state.chronoTimeStop) {
        sw.state = 'TIMESTOP_CAGE';
        const tx = 440;
        const ty = sw.side < 0 ? 128 : CONFIG.CANVAS_HEIGHT - 128;
        sw.x += (tx - sw.x) * Math.min(1, dt * 8);
        sw.y += (ty - sw.y) * Math.min(1, dt * 8);
        const aimP = p ? Math.atan2(p.y - sw.y, p.x - sw.x) : Math.PI;
        sw.angle = aimP;
        continue;
      }

      if (stopped) continue;

      if (sw.state === 'TIMESTOP_CAGE') {
        sw.state = 'THRUST_RETURN';
        sw.stateTimer = 0.55;
      }

      if (sw.state === 'ORBIT') {
        sw.auraProgress = Math.max(0, (sw.auraProgress || 0) - dt * 4);
        const home = getTier14SwordHomePose(boss, sw);
        const orbitBlend = p3?.phase === 'COMBAT' ? Math.min(1, dt * 14) : Math.min(1, dt * 10 * swSpd);
        sw.x += (home.x - sw.x) * orbitBlend;
        sw.y += (home.y - sw.y) * orbitBlend;
        let diff = home.angle - sw.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        sw.angle += diff * orbitBlend;
        if (p3?.phase === 'COMBAT' && sw.role === 'MINUTE' && Math.hypot(sw.x - sw.prevX, sw.y - sw.prevY) >= 2.2) {
          sw.trail.push({ x: sw.x, y: sw.y, angle: sw.angle, alpha: 0.42 });
          if (sw.trail.length > 5) sw.trail.shift();
        }
      } else if (sw.state === 'THRUST_WARN') {
        sw.stateTimer -= swTimerDt;
        const prog = Math.max(0, Math.min(1, 1 - sw.stateTimer / 0.68));
        const glideU = p3?.phase === 'COMBAT' ? Math.min(1, prog / 0.35) : 1;
        const baseX = (sw.startX ?? sw.anchorX) + (sw.anchorX - (sw.startX ?? sw.anchorX)) * glideU;
        const baseY = (sw.startY ?? sw.anchorY) + (sw.anchorY - (sw.startY ?? sw.anchorY)) * glideU;
        const surge = Math.min(1, prog / 0.25);
        const pull = prog <= 0.25 ? -10 * surge : ((prog - 0.25) / 0.75) * 26;
        const shakeLat = prog > 0.3 ? Math.sin((boss.age || 0) * 56) * 2.0 * prog : 0;
        sw.x = baseX - Math.cos(sw.angle) * pull - Math.sin(sw.angle) * shakeLat;
        sw.y = baseY - Math.sin(sw.angle) * pull + Math.cos(sw.angle) * shakeLat;
        if (sw.stateTimer <= 0) {
          const baseDashSpeed = sw.role === 'HOUR'
            ? (CONFIG.TIER14_SWORD_DASH_SPEED_HOUR || 1440)
            : (CONFIG.TIER14_SWORD_DASH_SPEED_MINUTE || 1520);
          const dashSpeed = baseDashSpeed * swSpd;
          sw.state = 'THRUST_DASH';
          sw.stateTimer = 1.6;
          sw.vx = Math.cos(sw.angle) * dashSpeed;
          sw.vy = Math.sin(sw.angle) * dashSpeed;
          spawnExplosion(sw.x, sw.y, '#ffd54a', 14);
          triggerCameraShake(0.16, 4);
        }
      } else if (sw.state === 'THRUST_DASH') {
        sw.trail.push({ x: sw.x, y: sw.y, angle: sw.angle, alpha: 0.75 });
        if (sw.trail.length > 8) sw.trail.shift();
        sw.x += sw.vx * dt;
        sw.y += sw.vy * dt;
        sw.stateTimer -= dt;

        if (p && p.hp > 0 && !sw.damageDealt) {
          const hitR = 20 + p.hitboxRadius;
          if (distSqPointToSegment(p.x, p.y, sw.prevX, sw.prevY, sw.x, sw.y) <= hitR * hitR) {
            if (damagePlayer(CONFIG.TIER14_SWORD_DAMAGE, 'CHRONO SWORD DASH')) {
              sw.damageDealt = true;
            }
          }
        }
        if (sw.stateTimer <= 0 || sw.x < -120 || sw.x > CONFIG.CANVAS_WIDTH + 120 || sw.y < -120 || sw.y > CONFIG.CANVAS_HEIGHT + 120) {
          sw.state = 'THRUST_WRAP';
          sw.stateTimer = 0.20;
          sw.vx = 0;
          sw.vy = 0;
          sw.trail = [];
        }
      } else if (sw.state === 'THRUST_WRAP') {
        sw.stateTimer -= swTimerDt;
        if (sw.stateTimer <= 0) {
          const home = getTier14SwordHomePose(boss, sw);
          sw.x = CONFIG.CANVAS_WIDTH + 95;
          sw.y = home.y;
          sw.prevX = sw.x;
          sw.prevY = sw.y;
          sw.angle = Math.PI;
          sw.state = 'THRUST_RETURN';
          sw.stateTimer = 0.72;
        }
      } else if (sw.state === 'SLASH_CHARGE') {
        sw.stateTimer -= swTimerDt;
        const totalCharge = sw.chargeDuration || 1.35;
        const prog = Math.max(0, Math.min(1, 1 - sw.stateTimer / totalCharge));
        sw.x += (sw.anchorX - sw.x) * Math.min(1, dt * 12.0 * swSpd);
        sw.y += (sw.anchorY - sw.y) * Math.min(1, dt * 12.0 * swSpd);
        let diff = sw.slashStartAngle - sw.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        sw.angle += diff * Math.min(1, dt * 13 * swSpd);
        sw.auraProgress = Math.min(1, 0.25 + (prog / 0.35) * 0.75);
        if (sw.stateTimer <= 0) {
          sw.state = 'SLASH_SWEEP';
          sw.stateTimer = sw.slashDuration || 0.34;
          sw.x = sw.anchorX;
          sw.y = sw.anchorY;
          sw.angle = sw.slashStartAngle;
          sw.prevAngle = sw.slashStartAngle;
          sw.auraProgress = 1.0;
          sw.damageDealt = false;
          triggerCameraShake(0.18, 4.5);
        }
      } else if (sw.state === 'SLASH_SWEEP') {
        sw.stateTimer -= swTimerDt;
        const totalDur = sw.slashDuration || 0.26;
        const rawU = Math.max(0, Math.min(1, 1 - sw.stateTimer / totalDur));
        const eased = 1 - Math.pow(1 - rawU, 3);
        const startA = sw.prevAngle;
        const endA = sw.slashStartAngle + (sw.slashEndAngle - sw.slashStartAngle) * eased;
        sw.angle = endA;
        sw.auraProgress = 1.0;

        const baseLen = sw.role === 'HOUR' ? 62 : 82;
        const reach = baseLen + (sw.auraMaxReach - baseLen) * 1.0;
        const hub = getTier14SwordHub(sw, sw.angle);
        sw.slashArcTrail.push({
          hx: hub.x,
          hy: hub.y,
          angle: sw.angle,
          reach,
          alpha: 0.92
        });
        if (sw.slashArcTrail.length > 12) sw.slashArcTrail.shift();

        if (Math.random() < 0.75) {
          const sparkX = hub.x + Math.cos(sw.angle) * reach;
          const sparkY = hub.y + Math.sin(sw.angle) * reach;
          spawnExplosion(sparkX, sparkY, '#ffd54a', 3);
        }

        // Sub-step swept blade collision across angular arc so high-speed sweeps never tunnel
        if (p && p.hp > 0 && !sw.damageDealt) {
          const hitR = 16 + p.hitboxRadius;
          const subSteps = 4;
          for (let st = 0; st <= subSteps; st++) {
            const subAng = startA + (endA - startA) * (st / subSteps);
            const subHub = getTier14SwordHub(sw, subAng);
            const tipX = subHub.x + Math.cos(subAng) * reach;
            const tipY = subHub.y + Math.sin(subAng) * reach;
            if (distSqPointToSegment(p.x, p.y, subHub.x, subHub.y, tipX, tipY) <= hitR * hitR) {
              if (damagePlayer(CONFIG.TIER14_SWORD_DAMAGE, 'CHRONO AURA SLASH')) {
                sw.damageDealt = true;
              }
              break;
            }
          }
        }

        if (sw.stateTimer <= 0) {
          sw.state = 'SLASH_RECOVER';
          sw.stateTimer = 0.42;
        }
      } else if (sw.state === 'SLASH_RECOVER' || sw.state === 'THRUST_RETURN') {
        sw.stateTimer = Math.max(0, sw.stateTimer - swTimerDt);
        sw.auraProgress = Math.max(0, (sw.auraProgress || 0) - dt * 2.8);
        const home = getTier14SwordHomePose(boss, sw);
        sw.x += (home.x - sw.x) * Math.min(1, dt * 8.5 * swSpd);
        sw.y += (home.y - sw.y) * Math.min(1, dt * 8.5 * swSpd);
        let diff = home.angle - sw.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        sw.angle += diff * Math.min(1, dt * 9.5 * swSpd);
        if (sw.stateTimer <= 0 || Math.hypot(sw.x - home.x, sw.y - home.y) < 8) {
          sw.state = 'ORBIT';
          sw.auraProgress = 0;
          sw.x = home.x;
          sw.y = home.y;
          sw.angle = home.angle;
        }
      }
    }
  }

  function renderTier14Swords(boss) {
    if (!boss?.chronosSwords) return;
    if (boss?.tier14P3?.phase === 'EXECUTING') return;
    for (const sw of boss.chronosSwords) {
      if (sw.state === 'SHATTERED' || sw.state === 'THRUST_WRAP') continue;
      // Trail afterimages during dash & Phase 3 revival spin
      const trailTint = (sw.state === 'REVIVE_SPIN' && sw.role === 'HOUR') ? '#ff3864' : '#ffd54a';
      for (const tr of sw.trail) {
        drawTintedSprite(sw.path, tr.x, tr.y, sw.spec.size, sw.scale, tr.angle + Math.PI / 2, trailTint, tr.alpha * 0.65);
      }

      // Smooth Circular Yellow-Aura Crescent Wave Trail (mathematically concentric with sword pivot)
      if (sw.slashArcTrail && sw.slashArcTrail.length >= 2) {
        const cxPivot = Math.round(sw.anchorX);
        const cyPivot = Math.round(sw.anchorY);
        const ccw = (sw.slashDir || 1) < 0;
        ctx.save();
        for (let i = 1; i < sw.slashArcTrail.length; i++) {
          const prev = sw.slashArcTrail[i - 1];
          const cur = sw.slashArcTrail[i];
          const a = Math.max(0, Math.min(1, cur.alpha));
          const rOuter = Math.max(40, cur.reach - 15);
          const rInner = rOuter * 0.50;

          ctx.fillStyle = `rgba(255, 200, 36, ${(a * 0.34).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(cxPivot, cyPivot, rOuter + 6, prev.angle, cur.angle, ccw);
          ctx.arc(cxPivot, cyPivot, rInner * 0.90, cur.angle, prev.angle, !ccw);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = `rgba(255, 232, 95, ${(a * 0.62).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(cxPivot, cyPivot, rOuter, prev.angle, cur.angle, ccw);
          ctx.arc(cxPivot, cyPivot, rInner, cur.angle, prev.angle, !ccw);
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = `rgba(255, 255, 224, ${(a * 0.92).toFixed(2)})`;
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.arc(cxPivot, cyPivot, rOuter, prev.angle, cur.angle, ccw);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Clock-Hand Beam in Phase 3
      if (sw.handBeam) {
        const hb = sw.handBeam;
        const ex = hb.ox + Math.cos(hb.angle) * hb.length;
        const ey = hb.oy + Math.sin(hb.angle) * hb.length;
        ctx.save();
        if (hb.phase === 'WARN') {
          ctx.strokeStyle = 'rgba(255, 213, 74, 0.72)';
          ctx.lineWidth = 2;
          ctx.setLineDash([8, 7]);
          ctx.beginPath();
          ctx.moveTo(hb.ox, hb.oy);
          ctx.lineTo(ex, ey);
          ctx.stroke();
          ctx.setLineDash([]);
        } else {
          ctx.strokeStyle = 'rgba(56, 246, 255, 0.42)';
          ctx.lineWidth = 22;
          ctx.beginPath();
          ctx.moveTo(hb.ox, hb.oy);
          ctx.lineTo(ex, ey);
          ctx.stroke();
          ctx.strokeStyle = '#ffd54a';
          ctx.lineWidth = 10;
          ctx.stroke();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 3;
          ctx.stroke();
        }
        ctx.restore();
      }

      // Fleet-style Dash Corridor Warning
      if (sw.state === 'THRUST_WARN') {
        const blink = Math.floor((boss.age || 0) * 20) % 2 === 0;
        const lx = sw.x + Math.cos(sw.angle) * 1180;
        const ly = sw.y + Math.sin(sw.angle) * 1180;
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 213, 74, 0.22)';
        ctx.lineWidth = 32;
        ctx.beginPath();
        ctx.moveTo(sw.x, sw.y);
        ctx.lineTo(lx, ly);
        ctx.stroke();

        ctx.strokeStyle = blink ? '#ffe875' : '#ff9b3d';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([12, 8]);
        ctx.beginPath();
        ctx.moveTo(sw.x, sw.y);
        ctx.lineTo(lx, ly);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // Aura Slash Telegraph Sector during SLASH_CHARGE
      const hub = getTier14SwordHub(sw, sw.angle);
      if (sw.state === 'SLASH_CHARGE') {
        const totalCharge = sw.chargeDuration || 1.35;
        const chargeProg = Math.max(0, Math.min(1, 1 - sw.stateTimer / totalCharge));
        const rSector = sw.auraMaxReach || 290;
        const aMin = Math.min(sw.slashStartAngle, sw.slashEndAngle);
        const aMax = Math.max(sw.slashStartAngle, sw.slashEndAngle);
        const pulse = 0.5 + 0.5 * Math.sin((boss.age || 0) * 18);
        ctx.save();
        ctx.fillStyle = `rgba(255, 213, 74, ${(0.07 + pulse * 0.06 + chargeProg * 0.08).toFixed(2)})`;
        ctx.beginPath();
        ctx.moveTo(hub.x, hub.y);
        ctx.arc(hub.x, hub.y, rSector, aMin, aMax);
        ctx.closePath();
        ctx.fill();

        // Advancing golden charge fill arc sweeping along the sector edge
        ctx.strokeStyle = 'rgba(255, 240, 145, 0.85)';
        ctx.lineWidth = 3;
        const progAngle = sw.slashStartAngle + (sw.slashEndAngle - sw.slashStartAngle) * chargeProg;
        ctx.beginPath();
        ctx.arc(hub.x, hub.y, rSector - 3, Math.min(sw.slashStartAngle, progAngle), Math.max(sw.slashStartAngle, progAngle));
        ctx.stroke();

        ctx.strokeStyle = `rgba(255, 224, 90, ${(0.45 + pulse * 0.35).toFixed(2)})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.arc(hub.x, hub.y, rSector, aMin, aMax);
        ctx.stroke();
        ctx.setLineDash([]);

        // Bright ready glint star during final 0.28s before release
        if (sw.stateTimer <= 0.28) {
          const glintScale = 14 + Math.sin((boss.age || 0) * 32) * 5;
          ctx.translate(Math.round(hub.x), Math.round(hub.y));
          ctx.fillStyle = '#ffffff';
          for (let k = 0; k < 4; k++) {
            ctx.rotate(Math.PI / 2);
            ctx.beginPath();
            ctx.moveTo(-2.5, 0);
            ctx.lineTo(0, -glintScale);
            ctx.lineTo(2.5, 0);
            ctx.closePath();
            ctx.fill();
          }
        }
        ctx.restore();
      }

      // Glowing Yellow-Gold Energy Aura Extending Sword Blade Reach
      if (sw.auraProgress > 0.02) {
        const baseLen = sw.role === 'HOUR' ? 62 : 82;
        const reach = baseLen + ((sw.auraMaxReach || 290) - baseLen) * Math.min(1, sw.auraProgress);
        const bladeAlpha = Math.min(1, sw.auraProgress);
        ctx.save();
        ctx.translate(hub.x, hub.y);
        ctx.rotate(sw.angle);

        // Outer translucent golden energy blade
        ctx.fillStyle = `rgba(255, 195, 36, ${(bladeAlpha * 0.36).toFixed(2)})`;
        ctx.beginPath();
        ctx.moveTo(8, -14);
        ctx.lineTo(reach * 0.78, -10);
        ctx.lineTo(reach + 10, 0);
        ctx.lineTo(reach * 0.78, 10);
        ctx.lineTo(8, 14);
        ctx.closePath();
        ctx.fill();

        // Vivid mid yellow aura sword body
        ctx.fillStyle = `rgba(255, 232, 95, ${(bladeAlpha * 0.72).toFixed(2)})`;
        ctx.beginPath();
        ctx.moveTo(12, -8);
        ctx.lineTo(reach * 0.80, -6);
        ctx.lineTo(reach + 3, 0);
        ctx.lineTo(reach * 0.80, 6);
        ctx.lineTo(12, 8);
        ctx.closePath();
        ctx.fill();

        // Seething white-hot cutting core
        ctx.fillStyle = `rgba(255, 255, 235, ${(bladeAlpha * 0.92).toFixed(2)})`;
        ctx.beginPath();
        ctx.moveTo(14, -3);
        ctx.lineTo(reach * 0.84, -2.5);
        ctx.lineTo(reach, 0);
        ctx.lineTo(reach * 0.84, 2.5);
        ctx.lineTo(14, 3);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Glowing rune ring anchored behind the Sword's crossguard hub (15.5, 29.0)
      ctx.save();
      ctx.strokeStyle = sw.auraProgress > 0.1
        ? 'rgba(255, 232, 95, 0.88)'
        : (sw.state === 'THRUST_RETURN' || sw.state === 'SLASH_RECOVER' ? 'rgba(56, 246, 255, 0.65)' : 'rgba(255, 213, 74, 0.55)');
      ctx.lineWidth = sw.auraProgress > 0.1 ? 2.2 : 1.6;
      const rRing = (sw.auraProgress > 0.1 ? 20 : 15) + Math.sin((boss.age || 0) * 4 + sw.side) * 2.5;
      ctx.beginPath();
      ctx.arc(Math.round(hub.x), Math.round(hub.y), rRing, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = sw.role === 'HOUR' ? 'rgba(56, 246, 255, 0.75)' : 'rgba(255, 213, 74, 0.85)';
      ctx.beginPath();
      ctx.arc(Math.round(hub.x), Math.round(hub.y), 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      drawRotatedSprite(sw.path, sw.x, sw.y, sw.spec.size, sw.scale, sw.angle + Math.PI / 2, boss.hitFlash > 0);
    }
  }

  function initTier14Boss(boss) {
    boss.gearPhase = 0;
    boss.gearSpeed = 2.1;
    boss.gearsDetached = false;
    boss.p2EdgeFade = 0;
    boss.p2RewindNext = 'BULLET';
    boss.rewindJerkTimer = 0;
    boss.attackTimer = 1.1;
    boss.chronoPattern = 0;
    boss.zoneCooldown = 2.2;
    boss.zoneFlip = 0;
    boss.swordCooldown = 3.8;
    boss.nextSwordSide = -1;
    boss.nextSwordMode = 'SLASH';
    boss.timeStopCooldown = 999;
    boss.rewindCooldown = 7.2;
    boss.timelineSampleAcc = 0;
    boss.tier14P3 = null;
    boss.tier14P3Complete = false;
    initTier14Swords(boss);
  }

  function cloneChronoBulletSnapshot(eb) {
    return {
      ...eb,
      size: Array.isArray(eb.size) ? [...eb.size] : eb.size,
      sheetSize: Array.isArray(eb.sheetSize) ? [...eb.sheetSize] : eb.sheetSize,
      collision: eb.collision ? { ...eb.collision } : eb.collision
    };
  }

  function recordChronoTimelineSnapshot(dt) {
    const boss = state.boss;
    const p = state.player;
    if (!boss || boss.tier !== 14 || boss.entering || !p) return;
    if (boss.tier14P3 && boss.tier14P3.phase !== 'COMBAT') return;
    state.chronoTimelineClock += dt;
    boss.timelineSampleAcc = (boss.timelineSampleAcc || 0) + dt;
    if (state.chronoTimeline.length === 0 || boss.timelineSampleAcc >= 0.05) {
      boss.timelineSampleAcc = 0;
      state.chronoTimeline.push({
        t: state.chronoTimelineClock,
        player: { x: p.x, y: p.y },
        bullets: state.enemyBullets.map(cloneChronoBulletSnapshot)
      });
      const keepWindow = (CONFIG.TIER14_REWIND_SECONDS || 5.0) + 1.5;
      const minKeepTime = state.chronoTimelineClock - keepWindow;
      while (state.chronoTimeline.length > 2 && state.chronoTimeline[0].t < minKeepTime) {
        state.chronoTimeline.shift();
      }
    }
  }

  function getChronoSnapshotAt(secondsAgo = CONFIG.TIER14_REWIND_SECONDS || 5.0) {
    if (!state.chronoTimeline || state.chronoTimeline.length === 0) return null;
    const targetTime = state.chronoTimelineClock - secondsAgo;
    let best = state.chronoTimeline[0];
    let bestDiff = Math.abs(best.t - targetTime);
    for (let i = 1; i < state.chronoTimeline.length; i++) {
      const cand = state.chronoTimeline[i];
      const diff = Math.abs(cand.t - targetTime);
      if (diff <= bestDiff) {
        best = cand;
        bestDiff = diff;
      }
    }
    return best;
  }

  function startTier14TimeStop(boss) {
    if (!boss || boss.tier !== 14 || state.chronoTimeStop) return null;
    state.chronoRewind = null;
    state.chronoTimeStop = {
      phase: 'WARN',
      timer: 0.45,
      activeDuration: CONFIG.TIER14_TIME_STOP_DURATION,
      bossId: boss.id
    };
    state.floatingTexts.push({
      text: 'TIME STOP · 시간 정지!',
      x: CONFIG.CANVAS_WIDTH / 2,
      y: 215,
      color: '#38f6ff',
      timer: 1.5
    });
    return state.chronoTimeStop;
  }

  function plantChronoTimeStopArrows(boss) {
    const px = state.player ? state.player.x : 300;
    const py = state.player ? state.player.y : CONFIG.CANVAS_HEIGHT / 2;
    state.chronoArrows = [];
    const count = 6;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + (boss.age || 0) * 0.35;
      const dist = 195;
      const ax = Math.max(70, Math.min(820, px + Math.cos(ang) * dist));
      const ay = Math.max(90, Math.min(CONFIG.CANVAS_HEIGHT - 60, py + Math.sin(ang) * dist));
      const fireAngle = Math.atan2(py - ay, px - ax);
      state.chronoArrows.push({ x: ax, y: ay, angle: fireAngle, age: 0, speed: 445 });
    }
  }

  function releaseChronoTimeStopArrows() {
    for (const ar of state.chronoArrows) {
      spawnChronoBullet(ar.x, ar.y, Math.cos(ar.angle) * ar.speed, Math.sin(ar.angle) * ar.speed, 'arrow');
      spawnExplosion(ar.x, ar.y, '#ff3864', 7);
    }
    state.chronoArrows = [];
  }

  function updateChronosTimeStop(dt) {
    const ts = state.chronoTimeStop;
    if (!ts) return false;
    ts.timer -= dt;
    for (const ar of state.chronoArrows) ar.age += dt;
    if (ts.phase === 'WARN') {
      if (ts.timer <= 0) {
        ts.phase = 'ACTIVE';
        ts.timer = ts.activeDuration;
        if (state.boss) plantChronoTimeStopArrows(state.boss);
        triggerCameraShake(0.16, 4);
      }
      return false;
    }
    if (ts.phase === 'ACTIVE') {
      if (ts.timer <= 0) {
        state.chronoTimeStop = null;
        releaseChronoTimeStopArrows();
        state.floatingTexts.push({
          text: '시간이 다시 흐른다!',
          x: CONFIG.CANVAS_WIDTH / 2,
          y: 235,
          color: '#ffd54a',
          timer: 1.3
        });
        triggerCameraShake(0.22, 5.5);
        return false;
      }
      return true;
    }
    return false;
  }

  function startTier14BulletRewind(boss) {
    if (!boss || boss.tier !== 14 || state.chronoRewind) return null;
    state.chronoTimeStop = null;
    state.chronoArrows = [];
    const buffed = !!boss.tier14P3?.rewindBuffActive;
    state.chronoRewind = {
      mode: 'BULLET_REWIND',
      phase: 'WARN',
      timer: buffed ? 0.42 : 0.55,
      maxWarn: buffed ? 0.42 : 0.55,
      activeDuration: buffed ? 3.0 : (CONFIG.TIER14_REWIND_DURATION || 2.6),
      feedTimer: buffed ? 0.10 : 0.14,
      feedInterval: buffed ? 0.15 : 0.24,
      buffed,
      bossId: boss.id
    };
    state.floatingTexts.push({
      text: buffed ? '«« OVERCLOCK BULLET REWIND · 탄환 역행 강화!' : '«« BULLET REWIND · 탄환 역행!',
      x: CONFIG.CANVAS_WIDTH / 2,
      y: 238,
      color: '#ff3864',
      timer: 1.5
    });
    return state.chronoRewind;
  }

  function activateChronosBulletRewind(boss) {
    const buffed = !!state.chronoRewind?.buffed || !!boss?.tier14P3?.rewindBuffActive;
    const revMult = buffed ? 1.42 : 1.15;
    for (const eb of state.enemyBullets) {
      if (!eb.rewinding) {
        eb.vx = -eb.vx * revMult;
        eb.vy = -eb.vy * revMult;
        eb.angle = Math.atan2(eb.vy, eb.vx);
        eb.rewinding = true;
        eb.rewindFlash = buffed ? 0.58 : 0.45;
      }
    }
    const targetX = boss ? boss.x : 1020;
    const targetY = boss ? boss.y : CONFIG.CANVAS_HEIGHT / 2;
    const recallCount = buffed ? 12 : 8;
    const sample = state.chronoRewindBuffer.splice(0, Math.min(recallCount, state.chronoRewindBuffer.length));
    for (const rec of sample) {
      const ang = Math.atan2(targetY - rec.y, targetX - rec.x);
      const spd = buffed
        ? Math.max(330, Math.min(430, (rec.speed || 310) * 1.25))
        : Math.max(240, Math.min(360, rec.speed || 290));
      spawnChronoBullet(rec.x, rec.y, Math.cos(ang) * spd, Math.sin(ang) * spd, 'needle', {
        rewinding: true,
        rewindFlash: buffed ? 0.58 : 0.45
      });
    }
  }

  function startTier14Rewind(boss) {
    if (!boss || boss.tier !== 14 || state.chronoRewind) return null;
    state.chronoTimeStop = null;
    state.chronoArrows = [];
    const buffed = !!boss.tier14P3?.rewindBuffActive;
    const warnTime = buffed ? 0.56 : 0.78;
    const rewindSec = CONFIG.TIER14_REWIND_SECONDS || 5.0;
    state.chronoRewind = {
      mode: 'SNAP_5S',
      phase: 'WARN',
      timer: warnTime,
      maxWarn: warnTime,
      tap1Fired: false,
      buffed,
      rewindSeconds: rewindSec,
      bossId: boss.id
    };
    state.floatingTexts.push({
      text: buffed
        ? `«« OVERCLOCK SNAP · ${Math.round(rewindSec)}초 전 초강화 역행!`
        : `«« TIME SNAP · ${Math.round(rewindSec)}초 전으로 역행!`,
      x: CONFIG.CANVAS_WIDTH / 2,
      y: 238,
      color: '#ff4d84',
      timer: 1.45
    });
    return state.chronoRewind;
  }
  const startTier14SnapRewind = startTier14Rewind;

  function executeTier14RewindSnap(boss) {
    const p = state.player;
    const targetBoss = boss || state.boss;
    const rewindSec = state.chronoRewind?.rewindSeconds || CONFIG.TIER14_REWIND_SECONDS || 5.0;
    const buffed = !!state.chronoRewind?.buffed || !!targetBoss?.tier14P3?.rewindBuffActive;
    const snap = getChronoSnapshotAt(rewindSec);
    const fromX = p ? p.x : 220;
    const fromY = p ? p.y : CONFIG.CANVAS_HEIGHT / 2;

    // Crimson sparks where present-timeline bullets vanish
    let sparkCount = 0;
    for (const eb of state.enemyBullets) {
      if (sparkCount < 18) {
        spawnExplosion(eb.x, eb.y, '#ff3864', 3);
        sparkCount++;
      }
    }

    let toX = fromX;
    let toY = fromY;
    if (snap && p) {
      const pBounds = getRotatedBounds(p.x, p.y, p.spec, true, p.scale);
      const halfW = pBounds.width / 2;
      const halfH = pBounds.height / 2;
      const rightLimit = isPlayerSectorRestricted() ? CONFIG.PLAYER_MAX_RIGHT_X - (pBounds.right - p.x) : CONFIG.CANVAS_WIDTH - 24 - halfW;
      toX = Math.max(24 + halfW, Math.min(rightLimit, snap.player.x));
      toY = Math.max(54 + halfH, Math.min(CONFIG.CANVAS_HEIGHT - 16 - halfH, snap.player.y));
      p.x = toX;
      p.y = toY;
      p.prevX = toX;
      p.prevY = toY;
      p.invulnTimer = Math.max(p.invulnTimer, 0.45);
    }

    if (snap) {
      state.enemyBullets = snap.bullets.map(b => {
        const cloned = cloneChronoBulletSnapshot(b);
        if (buffed) {
          cloned.vx *= 1.14;
          cloned.vy *= 1.14;
          cloned.angle = Math.atan2(cloned.vy, cloned.vx);
        }
        cloned.rewindFlash = buffed ? 0.62 : 0.48;
        return cloned;
      });
    } else {
      for (const eb of state.enemyBullets) {
        eb.vx = -eb.vx * (buffed ? 1.14 : 1.0);
        eb.vy = -eb.vy * (buffed ? 1.14 : 1.0);
        eb.angle = Math.atan2(eb.vy, eb.vx);
        eb.rewindFlash = buffed ? 0.62 : 0.48;
      }
    }

    // Rewind scrolling background by exact configured seconds (5.0s)!
    const bgJump = CONFIG.BG_SCROLL_SPEED * rewindSec;
    state.bgScrollX = ((state.bgScrollX - bgJump) % CONFIG.BG_TOTAL_WIDTH + CONFIG.BG_TOTAL_WIDTH) % CONFIG.BG_TOTAL_WIDTH;

    if (targetBoss) {
      targetBoss.gearPhase = (targetBoss.gearPhase || 0) - 2.4;
      targetBoss.rewindJerkTimer = 0.62;
      spawnExplosion(targetBoss.x, targetBoss.y, '#ff3864', 24);
    }

    spawnExplosion(fromX, fromY, '#ff3864', 18);
    spawnExplosion(toX, toY, '#38f6ff', 20);
    spawnExplosion(toX, toY, '#ffd54a', 22);
    spawnExplosion(toX, toY, '#ffffff', 12);
    triggerCameraShake(0.28, 7.0);

    state.chronoRewindFx = {
      elapsed: 0,
      duration: 1.05,
      fromX,
      fromY,
      toX,
      toY,
      rewindSeconds: rewindSec,
      buffed
    };
    state.chronoRewind = null;
    return snap;
  }

  function updateChronosRewind(dt) {
    const rw = state.chronoRewind;
    if (!rw) return;
    rw.timer -= dt;
    if (rw.mode === 'BULLET_REWIND') {
      if (rw.phase === 'WARN') {
        if (rw.timer <= 0) {
          rw.phase = 'ACTIVE';
          rw.timer = rw.activeDuration || (CONFIG.TIER14_REWIND_DURATION || 2.6);
          activateChronosBulletRewind(state.boss);
          triggerCameraShake(0.18, 4.5);
        }
        return;
      }
      if (rw.phase === 'ACTIVE') {
        rw.feedTimer -= dt;
        if (rw.feedTimer <= 0 && state.chronoRewindBuffer.length > 0 && state.boss) {
          rw.feedTimer = rw.feedInterval || 0.24;
          const rec = state.chronoRewindBuffer.shift();
          if (rec) {
            const ang = Math.atan2(state.boss.y - rec.y, state.boss.x - rec.x);
            const recallSpd = rw.buffed ? 355 : 285;
            spawnChronoBullet(rec.x, rec.y, Math.cos(ang) * recallSpd, Math.sin(ang) * recallSpd, 'needle', {
              rewinding: true,
              rewindFlash: rw.buffed ? 0.56 : 0.42
            });
          }
        }
        if (rw.timer <= 0) {
          state.chronoRewind = null;
        }
      }
      return;
    }

    // mode === 'SNAP_5S'
    if (rw.phase === 'WARN') {
      if (!rw.tap1Fired && rw.timer <= Math.min(0.24, (rw.maxWarn || 0.78) * 0.35)) {
        rw.tap1Fired = true;
        const p = state.player;
        const snap = getChronoSnapshotAt(rw.rewindSeconds || CONFIG.TIER14_REWIND_SECONDS || 5.0);
        if (p) spawnExplosion(p.x, p.y, '#38f6ff', 6);
        if (snap) spawnExplosion(snap.player.x, snap.player.y, '#ff3864', 10);
      }
      if (rw.timer <= 0) {
        executeTier14RewindSnap(state.boss);
      }
    }
  }

  function updateChronoRewindFx(dt) {
    const fx = state.chronoRewindFx;
    if (!fx) return;
    fx.elapsed += dt;
    if (fx.elapsed >= fx.duration) {
      state.chronoRewindFx = null;
    }
  }

  function fireTier14BossPattern(boss) {
    const step = boss.chronoPattern++;
    const p3Mult = getTier14Phase3Multipliers(boss);
    const spdScale = p3Mult.bulletSpeedMult;
    const extra = p3Mult.extraBullets;
    const px = state.player ? state.player.x : 200;
    const py = state.player ? state.player.y : CONFIG.CANVAS_HEIGHT / 2;
    const muzzles = getWorldMuzzles(boss.x, boss.y, boss.spec, false, boss.scale);
    const mCore = muzzles[0] || { x: boss.x - 36, y: boss.y };
    const aim = Math.atan2(py - mCore.y, px - mCore.x);

    if (step % 3 === 0) {
      // 12-hour Clockwork Sniper Ring using Needle as basic bullet
      const count = (boss.phase2Triggered ? 12 : 10) + extra * 2;
      const phase = (boss.age || 0) * 0.55;
      for (let i = 0; i < count; i++) {
        const ang = phase + (i / count) * Math.PI * 2;
        const spd = 265 * spdScale;
        spawnChronoBullet(mCore.x, mCore.y, Math.cos(ang) * spd, Math.sin(ang) * spd, 'needle');
      }
    } else if (step % 3 === 1) {
      // High-velocity Aimed Sniper Needle Fan
      const count = (boss.phase2Triggered ? 5 : 3) + extra;
      const arcStep = Math.max(0.11, 0.16 - extra * 0.01);
      for (let i = 0; i < count; i++) {
        const off = (i - (count - 1) / 2) * arcStep;
        const ang = aim + off;
        const spd = 365 * spdScale;
        spawnChronoBullet(mCore.x, mCore.y, Math.cos(ang) * spd, Math.sin(ang) * spd, 'needle');
      }
    } else {
      // Staggered Time-Hitch Sniper Needle Volley
      const count = (boss.phase2Triggered ? 7 : 5) + extra;
      const arcStep = Math.max(0.13, 0.19 - extra * 0.01);
      for (let i = 0; i < count; i++) {
        const off = (i - (count - 1) / 2) * arcStep;
        const ang = aim + off;
        const spd = 255 * spdScale;
        spawnChronoBullet(mCore.x, mCore.y, Math.cos(ang) * spd, Math.sin(ang) * spd, 'needle', {
          hitchDelay: 0.42,
          hitchDuration: 0.28,
          postHitchSpeedMult: 1.55
        });
      }
    }

    // Orbiting swords fire crisp synchronized flank sniper needles
    if (boss.chronosSwords) {
      for (const sw of boss.chronosSwords) {
        if (sw.state !== 'ORBIT') continue;
        const tip = getTier13LocalRotatedPoint({ x: sw.x, y: sw.y, spec: sw.spec, scale: sw.scale, rotation: sw.angle + Math.PI / 2 }, 15.5, sw.role === 'HOUR' ? 10 : 2);
        const sAim = Math.atan2(py - tip.y, px - tip.x);
        const sSpd = 320 * spdScale;
        spawnChronoBullet(tip.x, tip.y, Math.cos(sAim) * sSpd, Math.sin(sAim) * sSpd, 'needle');
      }
    }
  }

  function enterTier14Phase2(boss) {
    if (!boss || boss.tier !== 14) return;
    boss.phase2Triggered = true;
    boss.phase2Active = true;
    boss.gearSpeed = -3.4;
    boss.p2EdgeFade = 0;
    boss.p2RewindNext = 'BULLET';
    boss.rewindCooldown = 2.4;
    spawnExplosion(boss.x, boss.y, '#ff3864', 28);
    spawnExplosion(boss.x, boss.y, '#ffd54a', 18);
    triggerCameraShake(0.32, 6);
    state.floatingTexts.push({
      text: 'PHASE 2 · CRIMSON REWIND (탄환 & 시간 역행)',
      x: CONFIG.CANVAS_WIDTH / 2,
      y: 240,
      color: '#ff4872',
      timer: 2.3
    });
  }

  function spawnChronoEchoBomb(x, y) {
    if (state.chronoEchoBombs.length >= 4) state.chronoEchoBombs.shift();
    state.chronoEchoBombs.push({
      x,
      y,
      age: 0,
      fuse: 1.35,
      radius: 48,
      damage: 1
    });
  }

  function updateChronoEchoBombs(dt) {
    const p = state.player;
    const stopped = state.chronoTimeStop?.phase === 'ACTIVE';
    for (let i = state.chronoEchoBombs.length - 1; i >= 0; i--) {
      const eb = state.chronoEchoBombs[i];
      if (!stopped) {
        eb.age += dt;
        eb.fuse -= dt;
      }
      if (eb.fuse <= 0) {
        spawnExplosion(eb.x, eb.y, '#ff3864', 18);
        spawnExplosion(eb.x, eb.y, '#ffd54a', 8);
        if (p && p.hp > 0 && Math.hypot(p.x - eb.x, p.y - eb.y) <= eb.radius + p.hitboxRadius) {
          damagePlayer(eb.damage || 1, 'PAST ECHO');
        }
        state.chronoEchoBombs.splice(i, 1);
      }
    }
  }

  function renderChronoEchoBombs() {
    for (const eb of state.chronoEchoBombs) {
      const urg = eb.fuse < 0.35;
      ctx.save();
      ctx.fillStyle = urg ? 'rgba(255, 56, 100, 0.24)' : 'rgba(255, 213, 74, 0.12)';
      ctx.beginPath();
      ctx.arc(Math.round(eb.x), Math.round(eb.y), eb.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = urg ? '#ff3864' : 'rgba(255, 213, 74, 0.72)';
      ctx.lineWidth = urg ? 2.5 : 1.5;
      ctx.stroke();

      const drawn = drawSpriteSheetFrame('effects/Chronos_Time/Echo_Afterimage_Bomb_Sheet.png', eb.age * 10, 16, 16, eb.x, eb.y, CONFIG.SHIP_SCALE, 0, 0.95);
      if (!drawn) {
        ctx.fillStyle = '#ffd54a';
        ctx.fillRect(Math.round(eb.x - 8), Math.round(eb.y - 8), 16, 16);
      }
      ctx.fillStyle = urg ? '#ff8fa8' : '#ffd54a';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(eb.fuse.toFixed(1), Math.round(eb.x), Math.round(eb.y - eb.radius - 6));
      ctx.restore();
    }
  }

  function renderChronoArrows() {
    for (const ar of state.chronoArrows) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 56, 100, 0.52)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(ar.x, ar.y);
      ctx.lineTo(ar.x + Math.cos(ar.angle) * 280, ar.y + Math.sin(ar.angle) * 280);
      ctx.stroke();
      ctx.setLineDash([]);
      const drawn = drawSpriteSheetFrame('effects/Chronos_Time/Time_Stop_Arrow_Sheet.png', ar.age * 12, 15, 9, ar.x, ar.y, CONFIG.BULLET_SCALE, ar.angle, 0.96);
      if (!drawn) {
        ctx.translate(Math.round(ar.x), Math.round(ar.y));
        ctx.rotate(ar.angle);
        ctx.fillStyle = '#38f6ff';
        ctx.fillRect(-12, -4, 24, 8);
      }
      ctx.restore();
    }
  }

  function renderChronoRewindGhost() {
    const boss = state.boss;
    const p = state.player;
    if (!boss || boss.tier !== 14 || !boss.phase2Triggered || !p) return;
    const rewindSec = CONFIG.TIER14_REWIND_SECONDS || 5.0;
    const snap = getChronoSnapshotAt(rewindSec);
    if (!snap) return;

    const rw = state.chronoRewind;
    const gx = Math.round(snap.player.x);
    const gy = Math.round(snap.player.y);
    const isSnapWarn = rw?.mode === 'SNAP_5S' && rw.phase === 'WARN';
    const warnProg = isSnapWarn ? Math.max(0, Math.min(1, 1 - rw.timer / (rw.maxWarn || 0.78))) : 0;
    const ghostAlpha = isSnapWarn ? (0.48 + warnProg * 0.36) : 0.20;

    ctx.save();
    // Tether line & flowing chevrons during active 5.0s snap warning
    if (isSnapWarn && Math.hypot(p.x - gx, p.y - gy) > 12) {
      ctx.strokeStyle = `rgba(56, 246, 255, ${(0.35 + warnProg * 0.45).toFixed(2)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(gx, gy);
      ctx.stroke();

      ctx.strokeStyle = `rgba(255, 56, 100, ${(0.55 + warnProg * 0.40).toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 7]);
      ctx.stroke();
      ctx.setLineDash([]);

      for (let s = 1; s <= 3; s++) {
        const u = ((s / 4) + warnProg * 0.5) % 1;
        const cx = p.x + (gx - p.x) * u;
        const cy = p.y + (gy - p.y) * u;
        const ang = Math.atan2(gy - p.y, gx - p.x);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ang);
        ctx.strokeStyle = '#ffd54a';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-4, -5);
        ctx.lineTo(4, 0);
        ctx.lineTo(-4, 5);
        ctx.stroke();
        ctx.restore();
      }
    }

    drawTintedSprite(p.path, gx, gy, p.spec.size, p.scale, Math.PI / 2, isSnapWarn ? '#ff3864' : '#ff7092', ghostAlpha);

    // Anchor reticle + Holographic 12-hour lock dial during SNAP_5S WARN
    const r = isSnapWarn ? (42 - warnProg * 14) : 21;
    if (isSnapWarn) {
      const holoR = r + 14;
      ctx.strokeStyle = `rgba(56, 246, 255, ${(0.45 + warnProg * 0.45).toFixed(2)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(gx, gy, holoR, 0, Math.PI * 2);
      ctx.stroke();
      for (let t = 0; t < 12; t++) {
        const a = -warnProg * 1.4 + (t / 12) * Math.PI * 2;
        const rIn = t % 3 === 0 ? holoR - 8 : holoR - 4;
        ctx.beginPath();
        ctx.moveTo(gx + Math.cos(a) * rIn, gy + Math.sin(a) * rIn);
        ctx.lineTo(gx + Math.cos(a) * holoR, gy + Math.sin(a) * holoR);
        ctx.stroke();
      }
      // Counterclockwise sweeping lock hand
      const handAng = -Math.PI / 2 - warnProg * Math.PI * 2;
      ctx.strokeStyle = '#ffd54a';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + Math.cos(handAng) * (holoR - 5), gy + Math.sin(handAng) * (holoR - 5));
      ctx.stroke();
    }

    ctx.strokeStyle = isSnapWarn ? '#ff3864' : 'rgba(255, 72, 114, 0.55)';
    ctx.lineWidth = isSnapWarn ? 2.4 : 1.3;
    ctx.beginPath();
    ctx.arc(gx, gy, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = isSnapWarn ? '#ffd54a' : 'rgba(255, 156, 180, 0.72)';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`-${rewindSec.toFixed(1)}s`, gx, gy - r - (isSnapWarn ? 18 : 6));
    ctx.restore();
  }

  function renderChronosScreenEffect() {
    const ts = state.chronoTimeStop;
    const rw = state.chronoRewind;
    const fx = state.chronoRewindFx;
    const rewindSec = rw?.rewindSeconds ?? fx?.rewindSeconds ?? CONFIG.TIER14_REWIND_SECONDS ?? 5.0;
    const secLabel = `-${rewindSec.toFixed(1)}s`;
    const W = CONFIG.CANVAS_WIDTH, H = CONFIG.CANVAS_HEIGHT;
    if (ts) {
      ctx.save();
      const alpha = ts.phase === 'WARN' ? 0.14 : 0.28;
      ctx.fillStyle = `rgba(18, 28, 48, ${alpha})`;
      ctx.fillRect(0, 50, W, H - 50);
      ctx.strokeStyle = 'rgba(56, 246, 255, 0.72)';
      ctx.lineWidth = 4;
      ctx.strokeRect(4, 52, W - 8, H - 56);
      ctx.fillStyle = '#c8f8ff';
      ctx.font = 'bold 16px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(ts.phase === 'ACTIVE' ? `TIME STOPPED · ${ts.timer.toFixed(1)}s` : 'CHRONO STOP...', W / 2, H - 22);
      ctx.restore();
    } else if (rw?.mode === 'BULLET_REWIND') {
      ctx.save();
      ctx.fillStyle = rw.phase === 'ACTIVE' ? 'rgba(42, 8, 24, 0.18)' : 'rgba(42, 8, 24, 0.10)';
      ctx.fillRect(0, 50, W, H - 50);
      ctx.fillStyle = 'rgba(255, 56, 100, 0.08)';
      for (let y = 54; y < H; y += 18) ctx.fillRect(0, y, W, 2);
      ctx.strokeStyle = 'rgba(255, 56, 100, 0.65)';
      ctx.lineWidth = 3;
      ctx.strokeRect(4, 52, W - 8, H - 56);
      ctx.fillStyle = '#ff9cb4';
      ctx.font = 'bold 15px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(rw.phase === 'ACTIVE' ? `<< BULLET REWIND · ${rw.timer.toFixed(1)}s` : '<< PREPARING BULLET REWIND...', W / 2, H - 22);
      ctx.restore();
    } else if (rw?.mode === 'SNAP_5S') {
      const prog = Math.max(0, Math.min(1, 1 - rw.timer / (rw.maxWarn || 0.78)));
      ctx.save();
      ctx.fillStyle = `rgba(22, 6, 28, ${(0.08 + prog * 0.14).toFixed(2)})`;
      ctx.fillRect(0, 50, W, H - 50);

      // Dedicated Film-Strip Sprocket Borders sliding backward along top & bottom edges
      ctx.fillStyle = `rgba(255, 48, 92, ${(0.28 + prog * 0.40).toFixed(2)})`;
      ctx.fillRect(0, 50, W, 12);
      ctx.fillRect(0, H - 14, W, 14);
      const sprocketOffset = Math.round(prog * 140) % 28;
      ctx.fillStyle = '#080e1c';
      for (let sx = -sprocketOffset; sx < W; sx += 28) {
        ctx.fillRect(sx, 53, 14, 6);
        ctx.fillRect(sx, H - 11, 14, 7);
      }

      ctx.strokeStyle = `rgba(56, 246, 255, ${(0.35 + prog * 0.55).toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.strokeRect(3, 62, W - 6, H - 76);

      ctx.fillStyle = rw.tap1Fired ? '#ffd54a' : '#7bfaff';
      ctx.font = 'bold 15px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(rw.tap1Fired ? `<< ${secLabel} TIME SNAP READY <<` : `<< LOCKING ${secLabel} TIMELINE <<`, W / 2, H - 24);
      ctx.restore();
    }

    // Dedicated "-5.0s" Instant Time Snap Burst FX: Time-Cut Sweep Line + Shattered Clock Hologram + Double-Tap Ripple
    if (fx) {
      const u = Math.max(0, Math.min(1, fx.elapsed / fx.duration));
      const fade = 1 - u;
      const p = state.player;
      ctx.save();

      // 1. Chromatic cyan/crimson flash & shifted tear scanlines
      ctx.fillStyle = `rgba(255, 32, 74, ${(Math.max(0, 0.22 - u * 0.34)).toFixed(2)})`;
      ctx.fillRect(0, 50, W, H - 50);
      ctx.fillStyle = `rgba(56, 246, 255, ${(Math.max(0, 0.14 - u * 0.26)).toFixed(2)})`;
      ctx.fillRect(0, 50, W, H - 50);
      ctx.fillStyle = `rgba(255, 86, 128, ${(fade * 0.24).toFixed(2)})`;
      for (let y = 58; y < H; y += 20) {
        const barShift = ((y * 17) % 54) - 27;
        ctx.fillRect(barShift, y, W, 2);
      }

      // 2. Razor-bright vertical Time-Cut Sweep Line slicing right -> left across screen
      const cutX = Math.round(W * (1 - u * 1.35));
      if (cutX >= -60 && cutX <= W + 60) {
        ctx.fillStyle = `rgba(56, 246, 255, ${(fade * 0.22).toFixed(2)})`;
        ctx.fillRect(cutX, 50, 54, H - 50);
        ctx.fillStyle = `rgba(255, 56, 100, ${(fade * 0.35).toFixed(2)})`;
        ctx.fillRect(cutX - 6, 50, 12, H - 50);
        ctx.fillStyle = `rgba(255, 255, 255, ${(fade * 0.92).toFixed(2)})`;
        ctx.fillRect(cutX - 1, 50, 3, H - 50);
      }

      // 3. Player warp-chain afterimages from present -> 5.0s past
      if (p) {
        for (let i = 0; i < 6; i++) {
          const tPos = i / 5;
          const ax = fx.fromX + (fx.toX - fx.fromX) * tPos;
          const ay = fx.fromY + (fx.toY - fx.fromY) * tPos;
          const chainAlpha = fade * (0.20 + tPos * 0.45);
          drawTintedSprite(p.path, ax, ay, p.spec.size, p.scale, Math.PI / 2, i % 2 === 0 ? '#38f6ff' : '#ff3864', chainAlpha);
        }
      }

      // 4. Expanding holographic clock lock ring at rewind destination
      const destR = 28 + u * 175;
      ctx.strokeStyle = `rgba(56, 246, 255, ${(fade * 0.88).toFixed(2)})`;
      ctx.lineWidth = Math.max(1.5, 4.5 * fade);
      ctx.beginPath();
      ctx.arc(Math.round(fx.toX), Math.round(fx.toY), destR, 0, Math.PI * 2);
      ctx.stroke();

      // 5. Expanding 12-Hour Hologram Clock Dial & Double-Tap Animated Ripple Emblem ("‹ ‹ ‹ / -5.0s")
      const ex = Math.round(W * 0.42);
      const ey = Math.round(H * 0.50);
      const dialR = 66 + u * 185;
      const ripple2 = 34 + Math.max(0, u - 0.07) * 195;
      const haloGrad = makeSafeRadialGradient(ex, ey, 16, ex, ey, dialR, [
        [0, `rgba(255, 36, 74, ${(fade * 0.34).toFixed(2)})`],
        [0.58, `rgba(56, 246, 255, ${(fade * 0.14).toFixed(2)})`],
        [1, 'rgba(120, 0, 30, 0)']
      ]);
      ctx.fillStyle = haloGrad || `rgba(255, 36, 74, ${(fade * 0.22).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(ex, ey, dialR, 0, Math.PI * 2);
      ctx.fill();

      // 12-hour holographic bezel & counterclockwise spinning clock hands
      ctx.strokeStyle = `rgba(56, 246, 255, ${(fade * 0.72).toFixed(2)})`;
      ctx.lineWidth = Math.max(1.2, 2.5 * fade);
      ctx.beginPath();
      ctx.arc(ex, ey, dialR * 0.86, 0, Math.PI * 2);
      ctx.stroke();
      for (let h = 0; h < 12; h++) {
        const ha = -u * 1.8 + (h / 12) * Math.PI * 2;
        const tickIn = dialR * (h % 3 === 0 ? 0.72 : 0.80);
        ctx.beginPath();
        ctx.moveTo(ex + Math.cos(ha) * tickIn, ey + Math.sin(ha) * tickIn);
        ctx.lineTo(ex + Math.cos(ha) * (dialR * 0.86), ey + Math.sin(ha) * (dialR * 0.86));
        ctx.stroke();
      }
      const revHand = -Math.PI / 2 - u * Math.PI * 4.5;
      ctx.strokeStyle = `rgba(255, 213, 74, ${(fade * 0.82).toFixed(2)})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(ex, ey);
      ctx.lineTo(ex + Math.cos(revHand) * (dialR * 0.68), ey + Math.sin(revHand) * (dialR * 0.68));
      ctx.stroke();

      ctx.strokeStyle = `rgba(255, 72, 114, ${(fade * 0.88).toFixed(2)})`;
      ctx.lineWidth = Math.max(1.5, 4.2 * fade);
      ctx.beginPath();
      ctx.arc(ex, ey, dialR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = `rgba(255, 213, 74, ${(fade * 0.76).toFixed(2)})`;
      ctx.lineWidth = Math.max(1, 2.5 * fade);
      ctx.beginPath();
      ctx.arc(ex, ey, ripple2, 0, Math.PI * 2);
      ctx.stroke();

      // Triple cascading YouTube left-pointing rewind chevrons centered cleanly above "-5.0s"
      for (let cIdx = 0; cIdx < 3; cIdx++) {
        const chevPhase = (u * 2.6 + cIdx * 0.28) % 1;
        const chevAlpha = fade * (0.48 + 0.52 * Math.sin(chevPhase * Math.PI));
        const cx = ex - 22 + cIdx * 22 - u * 10;
        ctx.strokeStyle = cIdx === 0 ? `rgba(255, 255, 255, ${chevAlpha.toFixed(2)})` : `rgba(56, 246, 255, ${chevAlpha.toFixed(2)})`;
        ctx.lineWidth = 4.5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(cx + 8, ey - 36);
        ctx.lineTo(cx - 5, ey - 23);
        ctx.lineTo(cx + 8, ey - 10);
        ctx.stroke();
      }

      ctx.fillStyle = `rgba(255, 244, 248, ${fade.toFixed(2)})`;
      ctx.font = 'bold 26px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(secLabel, ex, ey + 18);
      ctx.fillStyle = `rgba(255, 213, 74, ${fade.toFixed(2)})`;
      ctx.font = 'bold 12px monospace';
      ctx.fillText(fx.buffed ? 'OVERCLOCK TIME SNAP' : 'TIME SNAP REWIND', ex, ey + 40);
      ctx.restore();
    }

    if (state.boss?.tier === 14 && state.boss.tier14P3?.phase === 'COMBAT' && !state.chronosExecution) {
      renderTier14Phase3EdgeUrgency(state.boss);
    }
  }

  function renderTier14Phase3EdgeUrgency(boss) {
    const p3 = boss?.tier14P3;
    if (!boss || boss.tier !== 14 || !p3 || p3.phase !== 'COMBAT' || state.chronosExecution) return;
    const W = CONFIG.CANVAS_WIDTH, H = CONFIG.CANVAS_HEIGHT;
    const hours = Math.max(0, Math.min(12, p3.clockHours || 0));
    const u = hours / 12;
    const fadeIn = Math.max(0.22, Math.min(1, hours / 0.65));
    const elapsed = p3.elapsed || 0;

    // Color escalates smoothly from warm amber gold -> crimson -> dread midnight crimson-violet
    let r = 255, g = 196, b = 64;
    if (hours >= 9) {
      const k = Math.min(1, (hours - 9) / 3);
      r = Math.round(255 - k * 25);
      g = Math.round(48 - k * 14);
      b = Math.round(86 + k * 74);
    } else if (hours >= 6) {
      const k = Math.min(1, (hours - 6) / 3);
      r = 255;
      g = Math.round(112 - k * 64);
      b = Math.round(58 + k * 28);
    } else if (hours >= 3) {
      const k = Math.min(1, (hours - 3) / 3);
      r = 255;
      g = Math.round(196 - k * 84);
      b = Math.round(64 - k * 6);
    }
    const rgb = `${r}, ${g}, ${b}`;

    // Accelerating double-peak heartbeat clock pulse as 12:00 approaches
    const freq = 1.05 + u * 2.95;
    const beatPhase = (elapsed * freq) % 1;
    const heartbeat = Math.max(
      Math.exp(-Math.pow((beatPhase - 0.14) * 9, 2)),
      0.70 * Math.exp(-Math.pow((beatPhase - 0.36) * 10, 2))
    );
    const tickBoost = p3.hourPulseTimer > 0 ? Math.min(1, p3.hourPulseTimer / 1.35) * 0.45 : 0;

    ctx.save();
    // Clip strictly below top HUD bar while leaving generous overscan on edges for camera shake
    ctx.beginPath();
    ctx.rect(-24, 50, W + 48, H - 26);
    ctx.clip();

    // 1. Creeping Perimeter Vignette (top below HUD, bottom, left, right)
    const depth = Math.round(20 + u * 68);
    const edgeAlpha = Math.min(0.46, (0.045 + u * 0.28 + heartbeat * (0.03 + u * 0.14) + tickBoost * 0.22) * fadeIn);
    const edgeCol = `rgba(${rgb}, ${edgeAlpha.toFixed(2)})`;
    const edgeZero = `rgba(${rgb}, 0)`;
    const edgeFallback = `rgba(${rgb}, ${(edgeAlpha * 0.4).toFixed(2)})`;
    for (const [x0, y0, x1, y1, rx, ry, rw, rh] of [
      [0, 50, 0, 50 + depth, -20, 50, W + 40, depth],
      [0, H, 0, H - depth, -20, H - depth, W + 40, depth + 20],
      [0, 0, depth, 0, -20, 50, depth + 20, H - 30],
      [W, 0, W - depth, 0, W - depth, 50, depth + 20, H - 30]
    ]) {
      ctx.fillStyle = makeSafeLinearGradient(x0, y0, x1, y1, [[0, edgeCol], [1, edgeZero]]) || edgeFallback;
      ctx.fillRect(rx, ry, rw, rh);
    }

    // 2. Pulsing Double Perimeter Line + Running Ticking Marks along Top/Bottom Arena Edges
    const borderAlpha = Math.min(0.86, (0.14 + u * 0.44 + heartbeat * 0.22 + tickBoost * 0.25) * fadeIn);
    ctx.strokeStyle = `rgba(${rgb}, ${borderAlpha.toFixed(2)})`;
    ctx.lineWidth = 1.6 + u * 2.2 + heartbeat * 1.1;
    ctx.strokeRect(2, 52, W - 4, H - 54);

    if (hours >= 1.5) {
      const tickShift = Math.round((elapsed * (28 + u * 96)) % 44);
      ctx.fillStyle = `rgba(255, 224, 130, ${(borderAlpha * 0.68).toFixed(2)})`;
      for (let tx = -tickShift; tx < W; tx += 44) {
        ctx.fillRect(tx, 52, 10, 3);
        ctx.fillRect(W - tx - 10, H - 5, 10, 3);
      }
      for (let ty = 64 + (tickShift % 44); ty < H - 10; ty += 44) {
        ctx.fillRect(2, ty, 3, 10);
        ctx.fillRect(W - 5, H - ty + 40, 3, 10);
      }
    }

    // 3. Corner Clockwork Gear-Arcs tucked into the 4 corners (grow & spin faster with each passing hour)
    const cornerAlpha = Math.min(0.68, (0.12 + u * 0.44 + heartbeat * 0.14) * fadeIn);
    const corners = [
      { x: 0, y: 50, a0: 0, a1: Math.PI / 2, dir: 1 },
      { x: W, y: 50, a0: Math.PI / 2, a1: Math.PI, dir: -1 },
      { x: W, y: H, a0: Math.PI, a1: Math.PI * 1.5, dir: 1 },
      { x: 0, y: H, a0: Math.PI * 1.5, a1: Math.PI * 2, dir: -1 }
    ];
    for (let c = 0; c < corners.length; c++) {
      const cn = corners[c];
      const rIn = 42 + u * 34;
      const rOut = 64 + u * 46;
      ctx.save();
      ctx.strokeStyle = `rgba(${rgb}, ${cornerAlpha.toFixed(2)})`;
      ctx.lineWidth = 2.0 + u * 1.4;
      ctx.beginPath();
      ctx.arc(cn.x, cn.y, rIn, cn.a0, cn.a1);
      ctx.stroke();

      ctx.strokeStyle = `rgba(255, 224, 138, ${(cornerAlpha * 0.72).toFixed(2)})`;
      ctx.lineWidth = 1.4;
      ctx.setLineDash([7, 7]);
      ctx.beginPath();
      ctx.arc(cn.x, cn.y, rOut, cn.a0, cn.a1);
      ctx.stroke();
      ctx.setLineDash([]);

      // Moving notch ticks riding inside each corner quarter-dial
      const notchPhase = (elapsed * (0.4 + u * 1.4) * cn.dir);
      for (let n = 0; n < 5; n++) {
        const na = cn.a0 + (((n / 5 + notchPhase) % 1 + 1) % 1) * (Math.PI / 2);
        ctx.strokeStyle = n % 2 === 0 ? `rgba(255, 240, 185, ${cornerAlpha.toFixed(2)})` : `rgba(${rgb}, ${cornerAlpha.toFixed(2)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cn.x + Math.cos(na) * (rIn - 5), cn.y + Math.sin(na) * (rIn - 5));
        ctx.lineTo(cn.x + Math.cos(na) * (rIn + 7), cn.y + Math.sin(na) * (rIn + 7));
        ctx.stroke();
      }
      ctx.restore();
    }

    // 4. High-Urgency Border Chrono-Lightning Bolts along arena perimeter (Hours 6+)
    if (hours >= 6) {
      const boltCount = hours >= 11 ? 6 : (hours >= 9 ? 4 : 2);
      const stepSeed = Math.floor(elapsed * (11 + u * 15));
      for (let bi = 0; bi < boltCount; bi++) {
        const edge = (bi + stepSeed) % 4;
        const n0 = Math.abs(Math.sin((bi + 1) * 19.3 + stepSeed * 7.1));
        const len = 110 + u * 155;
        ctx.beginPath();
        if (edge === 0) {
          const sx = 80 + n0 * (W - 300);
          ctx.moveTo(sx, 53);
          for (let s = 1; s <= 6; s++) {
            const jx = sx + (len / 6) * s;
            const jy = 55 + Math.abs(Math.sin(stepSeed * 3.7 + bi * 11 + s * 5.3)) * (14 + u * 16);
            ctx.lineTo(jx, jy);
          }
        } else if (edge === 1) {
          const sx = 80 + n0 * (W - 300);
          ctx.moveTo(sx, H - 3);
          for (let s = 1; s <= 6; s++) {
            const jx = sx + (len / 6) * s;
            const jy = H - 5 - Math.abs(Math.sin(stepSeed * 4.1 + bi * 13 + s * 6.1)) * (14 + u * 16);
            ctx.lineTo(jx, jy);
          }
        } else if (edge === 2) {
          const sy = 90 + n0 * (H - 280);
          ctx.moveTo(3, sy);
          for (let s = 1; s <= 6; s++) {
            const jx = 5 + Math.abs(Math.sin(stepSeed * 5.3 + bi * 7 + s * 4.9)) * (14 + u * 16);
            const jy = sy + (len / 6) * s;
            ctx.lineTo(jx, jy);
          }
        } else {
          const sy = 90 + n0 * (H - 280);
          ctx.moveTo(W - 3, sy);
          for (let s = 1; s <= 6; s++) {
            const jx = W - 5 - Math.abs(Math.sin(stepSeed * 6.1 + bi * 9 + s * 3.7)) * (14 + u * 16);
            const jy = sy + (len / 6) * s;
            ctx.lineTo(jx, jy);
          }
        }
        ctx.strokeStyle = hours >= 11 ? 'rgba(255, 240, 246, 0.88)' : `rgba(255, 92, 136, ${(0.55 + u * 0.35).toFixed(2)})`;
        ctx.lineWidth = hours >= 11 ? 2.4 : 1.8;
        ctx.stroke();
      }
    }

    // 5. Final Hour (11:00 -> 12:00) Midnight Imminent Corner Chevrons & XII Alert Ticks
    if (hours >= 11) {
      const strobe = 0.55 + 0.45 * Math.sin(elapsed * 16);
      ctx.strokeStyle = `rgba(255, 56, 100, ${strobe.toFixed(2)})`;
      ctx.lineWidth = 3.2;
      ctx.strokeRect(6, 56, W - 12, H - 62);
      ctx.fillStyle = `rgba(255, 213, 74, ${(0.65 + 0.35 * strobe).toFixed(2)})`;
      ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'left';
      ctx.fillText('! XII', 14, 74);
      ctx.fillText('! XII', 14, H - 14);
      ctx.textAlign = 'right';
      ctx.fillText('XII !', W - 14, 74);
      ctx.fillText('XII !', W - 14, H - 14);
    }

    ctx.restore();
  }

  function pushChronoAnnouncement(text, color, timer = 2.2) {
    state.floatingTexts = state.floatingTexts.filter(ft => !ft.isChronoAnnouncement);
    state.floatingTexts.push({
      text,
      x: CONFIG.CANVAS_WIDTH / 2,
      y: 226,
      color,
      timer,
      stationary: true,
      isChronoAnnouncement: true
    });
  }

  function enterTier14Phase3(boss) {
    if (!boss || boss.tier !== 14 || boss.tier14P3) return false;
    clearAllCombatHazards();
    state.supplies = [];
    state.meteorSpawnTimer = 1e6;

    const reviveHp = Math.round((BOSS_HP_TABLE[14] || 11500) * (CONFIG.TIER14_P3_REVIVE_HP_MULT || 1.2));
    boss.maxHp = reviveHp;
    boss.hp = 1;
    boss.entering = false;
    boss.exemptFromRightThird = false;
    boss.phase2Triggered = true;
    boss.phase2Active = true;
    boss.gearsDetached = false;
    boss.p2EdgeFade = 0;
    boss.rewindJerkTimer = 0;
    boss.attackTimer = 1.0;
    boss.zoneCooldown = 2.0;
    boss.swordCooldown = 2.8;
    boss.rewindCooldown = 4.6;
    if (!boss.chronosSwords || boss.chronosSwords.length === 0) initTier14Swords(boss);

    boss.tier14P3 = {
      phase: 'REVIVING', // 'REVIVING' | 'COMBAT' | 'EXECUTING'
      reviveElapsed: 0,
      reviveDuration: CONFIG.TIER14_P3_REVIVE_DURATION || 2.4,
      elapsed: 0,
      secondsPerHour: CONFIG.TIER14_P3_SECONDS_PER_HOUR || 7.0,
      clockHours: 0,
      lastHourTriggered: 0,
      normalBuffStacks: 0,
      zoneDoubleActive: false,
      rewindBuffActive: false,
      arenaWarpActive: false,
      hourAngle: -Math.PI / 2,
      minuteAngle: -Math.PI / 2,
      hourPulseTimer: 0,
      hourPulseColor: '#ffd54a',
      hourPulseRoman: '',
      warpAppear: 0,
      auraParticleAcc: 0,
      lastMilestoneHour: 0,
      lastMilestoneText: '',
      milestoneBannerTimer: 0
    };

    for (const sw of boss.chronosSwords) {
      sw.state = 'REVIVE_SPIN';
      sw.reviveAngle = sw.role === 'MINUTE' ? -Math.PI / 2 : Math.PI / 2;
      sw.handBeam = null;
      sw.trail = [];
      sw.slashArcTrail = [];
      sw.auraProgress = 0.75;
    }

    playChronosBellSound('REVIVE');
    spawnExplosion(boss.x, boss.y, '#ffd54a', 32);
    spawnExplosion(boss.x, boss.y, '#ff3864', 28);
    triggerCameraShake(0.38, 7.5);
    pushChronoAnnouncement('PHASE 3 · 시침과 분침이 크로노스를 부활시킨다!', '#ffd54a', 2.4);
    updateHudBadges();
    return true;
  }

  function updateTier14Phase3Revival(boss, dt) {
    const p3 = boss?.tier14P3;
    if (!p3 || p3.phase !== 'REVIVING') return;
    p3.reviveElapsed += dt;
    const u = Math.min(1, p3.reviveElapsed / Math.max(0.01, p3.reviveDuration));
    const ease = u * u * (3 - 2 * u);

    boss.x += (boss.homeX - boss.x) * Math.min(1, dt * 4.5);
    boss.y += (boss.homeY - boss.y) * Math.min(1, dt * 4.5);
    enforceRightThirdBound(boss);

    boss.hp = Math.max(1, Math.round(boss.maxHp * ease));
    boss.gearPhase = (boss.gearPhase || 0) - (10 + u * 16) * dt;
    p3.minuteAngle -= 16 * dt;
    p3.hourAngle -= 9 * dt;

    updateTier14Swords(boss, dt);

    if (p3.reviveElapsed >= p3.reviveDuration) {
      p3.phase = 'COMBAT';
      boss.hp = boss.maxHp;
      p3.hourAngle = -Math.PI / 2;
      p3.minuteAngle = -Math.PI / 2;
      for (const sw of boss.chronosSwords || []) {
        sw.state = 'ORBIT';
        sw.auraProgress = 0;
        sw.trail = [];
        const home = getTier14SwordHomePose(boss, sw);
        sw.x = home.x;
        sw.y = home.y;
        sw.angle = home.angle;
      }
      playChronosBellSound('HOUR');
      spawnExplosion(boss.x, boss.y, '#ffd54a', 30);
      spawnExplosion(boss.x, boss.y, '#ff3864', 26);
      spawnExplosion(boss.x, boss.y, '#ffffff', 14);
      triggerCameraShake(0.32, 6.5);
      pushChronoAnnouncement('DOOMSDAY CLOCK START · 12시 전까지 격파하라!', '#ffd54a', 2.5);
      updateHudBadges();
    }
  }

  function applyTier14Phase3HourBuff(boss, hour) {
    const p3 = boss?.tier14P3;
    if (!p3) return;
    const romanList = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
    p3.hourPulseTimer = 1.35;
    p3.hourPulseRoman = romanList[hour] || String(hour);
    p3.hourPulseColor = hour === 3 ? '#38f6ff'
      : (hour === 6 ? '#ff3864'
        : (hour === 9 ? '#c56bff'
          : (hour >= 10 ? '#ff3864' : (hour >= 7 ? '#ff8a3d' : '#ffd54a'))));
    p3.lastMilestoneHour = hour;
    p3.milestoneBannerTimer = 2.6;

    if (hour === 3) {
      p3.zoneDoubleActive = true;
      p3.lastMilestoneText = 'III (3시) · 시공간 장판 생성 2배 증가 (4개)!';
      spawnRandomBossChronoZones(boss, 4);
      boss.zoneCooldown = 10.0;
      playChronosBellSound('HOUR');
      spawnExplosion(boss.x, boss.y, '#38f6ff', 24);
      triggerCameraShake(0.22, 4.5);
      pushChronoAnnouncement(p3.lastMilestoneText, '#38f6ff', 2.2);
    } else if (hour === 6) {
      p3.rewindBuffActive = true;
      p3.lastMilestoneText = 'VI (6시) · 탄환 역행 & 5초 시간역행 초강화!';
      boss.rewindCooldown = Math.min(boss.rewindCooldown || 99, 1.4);
      playChronosBellSound('HOUR');
      spawnExplosion(boss.x, boss.y, '#ff3864', 26);
      triggerCameraShake(0.24, 5.0);
      pushChronoAnnouncement(p3.lastMilestoneText, '#ff4872', 2.2);
    } else if (hour === 9) {
      p3.arenaWarpActive = true;
      p3.warpAppear = 0;
      state.chronoZones = [];
      p3.lastMilestoneText = 'IX (9시) · 기존 장판 소멸 & 거대 원형 시공간 역장 전개!';
      playChronosBellSound('MIDNIGHT_ECHO');
      const cxP = Math.round(CONFIG.PLAYER_MAX_RIGHT_X * 0.5);
      const cyP = Math.round((50 + CONFIG.CANVAS_HEIGHT) * 0.5);
      spawnExplosion(boss.x, boss.y, '#ff3864', 28);
      spawnExplosion(cxP, cyP, '#c56bff', 32);
      spawnExplosion(cxP, cyP, '#ffd54a', 18);
      triggerCameraShake(0.38, 7.5);
      pushChronoAnnouncement(p3.lastMilestoneText, '#d28eff', 2.6);
    } else if (hour === 12) {
      p3.lastMilestoneText = 'XII (12시) · 자정의 종소리 — 처형!';
      startTier14MidnightExecution(boss);
    } else {
      p3.normalBuffStacks += 1;
      p3.lastMilestoneText = `${hour}시 · 보스 탄막 & 이동속도 증가 (Lv.${p3.normalBuffStacks})`;
      playChronosBellSound('HOUR');
      spawnExplosion(boss.x, boss.y, p3.hourPulseColor, 18);
      pushChronoAnnouncement(p3.lastMilestoneText, '#ffd54a', 1.8);
    }
  }

  function updateTier14Phase3Clock(boss, dt) {
    const p3 = boss?.tier14P3;
    if (!p3 || p3.phase !== 'COMBAT') return false;
    const spHour = p3.secondsPerHour || CONFIG.TIER14_P3_SECONDS_PER_HOUR || 7.0;
    p3.elapsed += dt;
    p3.clockHours = Math.min(12, p3.elapsed / spHour);
    p3.hourAngle = -Math.PI / 2 + (p3.clockHours / 12) * Math.PI * 2;
    p3.minuteAngle = -Math.PI / 2 + p3.clockHours * Math.PI * 2;
    if (p3.hourPulseTimer > 0) p3.hourPulseTimer = Math.max(0, p3.hourPulseTimer - dt);
    if (p3.milestoneBannerTimer > 0) p3.milestoneBannerTimer = Math.max(0, p3.milestoneBannerTimer - dt);
    if (p3.arenaWarpActive && (p3.warpAppear || 0) < 1) {
      p3.warpAppear = Math.min(1, (p3.warpAppear || 0) + dt / 0.85);
    }

    const prog = Math.min(1, p3.clockHours / 12);
    p3.auraParticleAcc = (p3.auraParticleAcc || 0) + dt * (2.5 + prog * 18);
    if (state.particles.length < 220) {
      while (p3.auraParticleAcc >= 1) {
        p3.auraParticleAcc -= 1;
        const a = Math.random() * Math.PI * 2;
        const rSpawn = 34 + Math.random() * (34 + prog * 42);
        const col = p3.clockHours >= 9
          ? (Math.random() < 0.45 ? '#c56bff' : (Math.random() < 0.5 ? '#ff3864' : '#ffd54a'))
          : (p3.clockHours >= 6
            ? (Math.random() < 0.55 ? '#ff3864' : '#ffd54a')
            : (Math.random() < 0.35 ? '#38f6ff' : '#ffd54a'));
        state.particles.push({
          x: boss.x + Math.cos(a) * rSpawn,
          y: boss.y + Math.sin(a) * rSpawn,
          vx: -Math.sin(a) * (24 + prog * 55) + (Math.random() - 0.5) * 20,
          vy: Math.cos(a) * (24 + prog * 55) - (18 + prog * 34),
          size: prog > 0.65 && Math.random() < 0.4 ? 4 : 3,
          color: col,
          life: 0.38 + Math.random() * 0.32
        });
      }
    } else {
      p3.auraParticleAcc = 0;
    }

    const targetHour = Math.min(12, Math.floor(p3.clockHours + 1e-9));
    while (p3.lastHourTriggered < targetHour) {
      p3.lastHourTriggered += 1;
      applyTier14Phase3HourBuff(boss, p3.lastHourTriggered);
      if (p3.phase === 'EXECUTING') return true;
    }
    return false;
  }

  function advanceTier14Phase3ToHour(boss, targetHour) {
    if (!boss || boss.tier !== 14) return false;
    if (!boss.tier14P3) enterTier14Phase3(boss);
    const p3 = boss.tier14P3;
    if (!p3) return false;

    if (p3.phase === 'REVIVING') {
      p3.phase = 'COMBAT';
      p3.reviveElapsed = p3.reviveDuration;
      boss.hp = boss.maxHp;
      boss.x = boss.homeX;
      boss.y = boss.homeY;
      for (const sw of boss.chronosSwords || []) {
        sw.state = 'ORBIT';
        sw.auraProgress = 0;
        sw.trail = [];
        const home = getTier14SwordHomePose(boss, sw);
        sw.x = home.x;
        sw.y = home.y;
        sw.angle = home.angle;
      }
    }

    const clampedHour = Math.max(0, Math.min(12, Math.floor(targetHour)));
    const spHour = p3.secondsPerHour || CONFIG.TIER14_P3_SECONDS_PER_HOUR || 7.0;
    p3.elapsed = clampedHour * spHour;
    p3.clockHours = clampedHour;
    p3.hourAngle = -Math.PI / 2 + (clampedHour / 12) * Math.PI * 2;
    p3.minuteAngle = -Math.PI / 2 + clampedHour * Math.PI * 2;

    while (p3.lastHourTriggered < clampedHour) {
      p3.lastHourTriggered += 1;
      applyTier14Phase3HourBuff(boss, p3.lastHourTriggered);
      if (p3.phase === 'EXECUTING') break;
    }
    if (p3.arenaWarpActive) p3.warpAppear = 1;
    if (p3.phase === 'COMBAT') {
      for (const sw of boss.chronosSwords || []) {
        if (sw.state === 'ORBIT') {
          const home = getTier14SwordHomePose(boss, sw);
          sw.x = home.x;
          sw.y = home.y;
          sw.angle = home.angle;
        }
      }
    }
    updateHudBadges();
    return true;
  }

  function startTier14MidnightExecution(boss = state.boss) {
    const p = state.player;
    if (!p || state.chronosExecution) return false;
    state.enemyBullets = [];
    state.chronoZones = [];
    state.chronoArrows = [];
    state.chronoEchoBombs = [];
    state.floatingTexts = [];
    state.chronoTimeStop = null;
    state.chronoRewind = null;
    state.chronoRewindFx = null;
    state.playerBullets = [];
    state.lasers = [];
    p.skills.laser.remaining = 0;
    p.skills.laser.pendingTicks = 0;
    p.skills.shield.remaining = 0;
    p.invulnTimer = 0;
    if (boss?.tier14P3) boss.tier14P3.phase = 'EXECUTING';

    const cx = Math.round(CONFIG.CANVAS_WIDTH / 2);
    const cy = Math.round(CONFIG.CANVAS_HEIGHT / 2);
    const startPx = p.x;
    const startPy = p.y;
    p.x = cx;
    p.y = cy;
    p.prevX = cx;
    p.prevY = cy;
    const px = cx;
    const py = cy;

    const swords = boss?.chronosSwords || [];
    const minuteSw = swords[0] || { path: 'bosses/Tier_14/Sword.png', spec: SPRITE_SPECS['bosses/Tier_14/Sword.png'], scale: 3 };
    const hourSw = swords[1] || { path: 'bosses/Tier_14/Sword_Short.png', spec: SPRITE_SPECS['bosses/Tier_14/Sword_Short.png'], scale: 3 };

    // Anchor both giant execution blades symmetrically around dead-center (cx, cy) inside viewport bounds
    const angleA = Math.PI - 0.72; // upper-right -> lower-left X cut
    const angleB = Math.PI + 0.72; // lower-right -> upper-left X cut
    const clampSword = (x, y) => [
      Math.max(84, Math.min(CONFIG.CANVAS_WIDTH - 84, x)),
      Math.max(92, Math.min(CONFIG.CANVAS_HEIGHT - 92, y))
    ];
    const [lockAX, lockAY] = clampSword(px - Math.cos(angleA) * 172, py - Math.sin(angleA) * 172);
    const [lockBX, lockBY] = clampSword(px - Math.cos(angleB) * 165, py - Math.sin(angleB) * 165);
    const [endAX, endAY] = clampSword(px + Math.cos(angleA) * 182, py + Math.sin(angleA) * 182);
    const [endBX, endBY] = clampSword(px + Math.cos(angleB) * 175, py + Math.sin(angleB) * 175);
    state.chronosExecution = {
      elapsed: 0,
      duration: CONFIG.TIER14_P3_EXECUTION_DURATION || 3.45,
      cx,
      cy,
      px,
      py,
      startPx,
      startPy,
      pullDone: false,
      bossX: boss ? boss.x : 1060,
      bossY: boss ? boss.y : 362,
      bell2Played: false,
      slashed: false,
      clockShards: [],
      playerDust: [],
      swordA: {
        path: minuteSw.path,
        spec: minuteSw.spec,
        baseX: minuteSw.x ?? (boss ? boss.x : 1040),
        baseY: minuteSw.y ?? 240,
        lockX: lockAX,
        lockY: lockAY,
        endX: endAX,
        endY: endAY,
        angle: angleA,
        curX: minuteSw.x ?? (boss ? boss.x : 1040),
        curY: minuteSw.y ?? 240
      },
      swordB: {
        path: hourSw.path,
        spec: hourSw.spec,
        baseX: hourSw.x ?? (boss ? boss.x : 1040),
        baseY: hourSw.y ?? 484,
        lockX: lockBX,
        lockY: lockBY,
        endX: endBX,
        endY: endBY,
        angle: angleB,
        curX: hourSw.x ?? (boss ? boss.x : 1040),
        curY: hourSw.y ?? 484
      }
    };

    playChronosBellSound('MIDNIGHT');
    triggerCameraShake(0.42, 9.5);
    return true;
  }

  function updateChronosExecution(dt) {
    const ex = state.chronosExecution;
    const p = state.player;
    if (!ex || !p) return;
    p.x = ex.cx;
    p.y = ex.cy;
    ex.elapsed += dt;
    const t = ex.elapsed;

    if (!ex.pullDone && t >= 0.34) {
      ex.pullDone = true;
      spawnExplosion(ex.cx, ex.cy, '#ffd54a', 14);
      spawnExplosion(ex.cx, ex.cy, '#ff3864', 12);
      triggerCameraShake(0.18, 5.0);
    }

    if (state.boss) {
      state.boss.gearPhase = (state.boss.gearPhase || 0) - 10.5 * dt;
    }
    if (state.cameraShake.timer > 0) {
      state.cameraShake.timer = Math.max(0, state.cameraShake.timer - dt);
    }
    stepParticles(dt);

    // Beat 2 trigger: Second deep toll + Twin Swords snap into X-scissor lock
    if (!ex.bell2Played && t >= 0.95) {
      ex.bell2Played = true;
      playChronosBellSound('MIDNIGHT_ECHO');
      triggerCameraShake(0.32, 7.0);
    }

    if (t < 1.82) {
      const lockU = Math.max(0, Math.min(1, (t - 0.55) / 0.68));
      const ease = lockU * lockU * (3 - 2 * lockU);
      const jitter = t >= 1.25 ? Math.sin(t * 72) * 2.2 : 0;
      for (const sw of [ex.swordA, ex.swordB]) {
        sw.curX = sw.baseX + (sw.lockX - sw.baseX) * ease + jitter;
        sw.curY = sw.baseY + (sw.lockY - sw.baseY) * ease + jitter;
      }
    }

    // Beat 3 trigger: Razor X-Cross Midnight Execution Cleave + Clocktower Shatter
    if (!ex.slashed && t >= 1.82) {
      ex.slashed = true;
      playChronosBellSound('SLASH');
      triggerCameraShake(0.55, 13.0);
      spawnExplosion(ex.px, ex.py, '#ffffff', 22);
      spawnExplosion(ex.px, ex.py, '#ff3864', 32);
      spawnExplosion(ex.px, ex.py, '#ffd54a', 28);

      for (let i = 0; i < 28; i++) {
        const a = (i / 28) * Math.PI * 2 + (Math.random() - 0.5) * 0.22;
        const rStart = 45 + (i % 3) * 65;
        const spd = 160 + (i % 5) * 75;
        ex.clockShards.push({
          x: ex.cx + Math.cos(a) * rStart,
          y: ex.cy + Math.sin(a) * rStart,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          rot: a,
          vrot: (i % 2 === 0 ? 1 : -1) * (3.5 + (i % 4) * 1.4),
          w: 16 + (i % 4) * 8,
          h: 6 + (i % 3) * 4,
          color: i % 3 === 0 ? '#ffd54a' : (i % 3 === 1 ? '#ff3864' : '#fff2cf')
        });
      }
      for (let i = 0; i < 48; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 25 + Math.random() * 145;
        ex.playerDust.push({
          x: ex.px + (Math.random() - 0.5) * 28,
          y: ex.py + (Math.random() - 0.5) * 28,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 45,
          size: 3 + (i % 3) * 2,
          color: i % 3 === 0 ? '#ffd54a' : (i % 3 === 1 ? '#ff3864' : '#7bfaff'),
          life: 1.4 + Math.random() * 0.4
        });
      }
    }

    if (ex.slashed) {
      const slashU = Math.min(1, (t - 1.82) / 0.16);
      const slashEase = 1 - Math.pow(1 - slashU, 3);
      for (const sw of [ex.swordA, ex.swordB]) {
        sw.curX = sw.lockX + (sw.endX - sw.lockX) * slashEase;
        sw.curY = sw.lockY + (sw.endY - sw.lockY) * slashEase;
      }
      for (const sh of ex.clockShards) {
        sh.x += sh.vx * dt;
        sh.y += sh.vy * dt;
        sh.rot += sh.vrot * dt;
        sh.vx *= Math.max(0.85, 1 - dt * 0.7);
        sh.vy *= Math.max(0.85, 1 - dt * 0.7);
      }
      for (const du of ex.playerDust) {
        du.x += du.vx * dt;
        du.y += du.vy * dt;
        du.vy -= 28 * dt;
        du.life = Math.max(0, du.life - dt);
      }
    }

    if (ex.elapsed >= ex.duration) {
      p.hp = 0;
      p.invulnTimer = 0;
      state.chronosExecution = null;
      updateHudBadges();
      triggerGameOver();
    }
  }

  function renderChronosExecution() {
    const ex = state.chronosExecution;
    const p = state.player;
    if (!ex || !p) return;
    const W = CONFIG.CANVAS_WIDTH, H = CONFIG.CANVAS_HEIGHT;
    const t = ex.elapsed;
    const letterIn = Math.min(1, t / 0.34);
    const barH = Math.round(58 * (1 - Math.pow(1 - letterIn, 3)));
    const fadeOut = t > 2.75 ? Math.max(0, 1 - (t - 2.75) / (ex.duration - 2.75)) : 1;

    ctx.save();
    // 1. Deep crimson-obsidian twilight backdrop
    ctx.fillStyle = `rgba(10, 4, 16, ${(Math.min(0.82, 0.45 + letterIn * 0.36)).toFixed(2)})`;
    ctx.fillRect(0, 0, W, H);

    const vignette = makeSafeRadialGradient(ex.cx, ex.cy, 80, ex.cx, ex.cy, 720, [
      [0, 'rgba(255, 42, 82, 0.16)'],
      [0.55, 'rgba(130, 12, 42, 0.22)'],
      [1, 'rgba(6, 2, 12, 0.78)']
    ]);
    if (vignette) {
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, W, H);
    }

    // 2. Cathedral 12-Hour Clocktower Face (intact before Beat 3 cleave, then shattered into flying shards)
    const dialR = 236;
    if (!ex.slashed) {
      const bloomU = Math.min(1, t / 0.45);
      const curR = dialR * (0.72 + 0.28 * bloomU);
      ctx.save();
      ctx.globalAlpha = bloomU * 0.92;

      const dialGlow = makeSafeRadialGradient(ex.cx, ex.cy, 24, ex.cx, ex.cy, curR * 1.15, [
        [0, 'rgba(255, 213, 74, 0.18)'],
        [0.65, 'rgba(255, 48, 92, 0.14)'],
        [1, 'rgba(80, 0, 24, 0)']
      ]);
      ctx.fillStyle = dialGlow || 'rgba(255, 48, 92, 0.12)';
      ctx.beginPath();
      ctx.arc(ex.cx, ex.cy, curR * 1.15, 0, Math.PI * 2);
      ctx.fill();

      // Ornate double bezels & gear teeth notches
      ctx.strokeStyle = 'rgba(255, 213, 74, 0.85)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(ex.cx, ex.cy, curR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 56, 100, 0.78)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(ex.cx, ex.cy, curR - 18, 0, Math.PI * 2);
      ctx.stroke();

      const roman = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let h = 0; h < 12; h++) {
        const a = -Math.PI / 2 + (h / 12) * Math.PI * 2;
        const rIn = h === 0 ? curR - 28 : curR - 14;
        ctx.strokeStyle = h === 0 ? '#ffffff' : 'rgba(255, 213, 74, 0.75)';
        ctx.lineWidth = h === 0 ? 3.5 : 2;
        ctx.beginPath();
        ctx.moveTo(ex.cx + Math.cos(a) * rIn, ex.cy + Math.sin(a) * rIn);
        ctx.lineTo(ex.cx + Math.cos(a) * curR, ex.cy + Math.sin(a) * curR);
        ctx.stroke();

        const tx = ex.cx + Math.cos(a) * (curR - 42);
        const ty = ex.cy + Math.sin(a) * (curR - 42);
        ctx.fillStyle = h === 0 ? '#fff5cf' : 'rgba(255, 213, 74, 0.78)';
        ctx.font = h === 0 ? 'bold 24px monospace' : 'bold 14px monospace';
        ctx.fillText(roman[h], tx, ty);
      }

      // Slamming 12:00 Clock Hands with spring settle
      const slamU = Math.min(1, t / 0.28);
      const handAng = -Math.PI / 2 - (1 - slamU) * 0.55 + (slamU >= 1 ? Math.sin((t - 0.28) * 32) * 0.015 : 0);
      ctx.strokeStyle = '#ffd54a';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(ex.cx, ex.cy);
      ctx.lineTo(ex.cx + Math.cos(handAng) * (curR * 0.78), ex.cy + Math.sin(handAng) * (curR * 0.78));
      ctx.stroke();

      ctx.strokeStyle = '#ff3864';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(ex.cx, ex.cy);
      ctx.lineTo(ex.cx + Math.cos(handAng) * (curR * 0.48), ex.cy + Math.sin(handAng) * (curR * 0.48));
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex.cx, ex.cy, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      for (const sh of ex.clockShards) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, fadeOut * 0.95);
        ctx.translate(Math.round(sh.x), Math.round(sh.y));
        ctx.rotate(sh.rot);
        ctx.fillStyle = sh.color;
        ctx.fillRect(-sh.w / 2, -sh.h / 2, sh.w, sh.h);
        ctx.restore();
      }
    }

    // 3. Acoustic Golden-Crimson Cathedral Bell Shockwave Rings
    const ringTimes = [0.0, 0.95];
    for (let rIdx = 0; rIdx < ringTimes.length; rIdx++) {
      const rt = t - ringTimes[rIdx];
      if (rt >= 0 && rt < 1.35) {
        for (let wave = 0; wave < 2; wave++) {
          const ru = Math.min(1, Math.max(0, rt - wave * 0.14) / 1.15);
          if (ru <= 0 || ru >= 1) continue;
          const rr = 60 + ru * 760;
          ctx.strokeStyle = wave === 0
            ? `rgba(255, 213, 74, ${((1 - ru) * 0.85).toFixed(2)})`
            : `rgba(255, 48, 92, ${((1 - ru) * 0.65).toFixed(2)})`;
          ctx.lineWidth = Math.max(2, (1 - ru) * 9);
          ctx.beginPath();
          ctx.arc(ex.cx, ex.cy, rr, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }

    // 4. Unconditional Pull-to-Center & Locked Player Ship + Binding Cage (before cleave), or Hourglass Dust (after cleave)
    if (!ex.slashed) {
      const pullU = Math.min(1, t / 0.34);
      const pullEase = 1 - Math.pow(1 - pullU, 3);
      const sx0 = ex.startPx ?? ex.px;
      const sy0 = ex.startPy ?? ex.py;
      const visX = t < 0.34 ? sx0 + (ex.cx - sx0) * pullEase : ex.px;
      const visY = t < 0.34 ? sy0 + (ex.cy - sy0) * pullEase : ex.py;

      // Temporal tether beam + warp afterimages pulling player cleanly into screen center
      if (t < 0.50 && Math.hypot(ex.cx - sx0, ex.cy - sy0) > 8) {
        const pullFade = t < 0.34 ? 1 : Math.max(0, 1 - (t - 0.34) / 0.16);
        ctx.save();
        ctx.strokeStyle = `rgba(255, 72, 114, ${(pullFade * 0.72).toFixed(2)})`;
        ctx.lineWidth = 3 * pullFade;
        ctx.beginPath();
        ctx.moveTo(Math.round(sx0), Math.round(sy0));
        ctx.lineTo(Math.round(visX), Math.round(visY));
        ctx.stroke();

        for (let gi = 0; gi < 5; gi++) {
          const frac = gi / 4;
          const gx = sx0 + (visX - sx0) * frac;
          const gy = sy0 + (visY - sy0) * frac;
          const ga = pullFade * (0.14 + frac * 0.32);
          drawTintedSprite(p.path, gx, gy, p.spec.size, p.scale, Math.PI / 2, gi % 2 === 0 ? '#ff3864' : '#ffd54a', ga);
        }
        ctx.restore();
      }

      if (t < 0.42) {
        const implR = Math.round(92 * (1 - pullEase * 0.65));
        ctx.save();
        ctx.strokeStyle = `rgba(255, 213, 74, ${(0.85 * Math.min(1, (0.42 - t) / 0.15)).toFixed(2)})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(ex.cx, ex.cy, implR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      const cageU = Math.min(1, t / 0.85);
      const cageR = Math.round(78 - cageU * 26);
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 56, 100, 0.85)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const a = t * 1.4 + (k / 8) * Math.PI * 2;
        const vx = visX + Math.cos(a) * cageR;
        const vy = visY + Math.sin(a) * cageR;
        if (k === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.restore();

      drawRotatedSprite(p.path, visX, visY, p.spec.size, p.scale, Math.PI / 2, t > 1.35 && Math.floor(t * 24) % 2 === 0);

      // X-scissor targeting cross beams converging on dead-center locked player during Beat 2
      if (t >= 0.72) {
        const lockAlpha = Math.min(1, (t - 0.72) / 0.35);
        for (const sw of [ex.swordA, ex.swordB]) {
          ctx.save();
          ctx.translate(Math.round(ex.px), Math.round(ex.py));
          ctx.rotate(sw.angle);
          ctx.strokeStyle = `rgba(255, 56, 100, ${(lockAlpha * 0.78).toFixed(2)})`;
          ctx.lineWidth = 2;
          ctx.setLineDash([10, 6]);
          ctx.beginPath();
          ctx.moveTo(-780, 0);
          ctx.lineTo(780, 0);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        }
      }
    } else {
      const vanishT = t - 1.82;
      if (vanishT < 0.25) {
        drawTintedSprite(p.path, ex.px, ex.py, p.spec.size, p.scale * (1 + vanishT * 1.4), Math.PI / 2, '#ffffff', (1 - vanishT / 0.25) * 0.9);
      }
      for (const du of ex.playerDust) {
        if (du.life <= 0) continue;
        ctx.fillStyle = du.color;
        ctx.globalAlpha = Math.min(1, du.life / 0.8);
        ctx.fillRect(Math.round(du.x), Math.round(du.y), du.size, du.size);
      }
      ctx.globalAlpha = 1;
    }

    // 5. Giant Execution Twin Swords + Blazing Judgment Aura Blades
    const swordAppear = Math.min(1, Math.max(0, (t - 0.45) / 0.35));
    if (swordAppear > 0.02) {
      const auraLen = ex.slashed ? 430 : 280 + swordAppear * 90;
      for (const sw of [ex.swordA, ex.swordB]) {
        ctx.save();
        ctx.globalAlpha = swordAppear * (ex.slashed ? Math.max(0.12, fadeOut) : 1);
        const sx = Math.round(sw.curX);
        const sy = Math.round(sw.curY);
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(sw.angle);
        ctx.fillStyle = 'rgba(255, 42, 82, 0.42)';
        ctx.beginPath();
        ctx.moveTo(0, -18);
        ctx.lineTo(auraLen * 0.78, -12);
        ctx.lineTo(auraLen + 20, 0);
        ctx.lineTo(auraLen * 0.78, 12);
        ctx.lineTo(0, 18);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = 'rgba(255, 224, 95, 0.82)';
        ctx.beginPath();
        ctx.moveTo(4, -9);
        ctx.lineTo(auraLen * 0.82, -6);
        ctx.lineTo(auraLen + 6, 0);
        ctx.lineTo(auraLen * 0.82, 6);
        ctx.lineTo(4, 9);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        drawRotatedSprite(sw.path, sx, sy, sw.spec.size, 4.2, sw.angle + Math.PI / 2, ex.slashed && t < 1.98);
        ctx.restore();
      }
    }

    // 6. Beat 3 Full-Screen Blazing X-CROSS Spatial Cleave Tears & Impact Flash
    if (ex.slashed) {
      const cutU = Math.min(1, (t - 1.82) / 1.45);
      const cutFade = Math.max(0, 1 - cutU);
      const beamHalf = Math.max(2, (1 - Math.min(1, (t - 1.82) / 0.45)) * 28 + cutFade * 10);
      for (const sw of [ex.swordA, ex.swordB]) {
        ctx.save();
        ctx.translate(Math.round(ex.px), Math.round(ex.py));
        ctx.rotate(sw.angle);
        ctx.fillStyle = `rgba(255, 36, 76, ${(cutFade * 0.55).toFixed(2)})`;
        ctx.fillRect(-1500, -beamHalf * 1.45, 3000, beamHalf * 2.9);
        ctx.fillStyle = `rgba(255, 213, 74, ${(cutFade * 0.78).toFixed(2)})`;
        ctx.fillRect(-1500, -beamHalf * 0.65, 3000, beamHalf * 1.3);
        ctx.fillStyle = `rgba(255, 255, 255, ${(cutFade * 0.96).toFixed(2)})`;
        ctx.fillRect(-1500, -Math.max(2, beamHalf * 0.25), 3000, Math.max(4, beamHalf * 0.5));
        ctx.restore();
      }
      const impactFlash = Math.max(0, 1 - (t - 1.82) / 0.30);
      if (impactFlash > 0) {
        ctx.fillStyle = `rgba(255, 240, 244, ${(impactFlash * 0.62).toFixed(2)})`;
        ctx.fillRect(0, 0, W, H);
      }
    }

    // 7. Cinema Letterbox Bars & Execution Typography (Cleanly Seated Inside Top/Bottom Bands)
    if (barH > 0) {
      ctx.fillStyle = '#03040a';
      ctx.fillRect(0, 0, W, barH);
      ctx.fillRect(0, H - barH, W, barH);
      ctx.fillStyle = 'rgba(255, 213, 74, 0.72)';
      ctx.fillRect(0, barH - 2, W, 2);
      ctx.fillRect(0, H - barH, W, 2);

      ctx.save();
      ctx.globalAlpha = Math.min(1, letterIn) * fadeOut;
      ctx.textAlign = 'center';
      ctx.fillStyle = ex.slashed ? '#ff4872' : '#ffd54a';
      ctx.font = 'bold 22px monospace';
      ctx.fillText('XII · 12:00 · MIDNIGHT VERDICT', W / 2, Math.min(36, barH - 18));

      ctx.fillStyle = '#fff3d6';
      ctx.font = 'bold 16px monospace';
      ctx.fillText(
        ex.slashed ? 'CHRONOS EXECUTION — 시간의 처형이 집행되었다' : '자정의 종소리가 울린다 — 시침과 분침이 교차한다...',
        W / 2,
        Math.max(H - barH + 34, H - 22)
      );
      ctx.restore();
    }

    ctx.restore();
  }

  function renderTier14BossPhase3AuraBack(boss, cx, cy, haloR) {
    const p3 = boss?.tier14P3;
    if (!p3 || p3.phase === 'EXECUTING') return;
    const hours = Math.min(11, Math.floor(p3.clockHours || 0));
    const prog = Math.max(0, Math.min(1, (p3.clockHours || 0) / 12));
    const age = boss.age || 0;
    const pulse = 0.5 + 0.5 * Math.sin(age * (5.2 + prog * 6.0));

    // Per-hour Ascension Pillar + Double Shockwave + Roman Numeral Burst
    if (p3.hourPulseTimer > 0) {
      const pu = Math.max(0, Math.min(1, 1 - p3.hourPulseTimer / 1.35));
      const fade = 1 - pu;
      const pCol = p3.hourPulseColor || '#ffd54a';
      ctx.save();
      ctx.globalAlpha = fade * 0.55;
      const pw = Math.round(44 + pu * 48);
      const pillar = makeSafeLinearGradient(cx - pw / 2, 0, cx + pw / 2, 0, [
        [0, 'rgba(255,213,74,0)'],
        [0.5, pCol],
        [1, 'rgba(255,213,74,0)']
      ]);
      ctx.fillStyle = pillar || pCol;
      ctx.fillRect(cx - pw / 2, 50, pw, CONFIG.CANVAS_HEIGHT - 50);

      ctx.globalAlpha = fade * 0.9;
      ctx.strokeStyle = pCol;
      ctx.lineWidth = Math.max(1.6, fade * 5.2);
      ctx.beginPath();
      ctx.arc(cx, cy, haloR * 0.72 + pu * 135, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1, fade * 2.6);
      ctx.beginPath();
      ctx.arc(cx, cy, haloR * 0.45 + pu * 96, 0, Math.PI * 2);
      ctx.stroke();

      if (p3.hourPulseRoman) {
        ctx.fillStyle = pCol;
        ctx.font = 'bold 20px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p3.hourPulseRoman, cx, cy - haloR - 18 - pu * 14);
      }
      ctx.restore();
    }

    if (p3.phase !== 'COMBAT' || (p3.clockHours || 0) <= 0.02) return;

    ctx.save();
    // 1. Escalating Radial Boss Corona Glow (Hours 1 -> 11)
    const coronaR = 76 + prog * 72 + pulse * 12;
    const innerCol = hours >= 9
      ? `rgba(216, 72, 255, ${(0.24 + prog * 0.22 + pulse * 0.08).toFixed(2)})`
      : (hours >= 6
        ? `rgba(255, 52, 94, ${(0.22 + prog * 0.20 + pulse * 0.08).toFixed(2)})`
        : `rgba(255, 213, 74, ${(0.16 + prog * 0.16 + pulse * 0.06).toFixed(2)})`);
    const midCol = hours >= 9
      ? `rgba(255, 38, 92, ${(0.18 + prog * 0.16).toFixed(2)})`
      : (hours >= 6
        ? `rgba(255, 138, 48, ${(0.14 + prog * 0.12).toFixed(2)})`
        : `rgba(255, 168, 48, ${(0.10 + prog * 0.10).toFixed(2)})`);
    const coronaGrad = makeSafeRadialGradient(cx, cy, 18, cx, cy, coronaR, [
      [0, innerCol],
      [0.52, midCol],
      [1, 'rgba(0, 0, 0, 0)']
    ]);
    ctx.fillStyle = coronaGrad || midCol;
    ctx.beginPath();
    ctx.arc(cx, cy, coronaR, 0, Math.PI * 2);
    ctx.fill();

    // 2. Hours 1+: Rotating Golden Arcane Seal Ring around Chronos
    const sealR = 66 + prog * 18;
    const sealRot = age * (0.85 + prog * 1.45);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(sealRot);
    ctx.strokeStyle = hours >= 9
      ? `rgba(255, 112, 210, ${(0.45 + prog * 0.35).toFixed(2)})`
      : `rgba(255, 213, 74, ${(0.35 + prog * 0.42).toFixed(2)})`;
    ctx.lineWidth = 2.0;
    ctx.setLineDash([12, 7]);
    ctx.beginPath();
    ctx.arc(0, 0, sealR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      ctx.fillStyle = hours >= 6 ? '#ff7598' : '#ffe878';
      ctx.fillRect(Math.cos(a) * sealR - 2.5, Math.sin(a) * sealR - 2.5, 5, 5);
    }
    ctx.restore();

    // 3. Hours 3+: Counter-Rotating Cyan-Gold Astrolabe & 4 Orbiting Diamond Shards
    if (hours >= 3) {
      const astroR = 92 + (prog - 0.25) * 18;
      const astroRot = -age * (1.1 + prog * 1.1);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(astroRot);
      ctx.strokeStyle = hours >= 6 ? 'rgba(255, 96, 132, 0.56)' : 'rgba(56, 246, 255, 0.52)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, astroR, 0, Math.PI * 2);
      ctx.stroke();
      for (let d = 0; d < 4; d++) {
        const da = (d / 4) * Math.PI * 2;
        const dx = Math.cos(da) * astroR;
        const dy = Math.sin(da) * astroR;
        ctx.save();
        ctx.translate(dx, dy);
        ctx.rotate(da + Math.PI / 4);
        ctx.fillStyle = hours >= 9 ? '#d88cff' : (hours >= 6 ? '#ffd54a' : '#7bfaff');
        ctx.fillRect(-4, -4, 8, 8);
        ctx.restore();
      }
      ctx.restore();
    }

    // 4. Hours 6+: Twin Blazing Crimson-Gold Chrono Wing-Arcs behind Chronos
    if (hours >= 6) {
      const wingAlpha = Math.min(0.88, 0.42 + (hours - 6) * 0.08 + pulse * 0.14);
      const wingSpan = 96 + (hours - 6) * 8;
      const flap = Math.sin(age * 4.5) * 0.08;
      for (const dir of [-1, 1]) {
        ctx.save();
        ctx.translate(cx + 12, cy + dir * 18);
        ctx.rotate(dir * (1.08 + flap));
        ctx.fillStyle = hours >= 9
          ? `rgba(196, 72, 255, ${(wingAlpha * 0.36).toFixed(2)})`
          : `rgba(255, 48, 88, ${(wingAlpha * 0.34).toFixed(2)})`;
        ctx.beginPath();
        ctx.moveTo(0, -14);
        ctx.quadraticCurveTo(wingSpan * 0.55, -28 * dir, wingSpan, -4 * dir);
        ctx.quadraticCurveTo(wingSpan * 0.50, 14 * dir, 0, 10);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = `rgba(255, 224, 102, ${(wingAlpha * 0.82).toFixed(2)})`;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(0, -6);
        ctx.quadraticCurveTo(wingSpan * 0.56, -22 * dir, wingSpan * 0.94, -3 * dir);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 5. Hours 9+: Midnight Sovereign Triple-Sigil Rings, Echo Pulses & Corona Rays
    if (hours >= 9) {
      const sovFactor = Math.min(1, (hours - 8) / 3);
      for (let eIdx = 0; eIdx < 2; eIdx++) {
        const echoU = (age * 1.15 + eIdx * 0.5) % 1;
        const er = 48 + echoU * 112;
        ctx.strokeStyle = eIdx === 0
          ? `rgba(208, 108, 255, ${((1 - echoU) * 0.68).toFixed(2)})`
          : `rgba(255, 56, 100, ${((1 - echoU) * 0.62).toFixed(2)})`;
        ctx.lineWidth = 2.6 * (1 - echoU * 0.5);
        ctx.beginPath();
        ctx.arc(cx, cy, er, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 12-star Midnight Sovereign polygon halo
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(age * 0.95);
      ctx.strokeStyle = `rgba(255, 213, 74, ${(0.42 + sovFactor * 0.34).toFixed(2)})`;
      ctx.lineWidth = 1.6;
      for (let pIdx = 0; pIdx < 2; pIdx++) {
        ctx.rotate(Math.PI / 4);
        ctx.strokeRect(-78, -78, 156, 156);
      }
      ctx.restore();

      // Blazing radial corona rays at Hours 10-11
      if (hours >= 10) {
        const rayCount = hours >= 11 ? 12 : 8;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(age * 0.55);
        for (let rIdx = 0; rIdx < rayCount; rIdx++) {
          const ra = (rIdx / rayCount) * Math.PI * 2;
          const rLen = 118 + Math.sin(age * 8 + rIdx * 1.3) * 18;
          ctx.strokeStyle = rIdx % 2 === 0 ? 'rgba(255, 224, 108, 0.42)' : 'rgba(255, 62, 128, 0.38)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ra) * 52, Math.sin(ra) * 52);
          ctx.lineTo(Math.cos(ra) * rLen, Math.sin(ra) * rLen);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    ctx.restore();
  }

  function renderTier14BossPhase3AuraFront(boss) {
    const p3 = boss?.tier14P3;
    if (!p3 || p3.phase !== 'COMBAT') return;
    const hours = Math.min(11, Math.floor(p3.clockHours || 0));
    if (hours < 6) return;

    const age = boss.age || 0;
    const step = Math.floor(age * 16);
    const boltCount = hours >= 11 ? 6 : (hours >= 9 ? 4 : 2);

    ctx.save();
    // Crackling hull chrono-lightning arcs across Chronos core & gears
    for (let bi = 0; bi < boltCount; bi++) {
      const a0 = ((bi / boltCount) * Math.PI * 2) + age * 2.2;
      const a1 = a0 + 0.85 + Math.sin(step * 1.7 + bi) * 0.35;
      const r0 = 26 + (bi % 2) * 10;
      const r1 = 56 + (hours - 6) * 6;
      ctx.beginPath();
      ctx.moveTo(boss.x + Math.cos(a0) * r0, boss.y + Math.sin(a0) * r0);
      for (let s = 1; s <= 4; s++) {
        const u = s / 4;
        const a = a0 + (a1 - a0) * u;
        const r = r0 + (r1 - r0) * u + Math.sin(step * 5.3 + bi * 7 + s * 3.1) * 11;
        ctx.lineTo(boss.x + Math.cos(a) * r, boss.y + Math.sin(a) * r);
      }
      ctx.strokeStyle = hours >= 11 ? 'rgba(255, 245, 214, 0.90)' : (hours >= 9 ? 'rgba(218, 128, 255, 0.85)' : 'rgba(255, 213, 74, 0.82)');
      ctx.lineWidth = hours >= 9 ? 2.2 : 1.7;
      ctx.stroke();
    }

    // Hours 9+: High-voltage energy arcs linking Chronos to continuously rotating Clock-Hand Swords
    if (hours >= 9 && boss.chronosSwords) {
      for (const sw of boss.chronosSwords) {
        if (sw.state !== 'ORBIT') continue;
        const hub = getTier14SwordHub(sw, sw.angle);
        ctx.beginPath();
        ctx.moveTo(boss.x, boss.y);
        for (let s = 1; s <= 4; s++) {
          const u = s / 4;
          const jitter = s < 4 ? Math.sin(step * 4.7 + s * 6.2 + sw.side) * 12 : 0;
          const nx = -(hub.y - boss.y) / Math.max(1, Math.hypot(hub.x - boss.x, hub.y - boss.y));
          const ny = (hub.x - boss.x) / Math.max(1, Math.hypot(hub.x - boss.x, hub.y - boss.y));
          ctx.lineTo(
            boss.x + (hub.x - boss.x) * u + nx * jitter,
            boss.y + (hub.y - boss.y) * u + ny * jitter
          );
        }
        ctx.strokeStyle = sw.role === 'HOUR' ? 'rgba(255, 64, 118, 0.78)' : 'rgba(255, 224, 112, 0.78)';
        ctx.lineWidth = 2.0;
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function renderTier14Phase3(boss) {
    const p3 = boss?.tier14P3;
    if (!p3 || p3.phase === 'EXECUTING') return;
    const W = CONFIG.CANVAS_WIDTH, H = CONFIG.CANVAS_HEIGHT;

    ctx.save();

    // 1. Hour 9 (IX) Grand Circular Astral Clockwork Domain (replaces normal Chrono Zones!)
    if (p3.phase === 'COMBAT' && p3.arenaWarpActive) {
      const cxP = Math.round(CONFIG.PLAYER_MAX_RIGHT_X * 0.5);
      const cyP = Math.round((50 + H) * 0.5);
      const bloomU = Math.max(0.01, Math.min(1, p3.warpAppear ?? 1));
      const bloomEase = 0.22 + 0.78 * (1 - Math.pow(1 - bloomU, 3));
      const R = Math.round(322 * bloomEase);
      const t = p3.elapsed || 0;
      const pulse = 0.5 + 0.5 * Math.sin(t * 4.5);

      ctx.save();

      // A. Outer Atmospheric Corona Glow around the circular domain
      const outerGlow = makeSafeRadialGradient(cxP, cyP, R * 0.72, cxP, cyP, R * 1.15, [
        [0, 'rgba(182, 76, 255, 0.20)'],
        [0.65, 'rgba(255, 42, 108, 0.14)'],
        [1, 'rgba(24, 6, 48, 0)']
      ]);
      ctx.fillStyle = outerGlow || 'rgba(182, 76, 255, 0.14)';
      ctx.beginPath();
      ctx.arc(cxP, cyP, R * 1.15, 0, Math.PI * 2);
      ctx.fill();

      // B. Translucent Event-Horizon Interior (crisp low-alpha center for bullet clarity, bright violet-gold rim)
      const innerGrad = makeSafeRadialGradient(cxP, cyP, R * 0.08, cxP, cyP, R, [
        [0, 'rgba(26, 10, 56, 0.14)'],
        [0.52, 'rgba(72, 26, 136, 0.16)'],
        [0.86, `rgba(176, 62, 255, ${(0.24 + pulse * 0.06).toFixed(2)})`],
        [0.98, `rgba(255, 96, 196, ${(0.34 + pulse * 0.08).toFixed(2)})`],
        [1, 'rgba(0, 0, 0, 0)']
      ]);
      ctx.fillStyle = innerGrad || 'rgba(78, 30, 148, 0.16)';
      ctx.beginPath();
      ctx.arc(cxP, cyP, R, 0, Math.PI * 2);
      ctx.fill();

      // C. Slowly Rotating 12 Alternating Astral Sector Wedges
      ctx.save();
      ctx.translate(cxP, cyP);
      ctx.rotate(t * 0.09);
      for (let s = 0; s < 12; s += 2) {
        const a0 = (s / 12) * Math.PI * 2;
        const a1 = ((s + 1) / 12) * Math.PI * 2;
        ctx.fillStyle = 'rgba(168, 92, 255, 0.055)';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, R * 0.88, a0, a1);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // D. Rotating Mechanical Gear-Tooth Clock Bezel (24 crisp teeth jutting outward)
      const teethRot = t * 0.18;
      const toothCount = 24;
      ctx.fillStyle = 'rgba(208, 128, 255, 0.42)';
      ctx.strokeStyle = '#ffd54a';
      ctx.lineWidth = 1.6;
      for (let ti = 0; ti < toothCount; ti++) {
        const ta = teethRot + (ti / toothCount) * Math.PI * 2;
        const halfW = 0.058;
        const rIn = R - 1;
        const rOut = R + 10;
        ctx.beginPath();
        ctx.moveTo(cxP + Math.cos(ta - halfW) * rIn, cyP + Math.sin(ta - halfW) * rIn);
        ctx.lineTo(cxP + Math.cos(ta - halfW * 0.65) * rOut, cyP + Math.sin(ta - halfW * 0.65) * rOut);
        ctx.lineTo(cxP + Math.cos(ta + halfW * 0.65) * rOut, cyP + Math.sin(ta + halfW * 0.65) * rOut);
        ctx.lineTo(cxP + Math.cos(ta + halfW) * rIn, cyP + Math.sin(ta + halfW) * rIn);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // E. Outer Neon Violet Rim & Bright Gold Inner Bezel + 60 Minute Hairline Ticks
      ctx.strokeStyle = '#d988ff';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(cxP, cyP, R, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 213, 74, 0.82)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(cxP, cyP, R - 14, 0, Math.PI * 2);
      ctx.stroke();

      for (let m = 0; m < 60; m++) {
        const ma = teethRot * 0.4 + (m / 60) * Math.PI * 2;
        const major = m % 5 === 0;
        const rIn = major ? R - 14 : R - 8;
        ctx.strokeStyle = major ? '#fff2be' : 'rgba(216, 152, 255, 0.55)';
        ctx.lineWidth = major ? 2 : 1;
        ctx.beginPath();
        ctx.moveTo(cxP + Math.cos(ma) * rIn, cyP + Math.sin(ma) * rIn);
        ctx.lineTo(cxP + Math.cos(ma) * (R - 2), cyP + Math.sin(ma) * (R - 2));
        ctx.stroke();
      }

      // F. Counter-Rotating Arcane Orbital Ring + 4 Glowing Cardinal Diamonds + 3 Exterior Kinetic Arcs
      const arcRot = -t * 0.42;
      ctx.strokeStyle = 'rgba(255, 72, 138, 0.72)';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([14, 8]);
      ctx.beginPath();
      ctx.arc(cxP, cyP, R - 23, arcRot, arcRot + Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      for (let q = 0; q < 4; q++) {
        const qa = arcRot + (q / 4) * Math.PI * 2;
        const qx = cxP + Math.cos(qa) * (R - 23);
        const qy = cyP + Math.sin(qa) * (R - 23);
        ctx.save();
        ctx.translate(qx, qy);
        ctx.rotate(qa + Math.PI / 4);
        ctx.fillStyle = q % 2 === 0 ? '#ffd54a' : '#ff5692';
        ctx.fillRect(-4.5, -4.5, 9, 9);
        ctx.restore();
      }

      ctx.strokeStyle = 'rgba(255, 224, 138, 0.78)';
      ctx.lineWidth = 2.6;
      for (let k = 0; k < 3; k++) {
        const a0 = t * 0.65 + (k * Math.PI * 2) / 3;
        ctx.beginPath();
        ctx.arc(cxP, cyP, R + 18, a0, a0 + 0.55);
        ctx.stroke();
      }

      // G. 12 Roman Numerals around R - 38 (with Blazing IX Highlighted at 9 o'clock)
      const domainRomans = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let h = 0; h < 12; h++) {
        const ha = -Math.PI / 2 + (h / 12) * Math.PI * 2;
        const nx = cxP + Math.cos(ha) * (R - 38);
        const ny = cyP + Math.sin(ha) * (R - 38);
        if (h === 9) {
          ctx.fillStyle = 'rgba(196, 92, 255, 0.36)';
          ctx.beginPath();
          ctx.arc(nx, ny, 16, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ffd54a';
          ctx.lineWidth = 1.8;
          ctx.stroke();
          ctx.fillStyle = '#fff5cf';
          ctx.font = 'bold 16px monospace';
          ctx.fillText('IX', nx, ny);
        } else {
          ctx.fillStyle = h % 3 === 0 ? 'rgba(255, 224, 128, 0.88)' : 'rgba(216, 172, 255, 0.62)';
          ctx.font = h % 3 === 0 ? 'bold 12px monospace' : 'bold 10px monospace';
          ctx.fillText(domainRomans[h], nx, ny);
        }
      }

      // H. Counter-Rotating Inscribed Sacred Geometry Polygons (Hexagram + Inner Square Astrolabe)
      for (const poly of [
        { rad: R * 0.68, sides: 3, rot: t * 0.24, col: 'rgba(198, 132, 255, 0.34)', lw: 1.6 },
        { rad: R * 0.68, sides: 3, rot: -t * 0.24 + Math.PI / 3, col: 'rgba(255, 213, 74, 0.30)', lw: 1.5 },
        { rad: R * 0.45, sides: 4, rot: t * 0.42, col: 'rgba(255, 86, 136, 0.36)', lw: 1.6 },
        { rad: R * 0.45, sides: 4, rot: -t * 0.42 + Math.PI / 4, col: 'rgba(128, 240, 255, 0.26)', lw: 1.3 }
      ]) {
        ctx.strokeStyle = poly.col;
        ctx.lineWidth = poly.lw;
        ctx.beginPath();
        for (let v = 0; v < poly.sides; v++) {
          const va = poly.rot + (v / poly.sides) * Math.PI * 2;
          const vx = cxP + Math.cos(va) * poly.rad;
          const vy = cyP + Math.sin(va) * poly.rad;
          if (v === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
        ctx.closePath();
        ctx.stroke();
      }

      // I. 3 Staggered Inward-Contracting Temporal Drag Wave Rings (visually shows player slowdown!)
      for (let wi = 0; wi < 3; wi++) {
        const wPhase = (1 - ((t * 0.48 + wi / 3) % 1));
        const wr = R * (0.20 + wPhase * 0.75);
        const wAlpha = Math.sin(wPhase * Math.PI) * 0.48;
        ctx.strokeStyle = wi % 2 === 0
          ? `rgba(206, 136, 255, ${wAlpha.toFixed(2)})`
          : `rgba(255, 213, 74, ${(wAlpha * 0.85).toFixed(2)})`;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.arc(cxP, cyP, wr, 0, Math.PI * 2);
        ctx.stroke();
      }

      // J. 16 Orbiting Chrono-Motes along the Circular Perimeter
      for (let mi = 0; mi < 16; mi++) {
        const ma = t * (mi % 2 === 0 ? 0.55 : -0.38) + (mi / 16) * Math.PI * 2;
        const mr = R * (mi % 3 === 0 ? 1.03 : 0.88 + 0.04 * Math.sin(t * 3 + mi));
        ctx.fillStyle = mi % 3 === 0 ? '#ffd54a' : (mi % 3 === 1 ? '#e2a6ff' : '#ff5692');
        ctx.globalAlpha = 0.65 + 0.35 * Math.sin(t * 5 + mi);
        ctx.fillRect(Math.round(cxP + Math.cos(ma) * mr - 2), Math.round(cyP + Math.sin(ma) * mr - 2), 4, 4);
      }
      ctx.globalAlpha = 1;

      // K. Central Astrolabe Core with Faint Synchronized Clock Shadow Hands
      const coreR = Math.max(18, R * 0.18);
      ctx.strokeStyle = 'rgba(255, 213, 74, 0.52)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(cxP, cyP, coreR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 72, 138, 0.42)';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(cxP, cyP);
      ctx.lineTo(cxP + Math.cos(p3.hourAngle) * (R * 0.30), cyP + Math.sin(p3.hourAngle) * (R * 0.30));
      ctx.stroke();

      ctx.strokeStyle = 'rgba(218, 166, 255, 0.48)';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(cxP, cyP);
      ctx.lineTo(cxP + Math.cos(p3.minuteAngle) * (R * 0.52), cyP + Math.sin(p3.minuteAngle) * (R * 0.52));
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 232, 175, 0.62)';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('IX · TIME WARP', cxP, cyP + coreR + 14);

      if (bloomU < 0.99) {
        ctx.strokeStyle = `rgba(255, 224, 128, ${((1 - bloomU) * 0.85).toFixed(2)})`;
        ctx.lineWidth = (1 - bloomU) * 7 + 1;
        ctx.beginPath();
        ctx.arc(cxP, cyP, R + bloomU * 48, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // L. Crisp Bottom-Left Domain Indicator Badge
      ctx.fillStyle = 'rgba(18, 10, 36, 0.86)';
      ctx.fillRect(16, H - 40, 444, 24);
      ctx.strokeStyle = '#c58eff';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(16, H - 40, 444, 24);
      ctx.fillStyle = '#f0d8ff';
      ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText('IX · GRAND TIME DOMAIN · 아군 감속 x0.64 / 보스·탄막 가속 x1.35', 26, H - 24);
    }

    // 2. Luminous 12-Hour Doomsday Clock Halo behind Chronos on right flank
    const cx = Math.round(boss.x);
    const cy = Math.round(boss.y);
    const haloR = 138;
    const isRevive = p3.phase === 'REVIVING';
    const aura = makeSafeRadialGradient(cx, cy, 20, cx, cy, haloR + 28, [
      [0, isRevive ? 'rgba(255, 213, 74, 0.28)' : 'rgba(255, 48, 92, 0.20)'],
      [0.65, isRevive ? 'rgba(255, 96, 56, 0.14)' : 'rgba(255, 213, 74, 0.12)'],
      [1, 'rgba(60, 0, 20, 0)']
    ]);
    ctx.fillStyle = aura || 'rgba(255, 213, 74, 0.10)';
    ctx.beginPath();
    ctx.arc(cx, cy, haloR + 28, 0, Math.PI * 2);
    ctx.fill();

    // Outer & inner bezels
    ctx.strokeStyle = isRevive ? 'rgba(255, 224, 110, 0.85)' : 'rgba(255, 213, 74, 0.62)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 56, 100, 0.45)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(cx, cy, haloR - 14, 0, Math.PI * 2);
    ctx.stroke();

    // Hour progress sweep arc toward midnight
    if (!isRevive && p3.clockHours > 0) {
      ctx.strokeStyle = p3.clockHours >= 9 ? 'rgba(255, 48, 92, 0.88)' : 'rgba(255, 213, 74, 0.82)';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.arc(cx, cy, haloR + 5, -Math.PI / 2, p3.hourAngle);
      ctx.stroke();
    }

    // 12 tick marks + cardinal numerals
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const cardinals = { 0: 'XII', 3: 'III', 6: 'VI', 9: 'IX' };
    for (let h = 0; h < 12; h++) {
      const a = -Math.PI / 2 + (h / 12) * Math.PI * 2;
      const major = h % 3 === 0;
      const rIn = major ? haloR - 14 : haloR - 7;
      ctx.strokeStyle = major ? '#fff2be' : 'rgba(255, 213, 74, 0.55)';
      ctx.lineWidth = major ? 2.4 : 1.2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn);
      ctx.lineTo(cx + Math.cos(a) * haloR, cy + Math.sin(a) * haloR);
      ctx.stroke();
      if (cardinals[h]) {
        ctx.fillStyle = h === 0 ? '#ffffff' : 'rgba(255, 224, 128, 0.85)';
        ctx.font = 'bold 11px monospace';
        ctx.fillText(cardinals[h], cx + Math.cos(a) * (haloR - 25), cy + Math.sin(a) * (haloR - 25));
      }
    }

    // Subtle translucent clock-hand guide rays behind the real rotating Sword sprites
    ctx.strokeStyle = 'rgba(255, 72, 114, 0.38)';
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(p3.hourAngle) * (haloR * 0.82), cy + Math.sin(p3.hourAngle) * (haloR * 0.82));
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 213, 74, 0.42)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(p3.minuteAngle) * (haloR * 0.94), cy + Math.sin(p3.minuteAngle) * (haloR * 0.94));
    ctx.stroke();

    // 3. Escalating Per-Hour Boss Aura & Hour Ascension FX behind Chronos
    renderTier14BossPhase3AuraBack(boss, cx, cy, haloR);

    // During REVIVING, highlight converging energy rings around Chronos
    if (isRevive) {
      const ru = Math.min(1, p3.reviveElapsed / Math.max(0.01, p3.reviveDuration));
      ctx.strokeStyle = 'rgba(255, 224, 95, 0.72)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(24, 155 * (1 - ru * 0.75)), 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  function updateTier14Boss(boss, dt) {
    const stopped = state.chronoTimeStop?.phase === 'ACTIVE';
    const bulletRewindActive = state.chronoRewind?.mode === 'BULLET_REWIND';
    const p3 = boss.tier14P3;

    if (p3?.phase === 'REVIVING') {
      updateTier14Phase3Revival(boss, dt);
      return;
    }
    if (p3?.phase === 'EXECUTING') {
      return;
    }
    if (p3?.phase === 'COMBAT') {
      if (updateTier14Phase3Clock(boss, dt)) return;
    }

    const p3Mult = getTier14Phase3Multipliers(boss);

    if (boss.rewindJerkTimer > 0) {
      boss.rewindJerkTimer = Math.max(0, boss.rewindJerkTimer - dt);
    }
    boss.p2EdgeFade = bulletRewindActive
      ? Math.min(1, (boss.p2EdgeFade || 0) + dt * 3.0)
      : Math.max(0, (boss.p2EdgeFade || 0) - dt * 2.4);

    if (!stopped) {
      let spinRate = bulletRewindActive
        ? -6.2 * p3Mult.gearSpinMult
        : (boss.phase2Triggered ? -3.4 * p3Mult.gearSpinMult : (boss.gearSpeed || 2.1));
      if (boss.rewindJerkTimer > 0) spinRate = -14.0;
      boss.gearPhase = (boss.gearPhase || 0) + spinRate * dt;
    }

    updateTier14Swords(boss, dt);

    if (stopped) return;

    // Hover inside right 1/3 (accelerated by Phase 3 Hour buffs)
    boss.phaseX += dt * 0.72 * p3Mult.bossMoveMult;
    boss.phaseY += dt * 0.58 * p3Mult.bossMoveMult;
    boss.x = boss.homeX + Math.sin(boss.phaseX) * 32;
    boss.y = boss.homeY + Math.sin(boss.phaseY) * 145;
    enforceRightThirdBound(boss);

    if (boss.hp > 0 && !boss.phase2Triggered) {
      checkAndTriggerBossPhase2(boss);
    }

    // Strictly do NOT fire new forward bullets while Bullet Rewind is active
    if (!bulletRewindActive) {
      boss.attackTimer -= dt;
      if (boss.attackTimer <= 0) {
        fireTier14BossPattern(boss);
        boss.attackTimer = (boss.phase2Triggered ? 1.42 : 1.78) / p3Mult.bossAttackRateMult;
      }
    }

    if (!p3Mult.arenaWarpActive) {
      boss.zoneCooldown -= dt;
      if (boss.zoneCooldown <= 0) {
        spawnRandomBossChronoZones(boss, p3Mult.zoneCount);
        boss.zoneCooldown = 10.0;
      }
    }

    boss.swordCooldown -= dt;
    if (boss.swordCooldown <= 0) {
      if (p3?.phase === 'COMBAT') {
        const bothOrbiting = !boss.chronosSwords || boss.chronosSwords.every(sw => sw.state === 'ORBIT');
        if (bothOrbiting) {
          const mode = boss.nextSwordMode || 'SLASH';
          boss.nextSwordMode = mode === 'SLASH' ? 'DASH' : 'SLASH';
          if (mode === 'SLASH') {
            triggerTier14SwordSlash(boss);
          } else {
            triggerTier14SwordThrust(boss);
          }
          boss.swordCooldown = 5.8 / Math.min(1.35, p3Mult.swordCooldownMult);
        } else {
          boss.swordCooldown = 0.6;
        }
      } else {
        const mode = boss.nextSwordMode || 'SLASH';
        boss.nextSwordMode = mode === 'SLASH' ? 'DASH' : 'SLASH';
        if (mode === 'SLASH') {
          triggerTier14SwordSlash(boss);
        } else {
          triggerTier14SwordThrust(boss);
        }
        // In Phase 2, second sword frequently follows up with the complementary strike!
        if (boss.phase2Triggered && Math.random() < 0.45) {
          if (mode === 'SLASH') triggerTier14SwordThrust(boss);
          else triggerTier14SwordSlash(boss);
        }
        boss.swordCooldown = (boss.phase2Triggered ? 3.4 : 4.4) / p3Mult.swordCooldownMult;
      }
    }

    if (boss.phase2Triggered && boss.phase2Active && !state.chronoRewind && !state.chronoRewindFx) {
      boss.rewindCooldown -= dt;
      if (boss.rewindCooldown <= 0) {
        if ((boss.p2RewindNext || 'BULLET') === 'BULLET') {
          startTier14BulletRewind(boss);
          boss.p2RewindNext = 'SNAP';
          boss.rewindCooldown = p3Mult.rewindBuffed ? 4.0 : 5.8;
        } else {
          startTier14Rewind(boss);
          boss.p2RewindNext = 'BULLET';
          boss.rewindCooldown = p3Mult.rewindBuffed ? 4.4 : 6.2;
        }
      }
    }
  }

  // ============================================================================
  // 11c. TIER 15 ACID BIO-CHEMICAL BOSS & MINIONS (DISPLAYED STAGE 5)
  // ============================================================================
  function spawnAcidSprayDroplet(x, y, vx, vy, opts = {}) {
    const cap = CONFIG.TIER15_SPRAY_MAX_DROPLETS || 145;
    if (state.acidSprays.length >= cap) {
      if (opts.force) state.acidSprays.shift();
      else return null;
    }
    const d = {
      x,
      y,
      prevX: x,
      prevY: y,
      vx,
      vy,
      radius: opts.radius ?? 5.5,
      age: 0,
      maxLife: opts.maxLife ?? 3.4,
      isMinion: !!opts.isMinion,
      glowSeed: Math.random() * Math.PI * 2
    };
    state.acidSprays.push(d);
    return d;
  }

  function spawnAcidPool(x, y, opts = {}) {
    const radius = opts.radius ?? CONFIG.TIER15_POOL_RADIUS ?? 72;
    const life = opts.life ?? CONFIG.TIER15_POOL_LIFE ?? 5.5;
    const cap = opts.cap ?? CONFIG.TIER15_POOL_CAP ?? 5;
    if (state.acidPools.length >= cap) {
      state.acidPools.shift();
    }
    const cx = Math.max(46, Math.min(CONFIG.CANVAS_WIDTH - 46, x));
    const cy = Math.max(76, Math.min(CONFIG.CANVAS_HEIGHT - 34, y));
    const bubbles = [];
    for (let i = 0; i < 11; i++) {
      bubbles.push({
        a: (i / 11) * Math.PI * 2 + (Math.random() - 0.5) * 0.45,
        dist: 0.14 + Math.random() * 0.68,
        size: 3.4 + (i % 3) * 2.1,
        speed: 0.9 + Math.random() * 0.85,
        phase: Math.random()
      });
    }
    const fumes = [];
    for (let i = 0; i < 6; i++) {
      fumes.push({
        xOff: (Math.random() - 0.5) * 1.15,
        yOff: (Math.random() - 0.5) * 0.72,
        speed: 0.45 + Math.random() * 0.4,
        phase: Math.random(),
        size: 7 + (i % 3) * 3.5
      });
    }
    const pool = {
      x: cx,
      y: cy,
      radius,
      life,
      maxLife: life,
      age: 0,
      rot: Math.random() * Math.PI * 2,
      isMinion: !!opts.isMinion,
      bubbles,
      fumes
    };
    state.acidPools.push(pool);
    return pool;
  }

  function fireAcidCoreBomb(originX, originY, targetX, targetY, opts = {}) {
    const p = state.player;
    const rawTx = targetX ?? (p ? p.x : 220);
    const rawTy = targetY ?? (p ? p.y : CONFIG.CANVAS_HEIGHT / 2);
    const tx = Math.max(64, Math.min(CONFIG.PLAYER_MAX_RIGHT_X - 18, rawTx));
    const ty = Math.max(88, Math.min(CONFIG.CANVAS_HEIGHT - 52, rawTy));
    const dx = tx - originX;
    const dy = ty - originY;
    const dist = Math.max(12, Math.hypot(dx, dy));
    const speed = opts.speed ?? (state.boss?.phase2Triggered ? (CONFIG.TIER15_BOMB_SPEED_P2 || 610) : (CONFIG.TIER15_BOMB_SPEED || 540));
    const bomb = {
      x: originX,
      y: originY,
      prevX: originX,
      prevY: originY,
      vx: (dx / dist) * speed,
      vy: (dy / dist) * speed,
      speed,
      targetX: tx,
      targetY: ty,
      remainingDist: dist,
      radius: opts.radius ?? 9,
      poolRadius: opts.poolRadius ?? CONFIG.TIER15_POOL_RADIUS ?? 72,
      poolLife: opts.poolLife ?? CONFIG.TIER15_POOL_LIFE ?? 5.5,
      age: 0,
      isMinion: !!opts.isMinion
    };
    state.acidBombs.push(bomb);
    spawnExplosion(originX, originY, '#8dff2b', 9);
    return bomb;
  }

  function detonateAcidBomb(bomb, bx = bomb.targetX, by = bomb.targetY) {
    spawnAcidPool(bx, by, { radius: bomb.poolRadius, life: bomb.poolLife, isMinion: !!bomb.isMinion });
    spawnExplosion(bx, by, '#7cff2b', 18);
    spawnExplosion(bx, by, '#e7ff78', 8);
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2 + Math.random() * 0.35;
      const spd = 70 + Math.random() * 115;
      state.particles.push({
        x: bx,
        y: by,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: 3 + (k % 2),
        color: k % 2 === 0 ? '#7cff2b' : '#d8ff5e',
        life: 0.35 + Math.random() * 0.25
      });
    }
  }

  let acidJetUid = 0;

  function createTier15Jet(boss, cannonIndex, angle, kind = 'SPRAY', nonLethal = false) {
    const muzzles = getWorldMuzzles(boss.x, boss.y, boss.spec, false, boss.scale);
    const m = muzzles[cannonIndex] || muzzles[0] || { x: boss.x - 16, y: boss.y };
    const wallDist = computeRayDistanceToScreenEdge(m.x, m.y, angle);
    const extendedLen = Math.max(wallDist + 360, 1580);
    return {
      id: `acid-jet-${++acidJetUid}`,
      bossId: boss.id,
      cannonIndex,
      kind, // 'SPRAY' | 'GAS_FAN'
      phase: kind === 'GAS_FAN' ? 'ACTIVE' : 'WARN', // 'WARN' | 'ACTIVE'
      ox: m.x,
      oy: m.y,
      angle,
      wallDist,
      fullLen: extendedLen,
      currentLen: 0,
      elapsed: 0,
      activeElapsed: 0,
      fade: 1,
      nonLethal,
      sparkAccum: 0,
      plumeClouds: [],
      powderMotes: [],
      emitAccum: 0,
      moteAccum: 0,
      emitSeq: 0,
      warnPuffAccum: 0
    };
  }

  let acidDrumUid = 0;

  function spawnAcidDrum(originX, originY, targetX, targetY, opts = {}) {
    const p = state.player;
    const rawTx = targetX ?? (p ? p.x : 220);
    const rawTy = targetY ?? (p ? p.y : CONFIG.CANVAS_HEIGHT / 2);
    const tx = Math.max(68, Math.min(CONFIG.PLAYER_MAX_RIGHT_X - 24, rawTx));
    const ty = Math.max(92, Math.min(CONFIG.CANVAS_HEIGHT - 54, rawTy));
    const dx = tx - originX;
    const dy = ty - originY;
    const dist = Math.max(40, Math.hypot(dx, dy));
    const baseSpeed = state.boss?.phase2Triggered
      ? (CONFIG.TIER15_DRUM_SPEED_P2 || 490)
      : (CONFIG.TIER15_DRUM_SPEED || 430);
    const speed = opts.speed ?? baseSpeed;
    const travelTime = Math.max(1.05, dist / speed);
    const arcHeight = opts.arcHeight ?? Math.min(185, 92 + dist * 0.085);
    const drum = {
      id: `acid-drum-${++acidDrumUid}`,
      startX: originX,
      startY: originY,
      x: originX,
      y: originY,
      groundX: originX,
      groundY: originY,
      targetX: tx,
      targetY: ty,
      age: 0,
      travelTime,
      arcHeight,
      u: 0,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() < 0.5 ? -1 : 1) * (3.8 + Math.random() * 1.6),
      radius: opts.radius ?? 28,
      blastRadius: opts.blastRadius ?? (CONFIG.TIER15_DRUM_BLAST_RADIUS || 92),
      damage: opts.damage ?? (CONFIG.TIER15_DRUM_DAMAGE ?? 1),
      poolRadius: opts.poolRadius ?? (CONFIG.TIER15_DRUM_POOL_RADIUS || 84),
      poolLife: opts.poolLife ?? (CONFIG.TIER15_DRUM_POOL_LIFE || 6.0),
      leakAccum: 0
    };
    state.acidDrums.push(drum);
    return drum;
  }

  function launchTier15AcidDrums(boss) {
    if (!boss || boss.tier !== 15) return null;
    const count = boss.phase2Triggered ? 3 : 2;
    const p = state.player;
    const px = p ? p.x : 220;
    const py = p ? p.y : CONFIG.CANVAS_HEIGHT / 2;
    const launched = [];
    const queue = [];

    for (let i = 0; i < count; i++) {
      const originX = CONFIG.CANVAS_WIDTH + 48;
      const originY = Math.max(88, Math.min(CONFIG.CANVAS_HEIGHT - 74, boss.y + (i - (count - 1) * 0.5) * 95));
      let tx = px;
      let ty = py;
      if (i > 0) {
        const ang = (i === 1 ? -0.95 : 1.05) + (Math.random() - 0.5) * 0.55;
        const spread = 115 + Math.random() * 75;
        tx = px + Math.cos(ang) * spread;
        ty = py + Math.sin(ang) * spread;
      }
      tx = Math.max(68, Math.min(CONFIG.PLAYER_MAX_RIGHT_X - 24, tx));
      ty = Math.max(92, Math.min(CONFIG.CANVAS_HEIGHT - 54, ty));
      const spec = { originX, originY, targetX: tx, targetY: ty };
      if (i === 0) {
        launched.push(spawnAcidDrum(spec.originX, spec.originY, spec.targetX, spec.targetY));
      } else {
        queue.push(spec);
      }
    }

    // Drums launch in parallel without interrupting continuous morning-glory sprays
    boss.acidDrumQueue = queue;
    boss.acidDrumDelay = queue.length > 0 ? 0.38 : 0;
    boss.acidDrumFlashTimer = 1.6;
    return launched[0] || null;
  }

  function detonateAcidDrum(drum, bx = drum.targetX, by = drum.targetY) {
    const dmg = drum.damage ?? CONFIG.TIER15_DRUM_DAMAGE ?? 1;
    const blastRadius = drum.blastRadius ?? CONFIG.TIER15_DRUM_BLAST_RADIUS ?? 92;
    const p = state.player;
    if (p && p.hp > 0) {
      if (Math.hypot(p.x - bx, p.y - by) <= blastRadius + p.hitboxRadius) {
        damagePlayer(dmg, 'ACID DRUM', 0, null, CONFIG.TIER15_EXPOSURE_DRUM_HIT || 40);
      }
    }

    spawnAcidPool(bx, by, {
      radius: drum.poolRadius ?? CONFIG.TIER15_DRUM_POOL_RADIUS ?? 84,
      life: drum.poolLife ?? CONFIG.TIER15_DRUM_POOL_LIFE ?? 6.0,
      force: true
    });

    const shards = [];
    for (let s = 0; s < 12; s++) {
      const a = (s / 12) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
      const spd = 175 + Math.random() * 240;
      shards.push({
        x: bx,
        y: by,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 55,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 16,
        w: 9 + (s % 3) * 2.5,
        h: 5 + (s % 2) * 2.5,
        color: s % 3 === 0 ? '#242b34' : '#ffd836'
      });
    }

    const droplets = [];
    for (let d = 0; d < 20; d++) {
      const a = (d / 20) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
      const spd = 110 + Math.random() * 250;
      droplets.push({
        x: bx,
        y: by,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        r: 4.5 + (d % 4) * 1.8,
        color: d % 3 === 0 ? '#eaff7a' : (d % 2 === 0 ? '#8cff36' : '#3ed424')
      });
    }

    state.acidExplosions.push({
      x: bx,
      y: by,
      age: 0,
      life: 0.58,
      radius: blastRadius,
      shards,
      droplets
    });

    for (let g = 0; g < 6; g++) {
      const a = (g / 6) * Math.PI * 2 + Math.random() * 0.4;
      const spd = 65 + Math.random() * 95;
      spawnAcidGasPuff(bx, by, Math.cos(a) * spd, Math.sin(a) * spd, {
        startSize: 38,
        endSize: 130,
        life: 0.72,
        alpha: 0.62,
        force: true
      });
    }

    for (let k = 0; k < 22; k++) {
      const a = (k / 22) * Math.PI * 2 + (Math.random() - 0.5) * 0.28;
      const spd = 110 + Math.random() * 240;
      state.particles.push({
        x: bx,
        y: by,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: 3 + (k % 3),
        color: k % 4 === 0 ? '#ffd836' : (k % 2 === 0 ? '#7cff2b' : '#e6ff6a'),
        life: 0.36 + Math.random() * 0.28
      });
    }

    spawnExplosion(bx, by, '#7cff2b', 30);
    spawnExplosion(bx, by, '#ffd836', 16);
    triggerCameraShake(0.28, 6.2);
  }

  function startTier15AcidSpray(boss) {
    if (!boss || boss.tier !== 15) return false;
    boss.acidMode = 'SPRAY_WARN';
    boss.acidTimer = CONFIG.TIER15_SPRAY_WARN || 0.72;
    boss.acidSprayTick = 0;
    boss.acidSprayTime = 0;
    const ang0 = Math.PI + 0.42;
    const ang1 = Math.PI - 0.42;
    boss.acidCannonAngles = [ang0, ang1];
    state.acidJets = state.acidJets.filter(j => j.kind !== 'SPRAY');
    state.acidJets.push(
      createTier15Jet(boss, 0, ang0, 'SPRAY', false),
      createTier15Jet(boss, 1, ang1, 'SPRAY', false)
    );
    return true;
  }

  function initTier15Boss(boss) {
    boss.acidMode = 'IDLE'; // 'IDLE' | 'SPRAY_WARN' | 'SPRAY_ACTIVE' | 'GAS_BURST'
    boss.acidTimer = 0.25;
    boss.acidSprayTime = 0;
    boss.acidSprayTick = 0;
    boss.acidCannonAngles = [Math.PI + 0.42, Math.PI - 0.42];
    boss.acidDrumCooldown = 4.6;
    boss.acidDrumFlashTimer = 0;
    boss.acidDrumQueue = [];
    boss.acidDrumDelay = 0;
    boss.acidBombTimer = 2.6;
  }

  /**
   * Triggers lethal bio-corrosive execution when player acid exposure reaches 100%.
   */
  function killPlayerByAcidExposure() {
    const p = state.player;
    if (!p || state.debugInvincible || state.acidExecution) return false;
    p.hp = 0;
    p.invulnTimer = 0;
    p.hitFlashTimer = 0.45;
    p.acidExposure = CONFIG.TIER15_EXPOSURE_MAX || 100;
    p.acidExposureFlash = 0.6;

    const bubbles = [];
    for (let i = 0; i < 18; i++) {
      bubbles.push({
        a: (i / 18) * Math.PI * 2 + (Math.random() - 0.5) * 0.3,
        dist: 10 + Math.random() * 28,
        size: 3.5 + (i % 4) * 1.6,
        rise: 24 + Math.random() * 44,
        phase: Math.random()
      });
    }
    const droplets = [];
    for (let i = 0; i < 24; i++) {
      const ang = (i / 24) * Math.PI * 2 + (Math.random() - 0.5) * 0.22;
      const spd = 140 + Math.random() * 260;
      droplets.push({
        x: p.x,
        y: p.y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 4 + (i % 4) * 1.8,
        color: i % 3 === 0 ? '#ecff82' : (i % 2 === 0 ? '#7cff2b' : '#36cf22')
      });
    }

    state.acidExecution = {
      elapsed: 0,
      duration: CONFIG.TIER15_EXECUTION_DURATION || 1.45,
      x: p.x,
      y: p.y,
      burstDone: false,
      bubbles,
      droplets
    };
    spawnExplosion(p.x, p.y, '#7cff2b', 22);
    triggerCameraShake(0.32, 6.0);
    state.floatingTexts.push({
      text: '피폭 100% · 산성 처형!',
      x: CONFIG.CANVAS_WIDTH / 2,
      y: 190,
      color: '#b8ff42',
      timer: 1.8,
      stationary: true
    });
    updateHudBadges();
    return true;
  }

  /**
   * Accumulates player acid exposure percentage and executes upon reaching 100%.
   */
  function addAcidExposure(amount, sourceLabel = 'ACID', opts = {}) {
    const p = state.player;
    if (!p || amount <= 0 || state.mode !== 'PLAYING' || state.acidExecution) return 0;
    const maxExp = CONFIG.TIER15_EXPOSURE_MAX || 100;
    const prev = p.acidExposure || 0;
    const next = Math.min(maxExp, prev + amount);
    p.acidExposure = next;
    p.acidExposureFlash = 0.48;
    if (!opts.silent && next > prev) {
      state.floatingTexts.push({
        text: `+${amount}% 피폭`,
        x: p.x,
        y: p.y - 46,
        color: next >= 75 ? '#ff7448' : '#a8ff46',
        timer: 1.05
      });
    }
    if (next >= maxExp) {
      killPlayerByAcidExposure();
    }
    void sourceLabel;
    return next;
  }

  function updateAcidExecution(dt) {
    const ex = state.acidExecution;
    const p = state.player;
    if (!ex || !p) return;
    ex.elapsed += dt;
    p.x = ex.x;
    p.y = ex.y;

    if (!ex.burstDone && ex.elapsed >= 0.56) {
      ex.burstDone = true;
      spawnExplosion(ex.x, ex.y, '#7cff2b', 38);
      spawnExplosion(ex.x, ex.y, '#eaff70', 22);
      triggerCameraShake(0.45, 9.0);
    }

    if (ex.burstDone && ex.droplets) {
      const damp = Math.max(0.15, 1 - 2.2 * dt);
      for (const dr of ex.droplets) {
        dr.x += dr.vx * dt;
        dr.y += dr.vy * dt;
        dr.vx *= damp;
        dr.vy *= damp;
      }
    }

    if (state.cameraShake.timer > 0) {
      state.cameraShake.timer = Math.max(0, state.cameraShake.timer - dt);
    }
    stepParticles(dt);

    if (ex.elapsed >= ex.duration) {
      state.acidExecution = null;
      triggerGameOver();
    }
  }

  function renderAcidExecution() {
    const ex = state.acidExecution;
    if (!ex) return;
    const W = CONFIG.CANVAS_WIDTH;
    const H = CONFIG.CANVAS_HEIGHT;
    const t = ex.elapsed;
    const u = Math.min(1, t / Math.max(0.01, ex.duration));

    ctx.save();
    // Full-screen radioactive acid surge veil during execution
    const flash = !ex.burstDone
      ? 0.14 + 0.16 * (t / 0.56)
      : Math.max(0.14, 0.42 * (1 - (t - 0.56) / Math.max(0.01, ex.duration - 0.56)));
    ctx.fillStyle = `rgba(42, 224, 34, ${flash.toFixed(2)})`;
    ctx.fillRect(0, 0, W, H);

    const cx = Math.round(ex.x);
    const cy = Math.round(ex.y);

    if (!ex.burstDone) {
      const bu = Math.min(1, t / 0.56);
      const containmentR = 54 - bu * 22;
      const orbGrad = makeSafeRadialGradient(cx, cy, 4, cx, cy, containmentR + 14, [
        [0, 'rgba(218, 255, 128, 0.72)'],
        [0.65, 'rgba(72, 232, 42, 0.48)'],
        [1, 'rgba(20, 120, 26, 0)']
      ]);
      ctx.fillStyle = orbGrad || 'rgba(72, 232, 42, 0.50)';
      ctx.beginPath();
      ctx.arc(cx, cy, containmentR + 14, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = bu > 0.65 ? '#eaff78' : '#78ff38';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, containmentR, 0, Math.PI * 2);
      ctx.stroke();

      for (const bb of ex.bubbles) {
        const bp = (bu * 1.4 + bb.phase) % 1;
        const bx = cx + Math.cos(bb.a + t * 4) * bb.dist * (1 - bu * 0.4);
        const by = cy + Math.sin(bb.a + t * 4) * bb.dist * 0.75 - bp * bb.rise * 0.4;
        ctx.fillStyle = bp > 0.6 ? '#eaff92' : '#7cff2b';
        ctx.beginPath();
        ctx.arc(Math.round(bx), Math.round(by), bb.size, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      const bu = Math.min(1, (t - 0.56) / Math.max(0.01, ex.duration - 0.56));
      const splashDrawn = drawAcidLocalSheetFrame(
        'effects/Acid_Bio/Acid_Splash_Burst_Sheet.png',
        96,
        96,
        Math.min(7, bu * 9),
        cx,
        cy,
        240,
        240,
        0.5
      );
      if (!splashDrawn) {
        ctx.fillStyle = `rgba(124, 255, 43, ${(0.72 * (1 - bu)).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(cx, cy, 34 + bu * 95, 0, Math.PI * 2);
        ctx.fill();
      }

      if (ex.droplets) {
        ctx.globalAlpha = Math.max(0, 1 - bu * 0.9);
        for (const dr of ex.droplets) {
          ctx.fillStyle = dr.color;
          ctx.beginPath();
          ctx.arc(Math.round(dr.x), Math.round(dr.y), Math.max(1.5, dr.r * (1 - bu * 0.5)), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
    }

    // Pulsing warning banner
    const warnPulse = 0.72 + 0.28 * Math.sin(u * 24);
    ctx.fillStyle = `rgba(10, 28, 12, ${(0.82 * warnPulse).toFixed(2)})`;
    ctx.fillRect(W / 2 - 190, 118, 380, 42);
    ctx.strokeStyle = '#a8ff42';
    ctx.lineWidth = 2;
    ctx.strokeRect(W / 2 - 190, 118, 380, 42);
    ctx.fillStyle = '#e6ff84';
    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('피폭 100% · CORROSIVE EXECUTION', W / 2, 146);
    ctx.restore();
  }

  function makeTier15GasCloud(x, y, vx, vy, startSize, endSize, life, frameOffset = 0) {
    return {
      x,
      y,
      vx,
      vy,
      startSize,
      endSize,
      size: startSize,
      age: 0,
      life,
      frameOffset,
      spin: (Math.random() - 0.5) * 0.45,
      rot: Math.random() * Math.PI * 2,
      alpha: 0.72 + Math.random() * 0.22
    };
  }

  function enterTier15Phase2(boss) {
    if (!boss || boss.tier !== 15) return false;
    boss.phase2Active = true;
    const dur = CONFIG.TIER15_GAS_BURST_DURATION || 1.95;
    boss.acidMode = 'GAS_BURST';
    boss.acidTimer = dur;
    boss.acidDrumQueue = [];
    boss.acidDrumDelay = 0;
    state.acidJets = [];

    const eruptionClouds = [];
    for (let i = 0; i < 36; i++) {
      const frac = i / 35 - 0.5;
      const ang = Math.PI + frac * 2.55 + (Math.random() - 0.5) * 0.16;
      const spd = 380 + Math.random() * 540;
      const startSize = 54 + Math.random() * 28;
      const endSize = 210 + Math.random() * 120;
      eruptionClouds.push(makeTier15GasCloud(
        boss.x - 12 + (Math.random() - 0.5) * 28,
        boss.y + (Math.random() - 0.5) * 44,
        Math.cos(ang) * spd,
        Math.sin(ang) * spd,
        startSize,
        endSize,
        1.35 + Math.random() * 0.65,
        i % 6
      ));
    }

    const ambientClouds = [];
    const W = CONFIG.CANVAS_WIDTH;
    const H = CONFIG.CANVAS_HEIGHT;
    const spanW = W + 320;
    // Layer 0: 18 deep wide rolling smog clouds stratified cleanly across map interior (6 cols x 3 rows)
    for (let i = 0; i < 18; i++) {
      const col = i % 6;
      const row = Math.floor(i / 6);
      const cx = -140 + ((col + 0.5 + (Math.random() - 0.5) * 0.5) / 6) * spanW;
      const cy = 96 + ((row + 0.5 + (Math.random() - 0.5) * 0.45) / 3) * (H - 150);
      ambientClouds.push({
        x: cx,
        y: Math.max(76, Math.min(H - 36, cy)),
        vx: -(32 + (i % 5) * 6),
        bobPhase: i * 0.95,
        bobAmp: 14 + (i % 3) * 6,
        size: 210 + (i % 4) * 32,
        rot: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.22,
        frameOffset: i % 6,
        alpha: 0.38 + (i % 3) * 0.05,
        layer: 0
      });
    }
    // Layer 1: 22 mid billowing interior clouds across the map (6 cols x 4 rows)
    for (let k = 0; k < 22; k++) {
      const col = k % 6;
      const row = Math.floor(k / 6);
      const cx = -120 + ((col + 0.5 + (Math.random() - 0.5) * 0.6) / 6) * (W + 260);
      const cy = 84 + ((row + 0.5 + (Math.random() - 0.5) * 0.55) / 4) * (H - 130);
      ambientClouds.push({
        x: cx,
        y: Math.max(72, Math.min(H - 32, cy)),
        vx: -(62 + (k % 5) * 11),
        bobPhase: k * 1.27,
        bobAmp: 10 + (k % 3) * 5,
        size: 118 + (k % 5) * 17,
        rot: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.34,
        frameOffset: (k + 2) % 6,
        alpha: 0.42 + (k % 4) * 0.04,
        layer: 1
      });
    }

    state.acidGas = {
      phase: 'BURST',
      elapsed: 0,
      burstDuration: dur,
      opacity: 0,
      driftPhase: 0,
      exposureTickAccum: 0,
      originX: boss.x,
      originY: boss.y,
      waveFrontX: boss.x,
      ventTimer: 0,
      ambientVentTimer: 0,
      eruptionClouds,
      ambientClouds
    };

    spawnExplosion(boss.x, boss.y, '#7cff2b', 34);
    spawnExplosion(boss.x, boss.y, '#d8ff66', 24);
    triggerCameraShake(0.45, 8.0);
    state.floatingTexts.push({
      text: 'PHASE 2 · 전맵 독성 가스 확산! 3초마다 피폭 +2%!',
      x: CONFIG.CANVAS_WIDTH / 2,
      y: 215,
      color: '#9aff42',
      timer: 2.6,
      stationary: true
    });
    return true;
  }

  function updateTier15Boss(boss, dt) {
    const isSpraying = boss.acidMode === 'SPRAY_WARN' || boss.acidMode === 'SPRAY_ACTIVE';
    boss.phaseX += dt * (boss.phase2Triggered ? 0.92 : 0.72);
    boss.phaseY += dt * (boss.phase2Triggered ? 0.80 : 0.62) * (isSpraying ? 0.42 : 1);
    boss.x = boss.homeX + Math.sin(boss.phaseX) * 28;
    boss.y = boss.homeY + Math.sin(boss.phaseY) * 145;
    enforceRightThirdBound(boss);

    if (boss.hp > 0 && !boss.phase2Triggered) {
      checkAndTriggerBossPhase2(boss);
    }

    const muzzles = getWorldMuzzles(boss.x, boss.y, boss.spec, false, boss.scale);
    const cUpper = muzzles[0] || { x: boss.x - 16, y: boss.y - 20 };
    const cLower = muzzles[1] || { x: boss.x - 16, y: boss.y + 20 };
    const cCore = muzzles[2] || { x: boss.x, y: boss.y };

    if (boss.acidMode === 'GAS_BURST') {
      boss.acidTimer -= dt;
      if (state.particles.length < 210 && Math.random() < 0.75) {
        const a = Math.PI + (Math.random() - 0.5) * 2.5;
        const spd = 280 + Math.random() * 440;
        state.particles.push({
          x: boss.x - 16,
          y: boss.y + (Math.random() - 0.5) * 44,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          size: 4 + Math.floor(Math.random() * 4),
          color: Math.random() < 0.55 ? '#58dd28' : '#b7ff4a',
          life: 0.75 + Math.random() * 0.55
        });
      }
      if (boss.acidTimer <= 0) {
        startTier15AcidSpray(boss);
      }
      return;
    }

    boss.acidBombTimer -= dt;
    if (boss.acidBombTimer <= 0) {
      const px = state.player ? state.player.x : 220;
      const py = state.player ? state.player.y : CONFIG.CANVAS_HEIGHT / 2;
      fireAcidCoreBomb(cCore.x, cCore.y, px, py);
      boss.acidBombTimer = boss.phase2Triggered ? 2.6 : 3.2;
    }

    // Parallel yellow acid drum launch scheduler (never interrupts continuous morning-glory spray)
    boss.acidDrumFlashTimer = Math.max(0, (boss.acidDrumFlashTimer || 0) - dt);
    if (boss.acidDrumQueue && boss.acidDrumQueue.length > 0) {
      boss.acidDrumDelay = (boss.acidDrumDelay || 0) - dt;
      if (boss.acidDrumDelay <= 0) {
        const next = boss.acidDrumQueue.shift();
        spawnAcidDrum(next.originX, next.originY, next.targetX, next.targetY);
        boss.acidDrumDelay = 0.40;
      }
    }
    boss.acidDrumCooldown = (boss.acidDrumCooldown ?? 4.8) - dt;
    if (boss.acidDrumCooldown <= 0) {
      launchTier15AcidDrums(boss);
      boss.acidDrumCooldown = boss.phase2Triggered ? 5.2 : 6.4;
    }

    if (boss.acidMode === 'SPRAY_WARN') {
      boss.acidTimer -= dt;
      const ang0 = Math.PI + 0.42;
      const ang1 = Math.PI - 0.42;
      boss.acidCannonAngles = [ang0, ang1];
      const sprayJets = state.acidJets.filter(j => j.kind === 'SPRAY');
      if (sprayJets.length < 2) {
        state.acidJets = state.acidJets.filter(j => j.kind !== 'SPRAY');
        state.acidJets.push(
          createTier15Jet(boss, 0, ang0, 'SPRAY', false),
          createTier15Jet(boss, 1, ang1, 'SPRAY', false)
        );
      } else {
        for (const jet of sprayJets) {
          const m = jet.cannonIndex === 0 ? cUpper : cLower;
          jet.ox = m.x;
          jet.oy = m.y;
          jet.angle = jet.cannonIndex === 0 ? ang0 : ang1;
          jet.phase = 'WARN';
          jet.wallDist = computeRayDistanceToScreenEdge(m.x, m.y, jet.angle);
          const extLen = Math.max(jet.wallDist + 360, 1580);
          jet.fullLen = extLen;
          jet.currentLen = extLen;
          jet.fade = 1;
        }
      }
      if (boss.acidTimer <= 0) {
        boss.acidMode = 'SPRAY_ACTIVE';
        boss.acidSprayTick = 0;
        for (const jet of state.acidJets) {
          if (jet.kind !== 'SPRAY') continue;
          jet.phase = 'ACTIVE';
          jet.activeElapsed = 0;
          jet.currentLen = 0;
          jet.fade = 1;
          jet.emitAccum = 0.016;
          jet.moteAccum = 0.018;
        }
      }
    } else if (boss.acidMode === 'SPRAY_ACTIVE') {
      boss.acidSprayTime += dt;
      const swayFreq = boss.phase2Triggered ? 0.68 : 0.54;
      const sway = Math.sin(boss.acidSprayTime * swayFreq) * 0.24;
      const spread = 0.42 + 0.03 * Math.sin(boss.acidSprayTime * 0.50);
      const ang0 = Math.PI + sway + spread;
      const ang1 = Math.PI + sway - spread;
      boss.acidCannonAngles = [ang0, ang1];

      let sprayJets = state.acidJets.filter(j => j.kind === 'SPRAY');
      if (sprayJets.length < 2) {
        state.acidJets = state.acidJets.filter(j => j.kind !== 'SPRAY');
        const j0 = createTier15Jet(boss, 0, ang0, 'SPRAY', false);
        const j1 = createTier15Jet(boss, 1, ang1, 'SPRAY', false);
        j0.phase = j1.phase = 'ACTIVE';
        j0.activeElapsed = j1.activeElapsed = 0.3;
        j0.emitAccum = j1.emitAccum = 0.016;
        j0.moteAccum = j1.moteAccum = 0.018;
        state.acidJets.push(j0, j1);
        sprayJets = [j0, j1];
      }

      for (const jet of sprayJets) {
        const m = jet.cannonIndex === 0 ? cUpper : cLower;
        jet.ox = m.x;
        jet.oy = m.y;
        jet.angle = jet.cannonIndex === 0 ? ang0 : ang1;
        jet.wallDist = computeRayDistanceToScreenEdge(m.x, m.y, jet.angle);
        jet.fullLen = Math.max(jet.wallDist + 360, 1580);
        jet.fade = 1;
      }
    } else {
      boss.acidTimer -= dt;
      if (boss.acidTimer <= 0) {
        startTier15AcidSpray(boss);
      }
    }
  }

  function fireTier15MinionPattern(enemy) {
    const muzzles = getWorldMuzzles(enemy.x, enemy.y, enemy.spec, false, enemy.scale);
    const px = state.player ? state.player.x : 180;
    const py = state.player ? state.player.y : CONFIG.CANVAS_HEIGHT / 2;
    const expGain = CONFIG.TIER15_EXPOSURE_WAVE_HIT || 10;

    if (enemy.enemyIdx <= 2) {
      const m = muzzles[0] || { x: enemy.x - 16, y: enemy.y };
      const aim = Math.atan2(py - m.y, px - m.x);
      const speed = enemy.enemyIdx === 1 ? 175 : 185;
      if (state.enemyBullets.length < 48) {
        const eb = spawnEnemyBullet(m.x, m.y, Math.cos(aim) * speed, Math.sin(aim) * speed, 'Orb', 'Lime');
        if (eb) eb.acidExposureAmount = expGain;
      }
      spawnExplosion(m.x, m.y, '#7cff2b', 6);
    } else {
      const leftM = muzzles[0] || { x: enemy.x - 18, y: enemy.y - 12 };
      const rightM = muzzles[1] || { x: enemy.x - 18, y: enemy.y + 12 };
      const speed = enemy.enemyIdx === 3 ? 195 : 205;
      for (const [m, bias] of [[leftM, -0.06], [rightM, 0.06]]) {
        const aim = Math.atan2(py - m.y, px - m.x) + bias;
        if (state.enemyBullets.length < 48) {
          const eb = spawnEnemyBullet(m.x, m.y, Math.cos(aim) * speed, Math.sin(aim) * speed, 'Orb', 'Lime');
          if (eb) eb.acidExposureAmount = expGain;
        }
      }
      spawnExplosion(enemy.x - 12, enemy.y, '#9aff42', 8);
    }
  }

  function updateAcidSprays(dt) {
    const p = state.player;
    for (let i = state.acidSprays.length - 1; i >= 0; i--) {
      const dr = state.acidSprays[i];
      dr.prevX = dr.x;
      dr.prevY = dr.y;
      dr.age += dt;
      dr.x += dr.vx * dt;
      dr.y += dr.vy * dt;

      if (p && p.hp > 0) {
        const hitR = dr.radius + p.hitboxRadius;
        if (distSqPointToSegment(p.x, p.y, dr.prevX, dr.prevY, dr.x, dr.y) <= hitR * hitR) {
          const expGain = dr.isMinion ? (CONFIG.TIER15_EXPOSURE_WAVE_HIT || 10) : (CONFIG.TIER15_EXPOSURE_BOSS_HIT || 10);
          damagePlayer(CONFIG.TIER15_SPRAY_DAMAGE || 1, 'ACID SPRAY', 0, null, expGain);
          state.acidSprays.splice(i, 1);
          continue;
        }
      }
      if (
        dr.age >= dr.maxLife ||
        dr.x < -40 || dr.x > CONFIG.CANVAS_WIDTH + 60 ||
        dr.y < 10 || dr.y > CONFIG.CANVAS_HEIGHT + 40
      ) {
        state.acidSprays.splice(i, 1);
      }
    }
  }

  function updateAcidBombs(dt) {
    const p = state.player;
    for (let i = state.acidBombs.length - 1; i >= 0; i--) {
      const b = state.acidBombs[i];
      b.prevX = b.x;
      b.prevY = b.y;
      b.age += dt;
      const stepDist = b.speed * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.remainingDist -= stepDist;

      if (p && p.hp > 0) {
        const hitR = b.radius + p.hitboxRadius;
        if (distSqPointToSegment(p.x, p.y, b.prevX, b.prevY, b.x, b.y) <= hitR * hitR) {
          const expGain = b.isMinion ? (CONFIG.TIER15_EXPOSURE_WAVE_HIT || 10) : (CONFIG.TIER15_EXPOSURE_BOSS_HIT || 10);
          damagePlayer(CONFIG.ENEMY_BULLET_DAMAGE || 1, 'ACID BOMB', 0, null, expGain);
          detonateAcidBomb(b, b.x, b.y);
          state.acidBombs.splice(i, 1);
          continue;
        }
      }

      if (b.remainingDist <= 0) {
        detonateAcidBomb(b, b.targetX, b.targetY);
        state.acidBombs.splice(i, 1);
      }
    }
  }

  function updateAcidPools(dt) {
    const p = state.player;
    for (let i = state.acidPools.length - 1; i >= 0; i--) {
      const pool = state.acidPools[i];
      pool.age += dt;
      pool.life -= dt;
      if (p && p.hp > 0) {
        const hitR = pool.radius + p.hitboxRadius - 6;
        if (Math.hypot(p.x - pool.x, p.y - pool.y) <= hitR) {
          const expGain = pool.isMinion ? (CONFIG.TIER15_EXPOSURE_WAVE_HIT || 10) : (CONFIG.TIER15_EXPOSURE_POOL_HIT || 10);
          damagePlayer(CONFIG.TIER15_POOL_DAMAGE || 1, 'ACID POOL', 0, null, expGain);
        }
      }
      if (pool.life <= 0) state.acidPools.splice(i, 1);
    }
  }

  function updateAcidGas(dt) {
    const g = state.acidGas;
    if (!g) return;
    g.elapsed += dt;
    g.driftPhase += dt;

    const W = CONFIG.CANVAS_WIDTH;
    const H = CONFIG.CANVAS_HEIGHT;
    if (g.ambientClouds) {
      for (const cl of g.ambientClouds) {
        cl.x += (cl.vx || -54) * dt;
        cl.rot = (cl.rot || 0) + (cl.spin || 0) * dt;
        if (cl.x < -cl.size) cl.x += W + cl.size * 2;
      }
    }

    // Phase 2 atmospheric gas exposure: +2% every 3.0s while Tier 15 Acid boss lives
    if (state.boss?.tier === 15 && state.boss.hp > 0 && state.player && state.player.hp > 0 && !state.acidExecution) {
      const tickInterval = CONFIG.TIER15_EXPOSURE_P2_INTERVAL || 3.0;
      g.exposureTickAccum = (g.exposureTickAccum || 0) + dt;
      while (g.exposureTickAccum >= tickInterval) {
        g.exposureTickAccum -= tickInterval;
        addAcidExposure(CONFIG.TIER15_EXPOSURE_P2_TICK || 2, 'P2 GAS', { silent: true });
        if (state.acidExecution) break;
      }
    }

    if (g.phase === 'BURST') {
      const dur = Math.max(0.01, g.burstDuration || 1.95);
      const u = Math.min(1, g.elapsed / dur);
      const sweepFrac = Math.min(1, g.elapsed / (dur * 0.78));
      const ox = g.originX ?? 1080;
      g.waveFrontX = ox - sweepFrac * (ox + 220);
      g.opacity = Math.min(1, u * u * (3 - 2 * u));

      if (g.elapsed < dur * 0.65 && state.boss?.tier === 15 && state.boss.hp > 0 && (g.eruptionClouds?.length || 0) < 80) {
        g.ventTimer = (g.ventTimer || 0) + dt;
        while (g.ventTimer >= 0.055 && g.eruptionClouds.length < 80) {
          g.ventTimer -= 0.055;
          const a = Math.PI + (Math.random() - 0.5) * 2.2;
          const spd = 420 + Math.random() * 520;
          g.eruptionClouds.push(makeTier15GasCloud(
            state.boss.x - 14,
            state.boss.y + (Math.random() - 0.5) * 38,
            Math.cos(a) * spd,
            Math.sin(a) * spd,
            46 + Math.random() * 20,
            190 + Math.random() * 110,
            1.2 + Math.random() * 0.5,
            Math.floor(Math.random() * 6)
          ));
        }
      }

      if (g.eruptionClouds) {
        const drag = Math.max(0.2, 1 - 0.52 * dt);
        for (let i = g.eruptionClouds.length - 1; i >= 0; i--) {
          const cl = g.eruptionClouds[i];
          cl.age += dt;
          cl.x += cl.vx * dt;
          cl.y += cl.vy * dt;
          cl.vx *= drag;
          cl.vy *= drag;
          cl.rot = (cl.rot || 0) + (cl.spin || 0) * dt;
          const grow = Math.min(1, cl.age / Math.max(0.01, cl.life * 0.75));
          cl.size = cl.startSize + (cl.endSize - cl.startSize) * (1 - Math.pow(1 - grow, 2));
          if (cl.age >= cl.life) g.eruptionClouds.splice(i, 1);
        }
      }

      if (u >= 1) {
        g.phase = 'ACTIVE';
        g.opacity = 1;
        g.eruptionClouds = [];
      }
    } else {
      g.opacity = 1;
      if (state.boss?.tier === 15 && state.boss.hp > 0) {
        g.ambientVentTimer = (g.ambientVentTimer || 0) + dt;
        if (g.ambientVentTimer >= 0.26) {
          g.ambientVentTimer -= 0.26;
          g.ventAlternator = (g.ventAlternator || 0) + 1;
          const fromInterior = g.ventAlternator % 2 === 0;
          const vx = fromInterior ? (360 + Math.random() * 760) : (state.boss.x - 14 + (Math.random() - 0.5) * 24);
          const vy = fromInterior ? (110 + Math.random() * (H - 180)) : (state.boss.y + (Math.random() - 0.5) * 44);
          const a = Math.PI + (Math.random() - 0.5) * 1.4;
          const spd = fromInterior ? (70 + Math.random() * 75) : (150 + Math.random() * 140);
          spawnAcidGasPuff(
            vx,
            vy,
            Math.cos(a) * spd,
            Math.sin(a) * spd,
            { startSize: 48, endSize: 165, life: 2.0, alpha: 0.38 }
          );
        }
      }
    }
  }

  function renderAcidPools() {
    for (const pool of state.acidPools) {
      const cx = Math.round(pool.x);
      const cy = Math.round(pool.y);
      const r = pool.radius;
      const appear = Math.min(1, (pool.age + 0.12) / 0.28);
      const fadeOut = Math.min(1, pool.life / 0.65);
      const curR = Math.max(8, r * appear);
      const pulse = 0.5 + 0.5 * Math.sin(pool.age * 5.2);

      ctx.save();
      ctx.globalAlpha = Math.max(0.15, fadeOut * 0.98);

      // 1. Deep scorched toxic ground halo beneath the molten acid crater
      const scorch = makeSafeRadialGradient(cx, cy, curR * 0.55, cx, cy, curR * 1.24, [
        [0, 'rgba(6, 26, 10, 0.72)'],
        [0.74, 'rgba(12, 48, 16, 0.36)'],
        [1, 'rgba(6, 24, 10, 0)']
      ]);
      ctx.fillStyle = scorch || 'rgba(8, 36, 14, 0.55)';
      ctx.beginPath();
      ctx.arc(cx, cy, curR * 1.24, 0, Math.PI * 2);
      ctx.fill();

      // 2. Entry impact shockwave ring on freshly formed crater
      if (pool.age < 0.34) {
        const spU = pool.age / 0.34;
        ctx.strokeStyle = `rgba(218, 255, 118, ${(0.82 * (1 - spU)).toFixed(2)})`;
        ctx.lineWidth = Math.max(1.5, 4 * (1 - spU));
        ctx.beginPath();
        ctx.arc(cx, cy, curR * (0.45 + spU * 0.85), 0, Math.PI * 2);
        ctx.stroke();
      }

      // 3. Crisp 128x128 animated molten Voronoi convection acid crater spritesheet
      ctx.save();
      ctx.translate(cx, cy);
      if (pool.rot) ctx.rotate(pool.rot);
      const drawSz = Math.round(curR * 2.28);
      const poolDrawn = drawAcidLocalSheetFrame(
        'effects/Acid_Bio/Acid_Pool_Sheet.png',
        128,
        128,
        pool.age * 11,
        0,
        0,
        drawSz,
        drawSz,
        0.5
      );
      if (!poolDrawn) {
        const lobes = 24;
        ctx.beginPath();
        for (let k = 0; k <= lobes; k++) {
          const a = (k / lobes) * Math.PI * 2;
          const w = 0.94 + 0.06 * Math.sin(a * 7 + 0.4);
          const px = Math.cos(a) * curR * w;
          const py = Math.sin(a) * curR * w;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = '#1d8a28';
        ctx.fill();
        ctx.strokeStyle = '#072410';
        ctx.lineWidth = 4;
        ctx.stroke();
      }
      ctx.restore();

      // 4. Rotating segmented industrial hazard perimeter ring indicating exact damage boundary
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(pool.age * 0.42);
      ctx.strokeStyle = `rgba(182, 255, 76, ${(0.34 + pulse * 0.24).toFixed(2)})`;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, curR * 0.98, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // 5. Cel-shaded dark-outlined swelling bubbles popping into caustic ripple rings + droplets
      for (const bb of pool.bubbles) {
        const cyc = ((pool.age * bb.speed + bb.phase) % 1 + 1) % 1;
        const bx = cx + Math.cos(bb.a) * curR * bb.dist;
        const by = cy + Math.sin(bb.a) * curR * bb.dist;
        if (cyc < 0.72) {
          const grow = Math.pow(cyc / 0.72, 0.75);
          const br = Math.max(1.8, bb.size * (0.40 + 0.75 * grow));
          const bY = by - grow * 4.2;
          ctx.fillStyle = '#b4ff4e';
          ctx.beginPath();
          ctx.arc(Math.round(bx), Math.round(bY), br, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#072410';
          ctx.lineWidth = 1.4;
          ctx.stroke();
          ctx.fillStyle = '#f6ffe4';
          ctx.beginPath();
          ctx.arc(Math.round(bx - br * 0.32), Math.round(bY - br * 0.32), Math.max(1.0, br * 0.28), 0, Math.PI * 2);
          ctx.fill();
        } else {
          const popU = (cyc - 0.72) / 0.28;
          ctx.strokeStyle = `rgba(222, 255, 118, ${(0.82 * (1 - popU)).toFixed(2)})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(Math.round(bx), Math.round(by - 4.2), bb.size * (0.75 + popU * 1.6), 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = '#c8ff5c';
          for (let sp = 0; sp < 3; sp++) {
            const sa = bb.a + (sp - 1) * 1.1;
            const sd = 4 + popU * 9;
            ctx.fillRect(Math.round(bx + Math.cos(sa) * sd), Math.round(by - 4.2 + Math.sin(sa) * sd - popU * 6), 2, 2);
          }
        }
      }

      // 6. Crisp rising cel-shaded vapor wisps & hot sizzling neon sparks
      if (pool.fumes) {
        for (const fm of pool.fumes) {
          const fu = ((pool.age * fm.speed + fm.phase) % 1 + 1) % 1;
          const fx = cx + fm.xOff * curR * 0.62 + Math.sin(fu * Math.PI * 2 + fm.phase * 6) * 5;
          const fy = cy + fm.yOff * curR * 0.45 - fu * (22 + curR * 0.35);
          const fAlpha = Math.sin(fu * Math.PI) * 0.55;
          if (fAlpha > 0.04) {
            ctx.save();
            ctx.globalAlpha = fadeOut * fAlpha;
            const fSz = fm.size * (1.2 + fu * 1.3);
            if (!drawAcidLocalSheetFrame('effects/Acid_Bio/Acid_Gas_Puff_Sheet.png', 64, 64, pool.age * 8 + fm.phase * 6, fx, fy, fSz, fSz, 0.5)) {
              ctx.fillStyle = '#8cff36';
              ctx.fillRect(Math.round(fx - 2), Math.round(fy - 2), 4, 4);
            }
            ctx.restore();
          }
        }
      }

      ctx.restore();
    }
  }

  function renderAcidBombs() {
    for (const b of state.acidBombs) {
      const pulse = 0.5 + 0.5 * Math.sin(b.age * 24);
      ctx.save();
      ctx.strokeStyle = `rgba(148, 255, 64, ${(0.42 + pulse * 0.34).toFixed(2)})`;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.arc(Math.round(b.targetX), Math.round(b.targetY), Math.min(28, b.poolRadius * 0.42), 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      const backA = Math.atan2(b.vy, b.vx) + Math.PI;
      for (let ti = 1; ti <= 3; ti++) {
        ctx.fillStyle = `rgba(128, 255, 52, ${(0.48 - ti * 0.12).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(Math.round(b.x + Math.cos(backA) * ti * 9), Math.round(b.y + Math.sin(backA) * ti * 9), Math.max(2, b.radius - ti * 2), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = 'rgba(110, 255, 48, 0.36)';
      ctx.beginPath();
      ctx.arc(Math.round(b.x), Math.round(b.y), b.radius * 1.65, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#8aff38';
      ctx.beginPath();
      ctx.arc(Math.round(b.x), Math.round(b.y), b.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f8ffb8';
      ctx.beginPath();
      ctx.arc(Math.round(b.x), Math.round(b.y), Math.max(2.5, b.radius * 0.48), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function spawnAcidGasPuff(x, y, vx, vy, opts = {}) {
    const cap = 110;
    if (state.acidGasPuffs.length >= cap) {
      if (opts.force) state.acidGasPuffs.shift();
      else return null;
    }
    const startSize = opts.startSize ?? 32;
    const endSize = opts.endSize ?? 128;
    const puff = {
      x,
      y,
      vx,
      vy,
      drag: opts.drag ?? 0.65,
      age: 0,
      life: opts.life ?? 1.25,
      startSize,
      endSize,
      size: startSize,
      frameOffset: opts.frameOffset ?? Math.floor(Math.random() * 6),
      rot: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.9,
      alpha: opts.alpha ?? 0.72
    };
    state.acidGasPuffs.push(puff);
    return puff;
  }

  function updateAcidGasPuffs(dt) {
    for (let i = state.acidGasPuffs.length - 1; i >= 0; i--) {
      const pf = state.acidGasPuffs[i];
      pf.age += dt;
      pf.x += pf.vx * dt;
      pf.y += pf.vy * dt;
      const d = Math.max(0.15, 1 - pf.drag * dt);
      pf.vx *= d;
      pf.vy *= d;
      pf.rot += pf.spin * dt;
      const u = Math.min(1, pf.age / Math.max(0.01, pf.life * 0.8));
      pf.size = pf.startSize + (pf.endSize - pf.startSize) * (1 - Math.pow(1 - u, 2));
      if (pf.age >= pf.life) {
        state.acidGasPuffs.splice(i, 1);
      }
    }
  }

  function updateAcidDrums(dt) {
    if (state.boss && state.boss.tier === 15 && state.boss.hp <= 0) {
      if (state.acidDrums.length > 0) state.acidDrums = [];
      return;
    }
    for (let i = state.acidDrums.length - 1; i >= 0; i--) {
      const dr = state.acidDrums[i];
      dr.age += dt;
      dr.rot += (dr.rotSpeed || 6) * dt;
      const u = Math.min(1, dr.age / Math.max(0.05, dr.travelTime));
      dr.u = u;
      dr.groundX = dr.startX + (dr.targetX - dr.startX) * u;
      dr.groundY = dr.startY + (dr.targetY - dr.startY) * u;
      dr.x = dr.groundX;
      dr.y = dr.groundY - Math.sin(u * Math.PI) * (dr.arcHeight || 130);

      dr.leakAccum = (dr.leakAccum || 0) + dt;
      if (dr.leakAccum >= 0.042 && dr.x <= CONFIG.CANVAS_WIDTH + 12) {
        dr.leakAccum -= 0.042;
        spawnAcidGasPuff(
          dr.x + (Math.random() - 0.5) * 16,
          dr.y + (Math.random() - 0.5) * 16,
          24 + (Math.random() - 0.5) * 44,
          (Math.random() - 0.5) * 44,
          { startSize: 28, endSize: 82, life: 0.48, alpha: 0.50, drag: 1.4 }
        );
      }

      if (u >= 1) {
        detonateAcidDrum(dr, dr.targetX, dr.targetY);
        state.acidDrums.splice(i, 1);
      }
    }
  }

  function updateAcidExplosions(dt) {
    for (let i = state.acidExplosions.length - 1; i >= 0; i--) {
      const ex = state.acidExplosions[i];
      ex.age += dt;
      if (ex.shards) {
        for (const s of ex.shards) {
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.vy += 320 * dt;
          s.rot += s.rotSpeed * dt;
        }
      }
      if (ex.droplets) {
        for (const d of ex.droplets) {
          d.x += d.vx * dt;
          d.y += d.vy * dt;
          const damp = Math.max(0.1, 1 - 2.6 * dt);
          d.vx *= damp;
          d.vy *= damp;
        }
      }
      if (ex.age >= ex.life) {
        state.acidExplosions.splice(i, 1);
      }
    }
  }

  const ACID_PLUME_REF_DIST = 640;

  function getAcidPlumeFlareDist(wallDist) {
    return Math.max(460, Math.min(wallDist || ACID_PLUME_REF_DIST, 660));
  }

  /**
   * Morning-glory (나팔꽃) concave trumpet flare half-width: short pressurized nozzle
   * stem blooming smoothly into a wide, organic extinguisher mist/foam bell.
   */
  function getAcidPlumeHalfWidth(u, maxFlare = 175) {
    const c = Math.max(0, u);
    const core = Math.min(1, c);
    const extra = Math.max(0, c - 1);
    return 5 + 10 * core + maxFlare * Math.pow(core, 2.25) + extra * maxFlare * 0.42;
  }

  const ACID_PLUME_LANES = [0, -0.72, 0.72, 0, -0.36, 0.36, -1.0, 1.0, 0, -0.58, 0.58, -0.22, 0.22];

  function advanceAcidPlumeParticle(pt, stepDt) {
    pt.age += stepDt;
    pt.dist += pt.speed * stepDt;
    pt.speed *= Math.max(0.2, 1 - pt.drag * stepDt);
    const u = pt.dist / Math.max(1, pt.flareDist);
    const spread = getAcidPlumeHalfWidth(u, pt.maxFlare);
    const swirl = Math.sin(pt.age * 3.8 + pt.seed) * (3 + Math.min(1.4, u) * 14);
    const lat = pt.lane * spread + swirl;
    pt.x = pt.originX + pt.cosA * pt.dist - pt.sinA * lat;
    pt.y = pt.originY + pt.sinA * pt.dist + pt.cosA * lat;
    return u;
  }

  function updateAcidJets(dt) {
    if (!state.boss || state.boss.tier !== 15 || state.boss.hp <= 0) {
      if (state.acidJets.length > 0) state.acidJets = [];
      return;
    }
    const p = state.player;
    const moteColors = ['#d8ff72', '#8cff32', '#42dc24'];
    for (let i = state.acidJets.length - 1; i >= 0; i--) {
      const jet = state.acidJets[i];
      jet.elapsed += dt;
      if (!jet.plumeClouds) jet.plumeClouds = [];
      if (!jet.powderMotes) jet.powderMotes = [];
      const flareDist = getAcidPlumeFlareDist(jet.wallDist);
      const ca = Math.cos(jet.angle);
      const sa = Math.sin(jet.angle);

      if (jet.phase === 'WARN') {
        jet.currentLen = 0;
        jet.warnPuffAccum = (jet.warnPuffAccum || 0) + dt;
        while (jet.warnPuffAccum >= 0.045) {
          jet.warnPuffAccum -= 0.045;
          if (jet.powderMotes.length >= 30) jet.powderMotes.shift();
          jet.powderMotes.push({
            originX: jet.ox,
            originY: jet.oy,
            cosA: ca,
            sinA: sa,
            flareDist,
            dist: 0,
            speed: 240 + Math.random() * 80,
            drag: 0.45,
            maxFlare: 26,
            lane: (Math.random() - 0.5) * 1.4,
            size: 2 + Math.floor(Math.random() * 2),
            color: moteColors[(jet.emitSeq++) % 2],
            age: 0,
            life: 0.25 + Math.random() * 0.08,
            seed: Math.random() * Math.PI * 2,
            initDt: Math.min(dt, jet.warnPuffAccum),
            x: jet.ox,
            y: jet.oy
          });
        }
        for (let m = jet.powderMotes.length - 1; m >= 0; m--) {
          const mt = jet.powderMotes[m];
          const stepDt = mt.initDt !== undefined ? mt.initDt : dt;
          delete mt.initDt;
          advanceAcidPlumeParticle(mt, stepDt);
          if (mt.age >= mt.life) jet.powderMotes.splice(m, 1);
        }
        continue;
      }

      if (jet.phase !== 'ACTIVE') continue;

      jet.activeElapsed += dt;
      jet.emitAccum = (jet.emitAccum || 0) + dt;
      while (jet.emitAccum >= 0.016) {
        jet.emitAccum -= 0.016;
        if (jet.plumeClouds.length >= 160) jet.plumeClouds.shift();
        const seq = jet.emitSeq || 0;
        jet.emitSeq = seq + 1;
        const baseLane = ACID_PLUME_LANES[seq % ACID_PLUME_LANES.length];
        const lane = Math.max(-1.08, Math.min(1.08, baseLane + (Math.random() - 0.5) * 0.18));
        const startSize = 36 + Math.random() * 14;
        const endSize = 155 + Math.random() * 58;
        jet.plumeClouds.push({
          originX: jet.ox,
          originY: jet.oy,
          cosA: ca,
          sinA: sa,
          flareDist,
          lane,
          dist: 0,
          speed: 820 + (1 - Math.abs(lane)) * 120 + (Math.random() - 0.5) * 70,
          drag: 0.22 + Math.abs(lane) * 0.12,
          maxFlare: 120 + Math.random() * 26,
          startSize,
          endSize,
          size: startSize,
          age: 0,
          life: 2.20 + Math.random() * 0.35,
          rot: Math.random() * Math.PI * 2,
          spin: (lane >= 0 ? 1 : -1) * (0.55 + Math.random() * 0.75),
          scaleX: 0.92 + Math.random() * 0.24,
          scaleY: 0.88 + Math.random() * 0.22,
          frameOffset: Math.floor(Math.random() * 6),
          seed: Math.random() * Math.PI * 2,
          baseAlpha: 0.90 + (1 - Math.abs(lane)) * 0.10,
          underHaze: seq % 2 === 0,
          hitEdge: false,
          initDt: Math.min(dt, jet.emitAccum),
          x: jet.ox,
          y: jet.oy
        });
      }

      jet.moteAccum = (jet.moteAccum || 0) + dt;
      while (jet.moteAccum >= 0.018) {
        jet.moteAccum -= 0.018;
        if (jet.powderMotes.length >= 75) jet.powderMotes.shift();
        const mSeq = (jet.emitSeq || 0) + jet.powderMotes.length;
        const lane = (Math.random() - 0.5) * 2.24;
        jet.powderMotes.push({
          originX: jet.ox,
          originY: jet.oy,
          cosA: ca,
          sinA: sa,
          flareDist,
          lane,
          dist: 0,
          speed: 960 + Math.random() * 220,
          drag: 0.18 + Math.abs(lane) * 0.08,
          maxFlare: 132 + Math.random() * 28,
          size: 2 + Math.floor(Math.random() * 4),
          color: moteColors[mSeq % moteColors.length],
          age: 0,
          life: 1.45 + Math.random() * 0.50,
          seed: Math.random() * Math.PI * 2,
          initDt: Math.min(dt, jet.moteAccum),
          x: jet.ox,
          y: jet.oy
        });
      }

      jet.sparkAccum = (jet.sparkAccum || 0) + dt;
      let maxDist = 0;
      for (let c = jet.plumeClouds.length - 1; c >= 0; c--) {
        const cl = jet.plumeClouds[c];
        const stepDt = cl.initDt !== undefined ? cl.initDt : dt;
        delete cl.initDt;
        const u = advanceAcidPlumeParticle(cl, stepDt);
        cl.rot += cl.spin * stepDt;
        const grow = Math.min(1, Math.pow(Math.min(1, u), 0.78) + Math.max(0, u - 1) * 0.28);
        cl.size = cl.startSize + (cl.endSize - cl.startSize) * grow;

        if (!cl.hitEdge && (cl.x <= 18 || cl.y <= 58 || cl.y >= CONFIG.CANVAS_HEIGHT - 12)) {
          cl.hitEdge = true;
          if (jet.sparkAccum >= 0.075) {
            jet.sparkAccum = 0;
            const wx = Math.max(8, Math.min(CONFIG.CANVAS_WIDTH - 8, cl.x));
            const wy = Math.max(54, Math.min(CONFIG.CANVAS_HEIGHT - 8, cl.y));
            const reboundAng = Math.atan2(cl.sinA, cl.cosA) + Math.PI + (Math.random() - 0.5) * 2.1;
            const rsp = 80 + Math.random() * 130;
            spawnAcidGasPuff(wx, wy, Math.cos(reboundAng) * rsp, Math.sin(reboundAng) * rsp, {
              startSize: 54,
              endSize: 128,
              drag: 2.0,
              life: 0.65 + Math.random() * 0.30,
              alpha: 0.26
            });
          }
        }

        if (
          cl.age >= cl.life ||
          cl.x < -260 || cl.x > CONFIG.CANVAS_WIDTH + 260 ||
          cl.y < -220 || cl.y > CONFIG.CANVAS_HEIGHT + 220
        ) {
          jet.plumeClouds.splice(c, 1);
          continue;
        }
        if (cl.dist > maxDist) maxDist = cl.dist;
      }
      jet.currentLen = maxDist;

      for (let m = jet.powderMotes.length - 1; m >= 0; m--) {
        const mt = jet.powderMotes[m];
        const stepDt = mt.initDt !== undefined ? mt.initDt : dt;
        delete mt.initDt;
        advanceAcidPlumeParticle(mt, stepDt);
        if (
          mt.age >= mt.life ||
          mt.x < -120 || mt.x > CONFIG.CANVAS_WIDTH + 120 ||
          mt.y < -80 || mt.y > CONFIG.CANVAS_HEIGHT + 80
        ) {
          jet.powderMotes.splice(m, 1);
        }
      }

      if (!jet.nonLethal && (jet.fade ?? 1) >= 0.35 && p && p.hp > 0) {
        for (const cl of jet.plumeClouds) {
          if (cl.age < 0.03) continue;
          const fadeOut = Math.min(1, (cl.life - cl.age) / Math.max(0.18, cl.life * 0.28));
          if (fadeOut < 0.25) continue;
          const hitR = cl.size * 0.30 + p.hitboxRadius;
          if (Math.hypot(p.x - cl.x, p.y - cl.y) <= hitR) {
            damagePlayer(CONFIG.TIER15_SPRAY_DAMAGE || 1, 'ACID SPRAY', 0, null, CONFIG.TIER15_EXPOSURE_BOSS_HIT || 10);
            break;
          }
        }
      }
    }
  }

  function drawAcidScrollingStrip(relPath, frameW, frameH, frameIdx, length, startHalfH, endHalfH, wallDist, scrollSpeedPx, elapsed, curveExp = 1, smooth = false) {
    const info = getLoadedSheetInfo(relPath, frameW, frameH);
    if (!info || length <= 1) return false;
    const idx = ((Math.floor(frameIdx) % info.frameCount) + info.frameCount) % info.frameCount;
    const syFrame = info.vertical ? idx * frameH : 0;
    const sxBase = info.vertical ? 0 : idx * frameW;
    const tileScreenW = frameW * 2.1;
    const isMorningGlory = curveExp > 1;
    const minSteps = isMorningGlory ? 48 : (Math.abs(endHalfH - startHalfH) < 0.5 ? 1 : 12);
    const steps = isMorningGlory
      ? Math.max(minSteps, Math.ceil(length / 28))
      : Math.max(minSteps, Math.ceil(length / tileScreenW));
    const segStep = length / steps;
    const refDist = Math.max(1, wallDist || ACID_PLUME_REF_DIST);

    const prevSmooth = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = !!smooth;
    for (let s = 0; s < steps; s++) {
      const x0 = s * segStep;
      const x1 = Math.min(length, (s + 1) * segStep);
      const w = x1 - x0;
      if (w <= 0.5) continue;
      const rawMidU = (x0 + w * 0.5) / refDist;
      const halfH = isMorningGlory
        ? getAcidPlumeHalfWidth(rawMidU, endHalfH)
        : startHalfH + (endHalfH - startHalfH) * Math.min(1, rawMidU);
      const drawH = Math.round(halfH * 2);
      const u0 = (((x0 - elapsed * scrollSpeedPx) / tileScreenW) % 1 + 1) % 1;
      const sxOff = u0 * frameW;
      const swTotal = (w / tileScreenW) * frameW;
      if (sxOff + swTotal <= frameW) {
        ctx.drawImage(info.img, sxBase + sxOff, syFrame, swTotal, frameH, x0, -drawH / 2, w + 0.8, drawH);
      } else {
        const firstSrcW = frameW - sxOff;
        const firstDstW = (firstSrcW / swTotal) * w;
        ctx.drawImage(info.img, sxBase + sxOff, syFrame, firstSrcW, frameH, x0, -drawH / 2, firstDstW + 0.8, drawH);
        ctx.drawImage(info.img, sxBase, syFrame, swTotal - firstSrcW, frameH, x0 + firstDstW, -drawH / 2, (w - firstDstW) + 0.8, drawH);
      }
    }
    ctx.imageSmoothingEnabled = prevSmooth;
    return true;
  }

  function drawAcidLocalSheetFrame(relPath, frameW, frameH, frameIdx, x, y, drawW, drawH, anchorRatioX = 0.5, smooth = false) {
    const info = getLoadedSheetInfo(relPath, frameW, frameH);
    if (!info) return false;
    const idx = ((Math.floor(frameIdx) % info.frameCount) + info.frameCount) % info.frameCount;
    const sx = info.vertical ? 0 : idx * frameW;
    const sy = info.vertical ? idx * frameH : 0;
    const prevSmooth = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = !!smooth;
    ctx.drawImage(info.img, sx, sy, frameW, frameH, Math.round(x - drawW * anchorRatioX), Math.round(y - drawH / 2), Math.round(drawW), Math.round(drawH));
    ctx.imageSmoothingEnabled = prevSmooth;
    return true;
  }

  function renderAcidSprays() {
    for (const dr of state.acidSprays) {
      const ang = Math.atan2(dr.vy, dr.vx);
      const cx = Math.round(dr.x);
      const cy = Math.round(dr.y);
      const wobble = 1 + 0.16 * Math.sin(dr.age * 22 + (dr.glowSeed || 0));
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ang);

      ctx.fillStyle = 'rgba(68, 255, 58, 0.28)';
      ctx.beginPath();
      ctx.arc(0, 0, dr.radius * 1.8 * wobble, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#6eff24';
      ctx.fillRect(-dr.radius * 1.9, -dr.radius * 0.72, dr.radius * 3.2, dr.radius * 1.44);

      ctx.fillStyle = '#f2ff9e';
      ctx.fillRect(-dr.radius * 0.5, -Math.max(1.5, dr.radius * 0.35), dr.radius * 1.6, Math.max(3, dr.radius * 0.70));
      ctx.restore();
    }
  }

  function renderAcidGasPuffs() {
    for (const pf of state.acidGasPuffs) {
      const appear = Math.min(1, pf.age / 0.08);
      const fadeOut = Math.min(1, (pf.life - pf.age) / Math.max(0.15, pf.life * 0.42));
      const alpha = Math.max(0, Math.min(1, pf.alpha * appear * fadeOut));
      if (alpha <= 0.02) continue;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(Math.round(pf.x), Math.round(pf.y));
      if (pf.rot) ctx.rotate(pf.rot);
      const drawn = drawAcidLocalSheetFrame(
        'effects/Acid_Bio/Acid_Gas_Puff_Sheet.png',
        64,
        64,
        pf.age * 10 + pf.frameOffset,
        0,
        0,
        pf.size,
        pf.size,
        0.5
      );
      if (!drawn) {
        ctx.fillStyle = 'rgba(72, 224, 48, 0.55)';
        ctx.beginPath();
        ctx.arc(0, 0, pf.size * 0.42, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function renderAcidDrums() {
    for (const dr of state.acidDrums) {
      const tx = Math.round(dr.targetX);
      const ty = Math.round(dr.targetY);
      const u = Math.max(0, Math.min(1, dr.u || 0));
      const pulse = 0.5 + 0.5 * Math.sin(dr.age * 24);
      const br = dr.blastRadius || 92;

      ctx.save();
      // Right-edge launch surge flare when thrown from behind boss
      if (u < 0.16) {
        const launchFade = 1 - u / 0.16;
        ctx.fillStyle = `rgba(255, 224, 62, ${(0.34 * launchFade).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(CONFIG.CANVAS_WIDTH - 6, Math.round(dr.startY), 38 * launchFade, 0, Math.PI * 2);
        ctx.fill();
      }

      // Target blast danger zone + rotating industrial locking brackets
      ctx.fillStyle = u > 0.78
        ? `rgba(255, 88, 48, ${(0.10 + pulse * 0.12).toFixed(2)})`
        : `rgba(255, 214, 48, ${(0.06 + u * 0.11).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(tx, ty, br, 0, Math.PI * 2);
      ctx.fill();

      // Faint biohazard trefoil emblem at target center
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(-dr.age * 0.9);
      ctx.strokeStyle = `rgba(255, 224, 58, ${(0.22 + u * 0.25).toFixed(2)})`;
      ctx.lineWidth = 2;
      for (let tIdx = 0; tIdx < 3; tIdx++) {
        const ta = (tIdx * Math.PI * 2) / 3;
        ctx.beginPath();
        ctx.arc(Math.cos(ta) * 14, Math.sin(ta) * 14, 9, ta + 0.8, ta + Math.PI * 2 - 0.8);
        ctx.stroke();
      }
      ctx.restore();

      // Rotating 4-quadrant yellow-black locking bracket arcs
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(dr.age * 1.45);
      const lockR = br + (1 - u) * 16;
      ctx.strokeStyle = u > 0.78 ? (pulse > 0.5 ? '#ff5252' : '#ffe548') : '#ffd836';
      ctx.lineWidth = 3.0;
      for (let q = 0; q < 4; q++) {
        const qa = (q * Math.PI) / 2;
        ctx.beginPath();
        ctx.arc(0, 0, lockR, qa - 0.34, qa + 0.34);
        ctx.stroke();
      }
      ctx.restore();

      // Dashed perimeter + shrinking impact countdown ring
      ctx.strokeStyle = u > 0.78 ? '#ff6448' : `rgba(182, 255, 76, ${(0.52 + pulse * 0.32).toFixed(2)})`;
      ctx.lineWidth = 1.8;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.arc(tx, ty, br, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      const countR = Math.max(8, br * (1 - u));
      ctx.strokeStyle = u > 0.78 ? '#ffffff' : 'rgba(255, 232, 68, 0.92)';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(tx, ty, countR, 0, Math.PI * 2);
      ctx.stroke();

      // Crisp industrial hazard badge (flashes urgent red-yellow near detonation)
      const urgent = u > 0.78 && pulse > 0.5;
      ctx.fillStyle = urgent ? 'rgba(68, 16, 12, 0.90)' : 'rgba(18, 28, 12, 0.88)';
      ctx.fillRect(tx - 64, ty - br - 18, 128, 15);
      ctx.strokeStyle = urgent ? '#ff5c48' : '#ffd836';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(tx - 64, ty - br - 18, 128, 15);
      ctx.fillStyle = urgent ? '#ffd6c8' : '#ffe954';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`! DRUM · ${dr.damage ?? 1} DMG · +40%`, tx, ty - br - 7);

      // Ground shadow beneath flying heavy barrel
      const gx = Math.round(dr.groundX ?? dr.x);
      const gy = Math.round(dr.groundY ?? dr.y);
      const shadowScale = 0.55 + 0.45 * (1 - Math.sin(u * Math.PI) * 0.65);
      ctx.fillStyle = 'rgba(8, 16, 6, 0.46)';
      ctx.beginPath();
      ctx.ellipse(gx, gy, Math.round(42 * shadowScale), Math.round(15 * shadowScale), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Tumbling 64x64 pixel-art yellow hazard drum drawn at 2x scale (112x112)
      ctx.save();
      ctx.translate(Math.round(dr.x), Math.round(dr.y));
      ctx.rotate(dr.rot || 0);
      const drawn = drawAcidLocalSheetFrame(
        'effects/Acid_Bio/Acid_Drum_Sheet.png',
        64,
        64,
        dr.age * 11,
        0,
        0,
        112,
        112,
        0.5
      );
      if (!drawn) {
        ctx.fillStyle = '#ffd21f';
        ctx.fillRect(-32, -40, 64, 80);
        ctx.fillStyle = '#242b33';
        ctx.fillRect(-32, -10, 64, 20);
        ctx.fillStyle = '#7cff2b';
        ctx.fillRect(-10, -8, 20, 16);
      }
      ctx.restore();
    }
  }

  function renderAcidExplosions() {
    for (const ex of state.acidExplosions) {
      const u = Math.min(1, ex.age / Math.max(0.05, ex.life));
      const fade = Math.max(0, 1 - Math.pow(u, 1.55));
      const cx = Math.round(ex.x);
      const cy = Math.round(ex.y);
      const br = ex.radius || 92;

      ctx.save();
      ctx.globalAlpha = fade;

      // Pressurized hot rupture flash under burst crown
      const splashGrad = makeSafeRadialGradient(cx, cy, br * 0.08, cx, cy, br * (0.72 + u * 0.55), [
        [0, 'rgba(255, 255, 224, 0.90)'],
        [0.38, 'rgba(138, 255, 52, 0.62)'],
        [0.78, 'rgba(255, 224, 58, 0.30)'],
        [1, 'rgba(12, 64, 18, 0)']
      ]);
      ctx.fillStyle = splashGrad || 'rgba(120, 255, 48, 0.5)';
      ctx.beginPath();
      ctx.arc(cx, cy, br * (0.72 + u * 0.55), 0, Math.PI * 2);
      ctx.fill();

      // Double expanding high-velocity acid shock rings
      ctx.strokeStyle = '#d8ff66';
      ctx.lineWidth = Math.max(1.8, 5.2 * (1 - u));
      ctx.beginPath();
      ctx.arc(cx, cy, br * (0.28 + u * 1.18), 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 232, 86, 0.85)';
      ctx.lineWidth = Math.max(1.2, 3.0 * (1 - u));
      ctx.beginPath();
      ctx.arc(cx, cy, br * (0.18 + u * 0.88), 0, Math.PI * 2);
      ctx.stroke();

      // Animated 96x96 pixel-art Acid_Splash_Burst_Sheet (8 frames drawn crisp at 260x260)
      const frameIdx = Math.min(7, Math.floor(u * 8));
      const drawn = drawAcidLocalSheetFrame(
        'effects/Acid_Bio/Acid_Splash_Burst_Sheet.png',
        96,
        96,
        frameIdx,
        cx,
        cy,
        260,
        260,
        0.5
      );
      if (!drawn) {
        ctx.fillStyle = '#8aff38';
        ctx.beginPath();
        ctx.arc(cx, cy, br * 0.72, 0, Math.PI * 2);
        ctx.fill();
      }

      // Dark-outlined viscous lime slime globs with wet white specular reflections
      if (ex.droplets) {
        for (const d of ex.droplets) {
          const dr = Math.max(2.2, d.r * (1 - u * 0.45));
          const dx = Math.round(d.x);
          const dy = Math.round(d.y);
          ctx.fillStyle = d.color;
          ctx.beginPath();
          ctx.arc(dx, dy, dr, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#072410';
          ctx.lineWidth = 1.6;
          ctx.stroke();
          ctx.fillStyle = '#f6ffe6';
          ctx.fillRect(Math.round(dx - dr * 0.4), Math.round(dy - dr * 0.4), 2, 2);
        }
      }

      // Tumbling yellow/black steel drum casing shards with dark rims
      if (ex.shards) {
        for (const s of ex.shards) {
          ctx.save();
          ctx.translate(Math.round(s.x), Math.round(s.y));
          ctx.rotate(s.rot);
          ctx.fillStyle = '#141a22';
          ctx.fillRect(-s.w * 0.5 - 1, -s.h * 0.5 - 1, s.w + 2, s.h + 2);
          ctx.fillStyle = s.color;
          ctx.fillRect(-s.w * 0.5, -s.h * 0.5, s.w, s.h);
          ctx.restore();
        }
      }
      ctx.restore();
    }
  }

  function renderAcidJets() {
    for (const jet of state.acidJets) {
      const isWarn = jet.phase === 'WARN';
      const wallDist = Math.max(1, jet.wallDist || ACID_PLUME_REF_DIST);
      const flareDist = getAcidPlumeFlareDist(wallDist);
      const fade = isWarn ? 1 : (jet.fade ?? 1);
      if (fade <= 0.01) continue;

      if (isWarn) {
        const warnLen = Math.min(jet.fullLen || 1580, 1050);
        const pulse = 0.5 + 0.5 * Math.sin(jet.elapsed * 18);
        const warnSteps = 32;

        // Subtle curving dashed morning-glory boundary lines (zero filled laser cone)
        ctx.save();
        ctx.translate(Math.round(jet.ox), Math.round(jet.oy));
        ctx.rotate(jet.angle);
        if (Math.cos(jet.angle) < 0) ctx.scale(1, -1);

        ctx.strokeStyle = `rgba(186, 255, 118, ${(0.36 + pulse * 0.20).toFixed(2)})`;
        ctx.lineWidth = 1.8;
        ctx.setLineDash([12, 9]);
        for (const sign of [-1, 1]) {
          ctx.beginPath();
          for (let s = 0; s <= warnSteps; s++) {
            const x = (warnLen * s) / warnSteps;
            const hw = sign * getAcidPlumeHalfWidth(x / flareDist, 140);
            if (s === 0) ctx.moveTo(x, hw);
            else ctx.lineTo(x, hw);
          }
          ctx.stroke();
        }
        ctx.setLineDash([]);

        // Small pressurized priming mist puffs bubbling directly out of the nozzle
        for (let k = 0; k < 3; k++) {
          const px = 12 + k * 14 + pulse * 4;
          const py = Math.sin(jet.elapsed * 16 + k * 2.1) * (3 + k * 2);
          ctx.fillStyle = `rgba(224, 255, 198, ${(0.46 - k * 0.11).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(Math.round(px), Math.round(py), 5 + k * 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // Hissing pre-spray motes drifting softly ahead of the nozzle
        if (jet.powderMotes) {
          ctx.save();
          for (const mt of jet.powderMotes) {
            const mFade = Math.max(0, Math.min(1, (mt.life - mt.age) / Math.max(0.08, mt.life * 0.4)));
            ctx.globalAlpha = 0.72 * mFade;
            ctx.fillStyle = mt.color;
            ctx.fillRect(Math.round(mt.x - mt.size * 0.5), Math.round(mt.y - mt.size * 0.5), mt.size, mt.size);
          }
          ctx.restore();
        }
        continue;
      }

      const clouds = jet.plumeClouds;
      if (clouds && clouds.length > 0) {
        // Pass 1: Soft cohesive gas under-haze binding traveling clouds into an organic plume
        for (let c = 0; c < clouds.length; c++) {
          const cl = clouds[c];
          if (!cl.underHaze) continue;
          const appear = Math.min(1, cl.age / 0.04);
          const fadeOut = Math.min(1, (cl.life - cl.age) / Math.max(0.16, cl.life * 0.20));
          const hazeA = Math.max(0, Math.min(1, 0.42 * appear * fadeOut * fade));
          if (hazeA <= 0.015) continue;
          const hazeSz = cl.size * 1.32;
          ctx.save();
          ctx.globalAlpha = hazeA;
          ctx.translate(Math.round(cl.x), Math.round(cl.y));
          ctx.rotate(cl.rot * 0.6);
          if (!drawAcidLocalSheetFrame(
            'effects/Acid_Bio/Acid_Gas_Puff_Sheet.png',
            64,
            64,
            cl.age * 9 + cl.frameOffset,
            0,
            0,
            hazeSz,
            hazeSz,
            0.5,
            true
          )) {
            ctx.fillStyle = 'rgba(44, 198, 34, 0.60)';
            ctx.beginPath();
            ctx.arc(0, 0, hazeSz * 0.42, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        // Pass 2: Billowing Zombie High School Fireman extinguisher clouds (oldest wide billows -> newest bright nozzle froth)
        for (let c = 0; c < clouds.length; c++) {
          const cl = clouds[c];
          const appear = Math.min(1, cl.age / 0.04);
          const fadeOut = Math.min(1, (cl.life - cl.age) / Math.max(0.16, cl.life * 0.20));
          const alpha = Math.max(0, Math.min(1, cl.baseAlpha * appear * fadeOut * fade));
          if (alpha <= 0.02) continue;
          const u = cl.dist / Math.max(1, cl.flareDist);
          const animIdx = cl.age * 11 + cl.frameOffset;

          ctx.save();
          ctx.translate(Math.round(cl.x), Math.round(cl.y));
          ctx.rotate(cl.rot);
          ctx.scale(cl.scaleX, cl.scaleY);

          let drawn = false;
          if (u < 0.30) {
            ctx.globalAlpha = alpha;
            drawn = drawAcidLocalSheetFrame('effects/Acid_Bio/Acid_Extinguisher_Core_Sheet.png', 64, 64, animIdx, 0, 0, cl.size, cl.size, 0.5, false);
          } else if (u < 0.54) {
            const blend = (u - 0.30) / 0.24;
            ctx.globalAlpha = alpha * (1 - blend);
            const coreOk = drawAcidLocalSheetFrame('effects/Acid_Bio/Acid_Extinguisher_Core_Sheet.png', 64, 64, animIdx, 0, 0, cl.size, cl.size, 0.5, false);
            ctx.globalAlpha = alpha * blend;
            const cloudOk = drawAcidLocalSheetFrame('effects/Acid_Bio/Acid_Fireman_Cloud_Sheet.png', 64, 64, animIdx, 0, 0, cl.size, cl.size, 0.5, false);
            drawn = coreOk || cloudOk;
          } else {
            ctx.globalAlpha = alpha;
            drawn = drawAcidLocalSheetFrame('effects/Acid_Bio/Acid_Fireman_Cloud_Sheet.png', 64, 64, animIdx, 0, 0, cl.size, cl.size, 0.5, false);
          }

          if (!drawn) {
            const r = cl.size * 0.42;
            ctx.globalAlpha = alpha * 0.72;
            ctx.fillStyle = u < 0.35 ? 'rgba(218, 255, 198, 0.85)' : 'rgba(92, 236, 68, 0.72)';
            for (let lb = 0; lb < 3; lb++) {
              const la = lb * ((Math.PI * 2) / 3) + cl.seed;
              ctx.beginPath();
              ctx.arc(Math.cos(la) * r * 0.26, Math.sin(la) * r * 0.26, r * 0.68, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          ctx.restore();
        }
      }

      // Pass 3: Fine pressurized extinguisher powder & aerosol motes racing through the plume
      if (jet.powderMotes && jet.powderMotes.length > 0) {
        ctx.save();
        for (const mt of jet.powderMotes) {
          const mFade = Math.max(0, Math.min(1, (mt.life - mt.age) / Math.max(0.12, mt.life * 0.32))) * fade;
          if (mFade <= 0.03) continue;
          ctx.globalAlpha = mFade * 0.90;
          ctx.fillStyle = mt.color;
          ctx.fillRect(Math.round(mt.x - mt.size * 0.5), Math.round(mt.y - mt.size * 0.5), mt.size, mt.size);
        }
        ctx.restore();
      }
    }
  }

  function renderTier15BossFx(boss) {
    if (!boss || boss.tier !== 15 || boss.entering) return;
    const muzzles = getWorldMuzzles(boss.x, boss.y, boss.spec, false, boss.scale);
    const cUpper = muzzles[0];
    const cLower = muzzles[1];
    const core = muzzles[2];
    const pulse = 0.5 + 0.5 * Math.sin((boss.age || 0) * 16);

    ctx.save();
    if (core && boss.acidBombTimer <= 0.65) {
      const charge = 1 - Math.max(0, boss.acidBombTimer) / 0.65;
      ctx.fillStyle = `rgba(148, 255, 58, ${(0.28 + charge * 0.48).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(Math.round(core.x), Math.round(core.y), 10 + charge * 15, 0, Math.PI * 2);
      ctx.fill();
    }

    if ((boss.acidMode === 'SPRAY_WARN' || boss.acidMode === 'SPRAY_ACTIVE') && cUpper && cLower) {
      const angles = boss.acidCannonAngles || [Math.PI + 0.42, Math.PI - 0.42];
      const isWarn = boss.acidMode === 'SPRAY_WARN';
      [[cUpper, angles[0], 0], [cLower, angles[1], 1]].forEach(([m, ang, idx]) => {
        ctx.save();
        ctx.translate(Math.round(m.x), Math.round(m.y));
        ctx.rotate(ang);
        if (Math.cos(ang) < 0) ctx.scale(1, -1);
        if (isWarn) {
          ctx.fillStyle = '#d8ff66';
          ctx.beginPath();
          ctx.arc(0, 0, 9 + pulse * 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#072410';
          ctx.lineWidth = 1.6;
          ctx.stroke();
          for (let sp = 0; sp < 4; sp++) {
            const sa = (sp - 1.5) * 0.4 + Math.sin((boss.age || 0) * 14 + sp) * 0.2;
            const sr = 12 + (((boss.age || 0) * 70 + sp * 7) % 16);
            ctx.fillStyle = '#f4ffe2';
            ctx.fillRect(Math.round(Math.cos(sa) * sr), Math.round(Math.sin(sa) * sr), 3, 2);
          }
        } else {
          const nozzleDrawn = drawAcidLocalSheetFrame(
            'effects/Acid_Bio/Acid_Spray_Nozzle_Sheet.png',
            64,
            64,
            (boss.age || 0) * 18 + idx * 2,
            0,
            0,
            82,
            82,
            0.10
          );
          if (!nozzleDrawn) {
            ctx.fillStyle = 'rgba(220, 255, 164, 0.72)';
            ctx.beginPath();
            ctx.arc(4, 0, 11 + pulse * 3, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      });
    }

    if ((boss.acidDrumFlashTimer || 0) > 0 || (boss.acidDrumQueue && boss.acidDrumQueue.length > 0)) {
      ctx.fillStyle = `rgba(255, 224, 58, ${(0.26 + pulse * 0.24).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(Math.round(boss.x + 30), Math.round(boss.y), 20 + pulse * 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffd836';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
  }

  function renderAcidGasOverlay() {
    const gas = state.acidGas;
    if (!gas) return;
    const W = CONFIG.CANVAS_WIDTH, H = CONFIG.CANVAS_HEIGHT;
    const op = Math.max(0, Math.min(1, gas.opacity || 0));
    const hasEruption = (gas.eruptionClouds?.length || 0) > 0;
    if (op <= 0.01 && !hasEruption) return;

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 50, W, H - 50);
    ctx.clip();

    const t = gas.driftPhase || 0;
    const puffInfo = getLoadedSheetInfo('effects/Acid_Bio/Acid_Gas_Puff_Sheet.png', 64, 64);

    // 1. Atmospheric semi-opaque corrosive green tint across the arena
    if (gas.phase === 'BURST') {
      const wfX = gas.waveFrontX ?? W;
      const frontStart = Math.max(0, wfX - 220);
      const frontEnd = Math.min(W, wfX + 260);
      const sweepGrad = makeSafeLinearGradient(frontStart, 0, frontEnd, 0, [
        [0, 'rgba(24, 108, 34, 0)'],
        [0.45, `rgba(48, 178, 38, ${(0.28 + 0.16 * op).toFixed(2)})`],
        [1, `rgba(28, 128, 36, ${(0.34 + 0.12 * op).toFixed(2)})`]
      ]);
      ctx.fillStyle = sweepGrad || `rgba(34, 138, 36, ${(0.32 * Math.max(0.35, op)).toFixed(2)})`;
      ctx.fillRect(0, 50, W, H - 50);
    }

    const baseVeil = makeSafeLinearGradient(0, 50, W, H, [
      [0, `rgba(14, 78, 22, ${(0.44 * op).toFixed(2)})`],
      [0.5, `rgba(28, 134, 30, ${(0.38 * op).toFixed(2)})`],
      [1, `rgba(12, 68, 20, ${(0.46 * op).toFixed(2)})`]
    ]);
    ctx.fillStyle = baseVeil || `rgba(22, 112, 28, ${(0.42 * op).toFixed(2)})`;
    ctx.fillRect(0, 50, W, H - 50);

    // 2. Map-wide interior drifting smog bands + rolling ambient toxic gas clouds across full playfield
    if (op > 0.04) {
      for (let bIdx = 0; bIdx < 5; bIdx++) {
        const bandY = 128 + bIdx * 116 + Math.sin(t * 0.7 + bIdx * 1.4) * 18;
        const bandGrad = makeSafeLinearGradient(0, bandY - 58, 0, bandY + 58, [
          [0, 'rgba(38, 188, 34, 0)'],
          [0.5, `rgba(52, 212, 40, ${(0.22 * op).toFixed(2)})`],
          [1, 'rgba(38, 188, 34, 0)']
        ]);
        ctx.fillStyle = bandGrad || `rgba(52, 212, 40, ${(0.18 * op).toFixed(2)})`;
        ctx.fillRect(0, bandY - 58, W, 116);
      }

      if (gas.ambientClouds) {
        const wfX = gas.waveFrontX ?? W;
        for (const cl of gas.ambientClouds) {
          const reveal = gas.phase === 'BURST'
            ? Math.max(0, Math.min(1, (cl.x - (wfX - 160)) / 260))
            : 1;
          const cy = cl.y + Math.sin(t * 0.85 + cl.bobPhase) * cl.bobAmp;
          const a = (cl.alpha || 0.42) * op * reveal;
          if (a <= 0.02) continue;
          ctx.save();
          ctx.globalAlpha = a;
          ctx.translate(Math.round(cl.x), Math.round(cy));
          if (cl.rot) ctx.rotate(cl.rot);
          if (puffInfo) {
            drawAcidLocalSheetFrame(
              'effects/Acid_Bio/Acid_Gas_Puff_Sheet.png',
              64,
              64,
              t * 6 + cl.frameOffset,
              0,
              0,
              cl.size,
              cl.size,
              0.5
            );
          } else {
            ctx.fillStyle = 'rgba(42, 194, 34, 0.56)';
            ctx.beginPath();
            ctx.arc(0, 0, cl.size * 0.42, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }

      // Perimeter aerosol mist banks anchoring screen borders
      const bankCount = 14;
      for (let i = 0; i < bankCount; i++) {
        const bx = (((i * (W + 140) / bankCount) - t * 65) % (W + 140) + (W + 140)) % (W + 140) - 70;
        const sz = 128 + (i % 3) * 28;
        for (const by of [62 + (i % 2) * 14, H - 14 - (i % 2) * 14]) {
          ctx.save();
          ctx.globalAlpha = 0.42 * op;
          if (puffInfo) {
            drawAcidLocalSheetFrame('effects/Acid_Bio/Acid_Gas_Puff_Sheet.png', 64, 64, t * 6 + i, bx, by, sz, sz, 0.5);
          } else {
            ctx.fillStyle = '#187a22';
            ctx.beginPath();
            ctx.arc(Math.round(bx), Math.round(by), sz * 0.42, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }
      for (let j = 0; j < 7; j++) {
        const py = 90 + (((j * 110 + t * 28) % (H - 110) + (H - 110)) % (H - 110));
        const sz = 118 + (j % 2) * 24;
        for (const px of [12, W - 12]) {
          ctx.save();
          ctx.globalAlpha = 0.36 * op;
          if (puffInfo) {
            drawAcidLocalSheetFrame('effects/Acid_Bio/Acid_Gas_Puff_Sheet.png', 64, 64, t * 6 + j + 2, px, py, sz, sz, 0.5);
          }
          ctx.restore();
        }
      }
    }

    // 3. Initial Phase 2 eruption storm: billowing toxic clouds bursting from the boss across the map
    if (hasEruption) {
      for (const cl of gas.eruptionClouds) {
        const lifeFrac = cl.age / Math.max(0.01, cl.life);
        const fade = lifeFrac < 0.12 ? lifeFrac / 0.12 : Math.max(0, 1 - Math.max(0, lifeFrac - 0.58) / 0.42);
        const a = Math.max(0, Math.min(1, cl.alpha * fade));
        if (a <= 0.02) continue;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.translate(Math.round(cl.x), Math.round(cl.y));
        if (cl.rot) ctx.rotate(cl.rot);
        if (puffInfo) {
          drawAcidLocalSheetFrame(
            'effects/Acid_Bio/Acid_Gas_Puff_Sheet.png',
            64,
            64,
            cl.age * 9 + cl.frameOffset,
            0,
            0,
            cl.size,
            cl.size,
            0.5
          );
        } else {
          ctx.fillStyle = 'rgba(92, 240, 48, 0.55)';
          ctx.beginPath();
          ctx.arc(0, 0, cl.size * 0.45, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    // 4. Deep perimeter green smog gradient + drifting interior toxic spore motes & soft gas streaks
    const depth = 68;
    const edgeA = (0.34 * op).toFixed(2);
    for (const [x0, y0, x1, y1, rx, ry, rw, rh] of [
      [0, 50, 0, 50 + depth, 0, 50, W, depth],
      [0, H, 0, H - depth, 0, H - depth, W, depth],
      [0, 0, depth, 0, 0, 50, depth, H - 50],
      [W, 0, W - depth, 0, W - depth, 50, depth, H - 50]
    ]) {
      ctx.fillStyle = makeSafeLinearGradient(x0, y0, x1, y1, [[0, `rgba(58, 218, 46, ${edgeA})`], [1, 'rgba(58, 218, 46, 0)']]) || `rgba(58, 218, 46, ${(0.14 * op).toFixed(2)})`;
      ctx.fillRect(rx, ry, rw, rh);
    }

    ctx.fillStyle = `rgba(198, 255, 96, ${(0.52 * op).toFixed(2)})`;
    for (let m = 0; m < 44; m++) {
      const mx = ((m * 97 - t * (52 + (m % 4) * 18)) % W + W) % W;
      const my = 56 + (((m * 73 + Math.sin(t * 0.9 + m) * 28) % (H - 64) + (H - 64)) % (H - 64));
      const mw = m % 4 === 0 ? 12 : 3;
      ctx.fillRect(Math.round(mx), Math.round(my), mw, 2);
    }

    ctx.restore();
  }

  /**
   * Renders the progressive green screen-border vignette & toxic bio-veins as Acid Exposure builds (1..100%).
   */
  function renderAcidExposureBorder() {
    const p = state.player;
    const exp = state.acidExecution ? 100 : (p?.acidExposure || 0);
    if (exp <= 0) return;

    const W = CONFIG.CANVAS_WIDTH;
    const H = CONFIG.CANVAS_HEIGHT;
    const ratio = Math.max(0, Math.min(1, exp / (CONFIG.TIER15_EXPOSURE_MAX || 100)));
    const flashBoost = Math.min(1, (p?.acidExposureFlash || 0) / 0.48) * 0.22;
    const nowT = (typeof performance !== 'undefined' ? performance.now() : Date.now()) * 0.001;
    const dangerPulse = ratio >= 0.75 ? (0.5 + 0.5 * Math.sin(nowT * 10)) * 0.14 : 0;
    const depth = Math.round(22 + 114 * Math.pow(ratio, 0.85) + flashBoost * 45);
    const edgeAlpha = Math.min(0.92, 0.10 + 0.72 * Math.pow(ratio, 0.82) + flashBoost + dangerPulse);

    ctx.save();
    for (const [x0, y0, x1, y1, rx, ry, rw, rh] of [
      [0, 0, 0, depth, 0, 0, W, depth],
      [0, H, 0, H - depth, 0, H - depth, W, depth],
      [0, 0, depth, 0, 0, 0, depth, H],
      [W, 0, W - depth, 0, W - depth, 0, depth, H]
    ]) {
      const grad = makeSafeLinearGradient(x0, y0, x1, y1, [
        [0, `rgba(22, 196, 36, ${edgeAlpha.toFixed(3)})`],
        [0.42, `rgba(92, 248, 52, ${(edgeAlpha * 0.48).toFixed(3)})`],
        [1, 'rgba(30, 175, 40, 0)']
      ]);
      ctx.fillStyle = grad || `rgba(48, 212, 42, ${(edgeAlpha * 0.45).toFixed(3)})`;
      ctx.fillRect(rx, ry, rw, rh);
    }

    const cornerR = 95 + 195 * ratio;
    for (const [cx, cy] of [[0, 0], [W, 0], [0, H], [W, H]]) {
      const cGrad = makeSafeRadialGradient(cx, cy, 4, cx, cy, cornerR, [
        [0, `rgba(46, 224, 38, ${(edgeAlpha * 0.82).toFixed(3)})`],
        [0.55, `rgba(94, 242, 52, ${(edgeAlpha * 0.34).toFixed(3)})`],
        [1, 'rgba(30, 168, 36, 0)']
      ]);
      ctx.fillStyle = cGrad || `rgba(46, 224, 38, ${(edgeAlpha * 0.30).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(cx, cy, cornerR, 0, Math.PI * 2);
      ctx.fill();
    }

    if (ratio >= 0.30) {
      const veinAlpha = Math.min(0.65, (ratio - 0.30) * 0.90);
      ctx.fillStyle = `rgba(176, 255, 84, ${veinAlpha.toFixed(2)})`;
      for (let v = 0; v < 12; v++) {
        const vx = ((v + 0.5) / 12) * W;
        const reachTop = 8 + ratio * 26 + Math.sin(nowT * 3.5 + v * 1.7) * 5;
        const reachBot = 8 + ratio * 24 + Math.cos(nowT * 3.2 + v * 1.3) * 5;
        ctx.fillRect(Math.round(vx), 0, 2, Math.round(reachTop));
        ctx.fillRect(Math.round(W - vx), Math.round(H - reachBot), 2, Math.round(reachBot));
      }
    }

    if (ratio >= 0.75) {
      const pulseCol = Math.sin(nowT * 12) > 0 ? '#b8ff42' : '#ff5a42';
      ctx.strokeStyle = pulseCol;
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.55 + dangerPulse * 2.0;
      ctx.strokeRect(1.5, 1.5, W - 3, H - 3);
    }
    ctx.restore();
  }

  /**
   * Renders the compact Acid Exposure ("피폭 XX%") HUD meter in the top-right corner of the canvas.
   */
  function renderAcidExposureHUD() {
    const p = state.player;
    const exp = state.acidExecution ? 100 : (p?.acidExposure || 0);
    const active = state.currentTier === 15 || state.boss?.tier === 15 || exp > 0 || !!state.acidExecution;
    if (!active) return;

    const maxExp = CONFIG.TIER15_EXPOSURE_MAX || 100;
    const ratio = Math.max(0, Math.min(1, exp / maxExp));
    const nowT = (typeof performance !== 'undefined' ? performance.now() : Date.now()) * 0.001;
    const flash = Math.min(1, (p?.acidExposureFlash || 0) / 0.48);

    const boxW = 214;
    const boxH = 52;
    const boxX = CONFIG.CANVAS_WIDTH - boxW - 18;
    const boxY = 14;

    let accentCol = '#6eff38';
    let pctCol = '#b8ff78';
    if (ratio >= 0.75) {
      const urgent = Math.sin(nowT * 12) > 0;
      accentCol = urgent ? '#ff5244' : '#d8ff48';
      pctCol = urgent ? '#ff7c6a' : '#f2ff86';
    } else if (ratio >= 0.40) {
      accentCol = '#d4ff36';
      pctCol = '#ecff88';
    }

    ctx.save();
    // Dark bio-containment panel background
    ctx.fillStyle = flash > 0.1 ? 'rgba(18, 42, 16, 0.92)' : 'rgba(6, 20, 12, 0.86)';
    ctx.fillRect(boxX, boxY, boxW, boxH);
    ctx.strokeStyle = accentCol;
    ctx.lineWidth = 1.8;
    ctx.strokeRect(boxX, boxY, boxW, boxH);

    // Left vertical biohazard strip
    ctx.fillStyle = accentCol;
    ctx.fillRect(boxX, boxY, 4, boxH);

    // Mini hazard diamond/trefoil icon on top-left inside box
    const ix = boxX + 20;
    const iy = boxY + 19;
    ctx.fillStyle = '#ffd836';
    ctx.beginPath();
    ctx.moveTo(ix, iy - 8);
    ctx.lineTo(ix + 8, iy + 6);
    ctx.lineTo(ix - 8, iy + 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#08180c';
    ctx.fillRect(ix - 1, iy - 3, 2, 5);
    ctx.fillRect(ix - 1, iy + 3, 2, 2);

    // Title & Percentage readout
    ctx.textAlign = 'left';
    ctx.fillStyle = '#d8ffc8';
    ctx.font = 'bold 13px monospace';
    ctx.fillText('피폭', boxX + 34, boxY + 23);

    if (state.acidGas && state.boss?.tier === 15) {
      ctx.fillStyle = '#9aff68';
      ctx.font = '10px monospace';
      ctx.fillText('P2 +2%/3s', boxX + 70, boxY + 22);
    }

    ctx.textAlign = 'right';
    ctx.fillStyle = pctCol;
    ctx.font = 'bold 16px monospace';
    ctx.fillText(`${Math.round(exp)}%`, boxX + boxW - 12, boxY + 23);

    // Segmented progress bar (0..100%)
    const barX = boxX + 12;
    const barY = boxY + 32;
    const barW = boxW - 24;
    const barH = 11;
    ctx.fillStyle = 'rgba(12, 34, 18, 0.95)';
    ctx.fillRect(barX, barY, barW, barH);

    const fillW = Math.round(barW * ratio);
    if (fillW > 0) {
      const barGrad = makeSafeLinearGradient(barX, 0, barX + barW, 0, [
        [0, '#36cf22'],
        [0.6, '#b8ff38'],
        [1, '#ff5244']
      ]);
      ctx.fillStyle = barGrad || accentCol;
      ctx.fillRect(barX, barY, fillW, barH);
      // Bright animated shimmer highlight along top edge of active fill
      ctx.fillStyle = 'rgba(244, 255, 224, 0.55)';
      ctx.fillRect(barX, barY, fillW, 2);
    }

    ctx.strokeStyle = 'rgba(138, 232, 92, 0.55)';
    ctx.lineWidth = 1;
    ctx.strokeRect(barX, barY, barW, barH);

    // Quarter tick marks (25 / 50 / 75%)
    ctx.fillStyle = 'rgba(6, 20, 12, 0.85)';
    for (const q of [0.25, 0.50, 0.75]) {
      ctx.fillRect(Math.round(barX + barW * q), barY, 1.5, barH);
    }
    ctx.restore();
  }

  // ============================================================================
  // 12. CONTINUOUS COLLISION DETECTION HELPERS
  // ============================================================================
  function distSqPointToSegment(px, py, ax, ay, bx, by) {
    const abx = bx - ax;
    const aby = by - ay;
    const apx = px - ax;
    const apy = py - ay;
    const abLenSq = abx * abx + aby * aby;
    if (abLenSq === 0) return apx * apx + apy * apy;
    const t = Math.max(0, Math.min(1, (apx * abx + apy * aby) / abLenSq));
    const cx = ax + t * abx;
    const cy = ay + t * aby;
    const dx = px - cx;
    const dy = py - cy;
    return dx * dx + dy * dy;
  }

  function checkBulletHitsPlayer(b, player) {
    const pr = player.hitboxRadius;
    if (b.collision.type === 'capsule') {
      const halfLen = (b.collision.length * b.scale) / 2;
      const rad = b.collision.radius * b.scale;
      const cos = Math.cos(b.angle);
      const sin = Math.sin(b.angle);
      const ax = b.x - cos * halfLen;
      const ay = b.y - sin * halfLen;
      const bx = b.x + cos * halfLen;
      const by = b.y + sin * halfLen;
      const totalR = pr + rad;
      return distSqPointToSegment(player.x, player.y, ax, ay, bx, by) <= totalR * totalR;
    } else {
      const rad = b.collision.radius * b.scale;
      const totalR = pr + rad;
      const dx = player.x - b.x;
      const dy = player.y - b.y;
      return dx * dx + dy * dy <= totalR * totalR;
    }
  }

  function getLaserStageThicknessPx(beam, stage = beam.stage) {
    if(beam.kind==='CHAIN_CURRENT') return 2;
    if(beam.kind==='EMP_CURRENT') return beam.empLarge?12:4;
    if(beam.kind==='ELECTRIC_ENEMY' || beam.kind==='ELECTRIC_BOSS') return 10;
    const nativeThick = LASER_STAGES[stage]?.thickness || 8;
    return nativeThick * (beam.scale || CONFIG.LASER_SCALE) * (beam.widthMultiplier || 1);
  }

  function checkLaserHitsPlayer(beam, player) {
    if (beam.stage !== 3) return false; // Only Stage_03 deals damage!
    const len = beam.length ?? computeRayDistanceToScreenEdge(beam.ox, beam.oy, beam.angle);
    const ex = beam.ox + Math.cos(beam.angle) * len;
    const ey = beam.oy + Math.sin(beam.angle) * len;

    // Stage 3 visible thickness is 12 native px -> half thickness = 6 * scale * widthMultiplier (24px radius for Tier_07 48px beam, 12px radius for 24px beam)
    const beamHalfThick = getLaserStageThicknessPx(beam, 3) / 2;
    if (beam.kind === 'FINAL_VOLLEY') {
      return checkCircleHitsBounds(player.x, player.y, player.hitboxRadius, {
        left: Math.min(beam.ox, ex), right: Math.max(beam.ox, ex),
        top: beam.oy - beamHalfThick, bottom: beam.oy + beamHalfThick
      });
    }
    const totalR = beamHalfThick + player.hitboxRadius;
    return distSqPointToSegment(player.x, player.y, beam.ox, beam.oy, ex, ey) <= totalR * totalR;
  }

  function checkCircleHitsBounds(cx, cy, radius, bounds) {
    const closestX = Math.max(bounds.left, Math.min(cx, bounds.right));
    const closestY = Math.max(bounds.top, Math.min(cy, bounds.bottom));
    const dx = cx - closestX;
    const dy = cy - closestY;
    return dx * dx + dy * dy <= radius * radius;
  }

  function damagePlayer(amount, sourceLabel, stunDuration = 0, electricColor = null, acidExposureGain = 0) {
    const p = state.player;
    if (!p || p.invulnTimer > 0 || p.skills?.shield.remaining > 0 || state.debugInvincible || state.mode !== 'PLAYING') return false;

    if(isErrorBossCombat())applyErrorCorruption();
    if(electricColor) {
      stunDuration=0.3;p.electrocutionRemaining=0.3;p.electrocutionColor=electricColor;
      spawnExplosion(p.x,p.y,electricColor==='Red'?'#ff7186':'#78d8ff',10);
      triggerCameraShake(0.14,2.5);
    }
    p.stunRemaining = Math.max(p.stunRemaining || 0, stunDuration);
    p.hp = Math.max(0, p.hp - amount);
    p.invulnTimer = CONFIG.PLAYER_INVULN_TIME;
    p.hitFlashTimer = 0.45;

    spawnExplosion(p.x, p.y, '#ff526b', 14);
    state.floatingTexts.push({
      text: `-${amount} HP (${sourceLabel})`,
      x: p.x,
      y: p.y - 28,
      color: '#ff526b',
      timer: 1.0
    });

    let expGain = acidExposureGain || 0;
    if (expGain === 0 && state.currentTier === 15 && state.phase !== 'BOSS' && sourceLabel === 'BULLET') {
      expGain = CONFIG.TIER15_EXPOSURE_WAVE_HIT || 10;
    } else if (expGain === 0 && state.boss?.tier === 15 && typeof sourceLabel === 'string' && sourceLabel.startsWith('ACID')) {
      expGain = CONFIG.TIER15_EXPOSURE_BOSS_HIT || 10;
    }
    if (expGain > 0) {
      addAcidExposure(expGain, sourceLabel);
    }

    if (p.hp <= 0 && !state.acidExecution) {
      triggerGameOver();
    }
    return true;
  }

  function hexToRgbTriplet(col) {
    if (typeof col !== 'string') return null;
    const m6 = col.match(/^#([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i);
    if (m6) return `${parseInt(m6[1], 16)}, ${parseInt(m6[2], 16)}, ${parseInt(m6[3], 16)}`;
    const m3 = col.match(/^#([a-f\d])([a-f\d])([a-f\d])$/i);
    if (m3) return `${parseInt(m3[1] + m3[1], 16)}, ${parseInt(m3[2] + m3[2], 16)}, ${parseInt(m3[3] + m3[3], 16)}`;
    return null;
  }

  function pushCappedExplosionParticle(pt) {
    const cap = 420;
    if (state.particles.length >= cap) {
      const rmIdx = state.particles.findIndex(p => p.kind !== 'FLASH');
      state.particles.splice(rmIdx >= 0 ? rmIdx : 0, 1);
    }
    state.particles.push(pt);
  }

  function spawnExplosion(x, y, color = '#ff9b3d', count = 16) {
    const flashLife = 0.10 + Math.min(0.08, count * 0.0025);
    pushCappedExplosionParticle({
      kind: 'FLASH',
      x,
      y,
      vx: 0,
      vy: 0,
      drag: 0,
      size: 10,
      radius: 9 + Math.min(34, count * 1.05),
      starburst: count >= 12,
      color,
      age: 0,
      life: flashLife,
      maxLife: flashLife
    });

    if (count >= 10) {
      const ringLife = 0.24 + Math.min(0.14, count * 0.004);
      const ringEndR = 22 + Math.min(62, count * 1.8);
      pushCappedExplosionParticle({
        kind: 'RING',
        x,
        y,
        vx: 0,
        vy: 0,
        drag: 0,
        size: 8,
        startR: 5,
        endR: ringEndR,
        lineWidth: count >= 24 ? 3.2 : 2.2,
        color,
        age: 0,
        life: ringLife,
        maxLife: ringLife
      });
      if (count >= 26) {
        const ring2Life = ringLife * 1.18;
        pushCappedExplosionParticle({
          kind: 'RING',
          x,
          y,
          vx: 0,
          vy: 0,
          drag: 0,
          size: 6,
          startR: 3,
          endR: ringEndR * 0.68,
          lineWidth: 2.0,
          color,
          age: 0,
          life: ring2Life,
          maxLife: ring2Life
        });
      }

      const puffCount = Math.min(10, Math.max(2, Math.round(count * 0.25)));
      for (let i = 0; i < puffCount; i++) {
        const ang = (i / puffCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.55;
        const spd = 25 + Math.random() * 70;
        const life = 0.28 + Math.random() * 0.18;
        const startSize = 6 + Math.min(8, count * 0.22);
        pushCappedExplosionParticle({
          kind: 'PUFF',
          x: x + Math.cos(ang) * 4,
          y: y + Math.sin(ang) * 4,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          drag: 2.2 + Math.random() * 1.4,
          startSize,
          endSize: startSize + 10 + Math.min(20, count * 0.45),
          size: startSize,
          color,
          age: 0,
          life,
          maxLife: life
        });
      }
    }

    const sparkCount = Math.max(2, Math.round(count * 0.55));
    for (let i = 0; i < sparkCount; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 110 + Math.random() * 230;
      const life = 0.20 + Math.random() * 0.22;
      pushCappedExplosionParticle({
        kind: 'SPARK',
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        drag: 3.4 + Math.random() * 2.0,
        len: 6 + Math.random() * 12,
        thick: 1.6 + Math.random() * 1.2,
        size: 3,
        color,
        age: 0,
        life,
        maxLife: life
      });
    }

    const emberCount = Math.max(1, count - sparkCount);
    for (let i = 0; i < emberCount; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 120;
      const life = 0.26 + Math.random() * 0.22;
      pushCappedExplosionParticle({
        kind: 'EMBER',
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        drag: 2.0 + Math.random() * 1.4,
        size: 2 + Math.floor(Math.random() * 4),
        color,
        age: 0,
        life,
        maxLife: life
      });
    }
  }

  function stepParticles(dt) {
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      if (pt.maxLife === undefined) pt.maxLife = Math.max(0.01, pt.life);
      pt.age = (pt.age || 0) + dt;
      pt.x += (pt.vx || 0) * dt;
      pt.y += (pt.vy || 0) * dt;
      if (pt.drag > 0) {
        const damp = Math.max(0.1, 1 - pt.drag * dt);
        pt.vx *= damp;
        pt.vy *= damp;
      }
      pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }
  }

  // ============================================================================
  // 13. MAIN UPDATE LOOP
  // ============================================================================
  function updateGame(dt) {
    if (!assets.ready) return;
    if (state.mode === 'REWARD' && state.supernovaWhiteout) {
      state.supernovaWhiteout.elapsed += dt;
      if (state.supernovaWhiteout.elapsed >= state.supernovaWhiteout.duration) {
        state.supernovaWhiteout = null;
      }
      return;
    }
    // Freeze all gameplay, timers, background scroll, and spawns during PAUSED, REWARD, GAMEOVER, CLEAR
    if (state.mode !== 'PLAYING') return;

    if(state.boss?.errorP3?.capture) {
      updateErrorPhase3(state.boss,dt);state.errorFx.age+=dt;
      state.cameraShake.timer=Math.max(0,state.cameraShake.timer-dt);
      stepParticles(dt);
      return;
    }
    if (state.singularityDeath) {
      updateSingularityDeath(dt);
      return;
    }
    if (state.chronosExecution) {
      updateChronosExecution(dt);
      return;
    }
    if (state.acidExecution) {
      updateAcidExecution(dt);
      return;
    }
    if (state.supernovaWhiteout) {
      state.supernovaWhiteout.elapsed += dt;
      if (state.supernovaWhiteout.elapsed >= state.supernovaWhiteout.duration) {
        state.supernovaWhiteout = null;
      }
    }
    if(state.errorHandDemo)state.errorHandDemo.age+=dt;
    updateErrorEffects(dt);
    advancePlayerSkills(dt);
    updateChronosTimeStop(dt);
    updateChronosRewind(dt);
    updateChronoRewindFx(dt);
    const chronoStopped = state.chronoTimeStop?.phase === 'ACTIVE';
    const chronoRewinding = state.chronoRewind?.phase === 'ACTIVE';

    // 1. Scroll background continuously right-to-left (freezes in Time Stop, reverses in Time Rewind)
    if (!chronoStopped) {
      const bgDir = chronoRewinding ? -1.4 : 1.0;
      state.bgScrollX = ((state.bgScrollX + CONFIG.BG_SCROLL_SPEED * bgDir * dt) % CONFIG.BG_TOTAL_WIDTH + CONFIG.BG_TOTAL_WIDTH) % CONFIG.BG_TOTAL_WIDTH;
    }

    // 2. Update Player
    const p = state.player;
    if (p) {
      p.prevX = p.x;
      p.prevY = p.y;
      if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
      if (p.hitFlashTimer > 0) p.hitFlashTimer = Math.max(0, p.hitFlashTimer - dt);
      if (p.acidExposureFlash > 0) p.acidExposureFlash = Math.max(0, p.acidExposureFlash - dt);

      const moveTime = Math.max(0,dt-(p.stunRemaining || 0));
      p.stunRemaining=Math.max(0,(p.stunRemaining || 0)-dt);
      p.electrocutionRemaining=Math.max(0,(p.electrocutionRemaining || 0)-dt);
      p.empRemaining=Math.max(0,(p.empRemaining || 0)-dt);
      p.magneticSlowRemaining=Math.max(0,(p.magneticSlowRemaining || 0)-dt);
      if(p.empRemaining===0) p.empMap=null;
      let mx=0,my=0;
      const directions=[[-1,0],[1,0],[0,-1],[0,1]],map=p.empMap || [0,1,2,3];
      const held=[keys.has('ArrowLeft')||keys.has('KeyA'),keys.has('ArrowRight')||keys.has('KeyD'),
        keys.has('ArrowUp')||keys.has('KeyW'),keys.has('ArrowDown')||keys.has('KeyS')];
      held.forEach((down,i)=>{if(down) {mx+=directions[map[i]][0];my+=directions[map[i]][1];}});

      if (mx !== 0 && my !== 0) {
        const inv = 1 / Math.SQRT2;
        mx *= inv;
        my *= inv;
      }

      const baseSpeed = (keys.has('ShiftLeft') || keys.has('ShiftRight'))
        ? CONFIG.PLAYER_FOCUS_SPEED
        : CONFIG.PLAYER_SPEED;
      const speed = baseSpeed * p.speedMultiplier * getChronoZonePlayerSpeedMult(p.x, p.y) * getTier14ArenaWarpPlayerMult(p.x);

      p.x += mx * speed * moveTime;
      p.y += my * speed * moveTime;

      const pBounds = getRotatedBounds(p.x, p.y, p.spec, true, p.scale);
      const halfW = pBounds.width / 2;
      const halfH = pBounds.height / 2;
      const rightLimit=state.boss?.errorP3
        ? Math.min(state.boss.errorP3.playerMaxRight,CONFIG.PLAYER_MAX_RIGHT_X)-(pBounds.right-p.x)
        : isPlayerSectorRestricted()?CONFIG.PLAYER_MAX_RIGHT_X-(pBounds.right-p.x):CONFIG.CANVAS_WIDTH-24-halfW;
      p.x = Math.max(24 + halfW, Math.min(rightLimit, p.x));
      p.y = Math.max(54 + halfH, Math.min(CONFIG.CANVAS_HEIGHT - 16 - halfH, p.y));

      if(p.skills.laser.remaining>0 || p.skills.laser.pendingTicks>0) {
        p.fireCooldown=0;
      } else {
        p.fireCooldown-=dt;
        if(p.fireCooldown<=0) firePlayerWeapon(p);
      }
      updateAllyDrones(dt);
    }

    // 3. Wave Timer & Phase Progression
    if (state.phase === 'WAVE' && !chronoStopped) {
      state.tierWaveElapsed += dt;
      if (state.tierWaveElapsed >= state.waveDuration) {
        state.tierWaveElapsed = state.waveDuration;
        state.cumulativeWaveTime = (getStageNumber(state.currentTier) - 1) * CONFIG.WAVE_DURATION + CONFIG.WAVE_DURATION;
        startTierBoss(state.currentTier);
      } else {
        const progressRatio = state.tierWaveElapsed / state.waveDuration;
        state.cumulativeWaveTime = (getStageNumber(state.currentTier) - 1) * CONFIG.WAVE_DURATION + progressRatio * CONFIG.WAVE_DURATION;

        state.enemySpawnTimer -= dt;
        const maxConcurrent = (state.currentTier === 13 || state.currentTier === 14) ? 8 : 2 * (3 + Math.floor(state.currentTier / 3)); // Tier 13/14 balanced cap: 8, other tiers: 6..10
        if (state.currentTier!==11 && state.enemySpawnTimer <= 0 && state.enemies.filter((e) => !e.retreating).length < maxConcurrent) {
          spawnWaveEnemy(state.currentTier);
          state.enemySpawnTimer = (state.currentTier === 13 || state.currentTier === 14)
            ? 0.95 * (0.85 + Math.random() * 0.35)
            : 0.5 * (1.65 - state.currentTier * 0.06) * (0.85 + Math.random() * 0.35);
        }
      }
    }

    // 4. Time-based Meteor Spawning (paused during Tier 08 Ultimate/P2/P3, Tier 13 Singularity, and Tier 14 Chronos Boss)
    const isTier8Ult = state.boss && state.boss.tier === 8 &&
      (state.boss.laserMode === 'ULTIMATE' || state.boss.phase2Active || state.boss.tier8P3);
    if (!chronoStopped && !isTier8Ult && !state.boss?.errorP3 && state.boss?.tier !== 13 && state.boss?.tier !== 14) {
      state.meteorSpawnTimer -= dt;
      if (state.meteorSpawnTimer <= 0) {
        scheduleMeteorWarning();
        state.meteorSpawnTimer = CONFIG.METEOR_MIN_INTERVAL +
          Math.random() * (CONFIG.METEOR_MAX_INTERVAL - CONFIG.METEOR_MIN_INTERVAL);
      }
    }

    for (let i = state.meteorWarnings.length - 1; i >= 0; i--) {
      const w = state.meteorWarnings[i];
      w.timer -= dt;
      if (w.timer <= 0) {
        spawnMeteorFromWarning(w);
        state.meteorWarnings.splice(i, 1);
      }
    }

    // 5. Update Meteors (continuous collision check + Tier 13 single gravitational course deflection)
    for (let i = state.meteors.length - 1; i >= 0; i--) {
      const m = state.meteors[i];
      m.prevX = m.x;
      m.prevY = m.y;
      m.age = (m.age || 0) + dt;
      if (m.isPurpleGravity) {
        if (m.bendFlashTimer > 0) m.bendFlashTimer = Math.max(0, m.bendFlashTimer - dt);
        if (!m.hasBent && p && m.age >= (m.bendDelay ?? 0.55) && m.x < CONFIG.CANVAS_WIDTH - 60) {
          bendPurpleMeteorTowardPlayer(m);
        }
        if (m.bendTurnRemaining > 0 && m.bendTargetAngle !== null) {
          const stepFrac = Math.min(1, dt / Math.max(dt, m.bendTurnRemaining));
          const curAng = Math.atan2(m.vy, m.vx);
          let diff = m.bendTargetAngle - curAng;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          const nextAng = curAng + diff * stepFrac;
          const curSpd = Math.hypot(m.vx, m.vy) || 240;
          const tgtSpd = m.bendTargetSpeed || curSpd;
          const nextSpd = curSpd + (tgtSpd - curSpd) * stepFrac;
          m.vx = Math.cos(nextAng) * nextSpd;
          m.vy = Math.sin(nextAng) * nextSpd;
          m.bendTurnRemaining = Math.max(0, m.bendTurnRemaining - dt);
        }
      }
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.rotation += m.rotSpeed * dt;

      if (p) {
        const hitR = m.radius + p.hitboxRadius;
        if (distSqPointToSegment(p.x, p.y, m.prevX, m.prevY, m.x, m.y) <= hitR * hitR) {
          damagePlayer(CONFIG.METEOR_DAMAGE, m.isPurpleGravity ? 'GRAVITY METEOR' : 'METEOR');
          spawnExplosion(m.x, m.y, m.isPurpleGravity ? '#d500f9' : '#ff9b3d', 18);
          state.meteors.splice(i, 1);
          continue;
        }
      }

      if (m.x < -m.radius-60 || (m.age > 0.6 && m.x > CONFIG.CANVAS_WIDTH + m.radius + 90) || m.y < -m.radius-60 || m.y > CONFIG.CANVAS_HEIGHT + m.radius+60) {
        state.meteors.splice(i, 1);
      }
    }

    // 6. Update Regular Enemies
    for (let i = state.enemies.length - 1; i >= 0; i--) {
      const e = state.enemies[i];
      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);
      if (e.shieldFlash > 0) e.shieldFlash = Math.max(0, e.shieldFlash - dt);
      if (chronoStopped) continue;
      e.age += dt;
      if (e.tier === 14) {
        e.gearPhase = (e.gearPhase || 0) + (chronoRewinding ? -3.6 : (e.gearSpeed ?? 2.2)) * dt;
      }

      if (e.isTier8Phase2Raider) {
        const boss=state.boss;
        e.prevX=e.x; e.prevY=e.y;
        if (e.specialState==='RAID_DASH') {
          e.x += e.vx*dt;
          if (e.x < -130) state.enemies.splice(i,1);
        } else if (boss?.p2FormationTimer>0) {
          const t=Math.min(1,1-Math.max(0,boss.p2FormationTimer-dt)/boss.p2FormationDuration);
          const ease=t**3*(t*(t*6-15)+10), arc=Math.sin(t*Math.PI);
          e.x=e.shuffleStartX+(e.homeX-e.shuffleStartX)*ease+arc*e.shuffleArc;
          e.y=e.shuffleStartY+(e.homeY-e.shuffleStartY)*ease+arc*e.shuffleLift;
        } else { e.x=e.homeX; e.y=e.homeY; }
        continue;
      }

      if (e.retreating) {
        e.x += 540 * dt;
        enforceRightThirdBound(e);
        if (e.x > CONFIG.CANVAS_WIDTH + 90) {
          state.enemies.splice(i, 1);
        }
        continue;
      }

      if (updateEnemySpecial(e, dt)) continue;
      if (e.miniRailgun) {
        updateEnemyMiniRailgun(e, dt);
      }
      if (e.tier === 5 && e.enemyIdx >= 3 && !e.entering) {
        e.specialCooldown -= dt;
        if (e.specialCooldown <= 0) { startEnemyDash(e); continue; }
      }
      if (e.entering) {
        e.x -= 300 * dt;
        if (e.x <= e.homeX) {
          e.x = e.homeX;
          e.entering = false;
        }
      } else if (!e.miniRailgun || e.miniRailgun.phase === 'CHARGE') {
        const moveDt = e.miniRailgun ? dt * 0.25 : dt;
        const targetX = e.homeX + Math.sin(e.age * e.moveFreqX + e.phaseOffset) * e.moveAmpX;
        const targetY = e.homeY + Math.cos(e.age * e.moveFreqY + e.phaseOffset) * e.moveAmpY;
        moveEnemyToward(e, targetX, targetY, 160, moveDt);
      } else {
        // Recover rotation back toward left facing after firing mini railgun when done
      }

      enforceRightThirdBound(e);

      const b = getRotatedBounds(e.x, e.y, e.spec, false, e.scale);
      if (b.left < state.telemetry.minEnemyLeftEdgeObserved) {
        state.telemetry.minEnemyLeftEdgeObserved = b.left;
      }

      if (e.castAnimTimer > 0) e.castAnimTimer = Math.max(0, e.castAnimTimer - dt);

      if (!e.miniRailgun) {
        e.fireCooldown -= dt;
        if (!e.entering && e.fireCooldown <= 0) {
          fireEnemyPattern(e);
          e.fireInterval = e.tier === 7 && e.enemyIdx >= 3
            ? 4 + Math.random() * 2 : computeEnemyFireInterval(e.tier, e.enemyIdx);
          e.fireCooldown = e.fireInterval;
        }
      }
    }

    // 7. Update Active Boss
    updateActiveBoss(dt);

    // 8. Update Escorts (Tier 04 destructible escorts & Final_Revealed invulnerable escorts)
    updateEscorts(dt);

    // 9. Update Active 3-Stage Lasers & Player Collision
    const enemyLaserCounts = new Map();
    const escortLaserCounts = new Map();
    let singleBossLaserCount = 0;
    for (const beam of state.lasers) {
      if (beam.followEnemyId) enemyLaserCounts.set(beam.followEnemyId, (enemyLaserCounts.get(beam.followEnemyId) || 0) + 1);
      if (beam.followEscortId !== null) escortLaserCounts.set(beam.followEscortId, (escortLaserCounts.get(beam.followEscortId) || 0) + 1);
      if (isSingleAimBossLaser(beam)) singleBossLaserCount += 1;
    }

    for (let i = state.lasers.length - 1; i >= 0; i--) {
      const beam = state.lasers[i];
      if (beam.followEnemyId && !state.enemies.some(e => e.id === beam.followEnemyId && e.hp > 0 && !e.retreating)) {
        state.lasers.splice(i, 1); continue;
      }
      beam.elapsed += dt;
      const aimLocked = beam.aimLockTime > 0 && beam.stage === 2 && beam.stageTimer <= beam.aimLockTime + 1e-9;
      syncLaserBeamOrigin(beam);
      if (beam.updateFn && !aimLocked) {
        beam.updateFn(beam, dt);
      }

      // Face single-beam laser firers along the live firing angle and re-anchor muzzle origin
      if (beam.followEnemyId && beam.kind !== 'ELECTRIC_ENEMY' && enemyLaserCounts.get(beam.followEnemyId) === 1) {
        const ownerEnemy = state.enemies.find(e => e.id === beam.followEnemyId && e.hp > 0 && !e.retreating);
        if (ownerEnemy) {
          ownerEnemy.rotation = beam.angle + Math.PI / 2;
          syncLaserBeamOrigin(beam);
        }
      } else if (state.boss && isSingleAimBossLaser(beam) && singleBossLaserCount === 1) {
        state.boss.rotation = beam.angle + Math.PI / 2;
        syncLaserBeamOrigin(beam);
      } else if (beam.followEscortId !== null && escortLaserCounts.get(beam.followEscortId) === 1) {
        const ownerEscort = state.escorts.find(esc => esc.id === beam.followEscortId);
        if (ownerEscort) {
          ownerEscort.rotation = beam.angle + Math.PI / 2;
          syncLaserBeamOrigin(beam);
        }
      }

      // Advance stage timer one stage at a time, preserving fractional remainder so stages never skip or flicker
      beam.stageTimer -= dt;
      if (beam.stageTimer <= 0) {
        if (beam.stage === 1) {
          beam.stage = 2;
          beam.stageTimer += beam.stage2Time;
        } else if (beam.stage === 2) {
          beam.stage = 3;
          beam.stageTimer += beam.stage3Time;
          if(beam.electricLeader && state.boss?.id===beam.electricBossId) state.boss.electricFlashTimer=0.20;
          if (beam.shakeOnStage3 && !beam.shakeTriggered) {
            beam.shakeTriggered = true;
            triggerCameraShake(0.28, 6.5);
          }
        } else {
          state.lasers.splice(i, 1);
          continue;
        }
      }

      if (p && beam.stage === 3 && checkLaserHitsPlayer(beam, p)) {
        damagePlayer(beam.damage ?? CONFIG.LASER_DAMAGE, 'LASER', beam.stunDuration || 0,
          beam.kind==='CHAIN_CURRENT'?'Red':['ELECTRIC_ENEMY','ELECTRIC_BOSS'].includes(beam.kind)?'Cyan':null);
      }
    }

    // 9b. Smoothly recover ship rotation toward left-facing (-PI/2) once single lasers finish
    const easeLeftFacing = (entity, rate) => {
      if (!entity || entity.rotation === undefined) return;
      let diff = (-Math.PI / 2) - entity.rotation;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      if (Math.abs(diff) < 0.002) {
        entity.rotation = -Math.PI / 2;
      } else {
        entity.rotation += diff * Math.min(1, dt * rate);
      }
    };
    for (const e of state.enemies) {
      if (e.miniRailgun || ['FLYBY', 'DASH', 'SUICIDE_APPROACH'].includes(e.specialState)) continue;
      if (e.rotation !== undefined && !state.lasers.some(b => b.followEnemyId === e.id)) {
        easeLeftFacing(e, 7);
      }
    }
    if (state.boss &&
        state.boss.kind !== 'CHAIN_BOSS' &&
        !state.boss.gravityRailgun &&
        !(state.boss.tier === 7 && state.boss.phase2Triggered) &&
        !(state.boss.tier === 13 && state.boss.tier13P3?.ending) &&
        !(state.boss.tier === 12 && state.boss.errorBlink) &&
        !state.lasers.some(b => isSingleAimBossLaser(b))) {
      if (state.boss.finalSweep) {
        state.boss.rotation = -Math.PI / 2;
      } else if (state.boss.rotation !== undefined) {
        easeLeftFacing(state.boss, 7);
      }
    }
    for (const esc of state.escorts) {
      if (esc.rotation !== undefined && !state.lasers.some(b => b.followEscortId === esc.id)) {
        easeLeftFacing(esc, 8);
      }
    }

    // 10. Update Tier 06 4-Wing Missiles, Phase 2 Global Blast Waves, Afterimages & Timed Explosions
    for (let i = state.missiles.length - 1; i >= 0; i--) {
      const ms = state.missiles[i];
      ms.prevX = ms.x;
      ms.prevY = ms.y;
      ms.age = (ms.age || 0) + dt;
      if (!ms.trail) ms.trail = [];
      stepOrdnanceTrail(ms.trail, dt);

      if (!ms.arrived) {
        const moveDt = Math.min(dt, ms.flightRemaining);
        ms.x += ms.vx * moveDt;
        ms.y += ms.vy * moveDt;
        ms.flightRemaining -= dt;
        ms.trailAccum = (ms.trailAccum || 0) + dt;
        if (ms.trailAccum >= 0.018) {
          ms.trailAccum %= 0.018;
          pushOrdnanceTrailPuff(
            ms.trail,
            ms.x - Math.cos(ms.angle) * 18,
            ms.y - Math.sin(ms.angle) * 18,
            ms.angle,
            1.0,
            16
          );
        }
        if (ms.flightRemaining <= 0) {
          ms.x = ms.targetX;
          ms.y = ms.targetY;
          ms.vx = 0;
          ms.vy = 0;
          ms.arrived = true;
        }
      }

      ms.fuse -= dt;

      // Continuous direct-hit check against player core
      if (p && !ms.damageDealt && !ms.proximityOnly) {
        const hitR = ms.radius + p.hitboxRadius;
        if (distSqPointToSegment(p.x, p.y, ms.prevX, ms.prevY, ms.x, ms.y) <= hitR * hitR) {
          ms.damageDealt = true;
          damagePlayer(CONFIG.MISSILE_DAMAGE, 'MISSILE');
          detonateMissile(ms);
          state.missiles.splice(i, 1);
          continue;
        }
      }

      if (ms.fuse <= 0) {
        detonateMissile(ms);
        state.missiles.splice(i, 1);
      }
    }

    for (let i = state.globalBlastWaves.length - 1; i >= 0; i--) {
      const gw = state.globalBlastWaves[i];
      gw.timer -= dt;
      if (gw.timer <= 0) {
        detonateGlobalBlastWave(gw);
        state.globalBlastWaves.splice(i, 1);
      }
    }

    for (let i = state.afterimages.length - 1; i >= 0; i--) {
      const ai = state.afterimages[i];
      ai.timer -= dt;
      if (ai.timer <= 0) state.afterimages.splice(i, 1);
    }

    if (state.cameraShake.timer > 0) {
      state.cameraShake.timer = Math.max(0, state.cameraShake.timer - dt);
    }

    for (let i = state.explosions.length - 1; i >= 0; i--) {
      const ex = state.explosions[i];
      ex.timer -= dt;
      if (ex.timer <= 0) state.explosions.splice(i, 1);
    }

    // 11. Update Tier 08 Omnidirectional Dash Warnings & Active Dashers
    for (let i = state.dashWarnings.length - 1; i >= 0; i--) {
      const dw = state.dashWarnings[i];
      dw.timer -= dt;
      if (dw.timer <= 0) {
        spawnDasherFromWarning(dw);
        state.dashWarnings.splice(i, 1);
      }
    }

    for (let i = state.dashers.length - 1; i >= 0; i--) {
      const d = state.dashers[i];
      if (d.awakened) {
        if (d.delayTimer > 0) {
          d.delayTimer -= dt;
          continue;
        }
        d.prevX = d.x;
        d.prevY = d.y;
        d.age = (d.age || 0) + dt;
        const cos = Math.cos(d.angle), sin = Math.sin(d.angle);
        if (d.phase === 'WINDUP') {
          d.windupElapsed += dt;
          d.windupTimer -= dt;
          const u = Math.min(1, d.windupElapsed / d.windupDuration);
          const surge = Math.min(1, u / 0.28);
          const surgeEase = 1 - Math.pow(1 - surge, 2);
          const pull = u <= 0.26 ? 0 : Math.min(1, (u - 0.26) / 0.64);
          const pullEase = pull * pull * (3 - 2 * pull);
          const offsetAlong = d.surgeDist * surgeEase - d.pullBackDist * pullEase;
          const jitterLat = u > 0.26 ? Math.sin(d.age * 54) * 1.4 * pull : 0;
          d.x = d.anchorX + cos * offsetAlong - sin * jitterLat;
          d.y = d.anchorY + sin * offsetAlong + cos * jitterLat;
          if (d.windupTimer <= 0) {
            d.phase = 'LUNGE';
            d.lungeAge = 0;
            d.prevX = d.x;
            d.prevY = d.y;
          }
          continue;
        }
        d.lungeAge += dt;
        const ramp = Math.min(1, d.lungeAge / 0.09);
        const curSpeed = 420 + (d.speed - 420) * (ramp * (2 - ramp));
        d.vx = cos * curSpeed;
        d.vy = sin * curSpeed;
        d.trail.unshift({ x: d.x, y: d.y, alpha: 0.45 });
        if (d.trail.length > 4) d.trail.length = 4;
        for (const tr of d.trail) tr.alpha *= Math.max(0, 1 - dt * 8);
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        if (d.x >= 0 && d.x <= CONFIG.CANVAS_WIDTH && d.y >= 0 && d.y <= CONFIG.CANVAS_HEIGHT) {
          d.enteredScreen = true;
        }
        if (p) {
          const hitR = d.radius + p.hitboxRadius;
          if (distSqPointToSegment(p.x, p.y, d.prevX, d.prevY, d.x, d.y) <= hitR * hitR) {
            damagePlayer(CONFIG.DASH_DAMAGE, 'AWAKENED FLEET');
          }
        }
        if ((d.enteredScreen || d.lungeAge > 1.8) && (
          d.x < -160 || d.x > CONFIG.CANVAS_WIDTH + 160 ||
          d.y < -160 || d.y > CONFIG.CANVAS_HEIGHT + 160
        )) {
          state.dashers.splice(i, 1);
        }
        continue;
      }
      d.prevX = d.x;
      d.prevY = d.y;
      d.age = (d.age || 0) + dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;

      if (d.x >= 0 && d.x <= CONFIG.CANVAS_WIDTH && d.y >= 0 && d.y <= CONFIG.CANVAS_HEIGHT) {
        d.enteredScreen = true;
      }

      // Continuous swept-segment collision ensures 1400+ px/s dashers never tunnel through player
      if (p) {
        const hitR = d.radius + p.hitboxRadius;
        if (distSqPointToSegment(p.x, p.y, d.prevX, d.prevY, d.x, d.y) <= hitR * hitR) {
          damagePlayer(CONFIG.DASH_DAMAGE, 'DASH SHIP');
        }
      }

      if ((d.enteredScreen || d.age > 2.0) && (
        d.x < -160 || d.x > CONFIG.CANVAS_WIDTH + 160 ||
        d.y < -160 || d.y > CONFIG.CANVAS_HEIGHT + 160
      )) {
        state.dashers.splice(i, 1);
      }
    }

    // 12. Update Player Bullets & Hit Detection
    updatePlayerBullets(dt);
    const skillLaser=state.player?.skills.laser;
    while(skillLaser?.pendingTicks>0) {
      skillLaser.pendingTicks-=1;
      if(state.mode==='PLAYING' && state.player.hp>0) applyPlayerSkillLaserTick();
    }
    if (p) {
      for (const unit of state.enemies.filter(e=>e.isTier8Phase2Raider && e.specialState==='RAID_DASH')) {
        const now=getRotatedBounds(unit.x,unit.y,unit.spec,false,unit.scale);
        const before=getRotatedBounds(unit.prevX,unit.prevY,unit.spec,false,unit.scale);
        if (checkCircleHitsBounds(p.x,p.y,p.hitboxRadius,{
          left:Math.min(now.left,before.left), right:Math.max(now.right,before.right),
          top:Math.min(now.top,before.top), bottom:Math.max(now.bottom,before.bottom)
        })) damagePlayer(CONFIG.DASH_DAMAGE,'RAID SHIP');
      }
    }

    updateElectricVolleys(dt);
    updateElectricSweeps(dt);
    updateEmpWaves(dt);
    updateMicroBlackHoles(dt);
    updateChronoZones(dt);
    updateChronoEchoBombs(dt);
    updateAcidJets(dt);
    updateAcidGasPuffs(dt);
    updateAcidSprays(dt);
    updateAcidBombs(dt);
    updateAcidDrums(dt);
    updateAcidExplosions(dt);
    updateAcidPools(dt);
    updateAcidGas(dt);

    // 13. Update Enemy Bullets & Player Collision
    for (let i = state.enemyBullets.length - 1; i >= 0; i--) {
      const eb = state.enemyBullets[i];
      if (eb.rewindFlash > 0) eb.rewindFlash = Math.max(0, eb.rewindFlash - dt);
      if (!chronoStopped) {
        eb.age = (eb.age || 0) + dt;
        if (eb.spinSpeed) {
          eb.spinAngle = (eb.spinAngle || 0) + (chronoRewinding ? -Math.abs(eb.spinSpeed) * 1.25 : eb.spinSpeed) * dt;
        }
        if (eb.hitchDelay > 0) {
          eb.hitchDelay -= dt;
          if (eb.hitchDelay <= 0) {
            eb.preHitchVx = eb.vx;
            eb.preHitchVy = eb.vy;
            eb.vx = 0;
            eb.vy = 0;
            eb.hitched = true;
          }
        } else if (eb.hitched && eb.hitchDuration > 0) {
          eb.hitchDuration -= dt;
          if (eb.hitchDuration <= 0) {
            const mult = eb.postHitchSpeedMult || 1.48;
            eb.vx = (eb.preHitchVx ?? eb.vx) * mult;
            eb.vy = (eb.preHitchVy ?? eb.vy) * mult;
            eb.hitched = false;
            spawnExplosion(eb.x, eb.y, '#38f6ff', 4);
          }
        }
        const zMult = (eb.rewinding ? 1.0 : getChronoZoneBulletSpeedMult(eb.x, eb.y)) * getTier14ArenaWarpEnemyBulletMult();
        eb.x += eb.vx * zMult * dt;
        eb.y += eb.vy * zMult * dt;
      }

      if (p && p.hp > 0 && eb.gravityPullRadius > 0 && eb.gravityPullStrength > 0) {
        const dx = eb.x - p.x;
        const dy = eb.y - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 1 && dist < eb.gravityPullRadius) {
          const factor = 1 - dist / eb.gravityPullRadius;
          applyRadialForceToPlayer(eb.x, eb.y, factor * eb.gravityPullStrength, dt);
        }
      }

      if (p && checkBulletHitsPlayer(eb, p)) {
        damagePlayer(CONFIG.ENEMY_BULLET_DAMAGE, 'BULLET', eb.stunDuration || 0, eb.electrocutionColor || null, eb.acidExposureAmount || 0);
        state.enemyBullets.splice(i, 1);
        continue;
      }

      if (
        eb.x < -50 ||
        eb.x > CONFIG.CANVAS_WIDTH + 70 ||
        eb.y < -50 ||
        eb.y > CONFIG.CANVAS_HEIGHT + 50
      ) {
        if (!eb.rewinding && eb.isTier14 && eb.x < CONFIG.CANVAS_WIDTH) {
          state.chronoRewindBuffer.push({
            x: Math.max(10, Math.min(CONFIG.CANVAS_WIDTH - 10, eb.x)),
            y: Math.max(70, Math.min(CONFIG.CANVAS_HEIGHT - 20, eb.y)),
            speed: Math.hypot(eb.vx, eb.vy)
          });
          if (state.chronoRewindBuffer.length > 18) state.chronoRewindBuffer.shift();
        }
        state.enemyBullets.splice(i, 1);
      }
    }

    if (!chronoStopped && state.boss?.tier === 14 && !state.boss.entering) {
      recordChronoTimelineSnapshot(dt);
    }

    updateSupplies(dt);

    // 14. Update Particles & Floating Texts
    stepParticles(dt);

    for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
      const ft = state.floatingTexts[i];
      if (!ft.stationary) ft.y -= 22 * dt;
      ft.timer -= dt;
      if (ft.timer <= 0) state.floatingTexts.splice(i, 1);
    }

    updateHudBadges();
  }

  function updateActiveBoss(dt) {
    const boss = state.boss;
    if (!boss) return;

    boss.prevX = boss.x;
    boss.prevY = boss.y;
    if (!(boss.tier === 14 && state.chronoTimeStop?.phase === 'ACTIVE')) {
      boss.age += dt;
    }
    boss.p2FlashTimer = Math.max(0, (boss.p2FlashTimer || 0) - dt);
    if (boss.hitFlash > 0) boss.hitFlash = Math.max(0, boss.hitFlash - dt);

    if(boss.kind==='CHAIN_BOSS') {updateChainBoss(boss,dt);return;}

    // Final Boss dying sequence
    if (boss.dyingTimer > 0) {
      boss.dyingTimer -= dt;
      if (Math.random() < 0.45) {
        spawnExplosion(
          boss.x + (Math.random() - 0.5) * 90,
          boss.y + (Math.random() - 0.5) * 90,
          '#ffcc45',
          10
        );
      }
      for (const esc of state.escorts) {
        esc.x += 260 * dt;
        if (Math.random() < 0.35) {
          spawnExplosion(esc.x, esc.y, '#a8ec46', 6);
        }
      }
      if (boss.dyingTimer <= 0) {
        clearAllCombatHazards();
        state.boss = null;
        triggerGameClear();
      }
      return;
    }

    // Entrance movement
    if (boss.entering) {
      if (boss.kind === 'FINAL_REVEALED') {
        boss.revealTimer -= dt;
        if (boss.revealTimer <= 0) boss.entering = false;
      } else {
        boss.x -= 280 * dt;
        if (boss.x <= boss.homeX) {
          boss.x = boss.homeX;
          boss.entering = false;
        }
      }
      enforceRightThirdBound(boss);
      return;
    }

    if(boss.kind==='TIER_BOSS' && boss.tier===12) {updateErrorBoss(boss,dt);return;}
    if(boss.kind==='TIER_BOSS' && boss.tier===13) {updateTier13Boss(boss,dt);return;}
    if(boss.kind==='TIER_BOSS' && boss.tier===14) {updateTier14Boss(boss,dt);return;}
    if(boss.kind==='TIER_BOSS' && boss.tier===15) {updateTier15Boss(boss,dt);return;}

    if(boss.kind==='TIER_BOSS' && boss.tier===10) {
      boss.empFlashTimer=Math.max(0,(boss.empFlashTimer || 0)-dt);
      boss.phaseX+=dt*0.7;boss.phaseY+=dt*0.6;
      boss.x=boss.homeX+Math.sin(boss.phaseX)*35;boss.y=boss.homeY+Math.sin(boss.phaseY)*130;
      enforceRightThirdBound(boss);
      boss.attackTimer-=dt;
      if(boss.attackTimer<=0) {firePurpleCoreCurrent(boss,true);boss.attackTimer=3.8;}
      boss.empCooldown=(boss.empCooldown ?? 12)-dt;
      if(boss.empCooldown<=0) {emitEmpWave(boss);boss.empCooldown+=12;}
      return;
    }

    if (boss.kind === 'TIER_BOSS' && boss.tier === 9) {
      boss.electricFlashTimer=Math.max(0,(boss.electricFlashTimer || 0)-dt);
      updateElectricSweepScheduler(boss,dt);
      if(!boss.phase2Triggered) checkAndTriggerBossPhase2(boss);
      if(boss.electricField) {
        boss.phaseX+=dt*0.8*0.30;boss.phaseY+=dt*0.65*0.30;
        boss.x=boss.homeX+Math.sin(boss.phaseX)*45;
        boss.y=boss.homeY+Math.sin(boss.phaseY)*155;
        enforceRightThirdBound(boss);updateElectricBossField(boss,dt);return;
      }
      if(boss.phase2Triggered) {
        boss.electricFieldCooldown=Math.max(0,(boss.electricFieldCooldown ?? 20)-dt);
        if(boss.electricFieldCooldown===0) {startElectricBossField(boss);return;}
      }
      if(boss.electricMode==='LASER') {
        const beams=state.lasers.filter(b=>b.electricBossId===boss.id);
        if(beams.length && beams.every(b=>b.stage<3)) {
          // Continue the same movement phase at 30% speed, so charging never teleports the hull.
          boss.phaseX+=dt*0.8*0.30;boss.phaseY+=dt*0.65*0.30;
          boss.x=boss.homeX+Math.sin(boss.phaseX)*45;
          boss.y=boss.homeY+Math.sin(boss.phaseY)*155;
          enforceRightThirdBound(boss);
        }
        if(!beams.length) {
          boss.electricMode='TRIANGLE';boss.electricVolleyCount=0;boss.attackTimer=1.5;
        }
        return;
      }
      boss.phaseX+=dt*0.8;boss.phaseY+=dt*0.65;
      boss.x=boss.homeX+Math.sin(boss.phaseX)*45;
      boss.y=boss.homeY+Math.sin(boss.phaseY)*155;
      enforceRightThirdBound(boss);
      boss.attackTimer-=dt;
      if(boss.attackTimer<=0) {
        if((boss.electricVolleyCount || 0)>=2) startElectricBossLasers(boss);
        else {
          spawnElectricVolley(boss,true);
          boss.electricVolleyCount=(boss.electricVolleyCount || 0)+1;
          boss.attackTimer=3.2;
        }
      }
      return;
    }

    if (boss.kind === 'TIER_BOSS' && boss.tier === 8 && boss.tier8P3) {
      updateTier8Phase3(boss, dt);
      return;
    }

    if (boss.hp > 0 && !boss.phase2Triggered) {
      checkAndTriggerBossPhase2(boss);
    }

    if (boss.kind === 'TIER_BOSS' && boss.phase2Triggered && !boss.phase2Active &&
        (boss.tier === 5 || boss.tier === 8) && boss.hp > 0) {
      boss.p2RepeatCooldown = Math.max(0,(boss.p2RepeatCooldown ?? CONFIG.AWAKEN_REPEAT_COOLDOWN)-dt);
      if (boss.p2RepeatCooldown===0 && (boss.tier!==5 || boss.dashState==='NORMAL')) {
        if (boss.tier===5) enterTier5Phase2(boss);
        else enterTier8Phase2(boss);
      }
    }

    if (boss.kind === 'FINAL_REVEALED' && updateFinalSweep(boss, dt)) return;

    // Tier 04 Escort single-respawn timer management
    if (boss.kind === 'TIER_BOSS' && boss.tier === 4 && boss.t4EscortRespawnTimers.length > 0) {
      for (let i = boss.t4EscortRespawnTimers.length - 1; i >= 0; i--) {
        const rt = boss.t4EscortRespawnTimers[i];
        rt.timer -= dt;
        if (rt.timer <= 0) {
          const newEsc = createTier4Escort(rt.idx, boss);
          newEsc.respawnRemaining = 0; // Respawn at most once
          state.escorts.push(newEsc);
          boss.t4EscortRespawnTimers.splice(i, 1);
        }
      }
    }

    // Tier 05 Horizontal Forward Dash (Phase 1) & Omnidirectional 5-Dash (Phase 2) state machine
    if (boss.kind === 'TIER_BOSS' && boss.tier === 5) {
      if (boss.dashState === 'NORMAL') {
        boss.rotation = -Math.PI / 2;
        boss.phaseX += dt * 1.15;
        boss.phaseY += dt * 0.85;
        boss.x = boss.homeX + Math.sin(boss.phaseX) * 40;
        boss.y = boss.homeY + Math.sin(boss.phaseY) * 135;
        enforceRightThirdBound(boss);

        const bBounds = getRotatedBounds(boss.x, boss.y, boss.spec, false, boss.scale);
        if (bBounds.left < state.telemetry.minBossLeftEdgeObserved) {
          state.telemetry.minBossLeftEdgeObserved = bBounds.left;
        }

        boss.attackTimer -= dt;
        if (boss.attackTimer <= 0) {
          fireTierBossPattern(boss);
          boss.attackTimer = 0.92;
        }

        boss.dashCooldown -= dt;
        if (boss.dashCooldown <= 0) {
          boss.dashState = 'WARN';
          boss.dashTimer = 0.85;
          boss.dashStartX = boss.x;
          boss.dashY = state.player
            ? Math.round(Math.max(108, Math.min(CONFIG.CANVAS_HEIGHT - 108, state.player.y)))
            : Math.round(boss.y);
          // Strictly horizontal velocity vector (vy = 0!)
          boss.dashVx = -1320;
          boss.dashVy = 0;
        }
      } else if (boss.dashState === 'WARN') {
        boss.rotation = -Math.PI / 2;
        // Align smoothly to dashY during warning so boss.y === dashY before DASH begins
        const dy = boss.dashY - boss.y;
        const maxStepY = 480 * dt;
        boss.y += Math.abs(dy) <= maxStepY ? dy : Math.sign(dy) * maxStepY;
        const dx = boss.homeX - boss.x;
        const maxStepX = 240 * dt;
        boss.x += Math.abs(dx) <= maxStepX ? dx : Math.sign(dx) * maxStepX;
        enforceRightThirdBound(boss);

        boss.dashTimer -= dt;
        if (boss.dashTimer <= 0) {
          boss.y = boss.dashY;
          boss.prevY = boss.dashY;
          boss.dashState = 'DASH';
          boss.dashSideShotTimer = 0.04;
        }
      } else if (boss.dashState === 'DASH') {
        boss.rotation = -Math.PI / 2;
        // Strictly horizontal forward sweep across screen (vy = 0, y = dashY!)
        boss.x += boss.dashVx * dt;
        boss.y = boss.dashY;
        state.telemetry.tier5MaxAbsVyDuringDash = Math.max(
          state.telemetry.tier5MaxAbsVyDuringDash,
          Math.abs(boss.y - boss.prevY)
        );

        // Emit rapid 1-per-side perpendicular bullets (up and down along horizontal dash)
        boss.dashSideShotTimer -= dt;
        while (boss.dashSideShotTimer <= 0 && boss.x > 60 && boss.x < CONFIG.CANVAS_WIDTH - 60) {
          fireTier5DashSideBullets(boss, Math.PI);
          boss.dashSideShotTimer += CONFIG.TIER5_DASH_SIDE_INTERVAL;
        }

        // Continuous swept-segment collision check against player core
        if (state.player) {
          const hitR = 28 + state.player.hitboxRadius;
          if (distSqPointToSegment(state.player.x, state.player.y, boss.prevX, boss.prevY, boss.x, boss.y) <= hitR * hitR) {
            damagePlayer(CONFIG.DASH_DAMAGE, 'BOSS DASH');
          }
        }

        if (boss.x < -110) {
          boss.dashState = 'OFFSCREEN';
          boss.dashTimer = 0.25;
        }
      } else if (boss.dashState === 'OFFSCREEN') {
        boss.dashTimer -= dt;
        if (boss.dashTimer <= 0) {
          // Re-enter safely from the right edge at homeY
          boss.x = CONFIG.CANVAS_WIDTH + 90;
          boss.y = boss.homeY;
          boss.prevX = boss.x;
          boss.prevY = boss.y;
          boss.rotation = -Math.PI / 2;
          boss.dashState = 'RETURN';
        }
      } else if (boss.dashState === 'RETURN') {
        boss.rotation = -Math.PI / 2;
        boss.x -= 520 * dt;
        boss.y = boss.homeY;
        if (boss.x <= boss.homeX) {
          boss.x = boss.homeX;
          boss.phaseX = 0.0;
          boss.phaseY = 0.0;
          boss.dashState = 'NORMAL';
          boss.dashCooldown = 4.8;
          boss.attackTimer = 0.85;
          enforceRightThirdBound(boss);
        }
      } else if (boss.dashState === 'P2_WARN') {
        boss.dashTimer -= dt;
        if (boss.dashTimer <= 0) {
          boss.dashState = 'P2_DASH';
          boss.dashSideShotTimer = 0.03;
          boss.p2EnteredScreen = false;
          boss.p2DashElapsed = 0.0;
        }
      } else if (boss.dashState === 'P2_DASH') {
        boss.x += boss.dashVx * dt;
        boss.y += boss.dashVy * dt;
        boss.p2DashElapsed += dt;
        boss.rotation = boss.p2DashAngle + Math.PI / 2;

        if (boss.x >= 0 && boss.x <= CONFIG.CANVAS_WIDTH && boss.y >= 0 && boss.y <= CONFIG.CANVAS_HEIGHT) {
          boss.p2EnteredScreen = true;
        }

        // Rapid 1-per-side perpendicular bullets along p2DashAngle
        boss.dashSideShotTimer -= dt;
        const inArena = boss.x >= 48 && boss.x <= CONFIG.CANVAS_WIDTH - 48 &&
                        boss.y >= 56 && boss.y <= CONFIG.CANVAS_HEIGHT - 36;
        while (boss.dashSideShotTimer <= 0 && inArena) {
          fireTier5DashSideBullets(boss, boss.p2DashAngle);
          boss.dashSideShotTimer += CONFIG.TIER5_DASH_SIDE_INTERVAL;
        }

        // Continuous swept-segment collision check against player core
        if (state.player) {
          const hitR = 28 + state.player.hitboxRadius;
          if (distSqPointToSegment(state.player.x, state.player.y, boss.prevX, boss.prevY, boss.x, boss.y) <= hitR * hitR) {
            damagePlayer(CONFIG.DASH_DAMAGE, 'BOSS P2 DASH');
          }
        }

        if ((boss.p2EnteredScreen || boss.p2DashElapsed > 0.35) && (
          boss.x < -105 || boss.x > CONFIG.CANVAS_WIDTH + 105 ||
          boss.y < -105 || boss.y > CONFIG.CANVAS_HEIGHT + 105
        )) {
          boss.p2DashesCompleted += 1;
          state.telemetry.tier5Phase2Dashes = (state.telemetry.tier5Phase2Dashes || 0) + 1;
          boss.dashState = 'P2_WAIT';
          boss.dashTimer = CONFIG.TIER5_P2_WAIT_TIME;
          boss.x = CONFIG.CANVAS_WIDTH + 180;
          boss.y = boss.homeY;
          boss.prevX = boss.x;
          boss.prevY = boss.y;
        }
      } else if (boss.dashState === 'P2_WAIT') {
        boss.dashTimer -= dt;
        if (boss.dashTimer <= 0) {
          if (boss.p2DashesCompleted < boss.p2TotalDashes) {
            prepareTier5Phase2Dash(boss);
          } else {
            boss.x = CONFIG.CANVAS_WIDTH + 90;
            boss.y = boss.homeY;
            boss.prevX = boss.x;
            boss.prevY = boss.y;
            boss.rotation = -Math.PI / 2;
            boss.dashState = 'P2_RETURN';
          }
        }
      } else if (boss.dashState === 'P2_RETURN') {
        boss.rotation = -Math.PI / 2;
        boss.x -= 520 * dt;
        boss.y = boss.homeY;
        if (boss.x <= boss.homeX) {
          boss.x = boss.homeX;
          boss.y = boss.homeY;
          boss.phaseX = 0.0;
          boss.phaseY = 0.0;
          boss.exemptFromRightThird = false;
          boss.phase2Active = false;
          boss.p2RepeatCooldown = CONFIG.AWAKEN_REPEAT_COOLDOWN;
          boss.dashState = 'NORMAL';
          boss.dashCooldown = 4.8;
          boss.attackTimer = 0.85;
          enforceRightThirdBound(boss);
        }
      }
      return;
    }

    // Revealed Final Boss Slow Forward Rush state machine (NORMAL -> WARN -> RUSH -> RETURN -> NORMAL)
    if (boss.kind === 'FINAL_REVEALED' && boss.rushState !== 'NORMAL') {
      if (boss.rushState === 'WARN') {
        // Align smoothly to rushY inside right 1/3 while telegraphing forward rush lane
        const dy = boss.rushY - boss.y;
        const stepY = 340 * dt;
        boss.y += Math.abs(dy) <= stepY ? dy : Math.sign(dy) * stepY;
        const dx = boss.homeX - boss.x;
        const stepX = 240 * dt;
        boss.x += Math.abs(dx) <= stepX ? dx : Math.sign(dx) * stepX;
        enforceRightThirdBound(boss);

        boss.rushTimer -= dt;
        if (boss.rushTimer <= 0) {
          boss.y = boss.rushY;
          boss.prevY = boss.rushY;
          boss.rushState = 'RUSH';
          boss.attackTimer = 0.85;
          state.telemetry.finalBossRushCount += 1;
        }
      } else if (boss.rushState === 'RUSH') {
        // Slow horizontal forward advance across the arena (260 px/s, vy = 0), accompanied by all 4 escorts!
        boss.x -= boss.rushSpeed * dt;
        boss.y = boss.rushY;
        state.telemetry.minFinalBossRushX = Math.min(state.telemetry.minFinalBossRushX, boss.x);

        // Sparse pulse during rush instead of full high-density barrage
        boss.attackTimer -= dt;
        if (boss.attackTimer <= 0) {
          boss.attackTimer = 1.15;
          spawnEnemyBullet(boss.x, boss.y - 30, 0, -210, 'Orb', 'Orange');
          spawnEnemyBullet(boss.x, boss.y + 30, 0,  210, 'Orb', 'Orange');
        }

        if (state.player) {
          const rBounds = getRotatedBounds(boss.x, boss.y, boss.spec, false, boss.scale);
          if (checkCircleHitsBounds(state.player.x, state.player.y, state.player.hitboxRadius, rBounds)) {
            damagePlayer(CONFIG.DASH_DAMAGE, 'FINAL BOSS RUSH');
          }
        }

        if (boss.x <= boss.rushTargetX) {
          boss.rushState = 'RETURN';
        }
      } else if (boss.rushState === 'RETURN') {
        // Smooth horizontal retreat back to homeX; wait until boss and all 4 escorts are inside X >= 856 before re-applying clamp
        boss.x = Math.min(boss.homeX, boss.x + 290 * dt);
        const dy = boss.homeY - boss.y;
        const stepY = 220 * dt;
        boss.y += Math.abs(dy) <= stepY ? dy : Math.sign(dy) * stepY;

        if (boss.x >= boss.homeX - 0.5 && Math.abs(boss.y - boss.homeY) <= 2.0) {
          const allEscortsInside = state.escorts.every((esc) => {
            const eb = getRotatedBounds(esc.x, esc.y, esc.spec, false, esc.scale);
            return eb.left >= CONFIG.ENEMY_MIN_X - 1;
          });
          if (allEscortsInside) {
            boss.x = boss.homeX;
            boss.y = boss.homeY;
            boss.phaseX = 0.0;
            boss.phaseY = 0.0;
            boss.rushState = 'NORMAL';
            boss.rushCooldown = 7.2 + Math.random() * 1.5;
            boss.attackTimer = 0.9;
            enforceRightThirdBound(boss);
          }
        }
      }
      return;
    }

    // Continuous phase-integrated movement inside right 1/3 for all other bosses
    // (Except Tier 07 Phase 2, which holds its teleported coordinate while charging and firing aimed lasers)
    const isTier7Phase2 = boss.kind === 'TIER_BOSS' && boss.tier === 7 && boss.phase2Triggered;
    if (!isTier7Phase2) {
      const targetSpeedFactor = (boss.laserMode === 'PRIMARY' && state.lasers.length > 0) ? 0.60 : 1.0;
      boss.moveSpeedFactor = (boss.moveSpeedFactor ?? 1.0) +
        (targetSpeedFactor - (boss.moveSpeedFactor ?? 1.0)) * Math.min(1, dt * 8.0);
      boss.phaseX = (boss.phaseX ?? 0) + dt * 1.1 * boss.moveSpeedFactor;
      boss.phaseY = (boss.phaseY ?? 0) + dt * 0.92 * boss.moveSpeedFactor;

      const swingX = boss.kind === 'TIER_BOSS' ? 40 : 30;
      const swingY = boss.kind === 'TIER_BOSS' ? 130 : 95;
      boss.x = boss.homeX + Math.sin(boss.phaseX) * swingX;
      boss.y = boss.homeY + Math.sin(boss.phaseY) * swingY + Math.sin(boss.phaseY * 1.73) * (swingY * 0.45);
      enforceRightThirdBound(boss);

      if (boss.tier === 7 || boss.tier === 8) {
        const frameStep = Math.hypot(boss.x - boss.prevX, boss.y - boss.prevY);
        if (dt > 0) {
          state.telemetry.maxBossFrameStepDuringLaser = Math.max(
            state.telemetry.maxBossFrameStepDuringLaser,
            frameStep / (dt * 60)
          );
        }
      }
    } else {
      enforceRightThirdBound(boss);
    }

    const bBounds = getRotatedBounds(boss.x, boss.y, boss.spec, false, boss.scale);
    if (bBounds.left < state.telemetry.minBossLeftEdgeObserved) {
      state.telemetry.minBossLeftEdgeObserved = bBounds.left;
    }

    // Tier-specific attack state machines
    if (boss.kind === 'TIER_BOSS') {
      if (boss.tier <= 4) {
        // Tier 01 ~ 04: Standard boss bullet patterns (Tier 04 also has 2 independent escorts)
        boss.attackTimer -= dt;
        if (boss.attackTimer <= 0) {
          fireTierBossPattern(boss);
          boss.attackTimer = Math.max(0.75, 1.25 - boss.tier * 0.06);
        }
      } else if (boss.tier === 6) {
        // Tier 06 Phase 2: Full-map random explosions every 10.0s with guaranteed reachable safe zones
        if (boss.phase2Triggered) {
          boss.p2ExplosionCooldown -= dt;
          while (boss.p2ExplosionCooldown <= 0) {
            startTier6BlastBurst(boss);
            boss.p2ExplosionCooldown += CONFIG.TIER6_P2_EXPLOSION_INTERVAL;
          }
        }
        if (boss.p2BlastRemaining > 0) {
          boss.p2BlastTimer -= dt;
          while (boss.p2BlastTimer <= 0 && boss.p2BlastRemaining > 0) {
            triggerTier6GlobalExplosionWave(boss);
            boss.p2BlastRemaining -= 1; boss.p2BlastTimer += 1;
          }
        }
        if (state.globalBlastWaves.length > 0 && boss.missileState === 'LOAD') {
          boss.missileStateTimer = Math.max(boss.missileStateTimer, 0.35);
        }

        // Tier 06: 4-Wing Missiles & Timed Explosions Around Player ONLY (LOAD -> FIRE 4 salvos -> RECHARGE)
        boss.missileStateTimer -= dt;
        if (boss.missileState === 'LOAD') {
          if (boss.missileStateTimer <= 0) {
            prepareTier6SalvoTargets(boss);
            boss.missileState = 'FIRE';
            boss.missileStateTimer = 0.30;
          }
        } else if (boss.missileState === 'FIRE') {
          boss.salvoShotTimer -= dt;
          while (boss.salvoFiredCount < 4 && boss.salvoShotTimer <= 0) {
            fireSingleTier6WingMissile(boss, boss.salvoFiredCount);
            boss.salvoFiredCount += 1;
            boss.salvoShotTimer += 0.065;
          }
          if (boss.missileStateTimer <= 0 && boss.salvoFiredCount >= 4) {
            boss.missileState = 'RECHARGE';
            boss.missileStateTimer = CONFIG.TIER6_RECHARGE;
          }
        } else {
          if (boss.missileStateTimer <= 0) {
            boss.missileState = 'LOAD';
            boss.missileStateTimer = 0.55;
          }
        }
      } else if (boss.tier === 7) {
        if (boss.phase2Triggered) {
          // Tier 07 Phase 2: No enemy summons and no normal bullets; repeat blink + 2x fast-charge aimed laser loop
          const activeBeam = state.lasers.some(b => b.id === boss.p2ActiveBeamId);
          if (!activeBeam) {
            boss.p2Cooldown -= dt;
            if (boss.p2Cooldown <= 0) {
              performTier7Phase2BlinkAndLaser(boss);
            }
          }
        } else {
          boss.summonTimer = (boss.summonTimer ?? 1.6) - dt;
          if (boss.summonTimer <= 0) {
            if (state.enemies.filter(e => e.summonedBy === boss.id && !e.retreating).length < CONFIG.TIER7_SUMMON_LIMIT) {
              spawnWaveEnemy(7, { enemyIdx: 3, summonedBy: boss.id });
            }
            boss.summonTimer = CONFIG.TIER7_SUMMON_INTERVAL + Math.random() * 0.35;
          }
          // Tier 07: 2x Thick (16/32/48px) 3-stage Lime Laser at varied heights / sweeps + moderate bullet volleys
          boss.laserModeTimer -= dt;
          if (boss.laserModeTimer <= 0) {
            if (boss.laserCycleCount % 2 === 0) {
              boss.laserMode = 'PRIMARY';
              fireBossPrimaryLaser(boss, 'Lime', 2, 0.70, 0.40, 0.85);
              boss.laserModeTimer = 0.70 + 0.40 + 0.85 + 0.95;
            } else {
              boss.laserMode = 'IDLE';
              fireTierBossPattern(boss);
              boss.laserModeTimer = 1.25;
            }
            boss.laserCycleCount += 1;
          }
        }
      } else if (boss.tier === 8) {
        if (boss.phase2Active) {
          // Tier 08 Phase 2: 6 waves of ten fast raiders; shoot down two weak Lv1 ships to make a passage
          if (boss.p2FormationPending) {
            boss.p2FormationTimer = Math.max(0, boss.p2FormationTimer - dt);
            if (boss.p2FormationTimer === 0) {
              boss.p2RaidWait = Math.max(0,boss.p2RaidWait-dt);
              if (boss.p2RaidWait===0) launchTier8Raid(boss);
            }
          }
          boss.p2WaveTimer -= dt;
          while (boss.p2WaveTimer <= 0) {
            if (boss.p2WavesFired < boss.p2TotalWaves) {
              prepareTier8RaidWave(boss);
              boss.p2WaveTimer += CONFIG.TIER8_P2_WAVE_INTERVAL;
            } else {
              finishTier8Phase2(boss);
              break;
            }
          }
        } else {
          // Tier 08: Varied/Sweeping Blue Laser + 4-Laser Ultimate + Fast Multi-Dasher Bursts (ZERO normal bullets!)
          boss.laserModeTimer -= dt;
          if (boss.laserModeTimer <= 0) {
            if (boss.laserCycleCount % 3 === 2) {
              // Every 3rd cycle: 4-Laser Converging Ultimate (central laser is strictly excluded)
              startTier8UltimateLasers(boss);
            } else {
              // Primary attack: Varied-height / sweeping Blue 3-stage laser attached to boss muzzle
              boss.laserMode = 'PRIMARY';
              fireBossPrimaryLaser(
                boss,
                'Blue',
                1,
                CONFIG.LASER_STAGE1_TIME,
                CONFIG.LASER_STAGE2_TIME,
                CONFIG.LASER_STAGE3_TIME
              );
              boss.laserModeTimer = CONFIG.LASER_STAGE1_TIME + CONFIG.LASER_STAGE2_TIME + CONFIG.LASER_STAGE3_TIME + 1.15;
            }
            boss.laserCycleCount += 1;
          }

          // Schedule fast omnidirectional Enemy_04 dashers (paused while 4-Laser Ultimate is active!)
          const ultActive = boss.laserMode === 'ULTIMATE' && state.lasers.length > 0;
          if (ultActive) {
            // Prevent queued dashers from dumping all at once on the frame Ultimate ends
            boss.dasherSpawnTimer = Math.max(boss.dasherSpawnTimer, 0.65);
          } else {
            boss.dasherSpawnTimer -= dt;
            const activeTotal = state.dashers.length + state.dashWarnings.length;
            const maxCap = 6;
            if (boss.dasherSpawnTimer <= 0 && activeTotal < maxCap) {
              boss.dasherWaveCount = (boss.dasherWaveCount || 0) + 1;
              const desiredBurst = (boss.dasherWaveCount % 3 === 0) ? 3 : (boss.dasherWaveCount % 2 === 0 ? 2 : 1);
              const burstCount = Math.min(maxCap - activeTotal, desiredBurst);
              for (let b = 0; b < burstCount; b++) {
                scheduleTier8Dasher(boss, null, b, burstCount);
              }
              boss.dasherSpawnTimer = 0.75 + Math.random() * 0.22;
            }
          }
        }
      }
    } else if (boss.kind === 'FINAL_SHADOW') {
      boss.attackTimer -= dt;
      if (boss.attackTimer <= 0) {
        fireShadowBossPattern(boss);
        boss.attackTimer = 0.85;
      }
    } else if (boss.kind === 'FINAL_REVEALED') {
      boss.bulletTimer -= dt;
      boss.normalLaserTimer -= dt;
      boss.overdriveTimer -= dt;
      if (boss.overdriveTimer <= 0 && !state.lasers.some(b => b.kind === 'FINAL_PRIMARY')) {
        startFinalSweep(boss);
      } else {
        if (boss.bulletTimer <= 0) {
          fireRevealedBossPattern(boss);
          boss.bulletTimer = 0.78;
        }
        if (boss.normalLaserTimer <= 0 && boss.overdriveTimer > 4.0) {
          fireFinalPrimaryLasers(boss);
          boss.normalLaserTimer = 4.5;
        }
      }
    }
  }

  function updateEscorts(dt) {
    if (state.phase === 'FINAL_SHADOW') {
      state.telemetry.shadowEscortCountObserved = Math.max(
        state.telemetry.shadowEscortCountObserved,
        state.escorts.length
      );
    } else if (state.phase === 'FINAL_REVEALED') {
      state.telemetry.revealedEscortCountObserved = Math.max(
        state.telemetry.revealedEscortCountObserved,
        state.escorts.length
      );
    }

    if (!state.boss || state.escorts.length === 0) return;
    if (state.boss.dyingTimer && state.boss.dyingTimer > 0) return;

    const bossAlive = state.boss.hp > 0;
    const activeEscortLasers = state.lasers.filter((l) => l.followEscortId !== null).length;

    for (const esc of state.escorts) {
      if (esc.kind === 'FINAL_ESCORT') {
        esc.invulnerable = bossAlive;
      }
      esc.age += dt;
      if (esc.hitFlash > 0) esc.hitFlash = Math.max(0, esc.hitFlash - dt);
      if (esc.shieldFlash > 0) esc.shieldFlash = Math.max(0, esc.shieldFlash - dt);
      if (esc.recoilX > 0) esc.recoilX = Math.max(0, esc.recoilX - 90 * dt);

      const hasOwnLaser = state.lasers.some((l) => l.followEscortId === esc.id);
      if (!hasOwnLaser) esc.activeLaserBeamId = null;

      esc.wanderTimer -= dt;
      if (esc.wanderTimer <= 0) {
        esc.wanderTimer = 0.35 + Math.random() * 0.55;
        esc.wanderOffsetX = (Math.random() - 0.5) * 70;
        esc.wanderOffsetY = (Math.random() - 0.5) * 85;
      }

      const pr = esc.profile;
      const orbitScale = hasOwnLaser ? 0.45 : 1.0;
      let targetX = state.boss.x + pr.offsetX +
        Math.sin(esc.age * pr.freqX1) * pr.ampX * orbitScale +
        Math.cos(esc.age * pr.freqX2) * (pr.ampX * 0.45 * orbitScale) +
        esc.wanderOffsetX * orbitScale + esc.recoilX;
      let targetY = state.boss.y + pr.offsetY +
        Math.cos(esc.age * pr.freqY1) * pr.ampY * orbitScale +
        Math.sin(esc.age * pr.freqY2) * (pr.ampY * 0.45 * orbitScale) +
        esc.wanderOffsetY * orbitScale;

      if (esc.kind === 'FINAL_ESCORT') {
        if (esc.freeTargetTimer === undefined || esc.freeTargetTimer <= 0) {
          esc.freeTargetX = CONFIG.ENEMY_MIN_X + 40 + Math.random() * (CONFIG.CANVAS_WIDTH - CONFIG.ENEMY_MIN_X - 80);
          esc.freeTargetY = 90 + Math.random() * (CONFIG.CANVAS_HEIGHT - 150);
          esc.freeTargetTimer = 0.8 + Math.random() * 0.9;
        }
        esc.freeTargetTimer -= dt;
        targetX = esc.freeTargetX; targetY = esc.freeTargetY;
      }

      const dx = targetX - esc.x;
      const dy = targetY - esc.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 0.5 && !(esc.kind === 'FINAL_ESCORT' && hasOwnLaser)) {
        const moveSpd = esc.kind === 'FINAL_ESCORT'
          ? pr.speed * (hasOwnLaser ? 1.0 : 1.25) : pr.speed * (hasOwnLaser ? 0.65 : 1.0);
        const step = Math.min(dist, moveSpd * dt);
        esc.x += (dx / dist) * step;
        esc.y += (dy / dist) * step;
      }

      enforceRightThirdBound(esc);

      const eBounds = getRotatedBounds(esc.x, esc.y, esc.spec, false, esc.scale);
      if (state.boss.kind === 'FINAL_REVEALED' &&
          (state.boss.rushState === 'RUSH' || state.boss.rushState === 'RETURN')) {
        state.telemetry.minFinalEscortRushX = Math.min(state.telemetry.minFinalEscortRushX, eBounds.left);
      } else if (eBounds.left < state.telemetry.minEscortLeftEdgeObserved) {
        state.telemetry.minEscortLeftEdgeObserved = eBounds.left;
      }

      if (!state.boss.entering) {
        // V3: Each of the 4 Final Boss escorts periodically fires a 3-stage laser from its nose muzzle
        if (esc.kind === 'FINAL_ESCORT') {
          esc.laserCooldown -= dt;
          if (esc.laserCooldown <= 0) {
            const currentEscortBeams = state.lasers.filter((l) => l.followEscortId !== null).length;
            if (currentEscortBeams < 2 && !hasOwnLaser) {
              spawnEscortLaser(esc);
              esc.laserCooldown = pr.laserInterval * (0.65 + Math.random() * 0.2);
              esc.fireCooldown = Math.max(esc.fireCooldown, 1.1);
            } else {
              esc.laserCooldown = 0.55 + Math.random() * 0.35;
            }
          }
        }

        esc.fireCooldown -= dt;
        if (esc.kind !== 'FINAL_ESCORT' && esc.fireCooldown <= 0 && !hasOwnLaser) {
          fireEscortMinionPattern(esc);
          esc.fireCooldown = pr.fireInterval * (0.85 + Math.random() * 0.3);
        }
      }
    }
  }

  function checkBulletHitsRaider(pb, enemy, bounds) {
    const startX=(pb.prevX ?? pb.x)+enemy.x-(enemy.prevX ?? enemy.x);
    const startY=(pb.prevY ?? pb.y)+enemy.y-(enemy.prevY ?? enemy.y);
    let near=0,far=1;
    for(const [start,end,min,max] of [
      [startX,pb.x,bounds.left-pb.radius,bounds.right+pb.radius],
      [startY,pb.y,bounds.top-pb.radius,bounds.bottom+pb.radius]
    ]) {
      const delta=end-start;
      if(Math.abs(delta)<1e-9) { if(start<min || start>max) return false; }
      else {
        const a=(min-start)/delta,b=(max-start)/delta;
        near=Math.max(near,Math.min(a,b)); far=Math.min(far,Math.max(a,b));
        if(near>far) return false;
      }
    }
    return true;
  }

  function canDamageBossWithPlayerAttack(boss) {
    if (!boss || boss.hp<=0 || boss.entering || boss.defeatedHandled || boss.dyingTimer>0) return false;
    if(boss.kind==='CHAIN_BOSS' && !boss.combat)return false;
    if(boss.tier===12 && (boss.errorP3 || boss.errorBlink?.phase==='SHIFT'))return false;
    if (boss.tier === 13 && boss.tier13P3) return false;
    if (boss.tier === 14 && boss.tier14P3 && boss.tier14P3.phase !== 'COMBAT') return false;
    if (['OFFSCREEN','P2_WARN','P2_WAIT'].includes(boss.dashState)) return false;
    if (boss.tier===8 && (boss.phase2Active || (boss.tier8P3 && !boss.tier8P3Complete))) return false;
    if (boss.tier===7 && boss.phase2Triggered && !state.lasers.some(l=>l.id===boss.p2ActiveBeamId && l.stage===3)) return false;
    return true;
  }

  function usePlayerSkill(id) {
    const p=state.player, skill=p?.skills[id];
    if (!assets.ready || state.mode!=='PLAYING' || !p || p.hp<=0 || !skill || skill.cooldown>0) return false;
    if (id==='heal' && p.hp>=p.maxHp) return false;
    const stats=getSkillStats(p.skillLevel);
    skill.cooldownDuration=id==='laser' ? stats.laserCooldown : id==='heal' ? stats.healCooldown : stats.shieldCooldown;
    skill.cooldown=skill.cooldownDuration;
    if (id==='laser') {
      skill.remaining=6;skill.damagePerTick=stats.laserTotal/120;skill.accumulator=0;skill.pendingTicks=0;skill.elapsed=0;skill.flashTimer=0.14;
      state.playerBullets=[];p.fireCooldown=0;
      triggerCameraShake(0.18,2.5);
    } else if (id==='heal') {
      p.hp=Math.min(p.maxHp,p.hp+stats.healAmount);
      spawnExplosion(p.x,p.y,'#ff7899',18);
    } else if (id==='shield') {
      skill.remaining=stats.shieldDuration;spawnExplosion(p.x,p.y,'#7ebaff',18);
    }
    updatePlayerSkillUI();updateHudBadges();
    return true;
  }

  function advancePlayerSkills(dt) {
    const skills=state.player?.skills;
    if (!skills) return;
    for(const skill of Object.values(skills)) {
      skill.cooldown=Math.max(0,skill.cooldown-dt);
      if(skill.cooldown<1e-8) skill.cooldown=0;
    }
    skills.shield.remaining=Math.max(0,skills.shield.remaining-dt);
    if(skills.shield.remaining<1e-8) skills.shield.remaining=0;
    const laser=skills.laser;
    const activeDt=Math.min(dt,laser.remaining);
    laser.elapsed+=activeDt;
    laser.flashTimer=Math.max(0,laser.flashTimer-dt);
    laser.remaining=Math.max(0,laser.remaining-dt);
    if(laser.remaining<1e-8) laser.remaining=0;
    laser.accumulator+=activeDt;
    const ticks=Math.floor((laser.accumulator+1e-9)/0.05);
    laser.accumulator=Math.max(0,laser.accumulator-ticks*0.05);
    laser.pendingTicks+=ticks;
  }

  function getPlayerSkillLaserOrigin() {
    const p=state.player;
    return p ? getWorldMuzzles(p.x,p.y,p.spec,true,p.scale)[0] : null;
  }

  function applyPlayerSkillLaserTick() {
    const m=getPlayerSkillLaserOrigin();if(!m) return;
    const damage=state.player.skills.laser.damagePerTick ?? getSkillStats().laserTotal/120;
    const hits=entity=>{
      const box=getRotatedBounds(entity.x,entity.y,entity.spec,false,entity.scale);
      return box.right>=m.x && box.left<=CONFIG.CANVAS_WIDTH && box.bottom>=m.y-16 && box.top<=m.y+16;
    };
    for(const node of [...state.errorNodes]) {
      if(node.x+node.radius>=m.x && Math.abs(node.y-m.y)<=node.radius+16)hitErrorNode(node,damage);
    }
    const boss=state.boss;
    if(boss?.errorP3)for(const hand of boss.errorP3.hands) {
      if(getErrorHandTargets(hand).some(t=>t.x+t.radius>=m.x && Math.abs(t.y-m.y)<=t.radius+16))window.ErrorPhase3.hit(boss.errorP3,hand,damage);
    }
    const chainHits=boss?.kind==='CHAIN_BOSS'?(boss.phase2Triggered?[boss.segments[0]]:boss.segments).map(part=>part.x+22>=m.x && part.x-22<=CONFIG.CANVAS_WIDTH && Math.abs(part.y-m.y)<=38):null;
    if(canDamageBossWithPlayerAttack(boss) && (chainHits ? chainHits.some(Boolean) : hits(boss))) {
      const multiplier=chainHits?(chainHits[0]?1.5:0.5):1;
      boss.hp=Math.max(0,boss.hp-damage*multiplier);if(boss.hp<1e-7) boss.hp=0;boss.hitFlash=0.06;
      if(boss.hp<=0) {handleBossDefeated();return;}
      if(checkAndTriggerBossPhase2(boss)) return;
    }
    for(const escort of [...state.escorts]) {
      if(escort.invulnerable || escort.hp<=0 || !hits(escort)) continue;
      escort.hp-=damage;escort.hitFlash=0.06;
      if(escort.hp<=1e-7) {
        state.score+=250;spawnExplosion(escort.x,escort.y,'#4adeff',14);
        if(escort.respawnRemaining>0 && state.boss?.tier===4) state.boss.t4EscortRespawnTimers.push({idx:escort.idx,timer:9});
        state.escorts=state.escorts.filter(e=>e!==escort);
      }
    }
    for(const enemy of [...state.enemies]) {
      if(enemy.invulnerable || enemy.hp<=0 || enemy.retreating || enemy.deathHandled || enemy.specialState==='FLYBY_WARN' || !hits(enemy)) continue;
      enemy.hp-=damage;enemy.hitFlash=0.06;
      if(enemy.hp<=1e-7) {
        if(enemy.tier===6) beginEnemySuicide(enemy);
        else {
          state.score+=100*enemy.tier+25*enemy.enemyIdx;
          spawnExplosion(enemy.x,enemy.y,'#50e5ff',12);removeEnemy(enemy);
        }
      }
    }
  }

  function updatePlayerSkillUI() {
    const p=state.player;
    const skillsGroup = document.getElementById('player-skills');
    if (skillsGroup) {
      skillsGroup.style.display = state.chronosExecution ? 'none' : '';
    }
    const labels={laser:'관통 레이저',heal:'응급 회복',shield:'방어막'};
    for(const [id,label] of Object.entries(labels)) {
      const skill=p?.skills[id], button=document.getElementById(`skill-${id}`);
      if(!button || !skill) continue;
      const full=id==='heal' && p.hp>=p.maxHp;
      const cd=skill.cooldown>0 ? `${Math.ceil(skill.cooldown)}초` : full ? 'HP 최대' : '준비';
      const active=skill.remaining>0 ? ` · ${Math.ceil(skill.remaining)}초 유지` : '';
      const value=cd+active;
      const text=document.getElementById(`skill-${id}-time`);
      if(text && text.textContent!==value) text.textContent=value;
      const shade=document.getElementById(`skill-${id}-shade`);
      if(shade) shade.style.height=`${(skill.cooldown/(skill.cooldownDuration || 120)*100).toFixed(2)}%`;
      const profile=getSkillStats(p.skillLevel);
      const name=document.getElementById(`skill-${id}-name`);
      const levelText=p.skillLevel ? ` +${p.skillLevel}` : '';
      if(name) name.textContent=label+levelText;
      const info=id==='laser' ? `6초간 총 ${Math.round(profile.laserTotal)} 피해 · 쿨 ${profile.laserCooldown}초` :
        id==='heal' ? `HP ${profile.healAmount} 회복 · 쿨 ${profile.healCooldown}초` : `${profile.shieldDuration}초 보호 · 쿨 ${profile.shieldCooldown}초`;
      button.title=`[${{laser:'E',heal:'R',shield:'T'}[id]}] ${label}${levelText} · ${info}`;
      button.disabled=!assets.ready || state.mode!=='PLAYING' || p.hp<=0 || skill.cooldown>0 || full;
      button.ariaLabel=`${label}${p.skillLevel ? ` +${p.skillLevel}` : ''}: ${value}`;
      button.classList.toggle('skill-active',skill.remaining>0);
    }
  }

  function updatePlayerBullets(dt) {
    for (let i = state.playerBullets.length - 1; i >= 0; i--) {
      const pb = state.playerBullets[i];
      pb.age = (pb.age || 0) + dt;
      pb.prevX = pb.x;
      pb.prevY = pb.y;
      pb.x += pb.vx * dt;
      pb.y += pb.vy * dt;

      if (pb.x > CONFIG.CANVAS_WIDTH + 50 || pb.y < -50 || pb.y > CONFIG.CANVAS_HEIGHT + 50) {
        state.playerBullets.splice(i, 1);
        continue;
      }

      if(pb.errorMiss)continue;
      let consumed = false;
      for(const node of [...state.errorNodes]) {
        if(node.windowRemaining<=0 || pb.hitTargets?.has(node))continue;
        if(distSqPointToSegment(node.x,node.y,pb.prevX,pb.prevY,pb.x,pb.y)>(node.radius+pb.radius)**2)continue;
        pb.hitTargets?.add(node);hitErrorNode(node,pb.damage);
        if(!pb.piercing) {state.playerBullets.splice(i,1);consumed=true;break;}
      }
      if(consumed)continue;

      if(state.boss?.errorP3) {
        const p3=state.boss.errorP3;
        if(pb.piercing&&!pb.hitTargets)pb.hitTargets=new Set();
        for(const hand of p3.hands) {
          if(hand.hp<=0 || pb.hitTargets?.has(hand))continue;
          if(!getErrorHandTargets(hand).some(t=>distSqPointToSegment(t.x,t.y,pb.prevX,pb.prevY,pb.x,pb.y)<(t.radius+pb.radius)**2))continue;
          if(!window.ErrorPhase3.hit(p3,hand,pb.damage))continue;
          pb.hitTargets?.add(hand);
          if(!pb.piercing) {state.playerBullets.splice(i,1);consumed=true;break;}
        }
      }
      if(consumed)continue;
      // 1. Check hit against active Boss
      if (canDamageBossWithPlayerAttack(state.boss)) {
        let hitBoss,damageMultiplier=1;
        if(state.boss.kind==='CHAIN_BOSS') {
          const targets=state.boss.phase2Triggered?[state.boss.segments[0]]:state.boss.segments;
          const hits=targets.map(part=>distSqPointToSegment(part.x,part.y,pb.prevX ?? pb.x,pb.prevY ?? pb.y,pb.x,pb.y)<(22+pb.radius)**2);
          hitBoss=hits.some(Boolean);damageMultiplier=hits[0]?1.5:0.5;
        } else if (state.boss.tier === 7 && state.boss.phase2Triggered) {
          const b = state.boss, r = b.rotation ?? -Math.PI / 2;
          const dx = pb.x - b.x, dy = pb.y - b.y;
          const [bx, by, bw, bh] = b.spec.visibleBounds;
          hitBoss = checkCircleHitsBounds(dx * Math.cos(r) + dy * Math.sin(r),
            -dx * Math.sin(r) + dy * Math.cos(r), pb.radius, {
              left: (bx - b.spec.size[0] / 2) * b.scale,
              right: (bx + bw - b.spec.size[0] / 2) * b.scale,
              top: (by - b.spec.size[1] / 2) * b.scale,
              bottom: (by + bh - b.spec.size[1] / 2) * b.scale
            });
        } else {
          const bounds = getRotatedBounds(state.boss.x, state.boss.y, state.boss.spec, false, state.boss.scale);
          hitBoss = checkCircleHitsBounds(pb.x, pb.y, pb.radius, bounds);
        }
        if (!pb.hitTargets?.has(state.boss) && hitBoss) {
          pb.hitTargets?.add(state.boss);
          state.boss.hp = Math.max(0, state.boss.hp - pb.damage*damageMultiplier);
          state.boss.hitFlash = 0.08;
          state.score += 25;
          spawnExplosion(pb.x, pb.y, '#50e5ff', 3);
          if (!pb.piercing) { state.playerBullets.splice(i, 1); consumed = true; }

          if (state.boss.hp <= 0) {
            handleBossDefeated();
          } else {
            checkAndTriggerBossPhase2(state.boss);
          }
        }
      }
      if (consumed) continue;

      // 2. Check hit against Escorts (Tier 04 destructible vs Final Boss invulnerable)
      if (state.escorts.length > 0) {
        for (let k = state.escorts.length - 1; k >= 0; k--) {
          const esc = state.escorts[k];
          const eBounds = getRotatedBounds(esc.x, esc.y, esc.spec, false, esc.scale);
          if (!pb.hitTargets?.has(esc) && checkCircleHitsBounds(pb.x, pb.y, pb.radius, eBounds)) {
            pb.hitTargets?.add(esc);
            if (esc.invulnerable) {
              // Final Boss escort: invulnerable deflection
              esc.shieldFlash = 0.18;
              esc.recoilX = Math.min(14, esc.recoilX + 5);
              enforceRightThirdBound(esc);
              state.telemetry.escortHitDeflections++;
              spawnExplosion(pb.x, pb.y, '#a8ec46', 4);
            } else {
              // Tier 04 escort: destructible!
              esc.hp -= pb.damage;
              esc.hitFlash = 0.08;
              spawnExplosion(pb.x, pb.y, '#50e5ff', 4);
              if (esc.hp <= 0) {
                state.score += 250;
                spawnExplosion(esc.x, esc.y, '#4adeff', 14);
                if (esc.respawnRemaining > 0 && state.boss && state.boss.tier === 4) {
                  state.boss.t4EscortRespawnTimers.push({ idx: esc.idx, timer: 9.0 });
                }
                state.escorts.splice(k, 1);
              }
            }
            if (!pb.piercing) {
              state.playerBullets.splice(i, 1); consumed = true; break;
            }
          }
        }
      }
      if (consumed) continue;

      // 3. Check hit against Regular Enemies
      for (let j = state.enemies.length - 1; j >= 0; j--) {
        const e = state.enemies[j];
        if (e.retreating || e.deathHandled || e.specialState === 'FLYBY_WARN') continue;
        const eBounds = getRotatedBounds(e.x, e.y, e.spec, false, e.scale);
        if (!pb.hitTargets?.has(e) && (e.isTier8Phase2Raider ? checkBulletHitsRaider(pb,e,eBounds) : checkCircleHitsBounds(pb.x, pb.y, pb.radius, eBounds))) {
          pb.hitTargets?.add(e);
          if (e.invulnerable) {
            e.shieldFlash = 0.18;
            spawnExplosion(pb.x, pb.y, '#43d8fa', 4);
            if (!pb.piercing) { state.playerBullets.splice(i, 1); consumed = true; break; }
            continue;
          }
          e.hp -= pb.damage;
          e.hitFlash = 0.08;
          spawnExplosion(pb.x, pb.y, '#50e5ff', 3);
          if (!pb.piercing) { state.playerBullets.splice(i, 1); consumed = true; }

          if (e.hp <= 0) {
            if (e.tier === 6) beginEnemySuicide(e);
            else {
              state.score += 100 * e.tier + 25 * e.enemyIdx;
              spawnExplosion(e.x, e.y, '#ff9b3d', 14);
              removeEnemy(e);
            }
          }
          if (consumed) break;
        }
      }
    }
  }

  function handleBossDefeated() {
    const boss = state.boss;
    if (!boss || boss.defeatedHandled) return;
    if(boss.errorP3 && !boss.errorP3Complete) {boss.hp=1;return;}
    if(boss.tier===12 && !boss.errorP3Complete) {
      if(!boss.errorP3)enterErrorPhase3(boss);
      return;
    }
    if(boss.tier===8 && !boss.tier8P3Complete && (boss.tier8P3 || boss.hp<=0)) {
      if(!boss.tier8P3)enterTier8Phase3(boss);
      return;
    }
    if(boss.tier===13 && !boss.tier13P3Complete && (boss.tier13P3 || boss.hp<=0)) {
      if(!boss.tier13P3)enterTier13Phase3(boss);
      return;
    }
    if(boss.tier===14 && !boss.tier14P3Complete) {
      if(!boss.tier14P3) {
        enterTier14Phase3(boss);
        return;
      }
      if(boss.tier14P3.phase!=='COMBAT') {
        boss.hp = Math.max(1, boss.hp);
        return;
      }
      boss.tier14P3Complete = true;
      boss.tier14P3 = null;
    }
    if(boss.tier===14) {
      for (const sw of boss.chronosSwords || []) {
        sw.state = 'SHATTERED';
        sw.auraProgress = 0;
        spawnExplosion(sw.x, sw.y, '#ffd54a', 18);
      }
      spawnExplosion(boss.x, boss.y, '#ff3864', 28);
    }
    boss.defeatedHandled = true;

    // Auto weapon upgrade every 2 defeated stage bosses (Stages 2 -> Form 2 .. Stage 14 -> Form 8)
    if (boss.kind === 'TIER_BOSS' || (boss.kind === 'CHAIN_BOSS' && boss.campaign)) {
      state.bossesDefeatedCount += 1;
      if (state.bossesDefeatedCount % CONFIG.WEAPON_AUTO_UPGRADE_EVERY === 0 &&
          state.player && state.player.weaponLevel < CONFIG.MAX_WEAPON_LEVEL) {
        state.player.weaponLevel = Math.min(CONFIG.MAX_WEAPON_LEVEL, state.player.weaponLevel + 1);
        state.telemetry.autoWeaponUpgrades = (state.telemetry.autoWeaponUpgrades || 0) + 1;
        state.floatingTexts.push({
          text: `무기 자동 진화! WEAPON Lv${state.player.weaponLevel + 1} (${WEAPON_LEVEL_DESCS[state.player.weaponLevel]})`,
          x: state.player.x,
          y: Math.max(85, state.player.y - 58),
          color: '#50e5ff',
          timer: 2.6
        });
      }
    }

    // Fleet Boss (tier 8), Error Boss (tier 12), Singularity Boss (tier 13), and Chronos Boss (tier 14) heal 2 HP; other bosses heal 1 HP.
    if (state.player && state.player.hp > 0) {
      const p = state.player;
      const healAmount = (boss.tier === 8 || boss.tier === 12 || boss.tier === 13 || boss.tier === 14) ? 2 : 1;
      const healed = Math.min(healAmount, p.maxHp - p.hp);
      p.hp += healed;
      if (healed) state.floatingTexts.push({ text: `+${healed} HP`, x: p.x, y: p.y - 36,
        color: '#ff7899', timer: 1.5 });
    }

    spawnExplosion(boss.x, boss.y, '#ffce36', 34);

    if(boss.kind==='CHAIN_BOSS') {
      for(const part of boss.segments)spawnExplosion(part.x,part.y,'#ed1c24',8);
      state.score+=6000;clearAllCombatHazards();state.boss=null;
      if(boss.campaign)advanceToNextTierWave(getPatternTier(getStageNumber(11)+1));
      else triggerGameClear();
    } else if (boss.kind === 'TIER_BOSS') {
      const defeatedTier = getStageNumber(boss.tier);
      state.score += 1500 * defeatedTier;
      if (boss.tier === 15) {
        if (state.player) {
          state.player.acidExposure = 0;
          state.player.acidExposureFlash = 0;
        }
        state.acidExecution = null;
      }

      // Clean up all active boss hazards & Tier 04 escorts immediately
      clearAllCombatHazards();
      state.boss = null;

      // Even-Tier Bosses (Tier 02, 04, 06, 08) open the upgrade reward selection!
      if (isEvenRewardTier(defeatedTier)) {
        openRewardSelection(defeatedTier);
      } else {
        // Odd-Tier Bosses (Tier 01, 03, 05, 07) proceed directly to next tier wave
        if (defeatedTier >= CONFIG.TOTAL_TIERS) startShadowBoss();
        else advanceToNextTierWave(getPatternTier(defeatedTier + 1));
      }
    } else if (boss.kind === 'FINAL_SHADOW') {
      // Shadow Boss defeated -> NO reward screen, NO clear! Transition immediately to Revealed Final Boss
      state.score += 5000;
      startRevealedFinalBoss();
    } else if (boss.kind === 'FINAL_REVEALED') {
      // True Final Boss main body defeated -> disable escort invulnerability, explode escorts & clear!
      state.score += 10000;
      state.enemyBullets = [];
      for (const esc of state.escorts) {
        esc.invulnerable = false;
        spawnExplosion(esc.x, esc.y, '#a8ec46', 22);
      }
      clearAllCombatHazards();
      boss.dyingTimer = 0.9;
    }
    updateHudBadges();
  }

  function spawnSupply(x,y) {
    const supply={x,y,prevX:x,prevY:y,vx:-CONFIG.SUPPLY_SPEED,age:0,radius:16};
    state.supplies.push(supply);return supply;
  }

  function maybeDropSupply(enemy) {
    if(enemy.supplyRolled)return;
    enemy.supplyRolled=true;
    const chance=CONFIG.SUPPLY_DROP_CHANCE*Math.pow(0.5,state.supplyPickupCount);
    if(Math.random()<chance)spawnSupply(enemy.x,enemy.y);
  }

  const ALLY_DRONE_SLOTS = [
    { ox: -16, oy: -56 },
    { ox: -16, oy: 56 },
    { ox: -44, oy: -90 },
    { ox: -44, oy: 90 },
    { ox: 14, oy: -84 },
    { ox: 14, oy: 84 }
  ];

  function getCurrentStageReferenceBossHp() {
    if (state.boss && state.boss.maxHp > 0) {
      return Math.max(state.boss.maxHp, state.boss.hp || 0);
    }
    const t = state.currentTier || 1;
    if (state.phase === 'FINAL_REVEALED') return BOSS_HP_TABLE[10];
    if (state.phase === 'FINAL_SHADOW') return BOSS_HP_TABLE[9];
    if (t === 11) return 12000;
    if (t === 10) return 2300;
    if (t === 9) return 9500;
    return BOSS_HP_TABLE[t] || (600 + t * 500);
  }

  function getAllyDroneCombatStats() {
    const refBossHp = getCurrentStageReferenceBossHp();
    const stageRank = state.phase === 'FINAL_REVEALED'
      ? 17
      : (state.phase === 'FINAL_SHADOW' ? 16 : Math.max(1, getStageNumber(state.currentTier)));

    let mk = 1, label = 'Mk.I', shots = 1, bulletColor = 'Cyan', tint = '#50e5ff';
    if (refBossHp >= 11000) {
      mk = 4; label = 'Mk.IV'; shots = 3; bulletColor = 'Yellow'; tint = '#ffe366';
    } else if (refBossHp >= 6500) {
      mk = 3; label = 'Mk.III'; shots = 2; bulletColor = 'Violet'; tint = '#c792ff';
    } else if (refBossHp >= 2000) {
      mk = 2; label = 'Mk.II'; shots = 2; bulletColor = 'Cyan'; tint = '#62f2ff';
    }

    const fireInterval = Number(Math.max(0.14, 0.28 - (stageRank - 1) * 0.008).toFixed(3));
    const perDroneDps = Math.max(18, Math.round(refBossHp * 0.011));
    const damagePerShot = Number(((perDroneDps * fireInterval) / shots).toFixed(1));
    return { refBossHp, stageRank, mk, label, shots, fireInterval, perDroneDps, damagePerShot, bulletColor, tint };
  }

  function deployAllyDrones(count = CONFIG.ALLY_DRONE_SPAWN_COUNT) {
    const p = state.player;
    if (!p) return { added: 0, total: 0 };
    const stats = getAllyDroneCombatStats();
    const duration = CONFIG.ALLY_DRONE_DURATION;

    for (const d of state.allyDrones) {
      d.remaining = duration;
      d.maxDuration = duration;
      d.buffFlashTimer = 0.55;
      d.lastSyncedBossHp = stats.refBossHp;
    }

    const usedSlots = new Set(state.allyDrones.map(d => d.slot));
    let added = 0;
    for (let sIdx = 0; sIdx < ALLY_DRONE_SLOTS.length && added < count; sIdx++) {
      if (state.allyDrones.length >= CONFIG.ALLY_DRONE_MAX_COUNT) break;
      if (usedSlots.has(sIdx)) continue;
      usedSlots.add(sIdx);
      const sl = ALLY_DRONE_SLOTS[sIdx];
      state.allyDrones.push({
        id: `ally_${Math.random().toString(36).slice(2, 7)}`,
        slot: sIdx,
        offsetX: sl.ox,
        offsetY: sl.oy,
        x: p.x,
        y: p.y,
        age: 0,
        remaining: duration,
        maxDuration: duration,
        fireCooldown: 0.06 * added,
        lastSyncedBossHp: stats.refBossHp,
        buffFlashTimer: 0.65
      });
      added++;
    }

    if (added > 0) {
      spawnExplosion(p.x, p.y, stats.tint, 10);
      state.telemetry.allyDronesDeployed += added;
    }
    return { added, total: state.allyDrones.length, stats };
  }

  function updateAllyDrones(dt) {
    const p = state.player;
    if (!p || p.hp <= 0 || state.allyDrones.length === 0) return;
    const stats = getAllyDroneCombatStats();

    // Pick nearest live enemy/boss target ahead of player for light aim assist
    let aimTarget = null;
    if (state.boss && state.boss.hp > 0 && !state.boss.dyingTimer && !state.boss.entering &&
        !(state.boss.tier === 8 && state.boss.phase2Active) && !(state.boss.tier === 7 && state.boss.phase2Triggered)) {
      aimTarget = { x: state.boss.x, y: state.boss.y };
    } else if (state.enemies.length > 0) {
      let bestDist = Infinity;
      for (const e of state.enemies) {
        if (e.hp <= 0 || e.retreating || e.specialState === 'FLYBY_WARN') continue;
        const d = Math.hypot(e.x - p.x, e.y - p.y);
        if (d < bestDist) { bestDist = d; aimTarget = { x: e.x, y: e.y }; }
      }
    }

    for (let i = state.allyDrones.length - 1; i >= 0; i--) {
      const d = state.allyDrones[i];
      d.age += dt;
      d.remaining -= dt;
      d.buffFlashTimer = Math.max(0, (d.buffFlashTimer || 0) - dt);
      if (d.remaining <= 0) {
        spawnExplosion(d.x, d.y, stats.tint, 6);
        state.allyDrones.splice(i, 1);
        continue;
      }

      if (stats.refBossHp > (d.lastSyncedBossHp || 0)) {
        d.lastSyncedBossHp = stats.refBossHp;
        d.buffFlashTimer = 0.70;
      }

      const tx = Math.max(24, Math.min(CONFIG.CANVAS_WIDTH - 48, p.x + d.offsetX));
      const ty = Math.max(46, Math.min(CONFIG.CANVAS_HEIGHT - 22, p.y + d.offsetY + Math.sin(d.age * 4.5 + d.slot * 1.35) * 5));
      const lerp = Math.min(1, dt * 14);
      d.x += (tx - d.x) * lerp;
      d.y += (ty - d.y) * lerp;

      d.fireCooldown -= dt;
      if (d.fireCooldown <= 0) {
        d.fireCooldown += stats.fireInterval;
        let baseAng = 0;
        if (aimTarget && aimTarget.x > d.x + 12) {
          const raw = Math.atan2(aimTarget.y - d.y, aimTarget.x - d.x);
          baseAng = Math.max(-0.22, Math.min(0.22, raw));
        }
        const spread = stats.shots === 1 ? [0] : (stats.shots === 2 ? [-0.045, 0.045] : [-0.08, 0, 0.08]);
        for (const da of spread) {
          const ang = baseAng + da;
          spawnPlayerBullet({
            path: `bullets/Colors/${stats.bulletColor}/Needle.png`,
            shape: 'Needle',
            size: [9, 3],
            scale: 2.2,
            radius: 4.5,
            x: d.x + 16,
            y: d.y,
            vx: Math.cos(ang) * 820,
            vy: Math.sin(ang) * 820,
            angle: ang,
            damage: stats.damagePerShot,
            isAllyShot: true
          });
        }
      }
    }
  }

  function renderAllyDrones() {
    if (!state.allyDrones || state.allyDrones.length === 0) return;
    const stats = getAllyDroneCombatStats();
    const spec = SPRITE_SPECS['player/주인공.png'];

    for (const d of state.allyDrones) {
      const lowBlink = d.remaining <= 4.0 && Math.floor(d.age * 14) % 2 === 0;
      const buffing = d.buffFlashTimer > 0;
      ctx.save();
      if (lowBlink) ctx.globalAlpha = 0.55;

      // Tactical wingman glow halo (turns gold/bright when buffed for a stronger boss wave)
      const haloR = buffing ? 26 : 19;
      ctx.strokeStyle = buffing ? '#ffe366' : stats.tint;
      ctx.lineWidth = buffing ? 2.2 : 1.3;
      ctx.globalAlpha *= buffing ? 0.85 : 0.42;
      ctx.beginPath();
      ctx.arc(Math.round(d.x), Math.round(d.y), haloR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      drawRotatedSprite('player/주인공.png', d.x, d.y, spec.size, 1.65, Math.PI / 2, buffing && Math.floor(d.age * 18) % 2 === 0, null, d.slot * 0.9);

      // Compact timer gauge beneath drone
      const frac = Math.max(0, Math.min(1, d.remaining / Math.max(1, d.maxDuration || CONFIG.ALLY_DRONE_DURATION)));
      ctx.save();
      ctx.fillStyle = 'rgba(8, 16, 32, 0.82)';
      ctx.fillRect(Math.round(d.x - 10), Math.round(d.y + 18), 20, 4);
      ctx.fillStyle = buffing ? '#ffe366' : stats.tint;
      ctx.fillRect(Math.round(d.x - 9), Math.round(d.y + 19), Math.round(18 * frac), 2);
      ctx.restore();
    }

    // Compact squadron status pill neatly beneath the skill bar (never overlapping hearts or Electric banner)
    const maxRem = Math.ceil(Math.max(...state.allyDrones.map(d => d.remaining)));
    ctx.save();
    ctx.fillStyle = 'rgba(8, 18, 38, 0.86)';
    ctx.strokeStyle = stats.tint;
    ctx.lineWidth = 1.5;
    ctx.fillRect(120, 62, 188, 22);
    ctx.strokeRect(120, 62, 188, 22);
    ctx.fillStyle = stats.tint;
    ctx.font = 'bold 11px monospace';
    ctx.fillText(`보조기 ×${state.allyDrones.length} · ${stats.label} · ${maxRem}s`, 128, 77);
    ctx.restore();
  }

  function grantSupplyReward(type) {
    const p=state.player;if(!p || p.hp<=0 || !['heal','cooldown','drones'].includes(type))return;
    let message;
    if(type==='heal') {
      const healed=Math.min(CONFIG.SUPPLY_HEAL_AMOUNT,p.maxHp-p.hp);p.hp+=healed;
      message=healed?`+${healed} HP`:'HP 최대';
    } else if(type==='cooldown') {
      for(const skill of Object.values(p.skills))skill.cooldown=Math.max(0,skill.cooldown-CONFIG.SUPPLY_COOLDOWN_REDUCTION);
      message=`스킬 쿨 -${CONFIG.SUPPLY_COOLDOWN_REDUCTION}초`;
    } else {
      const res=deployAllyDrones(CONFIG.ALLY_DRONE_SPAWN_COUNT);
      message=res.added>0?`보조기 +${res.added} (총 ${res.total}대 · ${res.stats.label})`:`보조기 최대(${res.total}대) 갱신`;
    }
    state.floatingTexts.push({text:'보급품 · '+message,x:p.x,y:p.y-55,color:'#ffe97e',timer:2.5});
    updatePlayerSkillUI();return type;
  }

  function hideSupplyModal() {
    document.getElementById('supply-screen')?.classList.add('hidden');
  }

  function openPendingSupplyChoice() {
    if(state.mode!=='PLAYING'||state.pendingSupplyChoices<=0)return;
    state.pendingSupplyChoices--;
    state.mode='SUPPLY';
    const p=state.player;
    const hp=document.getElementById('supply-stat-heal');
    if(hp)hp.textContent=`현재: ${p.hp}/${p.maxHp} → ${Math.min(p.maxHp,p.hp+CONFIG.SUPPLY_HEAL_AMOUNT)}/${p.maxHp}`;
    const cooldown=document.getElementById('supply-stat-cooldown');
    if(cooldown)cooldown.textContent=Object.entries(p.skills).map(([id,skill])=>`${{laser:'E',heal:'R',shield:'T'}[id]} ${Math.ceil(skill.cooldown)} → ${Math.ceil(Math.max(0,skill.cooldown-CONFIG.SUPPLY_COOLDOWN_REDUCTION))}초`).join(' / ');
    const drones=document.getElementById('supply-stat-drones');
    if(drones) {
      const st=getAllyDroneCombatStats();
      const cur=state.allyDrones.length;
      const nxt=Math.min(CONFIG.ALLY_DRONE_MAX_COUNT,cur+CONFIG.ALLY_DRONE_SPAWN_COUNT);
      drones.textContent=`편대: ${cur}대 → ${nxt}대 (${st.label} · 대당 DPS ${st.perDroneDps})`;
    }
    keys.clear();
    document.getElementById('supply-screen')?.classList.remove('hidden');
    updateHudBadges();updatePlayerSkillUI();
  }

  function applySupplyChoice(type) {
    if(state.mode!=='SUPPLY'||!['heal','cooldown','drones'].includes(type))return;
    grantSupplyReward(type);
    hideSupplyModal();state.mode='PLAYING';
    openPendingSupplyUpgrade();openPendingSupplyChoice();
    updateHudBadges();updatePlayerSkillUI();
  }

  function openPendingSupplyUpgrade() {
    if(state.mode!=='PLAYING'||state.pendingSupplyUpgrades<=0)return;
    state.pendingSupplyUpgrades--;
    openRewardSelection(getStageNumber(state.currentTier),'supply');
  }

  function updateSupplies(dt) {
    if(state.mode!=='PLAYING')return;
    const p=state.player;
    for(let i=state.supplies.length-1;i>=0;i--) {
      const item=state.supplies[i];item.prevX=item.x;item.prevY=item.y;item.x+=item.vx*dt;item.age+=dt;
      // Relative swept collision also catches a player crossing a fast-moving crate.
      if(p&&p.hp>0&&distSqPointToSegment(0,0,item.prevX-(p.prevX??p.x),item.prevY-(p.prevY??p.y),item.x-p.x,item.y-p.y)<=(item.radius+p.hitboxRadius)**2) {
        state.supplies.splice(i,1);state.supplyPickupCount++;state.pendingSupplyChoices++;continue;
      }
      if(item.x < -48)state.supplies.splice(i,1);
    }
    openPendingSupplyUpgrade();openPendingSupplyChoice();
  }

  function renderSupplies() {
    for(const item of state.supplies) {
      const pulse=1+0.08*Math.sin(item.age*5);
      ctx.save();ctx.fillStyle='rgba(255,213,65,0.10)';ctx.strokeStyle='rgba(255,227,111,0.65)';ctx.lineWidth=2;
      ctx.beginPath();ctx.arc(item.x,item.y,24*pulse,0,Math.PI*2);ctx.fill();ctx.stroke();
      ctx.fillStyle='rgba(255,213,65,0.18)';ctx.fillRect(item.x+20,item.y-3,18,6);
      ctx.restore();drawRotatedSprite('pickups/Space_Supply.png',item.x,item.y,[7,7],CONFIG.SUPPLY_SCALE,0,false);
    }
  }

  function scheduleMeteorWarning() {
    let y = Math.round(96 + Math.random() * (CONFIG.CANVAS_HEIGHT - 170));
    if (state.player && Math.abs(y - state.player.y) < 70) {
      y = y < CONFIG.CANVAS_HEIGHT / 2 ? y + 110 : y - 110;
    }
    state.meteorWarnings.push({
      y,
      timer: CONFIG.METEOR_WARN_TIME,
      speed: 420 + Math.random() * 120
    });
  }

  function spawnMeteorFromWarning(warn) {
    const spec = SPRITE_SPECS['extras/Single_Sprite.png'];
    state.meteors.push({
      path: 'extras/Meteor_Outlined.png',
      spec: {...spec,size:[36,36]},
      scale: CONFIG.METEOR_SCALE,
      x: CONFIG.CANVAS_WIDTH + 48,
      y: warn.y,
      prevX: CONFIG.CANVAS_WIDTH + 48,
      prevY: warn.y,
      vx: -warn.speed,
      vy: (Math.random() - 0.5) * 32,
      rotation: 0,
      rotSpeed: (Math.random() < 0.5 ? -1 : 1) * (2.0 + Math.random() * 2.2),
      radius: 9 * CONFIG.METEOR_SCALE
    });
  }

  // ============================================================================
  // 14. RENDERING (Nearest-Neighbor Pixel Art + V2 Lasers, Missiles & Dash Warnings)
  // ============================================================================
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d', { alpha: false });

  // T12: a bullet-driven signal-corruption encounter. Nodes own their echo one-to-one.
  function isPlayerSectorRestricted() {return state.currentTier!==11 && state.boss?.kind!=='CHAIN_BOSS' && !state.boss?.tier8P3 && !state.boss?.tier13P3;}

  function isErrorAttackContext() {
    return isErrorBossCombat() || (state.currentTier===12 && ['WAVE','TEST'].includes(state.phase));
  }

  function isErrorBossCombat() {return state.phase==='BOSS' && state.boss?.tier===12 && state.boss.hp>0;}

  function infectPlayerBullet(bullet) {
    if(bullet.corrupted)return;
    bullet.corrupted=true;
    // Roll once per projectile, never every frame or every overlap with a target.
    bullet.errorMiss=Math.random()>=0.5;
  }

  function applyErrorCorruption() {
    const p=state.player;if(!p || p.hp<=0)return;
    const first=!(p.corruptionRemaining>0);
    p.corruptionRemaining=CONFIG.ERROR_CORRUPTION_DURATION;
    for(const bullet of state.playerBullets)infectPlayerBullet(bullet);
    if(first)state.floatingTexts.push({text:'SIGNAL ERROR · 탄환 명중 50%',x:p.x,y:p.y-52,color:'#ff80cf',timer:1.8});
  }

  function initErrorBoss(boss) {
    boss.prototype=false;boss.errorPattern=0;boss.errorShotCooldown=1.1;
    boss.errorWaveCooldown=3.5;boss.errorTeleportCooldown=2.4;
    boss.errorNodeCooldown=0;boss.errorNodeGeneration=0;
    boss.errorBlink=null;boss.errorWaveCharge=0;boss.errorBorn=true;
  }

  function createErrorNodes(boss) {
    if(state.errorNodes.length>=4 || (boss.errorNodeCooldown||0)>0)return false;
    const freeSlots=[1,2,3,4].filter(index=>!state.errorNodes.some(n=>n.index===index));
    const H=CONFIG.CANVAS_HEIGHT,maxX=CONFIG.ENEMY_MIN_X-65;
    boss.errorNodeGeneration=(boss.errorNodeGeneration||0)+1;
    for(const index of freeSlots) {
      let x,y;
      for(let trial=0;trial<40;trial++) {
        x=260+Math.random()*(maxX-260);y=140+Math.random()*(H-260);
        if(Math.hypot(x-state.player.x,y-state.player.y)>150 && state.errorNodes.every(n=>Math.hypot(n.x-x,n.y-y)>120))break;
      }
      if(Math.hypot(x-state.player.x,y-state.player.y)<=150 || state.errorNodes.some(n=>Math.hypot(n.x-x,n.y-y)<100)) {
        const safe=[[360,180],[680,180],[360,500],[680,500],[520,340]].find(([xx,yy])=>
          Math.hypot(xx-state.player.x,yy-state.player.y)>150 && state.errorNodes.every(n=>Math.hypot(n.x-xx,n.y-yy)>100));
        if(safe)[x,y]=safe;
      }
      state.errorNodes.push({id:`${boss.id}-node-${boss.errorNodeGeneration}-${index}`,index,x,y,hp:1000,maxHp:1000,
        radius:24,windowRemaining:0,hitFlash:0});
    }
    boss.errorNodeCooldown=CONFIG.ERROR_NODE_RESPAWN_DELAY;
    return true;
  }

  function beginErrorWave(boss) {
    if(boss.errorWaveCharge>0 || state.errorWaves.length)return false;
    boss.errorCycle=(boss.errorCycle||0)+1;
    boss.errorWaveCharge=1.1;boss.errorWaveCooldown=22;
    if(boss.phase2Triggered)createErrorNodes(boss);
    state.floatingTexts.push({text:boss.phase2Triggered?'ERROR PULSE · 파동 뒤 노드 해제':'ERROR PULSE · 신호 오염',x:CONFIG.CANVAS_WIDTH/2,y:160,color:'#ff89dc',timer:1.5});
    return true;
  }

  function openErrorNodeWindow(boss) {
    for(const node of state.errorNodes) {
      node.windowRemaining=10;
      if(!state.errorClones.some(c=>c.nodeId===node.id)) {
        const angle=node.index*2.399;
        state.errorClones.push({nodeId:node.id,index:node.index,
          x:1020+Math.sin(angle)*110,y:100+(node.index-0.5)*(CONFIG.CANVAS_HEIGHT-180)/4,
          homeY:100+(node.index-0.5)*(CONFIG.CANVAS_HEIGHT-180)/4,
          age:0,fireCooldown:1.0+node.index*0.35,path:boss.path,spec:boss.spec,scale:2.5});
      }
    }
    if(state.errorNodes.length)state.floatingTexts.push({text:'NODES OPEN · 10초 안에 연결 노드 파괴',x:CONFIG.CANVAS_WIDTH/2,y:190,color:'#7cffff',timer:2.4});
  }

  function destroyErrorNode(node) {
    state.errorNodes=state.errorNodes.filter(n=>n!==node);
    if(state.boss?.tier===12)state.boss.errorNodeCooldown=CONFIG.ERROR_NODE_RESPAWN_DELAY;
    const clone=state.errorClones.find(c=>c.nodeId===node.id);
    if(clone) {
      state.errorEchoes.push({x:clone.x,y:clone.y,path:clone.path,spec:clone.spec,scale:clone.scale,timer:0.6,maxTimer:0.6});
      spawnExplosion(clone.x,clone.y,'#ff55b5',10);
    }
    state.errorClones=state.errorClones.filter(c=>c.nodeId!==node.id);
    state.enemyBullets=state.enemyBullets.filter(b=>b.errorNodeId!==node.id);
    spawnExplosion(node.x,node.y,'#00eeff',18);state.score+=200;
    state.floatingTexts.push({text:`NODE ${node.index} 삭제 · 분열체 제거`,x:node.x,y:node.y-35,color:'#8dffff',timer:1.5});
    triggerCameraShake(0.12,2);
  }

  function hitErrorNode(node,damage) {
    if(node.windowRemaining<=0 || node.hp<=0)return false;
    node.hp=Math.max(0,node.hp-damage);node.hitFlash=0.1;
    if(node.hp<=1e-7)destroyErrorNode(node);
    return true;
  }

  function spawnErrorBossBullet(x,y,angle,speed,shape='Orb',echo=false) {
    if(state.enemyBullets.length>=96)return;
    spawnEnemyBullet(x,y,Math.cos(angle)*speed,Math.sin(angle)*speed,shape,'Pink');
    const bullet=state.enemyBullets[state.enemyBullets.length-1];
    if(bullet) {bullet.glitch=true;bullet.errorPower=echo?1.5:2;}
    return bullet;
  }

  function fireErrorBossPattern(boss) {
    if(state.enemyBullets.length>74)return;
    const ports=getWorldMuzzles(boss.x,boss.y,boss.spec,false,boss.scale),m=ports[0];
    const aim=Math.atan2(state.player.y-m.y,state.player.x-m.x),pattern=boss.errorPattern++%3;
    if(pattern===0) {
      // Broad fan leaves a moving, readable gap instead of a solid wall.
      const gap=boss.errorPattern%3-1;
      for(let i=-5;i<=5;i++)if(i!==gap)spawnErrorBossBullet(m.x,m.y,aim+i*0.17,225+Math.abs(i)*7);
    } else if(pattern===1) {
      const phase=boss.age*0.55;
      for(let i=0;i<12;i++)spawnErrorBossBullet(m.x,m.y,phase+i*Math.PI/6,175+(i%2)*25);
    } else {
      for(let i=-2;i<=2;i++)spawnErrorBossBullet(m.x,m.y,aim+i*0.12,295,'Needle');
      for(const side of [-1,1])for(let i=0;i<3;i++)spawnErrorBossBullet(m.x,m.y,Math.PI+side*(0.55+i*0.16),205);
    }
  }

  function beginErrorTeleport(boss) {
    let x=1010+Math.random()*160,y=95+Math.random()*(CONFIG.CANVAS_HEIGHT-190);
    if(Math.abs(y-boss.y)<150)y=boss.y<CONFIG.CANVAS_HEIGHT/2?CONFIG.CANVAS_HEIGHT-105:105;
    boss.errorBlink={phase:'WARN',timer:0.325,targetX:x,targetY:y};
  }

  function updateErrorBoss(boss,dt) {
    if(!boss.errorBorn)initErrorBoss(boss);
    if(boss.errorP3) {updateErrorPhase3(boss,dt);return;}
    if(!boss.phase2Triggered && boss.hp<=boss.maxHp*0.5)checkAndTriggerBossPhase2(boss);
    boss.errorNodeCooldown=Math.max(0,(boss.errorNodeCooldown||0)-dt);
    boss.errorWaveCooldown-=dt;
    if(boss.errorWaveCooldown<=0 && !boss.errorBlink && !boss.errorWaveCharge && !state.errorWaves.length) {
      beginErrorWave(boss);boss.errorWaveCooldown=22;
    }
    if(boss.errorWaveCharge>0) {
      boss.errorWaveCharge=Math.max(0,boss.errorWaveCharge-dt);
      if(boss.errorWaveCharge===0) {
        state.errorWaves.push({x:boss.x,y:boss.y,radius:0,previousRadius:0,age:0,hitPlayer:false,
          maxRadius:Math.hypot(CONFIG.CANVAS_WIDTH,CONFIG.CANVAS_HEIGHT),speed:1100});
        state.errorFx.remaining=Math.max(state.errorFx.remaining,1.2);triggerCameraShake(0.22,4);
      }
    }
    for(const node of state.errorNodes) {node.windowRemaining=Math.max(0,node.windowRemaining-dt);node.hitFlash=Math.max(0,node.hitFlash-dt);}
    for(let i=state.errorWaves.length-1;i>=0;i--) {
      const wave=state.errorWaves[i];wave.age+=dt;wave.previousRadius=wave.radius;wave.radius+=wave.speed*dt;
      const p=state.player,distance=p?Math.hypot(p.x-wave.x,p.y-wave.y):Infinity;
      if(!wave.hitPlayer && distance<=wave.radius+(p?.hitboxRadius||0)) {wave.hitPlayer=true;applyErrorCorruption();}
      if(wave.radius>=wave.maxRadius) {
        if(!wave.hitPlayer)applyErrorCorruption(); // The status pulse is unavoidable, including shields.
        state.errorWaves.splice(i,1);
        if(boss.phase2Triggered)openErrorNodeWindow(boss);
      }
    }
    const blink=boss.errorBlink;
    if(blink) {
      blink.timer-=dt;
      if(blink.timer<=0) {
        if(blink.phase==='WARN') {
          state.errorEchoes.push({x:boss.x,y:boss.y,path:boss.path,spec:boss.spec,scale:boss.scale,timer:0.55,maxTimer:0.55});
          boss.x=blink.targetX;boss.y=blink.targetY;boss.homeX=boss.x;boss.homeY=boss.y;boss.phaseX=boss.phaseY=0;
          boss.prevX=boss.x;boss.prevY=boss.y;blink.phase='SHIFT';blink.timer=0.08;triggerCameraShake(0.09,1.5);
        } else if(blink.phase==='SHIFT') {blink.phase='ARRIVE';blink.timer=0.11;}
        else {boss.errorBlink=null;boss.errorShotCooldown=Math.max(boss.errorShotCooldown,0.175);}
      }
    } else {
      boss.phaseX+=dt*1.1;boss.phaseY+=dt*0.8;
      boss.x=boss.homeX+Math.sin(boss.phaseX)*18;boss.y=boss.homeY+Math.sin(boss.phaseY)*35;
      enforceRightThirdBound(boss);
      boss.errorTeleportCooldown-=dt;
      if(boss.errorTeleportCooldown<=0 && !boss.errorWaveCharge && !state.errorWaves.length) {
        beginErrorTeleport(boss);boss.errorTeleportCooldown=2.1+Math.random()*1.25;
      }
    }
    boss.errorShotCooldown-=dt;
    if(boss.errorShotCooldown<=0 && !boss.errorBlink && !boss.errorWaveCharge) {
      fireErrorBossPattern(boss);boss.errorShotCooldown=boss.phase2Triggered?1.45:1.8;
    }
    for(const clone of state.errorClones) {
      clone.age+=dt;clone.y=clone.homeY+Math.sin(clone.age*1.1+clone.index)*25;
      clone.x=1040+Math.sin(clone.age*0.7+clone.index*2)*100;
      clone.fireCooldown-=dt;
      if(clone.fireCooldown<=0) {
        const port=getWorldMuzzles(clone.x,clone.y,clone.spec,false,clone.scale)[0];
        const aim=Math.atan2(state.player.y-port.y,state.player.x-port.x);
        for(let i=-1;i<=1;i++) {const shot=spawnErrorBossBullet(port.x,port.y,aim+i*0.2,190,'Orb',true);if(shot)shot.errorNodeId=clone.nodeId;}
        clone.fireCooldown=3.2+clone.index*0.2;
      }
    }
    for(let i=state.errorEchoes.length-1;i>=0;i--) {state.errorEchoes[i].timer-=dt;if(state.errorEchoes[i].timer<=0)state.errorEchoes.splice(i,1);}
  }

  function enterErrorPhase2(boss) {
    boss.phase2Triggered=true;boss.phase2Active=true;
    boss.errorWaveCooldown=0;
    state.floatingTexts.push({text:'PHASE 2 · SIGNAL FORK',x:CONFIG.CANVAS_WIDTH/2,y:180,color:'#ff80df',timer:2.3});
  }

  function enterErrorPhase3(boss) {
    if(!boss || boss.tier!==12 || boss.errorP3)return false;
    clearAllCombatHazards();state.supplies=[];
    boss.hp=1;boss.entering=false;boss.errorBlink=null;boss.errorWaveCharge=0;
    boss.errorP3=window.ErrorPhase3.create(CONFIG.CANVAS_WIDTH,CONFIG.CANVAS_HEIGHT);
    const bounds=boss.errorP3.bossBounds;
    boss.x=Math.max(bounds.left,Math.min(bounds.right,boss.x));boss.y=Math.max(bounds.top,Math.min(bounds.bottom,boss.y));
    boss.errorP3.startX=boss.x;boss.errorP3.startY=boss.y;
    boss.scale=2;state.meteorSpawnTimer=1e6;
    state.floatingTexts.push({text:'PHASE 3 · HANDS OF ERROR',x:CONFIG.CANVAS_WIDTH/2,y:180,color:'#ff80cf',timer:3});
    triggerCameraShake(0.3,4);return true;
  }

  function getErrorHandTargets(hand) {
    if(!hand.pose || hand.hp<=0)return [];
    const pose=hand.pose;
    const world=q=>({x:q.x,y:pose.root.y+(q.y-pose.root.y)*(pose.mirror||1)});
    // Overlapping samples cover the full rendered limbs, including both
    // digit joints and thumb. A projectile still damages each hand only once.
    const targets=[];
    for(const piece of pose.pieces) {
      const radius=piece.part==='palm'?28:piece.part.startsWith('arm')?20:16;
      const a=world(piece.start),b=world(piece.end),steps=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/16));
      for(let i=0;i<=steps;i++)targets.push({x:a.x+(b.x-a.x)*i/steps,y:a.y+(b.y-a.y)*i/steps,radius});
    }
    return targets;
  }

  function beginErrorPlayerCapture(boss,pose,force=false) {
    const p=state.player,p3=boss?.errorP3;
    if(!p3||!pose||p3.capture||p3.ending||(!force&&state.debugInvincible)||p.hp<=0)return false;
    if(!window.ErrorPhase3.beginCapture(p3,pose,p))return false;
    p.hp=0;p.hitFlashTimer=0;p.invulnTimer=0;p.corruptionRemaining=0;
    p.skills.laser.remaining=0;p.skills.laser.pendingTicks=0;p.skills.shield.remaining=0;
    state.playerBullets=[];triggerCameraShake(0.16,2.5);updateHudBadges();return true;
  }

  function renderCapturedPlayer(capture) {
    const p=state.player;if(!p||capture.playerOpacity<=0)return;
    ctx.save();ctx.globalAlpha=capture.playerOpacity;ctx.translate(capture.playerPos.x,capture.playerPos.y);
    ctx.rotate(Math.sin(capture.age*9)*0.1);ctx.scale(capture.playerScaleX,capture.playerScaleY);
    renderErrorSpriteFringe(p.path,0,0,p.spec.size,p.scale,Math.PI/2,true);
    drawRotatedSprite(p.path,0,0,p.spec.size,p.scale,Math.PI/2,capture.age>0.95);ctx.restore();
  }

  function updateErrorPhase3(boss,dt) {
    const p3=boss.errorP3;
    if(!p3)return;
    if(p3.capture) {
      const done=window.ErrorPhase3.updateCapture(p3,dt,state.player,{shake:triggerCameraShake,
        burst:at=>{spawnExplosion(at.x,at.y,'#00eeff',18);spawnExplosion(at.x,at.y,'#ff55b5',14);}});
      if(done)triggerGameOver();return;
    }
    const settle=Math.min(1,p3.age/5.9),blend=settle*settle*(3-2*settle);
    const roam=Math.max(0,p3.age-p3.intro),r=p3.bossBounds;
    if(p3.age<p3.intro) {
      const targetX=(r.left+r.right)/2,targetY=(r.top+r.bottom)/2;
      boss.x=p3.startX+(targetX-p3.startX)*blend;boss.y=p3.startY+(targetY-p3.startY)*blend;
      p3.motion={vx:0,vy:0};
    } else {
      const motion=p3.motion||(p3.motion={vx:0,vy:0}),player=state.player;
      const laserActive=p3.hands.some(h=>h.hp>0&&['LASER_WARN','LASER','PAIR_WARN','PAIR_ACTIVE'].includes(h.stage));
      for(let elapsed=0;elapsed<dt-1e-9;) {
        const step=Math.min(1/120,dt-elapsed),t=roam+elapsed;
        motion.laserSlow=(motion.laserSlow||0)+((laserActive?1:0)-(motion.laserSlow||0))*(1-Math.exp(-step*4));
        const wrapApproach=p3.pair?.kind==='wrap'&&p3.pair.age<1.25;
        const maxVX=p3.pair?(wrapApproach?180:0):160-125*motion.laserSlow,maxVY=p3.pair?(wrapApproach?130:0):210-165*motion.laserSlow;
        const targetX=p3.pair?.kind==='wrap'?r.left+24:Math.max(r.left,Math.min(r.right,player.x+330+Math.sin(t*0.9)*75+Math.cos(t*0.47)*35));
        const targetY=p3.pair?.kind==='wrap'?p3.pair.center:Math.max(r.top,Math.min(r.bottom,player.y+Math.sin(t*1.05)*105+Math.cos(t*0.61)*30));
        motion.vx=Math.max(-maxVX,Math.min(maxVX,motion.vx+Math.max(-420,Math.min(420,(targetX-boss.x)*5-motion.vx*4))*step));
        motion.vy=Math.max(-maxVY,Math.min(maxVY,motion.vy+Math.max(-640,Math.min(640,(targetY-boss.y)*6-motion.vy*4))*step));
        boss.x=Math.max(r.left,Math.min(r.right,boss.x+motion.vx*step));boss.y=Math.max(r.top,Math.min(r.bottom,boss.y+motion.vy*step));elapsed+=step;
      }
    }
    const outcome=window.ErrorPhase3.update(p3,dt,{body:boss,player:state.player,
      corrupt:applyErrorCorruption,damage:damagePlayer,shake:triggerCameraShake,
      kill:pose=>{if(state.debugInvincible || state.player.hp<=0)return;if(pose)beginErrorPlayerCapture(boss,pose);else{state.player.hp=0;triggerCameraShake(0.3,6);triggerGameOver();}}});
    if(outcome==='DELETING') {
      state.player.corruptionRemaining=0;state.playerBullets=[];
      state.floatingTexts.push({text:'ERROR SOURCE DELETED',x:CONFIG.CANVAS_WIDTH/2,y:230,color:'#9cffff',timer:1.7});
    }
    if(outcome==='DONE') {boss.errorP3Complete=true;boss.hp=0;handleBossDefeated();}
  }

  function startErrorPhase3Test() {
    if(state.player.hp<=0)state.player.hp=state.player.maxHp;
    hideRewardModal();hideSupplyModal();hideOverlay();
    state.currentTier=12;state.phase='BOSS';state.mode='PLAYING';
    startTierBoss(12);state.boss.entering=false;state.boss.x=1000;state.boss.y=CONFIG.CANVAS_HEIGHT/2;
    enterErrorPhase3(state.boss);state.player.x=CONFIG.CANVAS_WIDTH/2;state.player.y=CONFIG.CANVAS_HEIGHT/2;
  }

  function stopErrorHandPreview() {
    if(!state.errorHandDemo)return;
    state.errorHandDemo=null;
    if(state.player)state.player.fireCooldown=0;
    state.meteorSpawnTimer=CONFIG.METEOR_MIN_INTERVAL;
  }

  function previewErrorHandAttack(kind) {
    if(!state.boss?.errorP3 || state.boss.errorP3.ending || state.boss.errorP3.capture || state.boss.errorP3.hands.every(h=>h.hp<=0))startErrorPhase3Test();
    state.mode='PLAYING';hideOverlay();
    if(state.player.hp<=0)state.player.hp=state.player.maxHp;
    window.ErrorPhase3.previewAttack(state.boss.errorP3,state.boss,state.player,kind);
    if(kind==='grab') {
      const h=state.boss.errorP3.hands[0];
      const root={x:state.boss.x-5,y:state.boss.y-12};
      const base=window.ErrorPhase3.poseAt(root,{x:root.x-210,y:root.y-24},3.6,Math.PI,0.08,1);
      base.facing=Math.atan2(base.arm2.end.y-base.arm2.start.y,base.arm2.end.x-base.arm2.start.x)+0.18;
      h.pose=window.ErrorPhase3.fingerPose(base,'reach',0);
      const pocket=window.ErrorPhase3.handCavity?window.ErrorPhase3.handCavity(h.pose):window.ErrorPhase3.palm(h.pose);
      state.player.x=pocket.x-10;
      state.player.y=pocket.y+4;
      beginErrorPlayerCapture(state.boss,h.pose,true);
    }
  }

  function startErrorHandPreview() {
    hideRewardModal();hideSupplyModal();hideOverlay();clearAllCombatHazards();state.boss=null;
    state.currentTier=12;state.phase='TEST';state.mode='PLAYING';
    state.errorHandDemo={age:0};state.player.fireCooldown=0;state.meteorSpawnTimer=1e6;
    state.floatingTexts.push({text:'3페이즈 양팔 출현 연출 · 플레이어 발사 테스트',x:CONFIG.CANVAS_WIDTH/2,y:120,color:'#d4e8ff',timer:3});
    updateHudBadges();
  }

  function togglePlayerRange() {
    state.debugShowPlayerRange=!state.debugShowPlayerRange;
    const button=document.getElementById('btn-player-range');
    if(button) {button.textContent=`이동 범위: ${state.debugShowPlayerRange?'ON':'OFF'}`;button.classList.toggle('active-toggle',state.debugShowPlayerRange);}
  }

  function renderSpawnSectorBoundary() {
    if(!state.debugShowPlayerRange || !isPlayerSectorRestricted() || state.boss?.errorP3)return;
    const W=CONFIG.CANVAS_WIDTH,H=CONFIG.CANVAS_HEIGHT;
    ctx.save();
    const boundary=CONFIG.PLAYER_MAX_RIGHT_X;
    ctx.fillStyle='rgba(95,52,125,0.06)';ctx.fillRect(boundary,54,W-boundary,H-54);
    ctx.strokeStyle='rgba(183,144,218,0.55)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(boundary,54);ctx.lineTo(boundary,H);ctx.stroke();
    ctx.fillStyle='rgba(181,152,219,0.5)';
    for(let y=76;y<H;y+=48)ctx.fillRect(boundary-3,y,6,4);
    ctx.fillStyle='#c8b1dd';ctx.font='12px monospace';ctx.textAlign='right';ctx.fillText('이동 한계',boundary-12,H-22);
    ctx.textAlign='left';ctx.fillText('PLAYER LIMIT',boundary+12,H-22);
    ctx.restore();
  }

  function renderErrorBossMechanics() {
    if(!isErrorBossCombat())return;
    const b=state.boss,t=state.errorFx.age,W=CONFIG.CANVAS_WIDTH,H=CONFIG.CANVAS_HEIGHT;
    if(b.errorP3) {window.ErrorPhase3.render(b.errorP3,ctx,assets.images,b,{debugRanges:state.debugShowPlayerRange,debugBossRange:state.debugShowBossRange,laserModel:renderHandLaserModel,capturedPlayer:renderCapturedPlayer});return;}
    ctx.save();ctx.imageSmoothingEnabled=false;
    // Number and color connect each remote node to exactly one spectral boss.
    for(const node of state.errorNodes) {
      const clone=state.errorClones.find(c=>c.nodeId===node.id),color=node.index%2?'#ff75d0':'#72faff';
      if(clone) {
        ctx.globalAlpha=node.windowRemaining>0?0.25:0.10;ctx.strokeStyle=color;ctx.lineWidth=1;
        ctx.setLineDash([3,12]);ctx.beginPath();ctx.moveTo(node.x,node.y);ctx.lineTo(clone.x,clone.y);ctx.stroke();ctx.setLineDash([]);
      }
      ctx.globalAlpha=1;ctx.translate(node.x,node.y);
      const open=node.windowRemaining>0,pulse=2*Math.sin(t*5+node.index);
      ctx.fillStyle=open?'rgba(0,238,255,0.10)':'rgba(255,60,180,0.07)';
      ctx.strokeStyle=open?color:'#805b99';ctx.lineWidth=2;
      ctx.beginPath();ctx.moveTo(0,-25-pulse);ctx.lineTo(25+pulse,0);ctx.lineTo(0,25+pulse);ctx.lineTo(-25-pulse,0);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.strokeStyle=open?'#dfffff':'#865b9a';ctx.strokeRect(-14,-14,28,28);
      ctx.fillStyle=node.hitFlash>0?'#ffffff':open?color:'#6c4382';ctx.fillRect(-5,-5,10,10);
      for(let k=0;k<4;k++) {const a=t*0.8+k*Math.PI/2;ctx.fillStyle=k%2?'#00eeff':'#ff55b5';ctx.fillRect(Math.cos(a)*32-2,Math.sin(a)*32-2,4,4);}
      ctx.font='bold 15px monospace';ctx.textAlign='center';ctx.fillStyle=open?'#efffff':'#b38cc2';
      ctx.fillText(`NODE ${node.index} · ${open?Math.ceil(node.windowRemaining)+'s':'LOCK'}`,0,-40);
      ctx.fillStyle='#15213a';ctx.fillRect(-29,35,58,5);ctx.fillStyle=color;ctx.fillRect(-29,35,58*node.hp/node.maxHp,5);
      ctx.fillStyle='#eaffff';ctx.font='13px monospace';ctx.fillText(`${Math.ceil(node.hp)} / 1000`,0,53);
      ctx.translate(-node.x,-node.y);
    }
    for(const clone of state.errorClones) {
      ctx.globalAlpha=0.68;
      renderErrorSpriteFringe(clone.path,clone.x,clone.y,clone.spec.size,clone.scale,-Math.PI/2,true);
      drawTintedSprite(clone.path,clone.x,clone.y,clone.spec.size,clone.scale,-Math.PI/2,clone.index%2?'#ff75d0':'#60faff',0.68);
      renderErrorEnemyArtifacts({...clone,errorVariant:clone.index+12,phaseOffset:clone.index},-Math.PI/2);
      ctx.globalAlpha=1;ctx.textAlign='center';ctx.font='bold 14px monospace';ctx.fillStyle=clone.index%2?'#ff9cdc':'#9affff';
      ctx.fillText(`ECHO ${clone.index} → NODE ${clone.index}`,clone.x,clone.y+49);
    }
    for(const echo of state.errorEchoes) {
      const progress=1-echo.timer/echo.maxTimer;
      drawTintedSprite(echo.path,echo.x-progress*35,echo.y,echo.spec.size,echo.scale,-Math.PI/2,'#00eeff',(1-progress)*0.55);
      drawTintedSprite(echo.path,echo.x+progress*45,echo.y,echo.spec.size,echo.scale,-Math.PI/2,'#ff55b5',(1-progress)*0.5);
    }
    if(b.errorBlink) {
      const blink=b.errorBlink,x=blink.targetX,y=blink.targetY;
      ctx.strokeStyle='#ff8cda';ctx.lineWidth=2;ctx.globalAlpha=0.75;
      for(const direction of [-1,1]) {
        ctx.strokeRect(x+direction*30-6,y-28,12,56);
        ctx.fillStyle=direction>0?'#00eeff':'#ff55b5';ctx.fillRect(x+direction*45,y-12,14,3);
      }
      ctx.globalAlpha=1;ctx.fillStyle='#dfffff';ctx.textAlign='center';ctx.font='11px monospace';ctx.fillText('SIGNAL SHIFT',x,y-42);
    }
    if(b.errorWaveCharge>0) {
      const progress=1-b.errorWaveCharge/1.1;
      ctx.strokeStyle=errorColor();ctx.lineWidth=3;ctx.globalAlpha=0.7;
      ctx.beginPath();ctx.arc(b.x,b.y,60-35*progress,0,Math.PI*2);ctx.stroke();
      ctx.globalAlpha=1;ctx.fillStyle='#ffd3ef';ctx.textAlign='center';ctx.font='bold 13px monospace';ctx.fillText('ERROR PULSE',b.x,b.y-65);
    }
    for(const wave of state.errorWaves) {
      // Broken concentric neon arcs expand continuously from the actual boss core.
      ctx.globalAlpha=Math.max(0.15,1-wave.radius/wave.maxRadius);
      for(let layer=0;layer<3;layer++) {
        const radius=Math.max(1,wave.radius-layer*18);ctx.lineWidth=layer===0?7:2;
        ctx.strokeStyle=layer%2?'#00eeff':'#ff55b5';
        for(let arc=0;arc<10;arc++) {
          const start=arc*Math.PI/5+Math.sin(t*3)*0.02;
          ctx.beginPath();ctx.arc(wave.x,wave.y,radius,start,start+Math.PI/5-0.055);ctx.stroke();
        }
      }
    }
    ctx.globalAlpha=1;ctx.fillStyle='#aafaff';ctx.textAlign='right';ctx.font='12px monospace';
    if(b.phase2Triggered) {ctx.fillText(`PHASE 2 · ECHOES ${state.errorClones.length}/4`,W-22,62);ctx.fillText(`NEXT PULSE ${Math.ceil(Math.max(0,b.errorWaveCooldown))}s`,W-22,80);if(state.errorNodes.length<4)ctx.fillText(`NODE REFILL ${Math.ceil(b.errorNodeCooldown)}s + PULSE`,W-22,98);}
    ctx.restore();
  }

  function renderErrorCorruptionHUD() {
    const p=state.player;if(!(p?.corruptionRemaining>0))return;
    ctx.save();ctx.fillStyle='rgba(25,4,34,0.88)';ctx.fillRect(20,67,258,39);
    ctx.fillStyle='#ff80cf';ctx.fillRect(20,67,3,39);ctx.font='bold 12px monospace';ctx.textAlign='left';
    ctx.fillText(`SIGNAL ERROR · ${Math.ceil(p.corruptionRemaining)}s`,30,82);
    ctx.fillStyle='#d6faff';ctx.font='11px monospace';ctx.fillText('탄환 명중 50% · 재피격 시 갱신',30,98);
    ctx.fillStyle='#ff55b5';ctx.fillRect(20,104,258*p.corruptionRemaining/CONFIG.ERROR_CORRUPTION_DURATION,2);
    ctx.restore();
  }

  // ERROR visual language: intact white collision cores, cyan/magenta channel fringes,
  // sparse displaced pixel slices and signal dropouts. Rendering never changes hitboxes.
  function errorColorName(offset=0) {
    return Math.floor((state.errorFx.age+offset)*5)%2===0?'Pink':'Cyan';
  }
  function errorColor(offset=0) {return errorColorName(offset)==='Pink'?'#ff55b5':'#00eeff';}
  function errorNoise(seed) {const n=Math.sin(seed*127.1+311.7)*43758.5453;return n-Math.floor(n);}

  function updateErrorEffects(dt) {
    const fx=state.errorFx;
    if(!isErrorAttackContext()) {fx.remaining=0;fx.cooldown=7;return;}
    fx.age+=dt;
    if(state.errorHandDemo) {fx.remaining=0;return;}
    if(state.player)state.player.corruptionRemaining=Math.max(0,(state.player.corruptionRemaining||0)-dt);
    if(state.boss?.errorP3) {fx.remaining=0;return;}
    if(state.phase!=='WAVE' && state.phase!=='TEST' && !isErrorBossCombat()) {fx.remaining=0;return;}
    if(fx.remaining>0) {
      fx.remaining=Math.max(0,fx.remaining-dt);
      if(fx.remaining===0)fx.cooldown=12+Math.random()*6;
    } else {
      fx.cooldown-=dt;
      if(fx.cooldown<=0)fx.remaining=5;
    }
  }

  function renderErrorSpriteFringe(path, x, y, size, scale, rotation, strong = false, frameIdx = null) {
    const t = state.errorFx.age, tick = Math.floor(t * 12), pulse = errorNoise(tick + Math.floor(x));
    ctx.save();
    // Minion hulls have stronger split channels; projectile and boss fringes stay unchanged.
    const separation = strong ? 5 + Math.floor(pulse * 5) : 3;
    drawTintedSprite(path, x - separation, y + (strong ? -1 : 0), size, scale, rotation, '#00eeff', strong ? 0.48 : 0.28, frameIdx);
    drawTintedSprite(path, x + separation, y + (strong ? 1 : 0), size, scale, rotation, '#ff55b5', strong ? 0.48 : 0.28, frameIdx);
    const r=Math.max(size[0],size[1])*scale*0.38;
    if(pulse>0.42) {
      ctx.fillStyle=errorColor(x*0.01);ctx.globalAlpha=0.7;
      ctx.fillRect(Math.round(x-r-7),Math.round(y+(pulse-0.5)*r),8+Math.floor(pulse*10),2);
      ctx.fillStyle=errorColor(x*0.01+0.2);
      ctx.fillRect(Math.round(x+r+3),Math.round(y-r*0.35),5,3);
    }
    ctx.restore();
  }

  let errorHullBuffer=null;
  const errorHullStampCache=new Map();
  function renderErrorEnemyArtifacts(enemy,rotation) {
    const image=assets.images.get(enemy.path);if(!image)return;
    const [w,h]=enemy.spec.size,scale=enemy.scale;
    const side=Math.ceil(Math.hypot(w,h)*scale)+8;
    const cardinal=rotation/(Math.PI/2),cacheable=Math.abs(cardinal-Math.round(cardinal))<1e-6;
    const key=`${enemy.path}|${w},${h}|${scale}|${Math.round(cardinal)}`;
    let hull=cacheable?errorHullStampCache.get(key):null;
    if(!hull) {
      if(cacheable) {hull=document.createElement('canvas');hull.width=side;hull.height=side;}
      else {
        if(!errorHullBuffer)errorHullBuffer=document.createElement('canvas');
        if(errorHullBuffer.width<side)errorHullBuffer.width=side;
        if(errorHullBuffer.height<side)errorHullBuffer.height=side;
        hull=errorHullBuffer;
      }
      const stamp=hull.getContext('2d');stamp.save();stamp.clearRect(0,0,side,side);stamp.imageSmoothingEnabled=false;
      stamp.translate(side/2,side/2);stamp.rotate(rotation);
      stamp.drawImage(image,-w*scale/2,-h*scale/2,w*scale,h*scale);stamp.restore();
      if(cacheable) {
        if(errorHullStampCache.size>=64)errorHullStampCache.delete(errorHullStampCache.keys().next().value);
        errorHullStampCache.set(key,hull);
      }
    }
    const seed=(enemy.errorVariant||12)*17+(enemy.phaseOffset||0),tick=Math.floor(state.errorFx.age*14);
    const burst=errorNoise(Math.floor(state.errorFx.age*4)+seed)>0.48;
    const mainHull=enemy.kind==='TIER_BOSS' && enemy.tier===12;
    const count=burst?(mainHull?6:4):(mainHull?3:2);
    ctx.save();
    // World-horizontal pixel slices, even while the craft rotates during a dash.
    // Keep the original hull visible beneath them: displacement is visual only.
    for(let i=0;i<count;i++) {
      const n=errorNoise(seed+tick+i*23),row=Math.floor(side*(0.25+0.5*errorNoise(seed+tick+i*41)));
      const height=2+Math.floor(n*(burst?6:3)),shift=(i%2?-1:1)*Math.round(((burst?11:5)+n*(burst?16:7))*(mainHull?1.25:1));
      ctx.globalAlpha=burst?0.95:0.72;
      ctx.drawImage(hull,0,row,side,height,Math.round(enemy.x-side/2+shift),Math.round(enemy.y-side/2+row),side,height);
    }
    const radius=Math.max(w,h)*scale*0.39;
    for(let i=0;i<(burst?9:5);i++) {
      const n=errorNoise(seed+i*11+tick),angle=i*2.399+seed;
      const x=enemy.x+Math.cos(angle)*(radius+5+n*16),y=enemy.y+Math.sin(angle)*(radius*0.7+n*10);
      ctx.globalAlpha=0.55+n*0.35;ctx.fillStyle=i%2?'#00eeff':'#ff55b5';
      ctx.fillRect(Math.round(x),Math.round(y),3+Math.floor(n*(burst?16:9)),1+(i%3));
      if(i%3===0) {ctx.globalAlpha=0.85;ctx.fillStyle='#efffff';ctx.fillRect(Math.round(x+3),Math.round(y+3),2,2);}
    }
    ctx.restore();
  }

  function renderErrorLine(ax,ay,bx,by,width,seed=0,electric=false,warning=false) {
    const length=Math.hypot(bx-ax,by-ay);if(length<1)return;
    const t=state.errorFx.age,tick=Math.floor(t*13),color=errorColor(seed*0.013);
    ctx.save();ctx.translate(ax,ay);ctx.rotate(Math.atan2(by-ay,bx-ax));
    if(warning) {
      // The complete future hit corridor remains visible throughout charge.
      ctx.fillStyle='rgba(255,85,181,0.10)';ctx.fillRect(0,-width/2,length,width);
      ctx.fillStyle='rgba(0,238,255,0.28)';ctx.fillRect(0,-width/2,length,1);ctx.fillRect(0,width/2,length,1);
      ctx.fillStyle=color;ctx.globalAlpha=0.8;ctx.fillRect(0,-0.5,length,1);
    } else {
      // One continuous core; never tile short laser sprites end-to-end.
      ctx.shadowColor=color;ctx.shadowBlur=10;ctx.fillStyle=color;ctx.globalAlpha=0.26;
      ctx.fillRect(0,-width/2-4,length,width+8);ctx.shadowBlur=0;
      ctx.globalAlpha=0.88;ctx.fillStyle=color;ctx.fillRect(0,-width/2,length,width);
      ctx.fillStyle='#edffff';ctx.fillRect(0,-Math.max(1,width*0.12),length,Math.max(2,width*0.24));
      ctx.globalAlpha=0.5;ctx.fillStyle='#00eeff';ctx.fillRect(0,-width/2-2,length,2);
      ctx.fillStyle='#ff55b5';ctx.fillRect(0,width/2,length,2);
      if(electric) {
        for(let layer=0;layer<2;layer++) {
          ctx.strokeStyle=layer?'#eaffff':color;ctx.lineWidth=layer?1:2;ctx.globalAlpha=layer?0.9:0.8;
          ctx.beginPath();ctx.moveTo(0,0);
          const count=Math.ceil(length/28);
          for(let i=1;i<count;i++)ctx.lineTo(i*length/count,(errorNoise(i+tick*3+seed)-0.5)*(width+10));
          ctx.lineTo(length,0);ctx.stroke();
        }
      }
    }
    const count=Math.min(22,Math.ceil(length/65));
    for(let i=0;i<count;i++) {
      const n=errorNoise(seed+i*7+tick),x=errorNoise(seed+i*13+tick*2)*length;
      if(n<0.38)continue;
      ctx.globalAlpha=warning?0.3:0.75;ctx.fillStyle=i%2?'#ff55b5':'#00eeff';
      ctx.fillRect(Math.round(x),Math.round((i%2?1:-1)*(width/2+3+n*8)),4+Math.floor(n*18),1+(i%2));
    }
    ctx.restore();
  }

  function renderErrorLaser(beam) {
    const length=beam.length??computeRayDistanceToScreenEdge(beam.ox,beam.oy,beam.angle);
    renderErrorLine(beam.ox,beam.oy,beam.ox+Math.cos(beam.angle)*length,beam.oy+Math.sin(beam.angle)*length,
      getLaserStageThicknessPx(beam,3),beam.oy,beam.kind==='EMP_CURRENT'||beam.kind.startsWith('ELECTRIC'),beam.stage<3);
    if(beam.stage<3) {
      ctx.save();ctx.strokeStyle=errorColor();ctx.lineWidth=2;ctx.beginPath();
      ctx.arc(beam.ox,beam.oy,5+13*(1-Math.min(1,beam.elapsed/(beam.stage1Time+beam.stage2Time))),0,Math.PI*2);ctx.stroke();ctx.restore();
    }
  }

  function renderErrorVolley(volley) {
    for(const [a,b] of getElectricLinks(volley.orbs))renderErrorLine(a.x,a.y,b.x,b.y,volley.linkRadius*2,a.y,true);
    for(const orb of volley.orbs) {
      const charge=getElectricOrbCharge(volley,orb);
      if(orb.cancelled || (!orb.launched && charge===null))continue;
      const radius=orb.launched?volley.radius:3.2+2.8*Math.min(1,charge);
      const path=`bullets/Colors/${errorColorName(orb.speed*0.01)}/Orb.png`;
      renderErrorSpriteFringe(path,orb.x,orb.y,[5,5],radius*2/5,0);
      drawRotatedSprite(path,orb.x,orb.y,[5,5],radius*2/5,0,false);
      if(!orb.launched) {ctx.save();ctx.strokeStyle=errorColor();ctx.beginPath();ctx.arc(orb.x,orb.y,22-14*Math.min(1,charge),0,Math.PI*2);ctx.stroke();ctx.restore();}
    }
  }

  let errorScreenBuffer=null;
  function renderErrorScreenEffect() {
    const fx=state.errorFx;
    if(!isErrorAttackContext() || fx.remaining<=0)return;
    const W=CONFIG.CANVAS_WIDTH,H=CONFIG.CANVAS_HEIGHT,tick=Math.floor(fx.age*11);
    const envelope=Math.min(1,(5-fx.remaining)*4,fx.remaining*3);
    if(!errorScreenBuffer) {errorScreenBuffer=document.createElement('canvas');errorScreenBuffer.width=W;errorScreenBuffer.height=120;}
    const copy=errorScreenBuffer.getContext('2d'),bands=[];
    // Snapshot only the five affected rows, before drawing any shifted strip back.
    for(let i=0;i<5;i++) {
      const n=errorNoise(tick+i*31),y=64+Math.floor(errorNoise(tick+i*19)*(H-105));
      const h=5+Math.floor(n*17),shift=Math.round((n-0.5)*36);
      bands.push({y,h,shift});copy.drawImage(canvas,0,y,W,h,0,i*24,W,h);
    }
    ctx.save();ctx.globalAlpha=envelope;
    ctx.fillStyle='rgba(9,3,25,0.12)';ctx.fillRect(0,50,W,H-50);
    // Only a few translucent strips shift; the screen and safe lanes remain readable.
    for(let i=0;i<5;i++) {
      const {y,h,shift}=bands[i];
      ctx.globalAlpha=0.5*envelope;ctx.drawImage(errorScreenBuffer,0,i*24,W,h,shift,y,W,h);
      ctx.globalAlpha=envelope;ctx.fillStyle=i%2?'rgba(255,85,181,0.14)':'rgba(0,238,255,0.13)';ctx.fillRect(0,y,W,h);
      ctx.fillStyle=i%2?'#00eeff':'#ff55b5';ctx.globalAlpha=0.5*envelope;ctx.fillRect(0,y,W,1);
    }
    ctx.globalAlpha=0.35*envelope;
    for(let i=0;i<12;i++) {
      const x=Math.floor(errorNoise(tick+i*23)*W),y=70+Math.floor(errorNoise(tick+i*41)*(H-100));
      ctx.fillStyle=i%3===0?'#ff55b5':i%3===1?'#00eeff':'#020515';
      ctx.fillRect(x,y,16+Math.floor(errorNoise(i+tick)*90),2+(i%4)*3);
    }
    ctx.globalAlpha=envelope;ctx.fillStyle='rgba(7,0,20,0.15)';
    for(let y=54;y<H;y+=6)ctx.fillRect(0,y,W,1);
    ctx.fillStyle='#ff8bd0';ctx.font='bold 12px monospace';ctx.textAlign='right';
    ctx.fillText(`SIGNAL CORRUPTED // ${Math.ceil(fx.remaining)}s`,W-20,H-20);
    ctx.restore();
  }

  function renderGame() {
    ctx.imageSmoothingEnabled = false;

    const finalBoss = state.boss?.kind === 'FINAL_REVEALED' ? state.boss : null;
    const sweep = finalBoss?.finalSweep;
    const firing = sweep?.phase === 'FIRING' && sweep.activeElapsed > 0;
    const finalShake = firing ? (sweep.activeElapsed < 0.24 ? 7 : 2.2) :
      sweep?.phase === 'WARNING' ? (1 - sweep.warningTimer / 1.1) * 2 : 0;
    const camShake = state.cameraShake.timer > 0 && state.cameraShake.duration > 0
      ? (state.cameraShake.magnitude || state.cameraShake.intensity || 0) * (state.cameraShake.timer / state.cameraShake.duration)
      : 0;
    const skillLaser=state.player?.skills.laser;
    const skillShake=skillLaser?.remaining>0 ? 1 : 0;
    const electricShake=Math.max(state.lasers.some(b=>b.kind==='ELECTRIC_BOSS'&&b.stage===3)?1.4:0,
      state.electricSweeps.some(s=>s.active)?1.8:0);
    const shake = Math.max(finalShake, camShake, skillShake, electricShake);
    const shakePhase = skillLaser?.remaining>0 ? skillLaser.elapsed : (finalBoss?.age || state.boss?.age || state.cameraShake.timer || 0);
    ctx.save();
    if (shake > 0) {
      ctx.translate(
        Math.round(Math.sin(shakePhase * 83) * shake),
        Math.round(Math.cos(shakePhase * 97) * shake)
      );
    }

    // 1. Streaming Space_Unique Background
    renderBackground();
    if (state.boss?.tier === 14 && (state.boss.p2EdgeFade || 0) > 0.01) {
      renderTier14Phase2EdgeGears(state.boss);
    }
    renderSpawnSectorBoundary();
    if(state.errorHandDemo && window.ErrorHands)window.ErrorHands.renderEmergence(ctx,assets.images,{time:state.errorHandDemo.age,width:CONFIG.CANVAS_WIDTH,height:CONFIG.CANVAS_HEIGHT});
    if (finalBoss && !finalBoss.dyingTimer) renderFinalBossPresence(finalBoss);

    // 2. Optional Debug Overlay: Right 1/3 Boundary Line (x = 856)
    if (state.debugShowHitboxes) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 82, 107, 0.85)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(CONFIG.ENEMY_MIN_X, 0);
      ctx.lineTo(CONFIG.ENEMY_MIN_X, CONFIG.CANVAS_HEIGHT);
      ctx.stroke();
      ctx.fillStyle = '#ff526b';
      ctx.font = 'bold 12px monospace';
      ctx.fillText(`ENEMY LIMIT X >= ${CONFIG.ENEMY_MIN_X} (2/3 W)`, CONFIG.ENEMY_MIN_X + 8, 22);
      ctx.restore();
    }

    // 3. Render Tier 05 Boss Dash Warning Lane (Phase 1 & Phase 2) & Final Boss Rush Warning Lane
    if (state.boss && state.boss.tier === 5 && (state.boss.dashState === 'WARN' || state.boss.dashState === 'P2_WARN')) {
      renderTier5DashWarning(state.boss);
    }
    if (state.boss && state.boss.kind === 'FINAL_REVEALED' && state.boss.rushState === 'WARN') {
      renderFinalBossRushWarning(state.boss);
    }
    if (state.boss && state.boss.tier === 8 && state.boss.phase2Active) {
      renderTier8RaidOverlay(state.boss);
    }
    if (state.boss && state.boss.tier === 8 && state.boss.tier8P3) {
      renderTier8Phase3Overlay(state.boss);
    }
    if (state.boss && state.boss.tier === 13 && state.boss.singularityCore) {
      renderTier13SingularityCore(state.boss);
    }
    if (state.boss && state.boss.tier === 13 && state.boss.tier13P3) {
      renderTier13Phase3(state.boss);
    }
    if (state.chronoZones.length > 0) {
      renderChronoZones();
    }
    if (state.acidPools.length > 0) {
      renderAcidPools();
    }
    if (state.boss && state.boss.tier === 14 && state.boss.tier14P3) {
      renderTier14Phase3(state.boss);
    }
    if (state.chronoEchoBombs.length > 0) {
      renderChronoEchoBombs();
    }
    if (state.microBlackHoles.length > 0) {
      renderMicroBlackHoles();
    }

    // 3b. Render Tier 06 Phase 2 Full-Map Random Explosion Warnings
    for (const wave of state.globalBlastWaves) {
      renderGlobalBlastWave(wave);
    }

    // 4. Render Tier 08 Omnidirectional Dasher Warnings
    for (const dw of state.dashWarnings) {
      renderDashWarning(dw);
    }

    // 5. Render Incoming Meteor Warnings & Meteors
    for (const w of state.meteorWarnings) {
      const blink = Math.floor(w.timer * 14) % 2 === 0;
      ctx.save();
      ctx.fillStyle = blink ? '#ff526b' : '#ffce36';
      ctx.fillRect(CONFIG.CANVAS_WIDTH - 30, Math.round(w.y - 14), 22, 28);
      ctx.fillStyle = '#030c21';
      ctx.font = 'bold 16px monospace';
      ctx.fillText('!', CONFIG.CANVAS_WIDTH - 23, Math.round(w.y + 6));
      ctx.restore();
    }

    for (const m of state.meteors) {
      if (m.isPurpleGravity && m.bendFlashTimer > 0) {
        const pRatio = m.bendFlashTimer / 0.45;
        ctx.save();
        ctx.strokeStyle = `rgba(213, 0, 249, ${(pRatio * 0.78).toFixed(2)})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(Math.round(m.x), Math.round(m.y), m.radius + (1 - pRatio) * 18, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      drawRotatedSprite(m.path, m.x, m.y, m.spec.size, m.scale, m.rotation, false);
      if (state.debugShowHitboxes) {
        ctx.strokeStyle = '#ff9b3d';
        ctx.beginPath();
        ctx.arc(Math.round(m.x), Math.round(m.y), m.radius, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    renderSupplies();

    // 6. Render Active 3-Stage Lasers (Origin + Tiled Body + Unstretched Rounded Tip)
    for (const beam of state.lasers) {
      if(!['CHAIN_HEAD','CHAIN_CURRENT'].includes(beam.kind))renderLaserBeam(beam);
    }
    if (state.acidJets.length > 0) renderAcidJets();
    if (state.acidGasPuffs.length > 0) renderAcidGasPuffs();

    if(state.player?.skills.laser.remaining>0) {
      const m=getPlayerSkillLaserOrigin();
      const laser=state.player.skills.laser;
      renderLaserBeam({
        kind:'PLAYER_SKILL',
        stage:3,
        color:'Cyan',
        scale:2,
        widthMultiplier:32/24,
        ox:m.x,
        oy:m.y,
        angle:0,
        length:CONFIG.CANVAS_WIDTH-m.x,
        elapsed:laser.elapsed,
        stageTimer:laser.remaining,
        stage1Time:0,
        stage2Time:0,
        stage3Time:6,
        followBossMuzzleIndex:null,
        followEscortId:null,
        followEnemyId:'player'
      });
    }

    renderElectricVolleys();
    renderElectricBossField();
    renderElectricSweeps();
    renderEmpWaves();

    if(state.player?.stunRemaining>0) {
      const p=state.player;
      ctx.save();ctx.fillStyle='#8df4ff';ctx.font='bold 12px monospace';ctx.textAlign='center';
      ctx.fillText(p.electrocutionRemaining>0?'감전':'STUN',Math.round(p.x),Math.round(p.y-38));
      ctx.fillRect(Math.round(p.x-18),Math.round(p.y-32),36*Math.min(1,p.stunRemaining/0.5),3);
      ctx.restore();
    }
    // 7. Render Player Bullets (dynamic size, frame animation, and flying afterimages across all 8 weapon forms)
    for (const pb of state.playerBullets) {
      const rot = ['Needle', 'Crescent', 'EnergyBolt', 'EnergyWave'].includes(pb.shape) ? pb.angle : 0;
      const isAnimatedSheet = (pb.frameCount || 1) > 1;
      const frameIdx = isAnimatedSheet
        ? Math.floor(((pb.age || 0) * (pb.animFps || 18)) + (pb.animPhase || 0)) % pb.frameCount
        : null;
      if (pb.corrupted) {
        renderErrorSpriteFringe(pb.path, pb.x, pb.y, pb.size, pb.scale, rot, true, frameIdx);
      }
      ctx.save();
      if (pb.errorMiss) ctx.globalAlpha = 0.42;
      if (isAnimatedSheet) {
        const prevFrameIdx = (frameIdx + pb.frameCount - 1) % pb.frameCount;
        const tailX = pb.x - Math.cos(rot) * 10;
        const tailY = pb.y - Math.sin(rot) * 10;
        const drewMain = (() => {
          if (!pb.errorMiss) {
            drawSpriteSheetFrame(pb.path, prevFrameIdx, pb.size[0], pb.size[1], tailX, tailY, pb.scale, rot, 0.22);
          }
          return drawSpriteSheetFrame(pb.path, frameIdx, pb.size[0], pb.size[1], pb.x, pb.y, pb.scale, rot, 1);
        })();
        if (!drewMain) {
          drawRotatedSprite(pb.path, pb.x, pb.y, pb.size, pb.scale, rot, false);
        }
      } else {
        drawRotatedSprite(pb.path, pb.x, pb.y, pb.size, pb.scale, rot, false);
      }
      ctx.restore();
    }

    // 8. Render Regular Enemies (with pre-fire muzzle telegraph & diving kamikaze overload FX)
    for (const e of state.enemies) {
      renderEnemySpecialWarning(e);
      if (e.specialState === 'FLYBY_WARN') continue;
      const isSuicideDive = e.specialState === 'SUICIDE_APPROACH';
      if (isSuicideDive && e.suicideTrail?.length) {
        renderOrdnanceSmokeTrail(e.suicideTrail, 'SUICIDE');
      }
      const movingSpecial = ['FLYBY', 'DASH', 'SUICIDE_APPROACH'].includes(e.specialState);
      const rotation = e.miniRailgun ? (e.rotation ?? -Math.PI / 2) : (movingSpecial ? e.specialAngle + Math.PI / 2 : (e.rotation ?? -Math.PI / 2));
      const suicideAge = e.suicideAge || 0;
      const suicideProg = isSuicideDive
        ? Math.max(0, Math.min(1, 1 - Math.hypot(e.targetX - e.x, e.targetY - e.y) / Math.max(1, e.suicideStartDist || 320)))
        : 0;
      const drawX = isSuicideDive ? e.x + Math.sin(suicideAge * 68) * (1.1 + suicideProg * 2.3) : e.x;
      const drawY = isSuicideDive ? e.y + Math.cos(suicideAge * 57) * (1.1 + suicideProg * 2.3) : e.y;

      if (isSuicideDive) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const auraR = 26 + suicideProg * 18 + Math.sin(suicideAge * 26) * 4;
        const auraAlpha = (0.34 + suicideProg * 0.34).toFixed(2);
        const auraGrad = makeSafeRadialGradient(
          Math.round(drawX), Math.round(drawY), 2,
          Math.round(drawX), Math.round(drawY), auraR,
          [[0, `rgba(255, 240, 200, ${auraAlpha})`], [0.45, `rgba(255, 58, 92, ${auraAlpha})`], [1, 'rgba(180, 14, 46, 0)']]
        );
        if (auraGrad) {
          ctx.fillStyle = auraGrad;
          ctx.beginPath();
          ctx.arc(Math.round(drawX), Math.round(drawY), auraR, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if(e.glitch)renderErrorSpriteFringe(e.path,drawX,drawY,e.spec.size,e.scale,rotation,true);
      const suicideStrobe = isSuicideDive && Math.floor(suicideAge * (11 + suicideProg * 22)) % 2 === 0;
      const enemyFlash = e.hitFlash > 0 || suicideStrobe || (e.specialState === 'SUICIDE_ARM' && Math.floor(e.specialTimer * 16) % 2 === 0);
      if (e.tier === 14) {
        renderChronosClockworkShip(e, rotation, enemyFlash);
      } else {
        drawRotatedSprite(e.path, drawX, drawY, e.spec.size, e.scale, rotation, enemyFlash, null, e.phaseOffset || 0);
      }

      if (isSuicideDive) {
        // Volatile electrical/reactor discharge spikes flickering off the kamikaze hull
        ctx.save();
        ctx.strokeStyle = suicideStrobe ? '#fff4d6' : '#ff4d6d';
        ctx.lineWidth = 1.6;
        const stepPhase = Math.floor(suicideAge * 18);
        for (let sp = 0; sp < 4; sp++) {
          const sa = (sp * Math.PI) / 2 + stepPhase * 0.85;
          const r1 = 10 + ((stepPhase + sp) % 3) * 3;
          const r2 = r1 + 9 + suicideProg * 8;
          ctx.beginPath();
          ctx.moveTo(Math.round(drawX + Math.cos(sa) * r1), Math.round(drawY + Math.sin(sa) * r1));
          ctx.lineTo(Math.round(drawX + Math.cos(sa + 0.14) * r2), Math.round(drawY + Math.sin(sa + 0.14) * r2));
          ctx.stroke();
        }
        ctx.restore();
      }

      if (e.miniRailgun) renderEnemyMiniRailgun(e);
      if (e.tier === 13) renderTier13MinionAttackFx(e);
      if (e.tier === 14) renderTier14MinionAttackFx(e);
      if(e.glitch)renderErrorEnemyArtifacts(e,rotation);
      if (e.isTier8Phase2Raider && e.isWeakRaider) {
        ctx.save(); ctx.fillStyle='#ffe366'; ctx.font='bold 12px monospace'; ctx.textAlign='center';
        ctx.fillText('Lv1',Math.round(e.x),Math.round(e.y-32)); ctx.restore();
      }
      if (!e.entering && !e.retreating && !isSuicideDive && !e.isTier8Phase2Raider && e.tier !== 13 && e.tier !== 14 && e.fireCooldown < 0.32) {
        const muzzles = getRotatedEntityMuzzles(e.x, e.y, e.spec, e.scale, rotation);
        ctx.save();
        ctx.fillStyle = '#ffe366';
        for (const m of muzzles) {
          ctx.fillRect(m.x - 3, m.y - 3, 6, 6);
        }
        ctx.restore();
      }
      if (state.debugShowHitboxes) {
        drawDebugEntityBoundsAndMuzzles(e, false);
      }
    }

    // 9. Render Tier 08 Omnidirectional Dashers (Phase 1 cyan & Phase 3 awakened red kinematics)
    for (const d of state.dashers) {
      if (d.awakened) {
        renderAwakenedDasher(d);
      } else {
        // Native sprite faces UP (-PI/2), so rotating by d.angle + PI/2 points nose along velocity vector
        drawRotatedSprite(d.path, d.x, d.y, d.spec.size, d.scale, d.angle + Math.PI / 2, false, null, (d.angle || 0) * 3.1);
      }
      if (state.debugShowHitboxes && !(d.awakened && d.delayTimer > 0)) {
        ctx.strokeStyle = '#ff526b';
        ctx.beginPath();
        ctx.arc(Math.round(d.x), Math.round(d.y), d.radius, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // 9b. Render Tier 07 Phase 2 Green Silhouette Afterimages
    for (const af of state.afterimages) {
      const alpha = Math.max(0, Math.min(1, (af.timer / af.maxTimer) * 0.72));
      drawTintedSprite(af.path, af.x, af.y, af.size, af.scale, af.rotation ?? -Math.PI / 2, af.tintColor || '#39ff6a', alpha);
    }

    // 10. Render Active Boss (and Tier 06 4-wing missile pod status indicators)
    if (state.boss) {
      const b = state.boss;
      const hiddenOffscreen = (b.tier===12 && b.errorBlink?.phase==='SHIFT') || b.tier === 5 && ['OFFSCREEN', 'P2_WARN', 'P2_WAIT'].includes(b.dashState);
      if(b.kind==='CHAIN_BOSS') {
        renderChainBoss(b);
        for(const beam of state.lasers)if(['CHAIN_HEAD','CHAIN_CURRENT'].includes(beam.kind))renderLaserBeam(beam);
      }
      if (!hiddenOffscreen && b.kind!=='CHAIN_BOSS') {
        ctx.save();
        if (b.kind === 'FINAL_REVEALED' && b.entering) {
          ctx.globalAlpha = Math.max(0.25, 1.0 - b.revealTimer);
        }
        if(b.errorP3?.ending)ctx.globalAlpha=Math.max(0,1-b.errorP3.ending/1.4);
        if(b.glitch)renderErrorSpriteFringe(b.path,b.x,b.y,b.spec.size,b.scale,b.rotation ?? -Math.PI/2,b.tier===12);
        if (b.tier === 13 && b.tier13P3) {
          if (b.tier13P3.ending) {
            renderTier13BossObliteration(b);
          } else {
            const berserkSpec = SPRITE_SPECS['bosses/Tier_13/Boss_Berserk.png'] || b.spec;
            renderTier13BerserkAura(b);
            drawRotatedSprite(
              'bosses/Tier_13/Boss_Berserk.png',
              b.x,
              b.y,
              berserkSpec.size,
              b.scale,
              b.rotation ?? -Math.PI / 2,
              b.hitFlash > 0
            );
            renderTier13BossCoreGlare(b);
            renderTier13BerserkLightning(b);
          }
        } else if (b.tier === 14) {
          renderChronosClockworkShip(b, b.rotation ?? -Math.PI / 2, b.hitFlash > 0);
          if (b.tier14P3) renderTier14BossPhase3AuraFront(b);
        } else {
          drawRotatedSprite(
            b.path,
            b.x,
            b.y,
            b.spec.size,
            b.scale,
            b.rotation ?? -Math.PI / 2,
            b.hitFlash > 0,
            b.tier === 8 && b.tier8P3
              ? getTier8CrippledBossSprite()
              : (b.tier === 13 && isTier13WhiteHoleActive(b) ? getTier13WhiteHoleBossSprite() : null)
          );
          if (b.tier === 8 && b.tier8P3) renderTier8BossGlare(b);
          if (b.tier === 13) renderTier13BossCoreGlare(b);
        }
        if(b.tier===12)renderErrorEnemyArtifacts(b,b.rotation ?? -Math.PI/2);
        ctx.restore();
      }
      if (b.tier === 13 && b.gravityRailgun) {
        renderTier13GravityRailgun(b);
      }
      if (b.tier === 14) {
        renderTier14Swords(b);
      }
      if (b.tier === 15) {
        renderTier15BossFx(b);
      }

      if (b.tier===8 && b.phase2Active) {
        const bounds=getRotatedBounds(b.x,b.y,b.spec,false,b.scale);
        ctx.save();ctx.strokeStyle='#75cfff';ctx.lineWidth=2;
        ctx.strokeRect(bounds.left-6,bounds.top-6,bounds.width+12,bounds.height+12);
        ctx.fillStyle='#a6e5ff';ctx.font='bold 12px monospace';ctx.textAlign='center';
        ctx.fillText('SHIELD',Math.round(b.x),Math.round(bounds.top-14));ctx.restore();
      }

      // Tier 06 Wing Missile Load / Fire / Recharge visual cue on all 4 wing hardpoints
      if (b.kind === 'TIER_BOSS' && b.tier === 6 && !b.entering) {
        const wingMuzzles = getWorldMuzzles(b.x, b.y, b.spec, false, b.scale);
        const blinkHot = Math.floor(b.age * 16) % 2 === 0;
        ctx.save();
        for (let i = 0; i < 4; i++) {
          const wm = wingMuzzles[i];
          if (!wm) continue;
          const mx = Math.round(wm.x);
          const my = Math.round(wm.y);
          if (b.missileState === 'LOAD' || b.missileState === 'FIRE') {
            ctx.fillStyle = blinkHot ? 'rgba(255, 224, 102, 0.34)' : 'rgba(255, 96, 28, 0.28)';
            ctx.beginPath();
            ctx.arc(mx, my, 10, 0, Math.PI * 2);
            ctx.fill();
            // Miniature dark-outlined pixel warhead primed in hardpoint bay
            ctx.fillStyle = '#15121d';
            ctx.fillRect(mx - 8, my - 4, 15, 8);
            ctx.fillStyle = '#b5c1d6';
            ctx.fillRect(mx - 2, my - 3, 7, 6);
            ctx.fillStyle = '#ffd633';
            ctx.fillRect(mx - 4, my - 3, 2, 6);
            ctx.fillStyle = blinkHot ? '#fff2b2' : '#ff2a3c';
            ctx.fillRect(mx - 7, my - 2, 3, 4);
          } else if (b.missileState === 'RECHARGE') {
            ctx.fillStyle = 'rgba(34, 44, 68, 0.72)';
            ctx.fillRect(mx - 6, my - 3, 12, 6);
            ctx.fillStyle = 'rgba(130, 165, 210, 0.65)';
            ctx.fillRect(mx - 4, my - 1, 8, 2);
          }
        }
        ctx.restore();
      }

      if (state.debugShowHitboxes && !hiddenOffscreen) {
        drawDebugEntityBoundsAndMuzzles(b, false);
      }
    }

    // 11. Render Escort Fighters (Tier 04 destructible escorts & Final_Revealed invulnerable escorts)
    for (const esc of state.escorts) {
      const flash = esc.hitFlash > 0 || esc.shieldFlash > 0;
      drawRotatedSprite(esc.path, esc.x, esc.y, esc.spec.size, esc.scale, esc.rotation ?? -Math.PI / 2, flash, null, (esc.idx || 0) * 1.37);
      if (esc.invulnerable && esc.shieldFlash > 0) {
        ctx.save();
        ctx.strokeStyle = '#a8ec46';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(Math.round(esc.x), Math.round(esc.y), 22, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      if (state.debugShowHitboxes) {
        drawDebugEntityBoundsAndMuzzles(esc, false);
      }
    }

    // 12. Render Tier 06 Wing Missiles & Timed Explosions
    for (const ms of state.missiles) {
      renderMissile(ms);
    }
    for (const ex of state.explosions) {
      const ratio = Math.max(0, Math.min(1, ex.timer / Math.max(0.01, ex.maxTimer)));
      const u = 1 - ratio;
      const cx = Math.round(msRound(ex.x));
      const cy = Math.round(msRound(ex.y));
      const r = Math.max(8, ex.radius || 32);
      const isSuicide = ex.kind === 'SUICIDE';

      ctx.save();
      // 1. Soft fiery additive light bloom behind cel-shaded pixel blast
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const bloomR = r * (0.78 + u * 0.42);
      const bloomStops = ex.glitch
        ? [[0, `rgba(190, 255, 255, ${(ratio * 0.52).toFixed(2)})`], [0.5, `rgba(0, 230, 255, ${(ratio * 0.30).toFixed(2)})`], [1, 'rgba(0, 0, 0, 0)']]
        : (isSuicide
          ? [[0, `rgba(255, 236, 220, ${(ratio * 0.62).toFixed(2)})`], [0.45, `rgba(255, 54, 96, ${(ratio * 0.38).toFixed(2)})`], [1, 'rgba(0, 0, 0, 0)']]
          : [[0, `rgba(255, 238, 175, ${(ratio * 0.55).toFixed(2)})`], [0.48, `rgba(255, 120, 28, ${(ratio * 0.34).toFixed(2)})`], [1, 'rgba(0, 0, 0, 0)']]);
      const bloomGrad = makeSafeRadialGradient(cx, cy, 2, cx, cy, bloomR, bloomStops);
      if (bloomGrad) {
        ctx.fillStyle = bloomGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, bloomR, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 2. Snapping outer shockwave ring racing outward ahead of cauliflower cloud
      if (ratio > 0.25) {
        const ringAlpha = ((ratio - 0.25) / 0.75) * 0.68;
        const ringR = r * (0.45 + u * 0.85);
        ctx.strokeStyle = ex.glitch
          ? `rgba(0, 238, 255, ${ringAlpha.toFixed(2)})`
          : (isSuicide
            ? `rgba(255, 118, 152, ${ringAlpha.toFixed(2)})`
            : `rgba(255, 224, 128, ${ringAlpha.toFixed(2)})`);
        ctx.lineWidth = Math.max(1.2, 3.6 * ratio * ratio);
        ctx.beginPath();
        ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 3. Hero 10-frame cel-shaded pixel-art explosion spritesheet
      const sheetPath = isSuicide
        ? 'effects/Ordnance_V2/Suicide_Blast_Sheet.png'
        : 'effects/Ordnance_V2/Missile_Explosion_Sheet.png';
      const frameIdx = Math.min(9, Math.floor(u * 10));
      const drawSize = Math.round(r * 2.5);
      const drewSheet = drawOrdnanceSheetFrame(
        sheetPath, 96, 96, frameIdx, cx, cy, drawSize, drawSize, ex.rot || 0, ex.flip || 1, Math.min(1, ratio * 1.45)
      );

      if (!drewSheet) {
        // Headless/unloaded crisp fallback cluster
        ctx.fillStyle = isSuicide ? `rgba(255, 68, 96, ${(ratio * 0.75).toFixed(2)})` : `rgba(255, 148, 38, ${(ratio * 0.75).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(cx, cy, r * (0.5 + u * 0.4), 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Opening incandescent core punch on initial impact frames
      if (u < 0.20) {
        const coreFrac = 1 - u / 0.20;
        ctx.fillStyle = `rgba(255, 255, 240, ${(coreFrac * 0.90).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(4, r * 0.28 * coreFrac), 0, Math.PI * 2);
        ctx.fill();
      }

      if (ex.glitch) {
        for (let i = 0; i < 12; i++) {
          const angle = i * Math.PI / 6;
          const gr = r * (0.6 + 0.35 * errorNoise(i + Math.floor(state.errorFx.age * 12)));
          ctx.fillStyle = i % 2 ? '#00eeff' : '#ff55b5';
          ctx.fillRect(Math.round(cx + Math.cos(angle) * gr), Math.round(cy + Math.sin(angle) * gr), 7, 2);
        }
      }
      ctx.restore();
    }

    // 13. Render Chronos Rewind Anchor Ghost & Player
    renderChronoRewindGhost();
    if (state.player && !state.boss?.errorP3?.capture && !state.singularityDeath && !state.chronosExecution && !(state.acidExecution && state.acidExecution.elapsed >= 0.56)) {
      const p = state.player;
      if(p.skills.shield.remaining>0) {
        const bounds=getRotatedBounds(p.x,p.y,p.spec,true,p.scale);
        ctx.save();ctx.strokeStyle='#8dcaff';ctx.fillStyle='rgba(75,150,255,0.12)';ctx.lineWidth=3;
        ctx.beginPath();ctx.ellipse(p.x,p.y,bounds.width/2+12,bounds.height/2+12,0,0,Math.PI*2);ctx.fill();ctx.stroke();
        ctx.fillStyle='#c7e8ff';ctx.font='bold 12px monospace';ctx.textAlign='center';
        ctx.fillText(`${Math.ceil(p.skills.shield.remaining)}s`,p.x,p.y-bounds.height/2-20);ctx.restore();
      }
      if(p.electrocutionRemaining>0) {
        ctx.save();ctx.fillStyle=p.electrocutionColor==='Red'?'#ff9bad':'#9ed7ff';
        const phase=Math.floor(p.electrocutionRemaining*24);
        for(let i=0;i<8;i++) {
          const angle=i*Math.PI/4+phase*0.15;
          const x=Math.round(p.x+Math.cos(angle)*34),y=Math.round(p.y+Math.sin(angle)*30);
          ctx.fillRect(x,y,6,3);ctx.fillRect(x+3,y-4,3,6);ctx.fillRect(x+3,y-5,7,3);
        }
        ctx.restore();
      }
      const blinkSkip = p.invulnTimer > 0 && Math.floor(p.invulnTimer * 16) % 2 === 1;
      const pZoneMult = getChronoZonePlayerSpeedMult(p.x, p.y);
      if (pZoneMult !== 1) {
        ctx.save();
        ctx.strokeStyle = pZoneMult < 1 ? '#38f6ff' : '#ffd54a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(Math.round(p.x), Math.round(p.y), 28, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      if(p.corruptionRemaining>0) {renderErrorSpriteFringe(p.path,p.x,p.y,p.spec.size,p.scale,Math.PI/2,true);renderErrorEnemyArtifacts({...p,errorVariant:25,phaseOffset:0},Math.PI/2);}
      if (!blinkSkip) {
        drawRotatedSprite(p.path, p.x, p.y, p.spec.size, p.scale, Math.PI / 2, p.hitFlashTimer > 0, null, 0.5);
      }
      if (state.debugShowHitboxes) {
        drawDebugEntityBoundsAndMuzzles(p, true);
        ctx.strokeStyle = '#50e5ff';
        ctx.beginPath();
        ctx.arc(Math.round(p.x), Math.round(p.y), p.hitboxRadius, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    if (state.singularityDeath) {
      renderSingularityDeath();
    }
    renderAllyDrones();

    // 14. Render Enemy Bullets
    for (const eb of state.enemyBullets) {
      if (eb.gravityPullRadius > 0) {
        const cyc = ((eb.age || 0) * 1.8) % 1;
        const r = 10 + (1 - cyc) * (eb.gravityPullRadius * 0.38);
        ctx.save();
        ctx.strokeStyle = 'rgba(213, 0, 249, 0.16)';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        ctx.arc(Math.round(eb.x), Math.round(eb.y), eb.gravityPullRadius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = `rgba(255, 128, 252, ${(cyc * 0.45).toFixed(2)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(Math.round(eb.x), Math.round(eb.y), r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      if (eb.sheetPath) {
        const [sw, sh] = eb.sheetSize || [9, 9];
        const directional = eb.sheetPath.includes('Crescent') || eb.sheetPath.includes('Needle') || eb.sheetPath.includes('Arrow');
        const rot = directional
          ? eb.angle
          : (eb.spinAngle !== undefined ? eb.spinAngle : (eb.age || 0) * 3.8);
        if (eb.rewinding || eb.rewindFlash > 0) {
          const rf = eb.rewindFlash > 0 ? Math.min(1, eb.rewindFlash / 0.48) : 0.48;
          ctx.save();
          ctx.strokeStyle = `rgba(255, 56, 100, ${(0.55 + rf * 0.4).toFixed(2)})`;
          ctx.lineWidth = 1.6 + rf * 1.4;
          ctx.beginPath();
          ctx.arc(Math.round(eb.x), Math.round(eb.y), Math.max(sw, sh) * (1.35 + (1 - rf) * 0.65), 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        const drawn = drawSpriteSheetFrame(eb.sheetPath, Math.abs(eb.age || 0) * (eb.sheetFps || 12), sw, sh, eb.x, eb.y, eb.scale || CONFIG.BULLET_SCALE, rot);
        if (drawn) continue;
      }
      const rot = eb.shape === 'Needle' ? eb.angle : 0;
      const errorPath=eb.glitch?`bullets/Colors/${errorColorName(eb.x*0.013+eb.y*0.007)}/${eb.shape==='Needle'?'Needle':'Orb'}.png`:eb.path;
      if(eb.glitch)renderErrorSpriteFringe(errorPath,eb.x,eb.y,eb.size,eb.scale,rot,eb.errorPower>1);
      if(eb.errorPower>1) {
        ctx.save();ctx.globalAlpha=0.75;
        const r=eb.shape==='Needle'?14:9,tick=Math.floor(state.errorFx.age*15);
        for(let i=0;i<4;i++) {
          const n=errorNoise(i*17+tick+eb.x*0.01),sign=i%2?1:-1;
          ctx.fillStyle=i%2?'#00eeff':'#ff55b5';
          ctx.fillRect(Math.round(eb.x+sign*(r+3+n*8)),Math.round(eb.y+(i-1.5)*5),5+Math.floor(n*9),2);
        }
        ctx.restore();
      }
      drawRotatedSprite(errorPath, eb.x, eb.y, eb.size, eb.scale, rot, false);
    }

    if (state.acidBombs.length > 0) renderAcidBombs();
    if (state.acidDrums.length > 0) renderAcidDrums();
    if (state.acidSprays.length > 0) renderAcidSprays();
    if (state.acidExplosions.length > 0) renderAcidExplosions();

    // 15. Render Particles & Floating Announcements
    renderParticles();

    for (const ft of state.floatingTexts) {
      ctx.save();
      ctx.font = 'bold 16px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#030c21';
      ctx.fillText(ft.text, Math.round(ft.x) + 2, Math.round(ft.y) + 2);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, Math.round(ft.x), Math.round(ft.y));
      ctx.restore();
    }

    if (state.boss?.tier === 8 && state.boss.p2FlashTimer > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(195, 234, 255, ${0.16 * state.boss.p2FlashTimer / 0.18})`;
      ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
      ctx.restore();
    }
    if(state.boss?.electricFlashTimer>0) {
      ctx.save();ctx.fillStyle=`rgba(180,248,255,${0.22*state.boss.electricFlashTimer/0.20})`;
      ctx.fillRect(0,0,CONFIG.CANVAS_WIDTH,CONFIG.CANVAS_HEIGHT);ctx.restore();
    }
    if(state.player?.skills.laser.flashTimer>0) {
      ctx.save();ctx.fillStyle=`rgba(195,250,255,${0.12*state.player.skills.laser.flashTimer/0.14})`;
      ctx.fillRect(0,0,CONFIG.CANVAS_WIDTH,CONFIG.CANVAS_HEIGHT);ctx.restore();
    }
    renderErrorBossMechanics();
    renderEmpScreenEffect();
    renderErrorScreenEffect();
    if (state.chronoArrows.length > 0) renderChronoArrows();
    renderChronosScreenEffect();
    renderAcidGasOverlay();
    if (state.acidExecution) renderAcidExecution();
    ctx.restore(); // Camera vibration never moves health, timer, or boss bar.

    renderAcidExposureBorder();
    // 16. Render Pixel UI (Top-left Player HP, Top-center Timer, Top-center 64x32 Boss Health Bar)
    if (state.chronosExecution) {
      updatePlayerSkillUI();
      renderChronosExecution();
    } else {
      renderPixelUI();
      renderErrorCorruptionHUD();
      renderAcidExposureHUD();
      renderSupernovaWhiteout();
    }
  }

  function renderSupernovaWhiteout() {
    const p3 = state.boss?.tier13P3;
    if (p3?.ending) {
      const t = p3.endingElapsed;
      ctx.save();
      if (t < 0.72) {
        const u = t / 0.72;
        const pulse = (Math.sin(t * 36) + 1) / 2;
        ctx.fillStyle = `rgba(180, 252, 255, ${(0.14 + u * 0.28 + pulse * 0.1).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(p3.x, p3.y, 68 + u * 58, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = `rgba(255, 255, 255, ${(0.45 + u * 0.45).toFixed(2)})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(p3.x, p3.y, Math.max(14, 155 * (1 - u * 0.82)), 0, Math.PI * 2);
        ctx.stroke();
      } else {
        const blastProg = Math.min(1, (t - 0.72) / 0.85);
        const blastR = 48 + Math.pow(blastProg, 1.15) * 1450;
        const coreR = 45 + Math.pow(blastProg, 1.6) * 520;

        // Expanding blazing cyan-white supernova shockwave ring hitting the Boss first
        ctx.strokeStyle = `rgba(125, 249, 255, ${(Math.max(0.25, 1 - blastProg * 0.45) * 0.92).toFixed(2)})`;
        ctx.lineWidth = Math.max(6, 26 * (1 - blastProg * 0.55));
        ctx.beginPath();
        ctx.arc(p3.x, p3.y, blastR, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = `rgba(255, 255, 255, ${(Math.max(0.3, 1 - blastProg * 0.4) * 0.95).toFixed(2)})`;
        ctx.lineWidth = Math.max(3, 12 * (1 - blastProg * 0.5));
        ctx.beginPath();
        ctx.arc(p3.x, p3.y, blastR * 0.97, 0, Math.PI * 2);
        ctx.stroke();

        ctx.save();
        ctx.translate(p3.x, p3.y);
        ctx.rotate(t * 2.4);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
        const rayLen = 140 + blastProg * 950;
        const rayHalfW = 12 + blastProg * 68;
        for (let k = 0; k < 8; k++) {
          ctx.rotate(Math.PI / 4);
          ctx.beginPath();
          ctx.moveTo(-rayHalfW, 0);
          ctx.lineTo(0, -rayLen);
          ctx.lineTo(rayHalfW, 0);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();

        // Blinding cyan-white supernova core expansion
        ctx.fillStyle = 'rgba(160, 250, 255, 0.65)';
        ctx.beginPath();
        ctx.arc(p3.x, p3.y, coreR * 1.18, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
        ctx.beginPath();
        ctx.arc(p3.x, p3.y, coreR, 0, Math.PI * 2);
        ctx.fill();

        // Keep white glare mild until Boss vaporization completes (t=1.40s), then surge to solid whiteout!
        const whiteAlpha = t < 1.40
          ? blastProg * 0.35
          : Math.min(1, 0.35 + ((t - 1.40) / 0.45) * 0.65);
        ctx.fillStyle = `rgba(255, 255, 255, ${whiteAlpha.toFixed(3)})`;
        ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
      }
      ctx.restore();
      return;
    }

    if (state.supernovaWhiteout) {
      const sw = state.supernovaWhiteout;
      const alpha = sw.elapsed <= sw.hold
        ? 1
        : Math.max(0, 1 - (sw.elapsed - sw.hold) / Math.max(0.01, sw.fade));
      if (alpha > 0.005) {
        ctx.save();
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
        ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
        ctx.restore();
      }
    }
  }

  function renderFinalBossPresence(boss) {
    const sweep = boss.finalSweep;
    const charge = sweep && ['POSITION', 'WARNING'].includes(sweep.phase);
    const pulse = (Math.sin(boss.age * 5) + 1) / 2;
    ctx.save();
    // Pixel aura and orbiting energy motes establish the main body's presence without enlarging its hitbox.
    const bounds = getRotatedBounds(boss.x, boss.y, boss.spec, false, boss.scale);
    ctx.fillStyle = `rgba(150, 80, 255, ${0.045 + pulse * 0.035})`;
    ctx.fillRect(bounds.left - 18, bounds.top - 18, bounds.width + 36, bounds.height + 36);
    for (let i = 0; i < 12; i++) {
      const a = boss.age * 0.8 + i * Math.PI / 6;
      ctx.fillStyle = i % 2 ? '#b088ff' : '#d5ff57';
      const r = charge ? 110 - (1 - (sweep.warningTimer || 0) / 1.1) * 20 : 100;
      ctx.globalAlpha = 0.4 + pulse * 0.35;
      ctx.fillRect(Math.round(boss.x + Math.cos(a) * r), Math.round(boss.y + Math.sin(a) * 115), 4, 4);
    }
    ctx.globalAlpha = 1;
    if (charge) {
      const ports = getWorldMuzzles(boss.homeX, sweep.startY, boss.spec, false, boss.scale);
      const travel = sweep.endY - sweep.startY;
      const top = Math.min(...ports.map(m => Math.min(m.y, m.y + travel))) - 12;
      const bottom = Math.max(...ports.map(m => Math.max(m.y, m.y + travel))) + 12;
      const right = Math.max(...ports.map(m => m.x));
      // One solid translucent danger zone, matching the Tier 5 lane treatment.
      ctx.fillStyle = `rgba(255, 65, 90, ${0.12 + pulse * 0.055})`;
      ctx.fillRect(0, top, right, bottom - top);
      ctx.strokeStyle = '#ff526b'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, top); ctx.lineTo(right, top);
      ctx.moveTo(0, bottom); ctx.lineTo(right, bottom); ctx.stroke();
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = '#ffe366'; ctx.font = 'bold 22px monospace'; ctx.textAlign = 'center';
      ctx.fillText(sweep.endY > sweep.startY ? 'OVERDRIVE  ↓ ↓ ↓ ↓' : 'OVERDRIVE  ↑ ↑ ↑ ↑',
        CONFIG.CANVAS_WIDTH / 2, 112);
    }
    if (sweep?.phase === 'FIRING' && sweep.activeElapsed > 0 && sweep.activeElapsed < 0.24) {
      ctx.fillStyle = `rgba(205, 180, 255, ${0.16 * (1 - sweep.activeElapsed / 0.24)})`;
      ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
    }
    ctx.restore();
  }

  function msRound(v) {
    return Math.round(v);
  }

  function drawOrdnanceSheetFrame(relPath, fw, fh, frameIndex, cx, cy, dw, dh, rot = 0, flipX = 1, alpha = 1) {
    const info = getLoadedSheetInfo(relPath, fw, fh);
    if (!info) return false;
    const idx = ((Math.floor(frameIndex) % info.frameCount) + info.frameCount) % info.frameCount;
    const sx = info.vertical ? 0 : idx * fw;
    const sy = info.vertical ? idx * fh : 0;
    ctx.save();
    ctx.translate(Math.round(cx), Math.round(cy));
    if (rot !== 0) ctx.rotate(rot);
    if (flipX !== 1) ctx.scale(flipX, 1);
    if (alpha < 1) ctx.globalAlpha *= alpha;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(info.img, sx, sy, fw, fh, Math.round(-dw / 2), Math.round(-dh / 2), Math.round(dw), Math.round(dh));
    ctx.restore();
    return true;
  }

  function renderOrdnanceSmokeTrail(trail, mode = 'MISSILE') {
    if (!trail || !trail.length) return;
    const isSuicide = mode === 'SUICIDE';
    ctx.save();
    for (const pt of trail) {
      const u = Math.max(0, Math.min(1, pt.age / Math.max(0.01, pt.maxAge)));
      const alpha = (1 - u) * 0.85;
      if (alpha <= 0.02) continue;
      const sz = Math.max(2, Math.round(pt.size * (0.72 + u * 0.95)));
      const px = Math.round(pt.x - sz / 2);
      const py = Math.round(pt.y - sz / 2);
      if (u < 0.24) {
        ctx.fillStyle = isSuicide ? `rgba(255, 224, 150, ${alpha.toFixed(2)})` : `rgba(255, 236, 138, ${alpha.toFixed(2)})`;
      } else if (u < 0.52) {
        ctx.fillStyle = isSuicide ? `rgba(232, 38, 72, ${(alpha * 0.88).toFixed(2)})` : `rgba(255, 118, 28, ${(alpha * 0.85).toFixed(2)})`;
      } else if (u < 0.76) {
        ctx.fillStyle = isSuicide ? `rgba(116, 28, 58, ${(alpha * 0.72).toFixed(2)})` : `rgba(128, 66, 56, ${(alpha * 0.72).toFixed(2)})`;
      } else {
        ctx.fillStyle = `rgba(62, 48, 64, ${(alpha * 0.58).toFixed(2)})`;
      }
      ctx.fillRect(px, py, sz, sz);
      if (pt.spark && u < 0.65) {
        ctx.fillStyle = isSuicide ? '#ff94b8' : '#ffe478';
        ctx.fillRect(Math.round(pt.x + 1), Math.round(pt.y - 1), 2, 2);
      }
    }
    ctx.restore();
  }

  function renderTacticalBlastZone(cx, cy, radius, progress, opts = {}) {
    const rcx = Math.round(cx);
    const rcy = Math.round(cy);
    const p = Math.max(0, Math.min(1, progress));
    const dangerFlash = !!opts.dangerFlash;
    const blink = !!opts.blink;
    const reticlePhase = opts.reticlePhase || 0;

    ctx.save();
    // 1. Radial heat danger gradient wash inside exact blast radius
    const centerAlpha = dangerFlash ? (blink ? 0.34 : 0.24) : (0.10 + p * 0.14);
    const edgeAlpha = dangerFlash ? 0.22 : (0.10 + p * 0.08);
    const zoneGrad = makeSafeRadialGradient(
      rcx, rcy, 2, rcx, rcy, radius,
      [
        [0, `rgba(255, 86, 54, ${centerAlpha.toFixed(2)})`],
        [0.68, `rgba(255, 52, 92, ${(centerAlpha * 0.72).toFixed(2)})`],
        [1, `rgba(255, 42, 82, ${edgeAlpha.toFixed(2)})`]
      ]
    );
    ctx.fillStyle = zoneGrad || `rgba(255, 65, 95, ${centerAlpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(rcx, rcy, radius, 0, Math.PI * 2);
    ctx.fill();

    // 2. Crisp perimeter danger boundary + optional rotating outer segmented ticks
    if (opts.dashOuter) ctx.setLineDash([7, 5]);
    ctx.strokeStyle = dangerFlash
      ? (blink ? '#ffe67a' : 'rgba(255, 78, 108, 0.96)')
      : 'rgba(255, 138, 62, 0.74)';
    ctx.lineWidth = dangerFlash ? 2.6 : 1.8;
    ctx.beginPath();
    ctx.arc(rcx, rcy, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    if (opts.showArcs || dangerFlash) {
      const arcSpin = reticlePhase * 0.12;
      ctx.strokeStyle = blink ? 'rgba(255, 240, 150, 0.92)' : 'rgba(255, 178, 68, 0.75)';
      ctx.lineWidth = 2.0;
      for (let q = 0; q < 4; q++) {
        const a0 = arcSpin + q * (Math.PI / 2) - 0.18;
        ctx.beginPath();
        ctx.arc(rcx, rcy, radius + 3, a0, a0 + 0.36);
        ctx.stroke();
      }
    }

    // 3. Inner expanding countdown wave showing exact detonation moment
    ctx.strokeStyle = dangerFlash
      ? 'rgba(255, 238, 138, 0.78)'
      : 'rgba(255, 210, 96, 0.56)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(rcx, rcy, Math.max(5, radius * p), 0, Math.PI * 2);
    ctx.stroke();

    // 4. Pixel-art animated military lock-on crosshair at blast center
    const retSize = Math.round(Math.min(72, Math.max(38, radius * 0.58)));
    if (!drawOrdnanceSheetFrame(
      'effects/Ordnance_V2/Ordnance_Reticle_Sheet.png',
      64, 64, reticlePhase, rcx, rcy, retSize, retSize, 0, 1, dangerFlash ? 0.96 : 0.78
    )) {
      ctx.strokeStyle = dangerFlash ? '#ffe366' : 'rgba(255, 160, 72, 0.8)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(rcx - 8, rcy); ctx.lineTo(rcx + 8, rcy);
      ctx.moveTo(rcx, rcy - 8); ctx.lineTo(rcx, rcy + 8);
      ctx.stroke();
    }
    ctx.restore();
  }

  /**
   * Renders a 3-stage laser using Origin (8x32), tiled/extended Body (8x32), and unstretched Tip (12x32)
   * aligned at centerY = 16 native pixels, stretching from muzzle (ox, oy) to the viewport edge.
   * Supports per-beam widthMultiplier (2x on Tier 07 -> 16px / 32px / 48px stage thickness).
   */
  function renderEnemySpecialWarning(e) {
    if (e.retreating) return;
    const s = e.specialState;
    if (s === 'FLYBY_WARN' || s === 'DASH_WARN') {
      const distance = s === 'DASH_WARN' ? e.specialDuration * 540 : 2300;
      const x = e.warningX, y = e.warningY;
      ctx.save();
      ctx.strokeStyle = s === 'FLYBY_WARN' ? '#43d8fa' : '#ff7899';
      ctx.globalAlpha = 0.45 + Math.sin(e.specialTimer * 18) * 0.2;
      ctx.lineWidth = 2; ctx.setLineDash([9, 7]);
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(e.specialAngle) * distance, y + Math.sin(e.specialAngle) * distance);
      ctx.stroke(); ctx.restore();
    } else if (s === 'SUICIDE_ARM' || s === 'SUICIDE_APPROACH') {
      const arming = s === 'SUICIDE_ARM';
      const tx = arming ? e.x : e.targetX;
      const ty = arming ? e.y : e.targetY;
      const suicideAge = e.suicideAge || 0;
      const startDist = Math.max(1, e.suicideStartDist || 320);
      const remDist = Math.hypot(tx - e.x, ty - e.y);
      const progress = arming ? 0.92 : Math.max(0, Math.min(1, 1 - remDist / startDist));

      if (!arming && remDist > 18) {
        // Dashed kamikaze dive corridor + animated directional chevrons pointing into target lock
        const dx = tx - e.x;
        const dy = ty - e.y;
        const ang = Math.atan2(dy, dx);
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 86, 118, 0.56)';
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.moveTo(Math.round(e.x), Math.round(e.y));
        ctx.lineTo(Math.round(tx), Math.round(ty));
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.strokeStyle = 'rgba(255, 224, 130, 0.86)';
        ctx.lineWidth = 2;
        for (let k = 0; k < 3; k++) {
          const u = (suicideAge * 2.4 + k / 3) % 1;
          const px = e.x + dx * u;
          const py = e.y + dy * u;
          ctx.save();
          ctx.translate(Math.round(px), Math.round(py));
          ctx.rotate(ang);
          ctx.beginPath();
          ctx.moveTo(-6, -5);
          ctx.lineTo(3, 0);
          ctx.lineTo(-6, 5);
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
      }

      renderTacticalBlastZone(tx, ty, e.blastRadius, progress, {
        reticlePhase: suicideAge * 15,
        dangerFlash: arming || progress > 0.68,
        blink: Math.floor(suicideAge * 20) % 2 === 0,
        showArcs: true
      });
      if (arming) {
        ctx.save();
        ctx.fillStyle = '#fff0dc'; ctx.font = 'bold 16px monospace';
        ctx.fillText(Math.max(0, e.specialTimer).toFixed(1), tx - 14, ty - e.blastRadius - 8);
        ctx.restore();
      }
    }
  }

  const handLaserModelCache=new Map();
  function renderHandLaserModel(beam) {
    const length=Math.round(Math.hypot(beam.b.x-beam.a.x,beam.b.y-beam.a.y)),stage=beam.stage||3;
    const color=Math.floor(beam.time*9)%2?'Pink':'Cyan',key=`${color}:${stage}:${length}`;
    let image=handLaserModelCache.get(key);
    if(!image) {
      const original=getLaserStrip(color,stage,length,2);if(!original)return;
      image=document.createElement('canvas');image.width=length;image.height=32;
      const c=image.getContext('2d');c.imageSmoothingEnabled=false;
      c.save();c.translate(length,0);c.scale(-1,1);c.drawImage(original,0,0,length,32);c.restore();
      const mask=c.createLinearGradient(0,0,length,0);
      if(mask?.addColorStop) {
        mask.addColorStop(0,'rgba(255,255,255,1)');mask.addColorStop(0.84,'rgba(255,255,255,1)');mask.addColorStop(1,'rgba(255,255,255,0)');
        c.globalCompositeOperation='destination-in';c.fillStyle=mask;c.fillRect(0,0,length,32);c.globalCompositeOperation='source-over';
      }
      handLaserModelCache.set(key,image);if(handLaserModelCache.size>12)handLaserModelCache.delete(handLaserModelCache.keys().next().value);
    }
    const halfSpan=Math.round(48*((beam.halfWidth||18)/18));
    ctx.save();ctx.translate(beam.a.x,beam.a.y);ctx.rotate(beam.angle);if(Math.cos(beam.angle)<0)ctx.scale(1,-1);
    ctx.imageSmoothingEnabled=false;ctx.globalAlpha=stage<3?0.65:1;
    ctx.drawImage(image,0,-halfSpan,length,halfSpan*2);ctx.restore();
  }

  const laserStripCache = new Map();
  function getLaserStrip(color, stage, length, scale) {
    const width = Math.max(1, Math.ceil(length));
    const capWidth = Math.min(width, Math.max(1, Math.round(9 * scale)));
    const key = `${color}:${stage}:${width}:${capWidth}`;
    if (laserStripCache.has(key)) {
      const value = laserStripCache.get(key);
      laserStripCache.delete(key); laserStripCache.set(key, value);
      return value;
    }
    const body = assets.images.get(`lasers/${color}/Laser_${color}_Stage_0${stage}_Body.png`);
    const tip = assets.images.get(`lasers/${color}/Laser_${color}_Stage_0${stage}_Tip.png`);
    if (!body || !tip) return null;
    const strip = document.createElement('canvas'); strip.width = width; strip.height = 32;
    const stripCtx = strip.getContext('2d'); stripCtx.imageSmoothingEnabled = false;
    const join = width - capWidth;
    // Body and cap share the same native pixel rows. 1px overlap removes rotated/fractional seams.
    stripCtx.drawImage(body, 0, 0, Math.min(width, join + 1), 32);
    stripCtx.drawImage(tip, 0, 0, 9, 32, join, 0, capWidth, 32);
    laserStripCache.set(key, strip);
    if (laserStripCache.size > 48) laserStripCache.delete(laserStripCache.keys().next().value);
    return strip;
  }

  function getChainCurrentPoints(length,elapsed) {
    const points=[{x:0,y:0}],phase=Math.floor(elapsed*18);
    for(let x=12;x<length;x+=12) {
      const jitter=Math.sin(x*0.117+phase*2.1)+Math.sin(x*0.043-phase*1.7);
      points.push({x,y:Math.round(jitter)});
    }
    points.push({x:length,y:0});return points;
  }

  function renderParticles() {
    for (const pt of state.particles) {
      const maxL = pt.maxLife || Math.max(0.25, pt.life);
      const frac = Math.max(0, Math.min(1, pt.life / maxL));
      const u = 1 - frac;
      const rgb = hexToRgbTriplet(pt.color);
      const cx = Math.round(pt.x);
      const cy = Math.round(pt.y);

      if (pt.kind === 'PUFF') {
        const curSz = (pt.startSize || 8) + ((pt.endSize || 24) - (pt.startSize || 8)) * (1 - Math.pow(frac, 1.5));
        const pAlpha = frac * 0.62;
        ctx.save();
        if (rgb) {
          const puffGrad = makeSafeRadialGradient(cx, cy, curSz * 0.08, cx, cy, curSz, [
            [0, `rgba(255, 255, 240, ${(pAlpha * 0.65).toFixed(2)})`],
            [0.42, `rgba(${rgb}, ${(pAlpha * 0.78).toFixed(2)})`],
            [1, `rgba(${rgb}, 0)`]
          ]);
          ctx.fillStyle = puffGrad || `rgba(${rgb}, ${(pAlpha * 0.5).toFixed(2)})`;
        } else {
          ctx.globalAlpha = pAlpha;
          ctx.fillStyle = pt.color;
        }
        ctx.beginPath();
        ctx.arc(cx, cy, curSz, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (pt.kind === 'RING') {
        const r = (pt.startR || 5) + ((pt.endR || 32) - (pt.startR || 5)) * (1 - Math.pow(frac, 1.8));
        ctx.save();
        ctx.strokeStyle = rgb ? `rgba(${rgb}, ${(frac * 0.90).toFixed(2)})` : pt.color;
        if (!rgb) ctx.globalAlpha = frac * 0.90;
        ctx.lineWidth = Math.max(1, (pt.lineWidth || 2.4) * frac);
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = `rgba(255, 255, 255, ${(frac * 0.55).toFixed(2)})`;
        ctx.lineWidth = Math.max(0.8, 1.4 * frac);
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(2, r * 0.86), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (pt.kind === 'FLASH') {
        const r = (pt.radius || 16) * (0.55 + u * 0.72);
        ctx.save();
        if (rgb) {
          const flGrad = makeSafeRadialGradient(cx, cy, 1, cx, cy, r, [
            [0, `rgba(255, 255, 255, ${Math.min(1, frac * 1.15).toFixed(2)})`],
            [0.38, `rgba(${rgb}, ${(frac * 0.72).toFixed(2)})`],
            [1, `rgba(${rgb}, 0)`]
          ]);
          ctx.fillStyle = flGrad || `rgba(255, 255, 255, ${frac.toFixed(2)})`;
        } else {
          ctx.globalAlpha = frac;
          ctx.fillStyle = '#ffffff';
        }
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
        if (pt.starburst) {
          ctx.strokeStyle = `rgba(255, 255, 255, ${(frac * 0.90).toFixed(2)})`;
          ctx.lineWidth = Math.max(1.2, 2.8 * frac);
          const span = r * 1.35;
          ctx.beginPath();
          ctx.moveTo(cx - span, cy);
          ctx.lineTo(cx + span, cy);
          ctx.moveTo(cx, cy - span);
          ctx.lineTo(cx, cy + span);
          ctx.stroke();
        }
        ctx.restore();
      } else if (pt.kind === 'SPARK') {
        const ang = Math.atan2(pt.vy || 0, pt.vx || 1);
        const len = Math.max(3, (pt.len || 10) * (0.45 + 0.55 * frac));
        const th = Math.max(1, (pt.thick || 2.0) * (0.5 + 0.5 * frac));
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ang);
        ctx.globalAlpha = Math.max(0.05, Math.min(1, frac * 1.15));
        ctx.fillStyle = pt.color;
        ctx.fillRect(-len * 0.8, -th * 0.5, len, th);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-len * 0.25, -Math.max(0.75, th * 0.25), len * 0.55, Math.max(1.2, th * 0.5));
        ctx.restore();
      } else {
        const curSz = Math.max(1.4, (pt.size || 3) * (0.40 + 0.60 * frac));
        ctx.save();
        ctx.globalAlpha = Math.max(0.05, Math.min(1, frac * 1.1));
        if (rgb) {
          ctx.fillStyle = `rgba(${rgb}, 0.35)`;
          ctx.beginPath();
          ctx.arc(cx, cy, curSz * 1.15, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = pt.color;
        ctx.fillRect(Math.round(pt.x - curSz * 0.5), Math.round(pt.y - curSz * 0.5), curSz, curSz);
        ctx.restore();
      }
    }
  }

  const LASER_V2_PALETTES = {
    Cyan:   { rgb: '0, 238, 255',   deepRgb: '12, 88, 128',  glow: 'rgba(0, 238, 255, 0.32)',   mid: '#38e8ff', hot: '#b8fcff', spark: '#78f4ff' },
    Blue:   { rgb: '36, 104, 255',  deepRgb: '14, 42, 132',  glow: 'rgba(36, 104, 255, 0.32)',  mid: '#3c8dff', hot: '#b4d8ff', spark: '#72b8ff' },
    Red:    { rgb: '255, 40, 56',   deepRgb: '132, 16, 32',  glow: 'rgba(255, 40, 56, 0.32)',   mid: '#ff3652', hot: '#ffc2cc', spark: '#ff7086' },
    Orange: { rgb: '255, 136, 17',  deepRgb: '138, 52, 8',   glow: 'rgba(255, 136, 17, 0.32)',  mid: '#ff7c24', hot: '#ffd7b0', spark: '#ffa44a' },
    Yellow: { rgb: '255, 234, 24',  deepRgb: '140, 112, 10', glow: 'rgba(255, 234, 24, 0.32)',  mid: '#ffd828', hot: '#fff6b0', spark: '#ffec66' },
    Lime:   { rgb: '136, 245, 34',  deepRgb: '48, 122, 16',  glow: 'rgba(136, 245, 34, 0.32)',  mid: '#78ff2e', hot: '#e0ffb0', spark: '#a8ff62' },
    Violet: { rgb: '170, 51, 255',  deepRgb: '82, 18, 146',  glow: 'rgba(170, 51, 255, 0.32)',  mid: '#bc52ff', hot: '#ecc7ff', spark: '#d68cff' },
    Pink:   { rgb: '255, 85, 184',  deepRgb: '138, 24, 92',  glow: 'rgba(255, 85, 184, 0.32)',  mid: '#ff52be', hot: '#ffc7eb', spark: '#ff88d4' }
  };

  function getLaserV2Color(color) {
    return LASER_COLORS.includes(color) ? color : 'Cyan';
  }

  function renderChainCurrent(beam) {
    const length=beam.length??computeRayDistanceToScreenEdge(beam.ox,beam.oy,beam.angle),isHead=beam.kind==='CHAIN_HEAD';
    const elapsed=beam.elapsed??0;
    ctx.save();ctx.translate(beam.ox,beam.oy);ctx.rotate(beam.angle);
    if(beam.stage<3) {
      const progress=Math.min(1,elapsed/Math.max(0.01,(beam.stage1Time||0.5)+(beam.stage2Time||0.25))),half=isHead?10:7;
      ctx.fillStyle=`rgba(255,60,90,${0.12+progress*0.18})`;ctx.fillRect(0,-half,length,half*2);
      ctx.strokeStyle='#ff6e82';ctx.lineWidth=1.4;ctx.strokeRect(0,-half,length,half*2);
      ctx.fillStyle='#ffe2e8';ctx.fillRect(0,-0.8,length,1.6);
      if (!drawAcidLocalSheetFrame('effects/Lasers_V2/Charge_Red_Sheet.png', 40, 40, elapsed * 16, 0, 0, isHead ? 54 : 42, isHead ? 54 : 42, 0.5)) {
        ctx.strokeStyle='#ff5268';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,22-14*progress,0,Math.PI*2);ctx.stroke();
      }
    } else {
      if (isHead && getLoadedSheetInfo('effects/Lasers_V2/Beam_Red_Sheet.png', 128, 48)) {
        drawAcidScrollingStrip('effects/Lasers_V2/Beam_Red_Sheet.png', 128, 48, elapsed * 18, length, 13, 13, length, 640, elapsed);
      }
      const points=isHead?[{x:0,y:0},{x:length,y:0}]:getChainCurrentPoints(length,elapsed);
      const stroke=(color,width)=>{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(0,0);for(let i=1;i<points.length;i++)ctx.lineTo(points[i].x,points[i].y);ctx.stroke();};
      stroke('rgba(255,50,70,0.26)',isHead?18:9);stroke('#ff465c',isHead?8:3.5);stroke('#ffffff',isHead?3:1.4);
      if (isHead) {
        drawAcidLocalSheetFrame('effects/Lasers_V2/Muzzle_Red_Sheet.png', 48, 48, elapsed * 18, 0, 0, 60, 60, 0.30);
      }
    }
    ctx.fillStyle='#fff0f3';ctx.fillRect(-2,-2,4,4);ctx.restore();
  }

  function renderLaserBeam(beam) {
    if(beam.glitch) {renderErrorLaser(beam);return;}
    if(['CHAIN_CURRENT','CHAIN_HEAD'].includes(beam.kind)){renderChainCurrent(beam);return;}
    if(['ELECTRIC_ENEMY','ELECTRIC_BOSS','EMP_CURRENT','CHAIN_CURRENT'].includes(beam.kind)) {
      const elapsed=beam.elapsed??0;
      const elColor=beam.kind==='CHAIN_CURRENT'?'Red':(beam.kind==='EMP_CURRENT'?'Violet':'Cyan');
      const elPal=LASER_V2_PALETTES[elColor]||LASER_V2_PALETTES.Cyan;
      ctx.save();ctx.imageSmoothingEnabled=false;
      if(beam.stage<3) {
        const progress=Math.min(1,elapsed/Math.max(0.01,(beam.stage1Time||0.5)+(beam.stage2Time||0.25)));
        if(['ELECTRIC_BOSS','ELECTRIC_ENEMY','EMP_CURRENT','CHAIN_CURRENT'].includes(beam.kind)) {
          // Telegraph the exact live ray from the moving muzzle; no damage during charge.
          const length=beam.length ?? computeRayDistanceToScreenEdge(beam.ox,beam.oy,beam.angle);
          const half=getLaserStageThicknessPx(beam,3)/2;
          const warningHalf=beam.kind==='CHAIN_CURRENT'?7:half;
          ctx.save();ctx.translate(beam.ox,beam.oy);ctx.rotate(beam.angle);
          ctx.fillStyle=elPal.glow;
          ctx.fillRect(0,-warningHalf,length,warningHalf*2);
          ctx.strokeStyle=elPal.spark;ctx.lineWidth=1.4;
          ctx.strokeRect(0,-warningHalf,length,warningHalf*2);
          const chevStep=88,chevOff=(elapsed*(beam.stage===2?480:260))%chevStep;
          ctx.strokeStyle=beam.stage===2?'#ffffff':elPal.hot;ctx.lineWidth=1.6;
          for(let d=chevOff;d<length;d+=chevStep){
            const ch=warningHalf*0.65;
            ctx.beginPath();ctx.moveTo(d-7,-ch);ctx.lineTo(d+8,0);ctx.lineTo(d-7,ch);ctx.stroke();
          }
          ctx.strokeStyle=beam.stage===2?'#ffffff':elPal.hot;ctx.lineWidth=1.6;
          ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(length,0);ctx.stroke();
          ctx.restore();
        }
        const chSize=beam.kind==='CHAIN_CURRENT'?56:(beam.empLarge?72:52);
        if(!drawAcidLocalSheetFrame(`effects/Lasers_V2/Charge_${elColor}_Sheet.png`,40,40,elapsed*18,beam.ox,beam.oy,chSize,chSize,0.5)) {
          ctx.strokeStyle=elPal.mid;ctx.lineWidth=2;ctx.beginPath();
          ctx.arc(beam.ox,beam.oy,(beam.kind==='CHAIN_CURRENT'?22:16)-(beam.kind==='CHAIN_CURRENT'?14:10)*progress,0,Math.PI*2);ctx.stroke();
          ctx.fillStyle='#d1ffff';ctx.fillRect(beam.ox-2,beam.oy-2,4,4);
        }
      } else {
        const red=beam.kind==='CHAIN_CURRENT';
        const sheet=assets.images.get(red?'effects/Electric_Laser/Electric_Laser_Red_Spritesheet.png':'effects/Electric_Laser/Electric_Laser_Spritesheet.png');
        const length=beam.length ?? computeRayDistanceToScreenEdge(beam.ox,beam.oy,beam.angle);
        ctx.translate(beam.ox,beam.oy);ctx.rotate(beam.angle);
        const height=red?10:beam.kind==='EMP_CURRENT'?(beam.empLarge?56:20):46;
        if(beam.kind==='EMP_CURRENT') ctx.filter='hue-rotate(95deg)';
        if(sheet) ctx.drawImage(sheet,0,Math.floor(elapsed*12.5)%7*(red?165:152),red?1362:1254,red?165:152,0,-height/2,length,height);
        ctx.filter='none';
        const mzSize=Math.max(44,height*1.45);
        drawAcidLocalSheetFrame(`effects/Lasers_V2/Muzzle_${elColor}_Sheet.png`,48,48,elapsed*20,0,0,mzSize,mzSize,0.32);
      }
      ctx.restore();return;
    }
    const st = beam.stage;
    const color = beam.color;
    const v2Color = getLaserV2Color(color);
    const pal = LASER_V2_PALETTES[v2Color] || LASER_V2_PALETTES.Cyan;
    const scale = beam.scale || CONFIG.LASER_SCALE;
    const widthMult = beam.widthMultiplier || 1;
    const totalLen = beam.length ?? computeRayDistanceToScreenEdge(beam.ox, beam.oy, beam.angle);
    const wallDist = computeRayDistanceToScreenEdge(beam.ox, beam.oy, beam.angle);
    const beamElapsed = beam.elapsed ?? 0.5;
    const v2BeamInfo = getLoadedSheetInfo(`effects/Lasers_V2/Beam_${v2Color}_Sheet.png`, 128, 48);

    const strip = getLaserStrip(color, st, totalLen, scale);
    const canvasH = 32 * scale * widthMult;
    const halfH = 16 * scale * widthMult;

    ctx.save();
    ctx.translate(Math.round(beam.ox), Math.round(beam.oy));
    ctx.rotate(beam.angle);
    // Keep vertical pixel row shading right-side-up when shooting left
    if (Math.cos(beam.angle) < 0) {
      ctx.scale(1, -1);
    }

    // Subtle aim pulse during Stage 1/2 charge warnings
    if (st < 3) {
      ctx.globalAlpha = st === 1 ? 0.88 : 0.96;
    }

    if (strip) {
      ctx.save();
      ctx.translate(totalLen, 0);
      ctx.scale(-1, 1);
      if (v2BeamInfo) ctx.globalAlpha *= 0.02;
      ctx.drawImage(strip, 0, -halfH, totalLen, canvasH);
      ctx.restore();
    } else if (!v2BeamInfo) {
      const thick = getLaserStageThicknessPx(beam, st);
      ctx.fillStyle = pal.mid;
      ctx.fillRect(0, -thick / 2, totalLen, thick);
    }

    if (st < 3) {
      const activeHalf = getLaserStageThicknessPx(beam, 3) / 2;
      const chargeDur = Math.max(0.05, (beam.stage1Time || 0.72) + (beam.stage2Time || 0.36));
      const frac = Math.min(1, beamElapsed / chargeDur);
      const pulse = 0.5 + 0.5 * Math.sin(beamElapsed * (st === 2 ? 32 : 16));
      const railHalf = activeHalf * (st === 1 ? (1.35 - frac * 0.35) : (0.98 - (1 - frac) * 0.06));
      const corrA = st === 2 ? (0.34 + pulse * 0.22) : (0.18 + frac * 0.14);

      // 1. Smooth feathered vertical warning corridor (no hard box border)
      const corrGrad = makeSafeLinearGradient(0, -activeHalf * 1.15, 0, activeHalf * 1.15, [
        [0, `rgba(${pal.rgb}, 0)`],
        [0.24, `rgba(${pal.rgb}, ${(corrA * 0.45).toFixed(2)})`],
        [0.5, `rgba(${pal.rgb}, ${corrA.toFixed(2)})`],
        [0.76, `rgba(${pal.rgb}, ${(corrA * 0.45).toFixed(2)})`],
        [1, `rgba(${pal.rgb}, 0)`]
      ]);
      ctx.fillStyle = corrGrad || pal.glow;
      ctx.fillRect(0, -activeHalf * 1.15, totalLen, activeHalf * 2.3);

      // 2. Converging lock-on outer rails pinching smoothly toward beam axis
      ctx.strokeStyle = st === 2 ? `rgba(255, 255, 255, ${(0.55 + pulse * 0.32).toFixed(2)})` : `rgba(${pal.rgb}, ${(0.48 + frac * 0.34).toFixed(2)})`;
      ctx.lineWidth = st === 2 ? 1.8 : 1.3;
      ctx.beginPath();
      ctx.moveTo(0, -railHalf);
      ctx.lineTo(totalLen, -railHalf);
      ctx.moveTo(0, railHalf);
      ctx.lineTo(totalLen, railHalf);
      ctx.stroke();

      // 3. Pulsing white-hot center sightline hair-beam & flowing tapered energy capsules
      ctx.strokeStyle = st === 2 ? '#ffffff' : pal.hot;
      ctx.lineWidth = st === 2 ? (2.2 + pulse * 1.0) : (1.2 + frac * 0.7);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(totalLen, 0);
      ctx.stroke();

      const capStep = 104;
      const capOff = (beamElapsed * (st === 2 ? 620 : 340)) % capStep;
      for (let d = capOff; d < totalLen - 12; d += capStep) {
        const capLen = st === 2 ? 24 : 16;
        const capRad = Math.max(1.6, activeHalf * (st === 2 ? 0.24 : 0.16));
        ctx.fillStyle = st === 2 ? 'rgba(255, 255, 255, 0.88)' : `rgba(${pal.rgb}, 0.72)`;
        ctx.beginPath();
        ctx.ellipse(Math.round(d), 0, capLen * 0.5, capRad, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Radial charge bloom + shrinking outer lock-on ring + Charge spritesheet + 4-point star flare
      const chargeR = Math.max(24, Math.min(54, activeHalf * 2.4));
      const cBloom = makeSafeRadialGradient(0, 0, 2, 0, 0, chargeR, [
        [0, 'rgba(255, 255, 255, 0.92)'],
        [0.36, `rgba(${pal.rgb}, ${(0.64 + pulse * 0.20).toFixed(2)})`],
        [1, `rgba(${pal.deepRgb}, 0)`]
      ]);
      ctx.fillStyle = cBloom || pal.glow;
      ctx.beginPath();
      ctx.arc(0, 0, chargeR, 0, Math.PI * 2);
      ctx.fill();

      const chSize = Math.max(54, Math.min(96, activeHalf * 4.2));
      drawAcidLocalSheetFrame(`effects/Lasers_V2/Charge_${v2Color}_Sheet.png`, 40, 40, beamElapsed * 18, 0, 0, chSize, chSize, 0.5, true);

      const lockR = Math.max(7, (1 - frac) * 28 + 7);
      ctx.strokeStyle = st === 2 ? '#ffffff' : pal.hot;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, lockR, 0, Math.PI * 2);
      ctx.stroke();

      const starSpan = 14 + frac * 14 + pulse * 5;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(0, 0, starSpan, 2.0, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(0, 0, 2.0, starSpan, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (v2BeamInfo || beam.kind === 'PLAYER_SKILL') {
      const stage3Elapsed = Math.max(0, beamElapsed - (beam.stage1Time || 0) - (beam.stage2Time || 0));
      const extend = Math.min(1, stage3Elapsed / 0.08);
      const visLen = totalLen * (1 - Math.pow(1 - extend, 3));
      const stageTimer = beam.stageTimer ?? 1.0;
      const tailFade = stageTimer < 0.16 ? Math.max(0.18, stageTimer / 0.16) : 1;
      const ignition = Math.max(0, 1 - stage3Elapsed / 0.14);
      const pulse = 0.5 + 0.5 * Math.sin(stage3Elapsed * 26);
      const activeHalf = getLaserStageThicknessPx(beam, 3) / 2;
      const beamHalf = Math.max(8, activeHalf) * tailFade * (1.16 + ignition * 0.24);

      ctx.save();
      ctx.globalAlpha = tailFade;

      // 1. Volumetric vertical plasma bloom gradient (smooth zero-to-zero feather)
      const bloomHalf = beamHalf * 2.2;
      const bloomGrad = makeSafeLinearGradient(0, -bloomHalf, 0, bloomHalf, [
        [0, `rgba(${pal.deepRgb}, 0)`],
        [0.24, `rgba(${pal.deepRgb}, 0.28)`],
        [0.40, `rgba(${pal.rgb}, 0.62)`],
        [0.50, 'rgba(255, 255, 255, 0.90)'],
        [0.60, `rgba(${pal.rgb}, 0.62)`],
        [0.76, `rgba(${pal.deepRgb}, 0.28)`],
        [1, `rgba(${pal.deepRgb}, 0)`]
      ]);
      ctx.fillStyle = bloomGrad || pal.glow;
      ctx.fillRect(0, -bloomHalf, visLen, bloomHalf * 2);

      // 2. Smooth scrolling 6-frame Lasers_V2 plasma beam spritesheet
      const beamDrawn = drawAcidScrollingStrip(
        `effects/Lasers_V2/Beam_${v2Color}_Sheet.png`,
        128,
        48,
        stage3Elapsed * 18,
        visLen,
        beamHalf * 1.24,
        beamHalf * 1.24,
        Math.max(1, wallDist),
        780,
        stage3Elapsed,
        1,
        true
      );
      if (!beamDrawn) {
        ctx.fillStyle = pal.mid;
        ctx.fillRect(0, -beamHalf, visLen, beamHalf * 2);
        ctx.fillStyle = pal.hot;
        ctx.fillRect(0, -beamHalf * 0.52, visLen, beamHalf * 1.04);
      }

      // 3. Undulating superheated white plasma core spine + soft inner hot sheath
      const coreHalf = Math.max(3.0, beamHalf * (0.30 + pulse * 0.08 + ignition * 0.14));
      const spineStep = Math.max(24, visLen / 22);
      ctx.fillStyle = `rgba(${pal.rgb}, 0.42)`;
      ctx.fillRect(0, -coreHalf * 1.55, visLen, coreHalf * 3.1);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      for (let d = 0; d <= visLen; d += spineStep) {
        const hw = coreHalf * (0.90 + 0.18 * Math.sin(d * 0.042 - stage3Elapsed * 36));
        if (d === 0) ctx.moveTo(0, -hw);
        else ctx.lineTo(d, -hw);
      }
      ctx.lineTo(visLen, -coreHalf);
      ctx.lineTo(visLen, coreHalf);
      for (let d = visLen; d >= 0; d -= spineStep) {
        const hw = coreHalf * (0.90 + 0.18 * Math.cos(d * 0.042 - stage3Elapsed * 36));
        ctx.lineTo(d, hw);
      }
      ctx.closePath();
      ctx.fill();

      // 4. Soft double-layered traveling elliptical compression rings & sleek outer plasma needles
      const ringCycle = 185;
      const ringOff = (stage3Elapsed * 880) % ringCycle;
      for (let d = ringOff + 18; d < visLen - 12; d += ringCycle) {
        const ringH = Math.max(7, beamHalf * 1.18);
        ctx.strokeStyle = `rgba(${pal.rgb}, 0.45)`;
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.ellipse(Math.round(d), 0, 8.5, ringH * 1.08, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(Math.round(d), 0, 6.0, ringH, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      for (let k = 0; k < 8; k++) {
        const sx = ((stage3Elapsed * 1160 + k * 165) % Math.max(80, visLen));
        const edgeY = beamHalf * (k % 2 === 0 ? -0.92 : 0.92);
        ctx.fillStyle = k % 2 === 0 ? pal.hot : pal.spark;
        ctx.beginPath();
        ctx.ellipse(Math.round(sx), Math.round(edgeY), 14, 1.8, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle bright arcing plasma filaments hugging the inner beam
      ctx.strokeStyle = `rgba(255, 255, 255, ${(0.34 + pulse * 0.18).toFixed(2)})`;
      ctx.lineWidth = Math.max(1.2, beamHalf * 0.10);
      for (const sgn of [-1, 1]) {
        ctx.beginPath();
        for (let d = 0; d <= visLen; d += 32) {
          const fy = Math.sin(d * 0.030 - stage3Elapsed * 24) * (beamHalf * 0.46) * sgn;
          if (d === 0) ctx.moveTo(0, fy);
          else ctx.lineTo(d, fy);
        }
        ctx.stroke();
      }

      // 5. Blazing Muzzle Flare + anamorphic lens cross at beam origin
      const mzBloomR = Math.max(24, beamHalf * 2.5);
      const mzGrad = makeSafeRadialGradient(0, 0, 2, 0, 0, mzBloomR, [
        [0, 'rgba(255, 255, 255, 0.95)'],
        [0.42, `rgba(${pal.rgb}, 0.65)`],
        [1, `rgba(${pal.deepRgb}, 0)`]
      ]);
      ctx.fillStyle = mzGrad || pal.glow;
      ctx.beginPath();
      ctx.arc(0, 0, mzBloomR, 0, Math.PI * 2);
      ctx.fill();

      const muzzleSize = Math.max(56, beamHalf * 3.8);
      drawAcidLocalSheetFrame(
        `effects/Lasers_V2/Muzzle_${v2Color}_Sheet.png`,
        48,
        48,
        stage3Elapsed * 20,
        0,
        0,
        muzzleSize,
        muzzleSize,
        0.28,
        true
      );

      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.beginPath();
      ctx.ellipse(4, 0, Math.max(18, beamHalf * 1.45), 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(2, 0, 2.2, Math.max(20, beamHalf * 1.85), 0, 0, Math.PI * 2);
      ctx.fill();

      // 6. Wall-Impact Plasma Burst at screen boundary
      if (extend >= 0.85) {
        const impactX = Math.round(Math.min(visLen, wallDist));
        const flashR = beamHalf * (1.7 + pulse * 0.35);
        const impGrad = makeSafeRadialGradient(impactX - 4, 0, 3, impactX - 4, 0, flashR, [
          [0, 'rgba(255, 255, 255, 0.96)'],
          [0.42, `rgba(${pal.rgb}, 0.72)`],
          [1, `rgba(${pal.deepRgb}, 0)`]
        ]);
        ctx.fillStyle = impGrad || pal.glow;
        ctx.beginPath();
        ctx.arc(impactX - 4, 0, flashR, 0, Math.PI * 2);
        ctx.fill();

        // Vertical wall-deflection shock arc
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(impactX - 6, 0, 6 + pulse * 3, flashR * 1.15, 0, Math.PI * 0.55, Math.PI * 1.45);
        ctx.stroke();

        // Fast angled ricochet spark needles spraying off boundary
        for (let sp = 0; sp < 7; sp++) {
          const sa = (sp - 3) * 0.34 + Math.sin(stage3Elapsed * 24 + sp) * 0.20;
          const r = 10 + ((stage3Elapsed * 260 + sp * 17) % 34);
          const sx = impactX - Math.cos(sa) * r;
          const sy = Math.sin(sa) * r;
          ctx.save();
          ctx.translate(Math.round(sx), Math.round(sy));
          ctx.rotate(-sa);
          ctx.fillStyle = sp % 2 === 0 ? '#ffffff' : pal.hot;
          ctx.fillRect(-6, -1, 12, 2.2);
          ctx.restore();
        }
      }
      ctx.restore();
    }

    if (state.debugShowHitboxes && st === 3) {
      const activeThick = getLaserStageThicknessPx(beam, 3);
      ctx.strokeStyle = '#ff526b';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(0, -activeThick / 2, totalLen, activeThick);
    }
    ctx.restore();

    // Render mechanical emitter node only if beam originates from Tier 08 rear ultimate array
    if (
      beam.kind !== 'FINAL_VOLLEY' &&
      beam.followBossMuzzleIndex === null &&
      beam.followEscortId === null &&
      beam.followEnemyId === null
    ) {
      ctx.save();
      ctx.fillStyle = st === 3 ? '#ffffff' : '#43d8fa';
      ctx.strokeStyle = '#367dff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(Math.round(beam.ox), Math.round(beam.oy), 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  function renderMissile(ms) {
    const nearBlast = ms.arrived || ms.fuse <= 0.45;
    const blink = nearBlast && Math.floor(ms.fuse * 22) % 2 === 0;
    const fuseProg = Math.max(0, Math.min(1, 1 - ms.fuse / Math.max(0.01, ms.maxFuse || 1)));

    // Faint missile flight vector toward locked detonation zone
    if (!ms.arrived && Math.hypot(ms.targetX - ms.x, ms.targetY - ms.y) > 20) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 162, 68, 0.34)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 6]);
      ctx.beginPath();
      ctx.moveTo(Math.round(ms.x), Math.round(ms.y));
      ctx.lineTo(Math.round(ms.targetX), Math.round(ms.targetY));
      ctx.stroke();
      ctx.restore();
    }

    // Tactical blast warning ring + expanding timer + pixel lock-on reticle
    renderTacticalBlastZone(ms.targetX, ms.targetY, ms.blastRadius, fuseProg, {
      reticlePhase: (ms.age || 0) * 16,
      dangerFlash: nearBlast,
      blink,
      dashOuter: true,
      showArcs: nearBlast
    });

    // Billowing rocket contrail smoke & ember flecks
    renderOrdnanceSmokeTrail(ms.trail, 'MISSILE');

    // Additive rocket afterburner bloom & proximity warhead strobe
    const cos = Math.cos(ms.angle);
    const sin = Math.sin(ms.angle);
    const tailX = Math.round(ms.x - cos * 19);
    const tailY = Math.round(ms.y - sin * 19);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const exhaustGrad = makeSafeRadialGradient(
      tailX, tailY, 1, tailX, tailY, 16,
      [[0, 'rgba(255, 232, 130, 0.72)'], [0.5, 'rgba(255, 108, 22, 0.42)'], [1, 'rgba(255, 50, 12, 0)']]
    );
    if (exhaustGrad) {
      ctx.fillStyle = exhaustGrad;
      ctx.beginPath();
      ctx.arc(tailX, tailY, 16, 0, Math.PI * 2);
      ctx.fill();
    }
    if (nearBlast) {
      const noseX = Math.round(ms.x + cos * 14);
      const noseY = Math.round(ms.y + sin * 14);
      const strobeR = blink ? 17 : 11;
      const strobeGrad = makeSafeRadialGradient(
        noseX, noseY, 1, noseX, noseY, strobeR,
        [[0, blink ? 'rgba(255, 255, 220, 0.92)' : 'rgba(255, 76, 98, 0.75)'], [1, 'rgba(255, 40, 70, 0)']]
      );
      if (strobeGrad) {
        ctx.fillStyle = strobeGrad;
        ctx.beginPath();
        ctx.arc(noseX, noseY, strobeR, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // Render cel-shaded pixel-art Wing Missile spritesheet (48x24 drawn at 54x27)
    const missileDrawn = drawOrdnanceSheetFrame(
      'effects/Ordnance_V2/Wing_Missile_Sheet.png',
      48, 24, (ms.age || 0) * 20, ms.x, ms.y, 54, 27, ms.angle, 1, 1
    );
    if (!missileDrawn) {
      ctx.save();
      ctx.translate(Math.round(ms.x), Math.round(ms.y));
      ctx.rotate(ms.angle);
      ctx.fillStyle = blink ? '#ffffff' : '#ff7e00';
      ctx.fillRect(-14, -6, 28, 12);
      ctx.fillStyle = '#ed1c24';
      ctx.fillRect(8, -5, 8, 10);
      ctx.fillStyle = '#ffe366';
      ctx.fillRect(-18, -3, 5, 6);
      ctx.restore();
    }
  }

  function renderTier5DashWarning(boss) {
    if (boss.dashState === 'P2_WARN') {
      const startX = boss.p2WarnStartX ?? boss.x;
      const startY = boss.p2WarnStartY ?? boss.y;
      const angle = boss.p2DashAngle ?? Math.PI;
      const len = 1850;
      const halfW = 38;
      const blink = Math.floor((boss.dashTimer || 0) * 18) % 2 === 0;

      ctx.save();
      ctx.translate(Math.round(startX), Math.round(startY));
      ctx.rotate(angle);
      ctx.fillStyle = blink ? 'rgba(255, 82, 107, 0.22)' : 'rgba(255, 82, 107, 0.14)';
      ctx.fillRect(0, -halfW, len, halfW * 2);
      ctx.strokeStyle = blink ? '#ffe366' : '#ff526b';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, -halfW);
      ctx.lineTo(len, -halfW);
      ctx.moveTo(0, halfW);
      ctx.lineTo(len, halfW);
      ctx.stroke();

      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(len, 0);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.fillStyle = '#ffe366';
      ctx.font = 'bold 15px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        `<<< OVERDRIVE OMNIDIRECTIONAL DASH (${(boss.p2DashesCompleted || 0) + 1}/${boss.p2TotalDashes}) <<<`,
        CONFIG.CANVAS_WIDTH / 2,
        96
      );
      ctx.restore();
      return;
    }

    const laneY = Math.round(boss.dashY);
    ctx.save();
    ctx.fillStyle = 'rgba(255, 82, 107, 0.16)';
    ctx.fillRect(0, laneY - 38, CONFIG.CANVAS_WIDTH, 76);
    ctx.strokeStyle = '#ff526b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, laneY - 38);
    ctx.lineTo(CONFIG.CANVAS_WIDTH, laneY - 38);
    ctx.moveTo(0, laneY + 38);
    ctx.lineTo(CONFIG.CANVAS_WIDTH, laneY + 38);
    ctx.stroke();
    ctx.setLineDash([10, 6]);
    ctx.beginPath();
    ctx.moveTo(boss.x, laneY);
    ctx.lineTo(0, laneY);
    ctx.stroke();
    ctx.fillStyle = '#ffe366';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('<<< HIGH-SPEED HORIZONTAL BOSS DASH <<<', CONFIG.CANVAS_WIDTH / 2 - 155, laneY - 14);
    ctx.restore();
  }

  function renderGlobalBlastWave(wave) {
    const progress = 1 - Math.max(0, wave.timer / wave.maxTimer);
    const nearBlast = wave.timer <= 0.35;
    const blink = nearBlast && Math.floor(wave.timer * 24) % 2 === 0;

    const circles = wave.blasts || wave.circles || [];
    for (const c of circles) {
      renderTacticalBlastZone(c.x, c.y, c.radius, progress, {
        reticlePhase: progress * 12,
        dangerFlash: nearBlast,
        blink,
        showArcs: nearBlast
      });
    }

    // Highlighted safe pocket beacons with emerald radial wash & bracketed SAFE readout
    if (wave.safeZones) {
      ctx.save();
      for (const sz of wave.safeZones) {
        const sx = Math.round(sz.x);
        const sy = Math.round(sz.y);
        const safeGrad = makeSafeRadialGradient(
          sx, sy, 2, sx, sy, 32,
          [[0, 'rgba(130, 255, 110, 0.28)'], [1, 'rgba(70, 200, 60, 0)']]
        );
        if (safeGrad) {
          ctx.fillStyle = safeGrad;
          ctx.beginPath();
          ctx.arc(sx, sy, 32, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.strokeStyle = 'rgba(168, 246, 92, 0.85)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.arc(sx, sy, 26, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(198, 255, 138, 0.92)';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('SAFE', sx, sy + 3);
      }
      ctx.restore();
    }
  }

  function renderTier8RaidOverlay(boss) {
    ctx.save();
    ctx.fillStyle='#ffe366'; ctx.font='bold 14px monospace';
    ctx.fillText(`DESTROY Lv1 TO OPEN A PATH  [${boss.p2WaveCount}/${boss.p2TotalWaves}]`,24,52);
    if (boss.p2FormationPending && boss.p2FormationTimer===0) {
      for(const unit of state.enemies.filter(e=>e.isTier8Phase2Raider)) {
        const bounds=getRotatedBounds(unit.x,unit.y,unit.spec,false,unit.scale);
        ctx.fillStyle=unit.isWeakRaider?'rgba(255,220,80,0.09)':'rgba(255,70,90,0.09)';
        ctx.fillRect(0,bounds.top,unit.x,bounds.height);
      }
    }
    ctx.restore();
  }

  function renderTier8Phase3Overlay(boss) {
    const p3 = boss.tier8P3;
    if (!p3) return;
    const sp = p3.activeSpecial;
    if (sp && sp.timer > 0) {
      const pulse = 0.04 * Math.sin(p3.elapsed * 20);
      ctx.save();
      if (sp.kind === 'VERTICAL_HALF' || sp.kind === 'HORIZONTAL_HALF') {
        const r = sp.dangerRect;
        if (r) {
          ctx.fillStyle = `rgba(255, 38, 60, ${0.14 + pulse})`;
          ctx.fillRect(r.x, r.y, r.w, r.h);
        }
        ctx.strokeStyle = '#ff384c';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        if (sp.kind === 'VERTICAL_HALF') {
          ctx.moveTo(sp.splitX, sp.playTop);
          ctx.lineTo(sp.splitX, sp.playBottom);
        } else {
          ctx.moveTo(sp.playLeft, sp.splitY);
          ctx.lineTo(CONFIG.CANVAS_WIDTH, sp.splitY);
        }
        ctx.stroke();
      } else if (sp.kind === 'DIAGONAL_HALF' && sp.poly) {
        ctx.fillStyle = `rgba(255, 38, 60, ${0.14 + pulse})`;
        ctx.beginPath();
        ctx.moveTo(sp.poly[0].x, sp.poly[0].y);
        for (let k = 1; k < sp.poly.length; k++) ctx.lineTo(sp.poly[k].x, sp.poly[k].y);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#ff384c';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(sp.p1.x, sp.p1.y);
        ctx.lineTo(sp.p2.x, sp.p2.y);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (p3.wheelStarted && !p3.ending) {
      const cx = p3.wheelCenterX, cy = p3.wheelCenterY;
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 48, 72, 0.34)';
      ctx.lineWidth = 2;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.arc(cx, cy, 128, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      const tipX = cx + Math.cos(p3.wheelAngle) * 128;
      const tipY = cy + Math.sin(p3.wheelAngle) * 128;
      ctx.strokeStyle = '#ff384c';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 128, p3.wheelAngle - 0.8, p3.wheelAngle);
      ctx.stroke();
      ctx.fillStyle = '#ff6b7c';
      ctx.beginPath();
      ctx.arc(tipX, tipY, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const shipSpec = SPRITE_SPECS['enemies/Tier_08/Enemy_04.png'];
      for (const ship of p3.perimeterShips) {
        // Hide stationary slot while its launched jet is still sitting on the edge pulling back
        const active = ship.activeDashId && state.dashers.find(d => d.id === ship.activeDashId && d.phase === 'WINDUP');
        if (active) continue;
        const glow = 0.55 + 0.35 * Math.sin(ship.phase * 2.2);
        const exhaustX = ship.x - Math.cos(ship.angle) * 26;
        const exhaustY = ship.y - Math.sin(ship.angle) * 26;
        ctx.save();
        ctx.fillStyle = `rgba(255, 46, 68, ${glow})`;
        ctx.fillRect(Math.round(exhaustX - 4), Math.round(exhaustY - 4), 8, 8);
        ctx.restore();
        drawRotatedSprite(ship.path, ship.x, ship.y, (SPRITE_SPECS[ship.path] || shipSpec).size, CONFIG.SHIP_SCALE, ship.angle + Math.PI / 2, false, getTier8AwakenedSprite(ship.path));
      }
    }

    if (p3.ending && p3.downedShips) {
      const shipSpec = SPRITE_SPECS['enemies/Tier_08/Enemy_04.png'];
      for (const s of p3.downedShips) {
        if (s.exploded) continue;
        const flicker = Math.sin(p3.endingElapsed * 42 + s.explodeAt * 18) > 0 ? 0.5 : 0.88;
        ctx.save();
        ctx.globalAlpha = flicker;
        drawRotatedSprite(s.path, s.x, s.y, (SPRITE_SPECS[s.path] || shipSpec).size, s.scale || CONFIG.SHIP_SCALE, s.angle + Math.PI / 2, false, getTier8AwakenedSprite(s.path));
        ctx.restore();
      }
    }
  }

  function renderAwakenedDasher(d) {
    if (d.delayTimer > 0) return;
    const cos = Math.cos(d.angle), sin = Math.sin(d.angle);
    if (d.phase === 'WINDUP') {
      const u = Math.min(1, d.windupElapsed / d.windupDuration);
      ctx.save();
      ctx.strokeStyle = `rgba(255, 46, 68, ${0.32 + u * 0.42})`;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(Math.round(d.x), Math.round(d.y));
      ctx.lineTo(Math.round(d.x + cos * 1650), Math.round(d.y + sin * 1650));
      ctx.stroke();
      ctx.setLineDash([]);
      if (u > 0.22) {
        const flare = Math.min(1, (u - 0.22) / 0.5);
        const ex = d.x - cos * 26, ey = d.y - sin * 26;
        ctx.fillStyle = `rgba(255, 50, 72, ${0.5 + flare * 0.45})`;
        ctx.beginPath();
        ctx.arc(Math.round(ex), Math.round(ey), 4 + flare * 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffd27d';
        ctx.fillRect(Math.round(ex - 2), Math.round(ey - 2), 4, 4);
      }
      ctx.restore();
    } else if (d.trail && d.trail.length) {
      const img = getTier8AwakenedSprite(d.path);
      for (let t = 0; t < d.trail.length; t++) {
        const pt = d.trail[t];
        ctx.save();
        ctx.globalAlpha = Math.max(0.08, pt.alpha * 0.45);
        drawRotatedSprite(d.path, pt.x, pt.y, d.spec.size, d.scale, d.angle + Math.PI / 2, false, img);
        ctx.restore();
      }
      ctx.save();
      const ex = d.x - cos * 28, ey = d.y - sin * 28;
      ctx.fillStyle = '#ff384c';
      ctx.fillRect(Math.round(ex - 4), Math.round(ey - 4), 8, 8);
      ctx.fillStyle = '#ffe388';
      ctx.fillRect(Math.round(ex - 2), Math.round(ey - 2), 4, 4);
      ctx.restore();
    }
    drawRotatedSprite(d.path, d.x, d.y, d.spec.size, d.scale, d.angle + Math.PI / 2, false, getTier8AwakenedSprite(d.path));
  }

  function renderTier8BossGlare(boss) {
    const rot = boss.rotation ?? -Math.PI / 2;
    const cos = Math.cos(rot), sin = Math.sin(rot);
    // Core reactor center in Tier_08/Boss.png (15.5, 16.5) -> local offset (-0.5, -3.5)
    const lx = -0.5 * boss.scale, ly = -3.5 * boss.scale;
    const gx = Math.round(boss.x + lx * cos - ly * sin);
    const gy = Math.round(boss.y + lx * sin + ly * cos);
    const t = boss.tier8P3?.elapsed ?? boss.age;
    const pulse = 0.82 + 0.18 * Math.sin(t * 11);
    const armH = Math.round(28 * pulse), armV = Math.round(22 * pulse);

    ctx.save();
    ctx.fillStyle = 'rgba(255, 32, 56, 0.28)';
    ctx.fillRect(gx - armH - 3, gy - 4, (armH + 3) * 2, 8);
    ctx.fillRect(gx - 4, gy - armV - 3, 8, (armV + 3) * 2);
    ctx.fillStyle = '#ff2640';
    ctx.fillRect(gx - armH, gy - 2, armH * 2, 4);
    ctx.fillRect(gx - 2, gy - armV, 4, armV * 2);
    ctx.fillStyle = '#fff0f3';
    ctx.fillRect(gx - Math.round(armH * 0.5), gy - 1, armH, 2);
    ctx.fillRect(gx - 1, gy - Math.round(armV * 0.5), 2, armV);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(gx - 3, gy - 3, 6, 6);
    ctx.restore();
  }

  function renderFinalBossRushWarning(boss) {
    const laneY = Math.round(boss.rushY);
    ctx.save();
    ctx.fillStyle = 'rgba(168, 236, 70, 0.14)';
    ctx.fillRect(0, laneY - 64, CONFIG.CANVAS_WIDTH, 128);
    ctx.strokeStyle = '#a8ec46';
    ctx.lineWidth = 2;
    ctx.setLineDash([12, 6]);
    ctx.beginPath();
    ctx.moveTo(boss.x, laneY);
    ctx.lineTo(260, laneY);
    ctx.stroke();
    ctx.fillStyle = '#a8ec46';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('<<< TRUE FINAL BOSS + ESCORT FORMATION ADVANCE <<<', CONFIG.CANVAS_WIDTH / 2 - 195, laneY - 42);
    ctx.restore();
  }

  function renderDashWarning(dw) {
    const blink = Math.floor(dw.timer * 16) % 2 === 0;
    ctx.save();
    ctx.strokeStyle = blink ? 'rgba(255, 82, 107, 0.9)' : 'rgba(255, 227, 102, 0.75)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(Math.round(dw.startX), Math.round(dw.startY));
    ctx.lineTo(Math.round(dw.endX), Math.round(dw.endY));
    ctx.stroke();

    // Draw warning badge clamped near the entry edge of the screen
    const badgeX = Math.max(22, Math.min(CONFIG.CANVAS_WIDTH - 22, Math.round(dw.startX)));
    const badgeY = Math.max(52, Math.min(CONFIG.CANVAS_HEIGHT - 22, Math.round(dw.startY)));
    ctx.fillStyle = blink ? '#ff526b' : '#ffe366';
    ctx.fillRect(badgeX - 11, badgeY - 11, 22, 22);
    ctx.fillStyle = '#030c21';
    ctx.font = 'bold 15px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('!', badgeX, badgeY + 5);
    ctx.restore();
  }

  function renderBackground() {
    ctx.fillStyle = CONFIG.BG_NAVY_COLOR;
    ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

    const viewStart = Math.floor(state.bgScrollX);
    const viewEnd = viewStart + CONFIG.CANVAS_WIDTH;

    for (let pass = 0; pass < 2; pass++) {
      const loopOffset = pass * CONFIG.BG_TOTAL_WIDTH;
      for (let idx = 0; idx < SPACE_UNIQUE_LAYOUT.length; idx++) {
        const seg = SPACE_UNIQUE_LAYOUT[idx];
        const segStart = seg.x + loopOffset;
        const segEnd = segStart + seg.width;

        if (segEnd <= viewStart || segStart >= viewEnd) continue;

        const screenX = Math.round(segStart - viewStart);
        const pngImg = assets.images.get(`backgrounds/Space_Unique/${seg.file}`);
        if (pngImg) {
          ctx.drawImage(
            pngImg,
            seg.sourceX, 0, seg.width, CONFIG.BG_HEIGHT,
            screenX, 0, seg.width, CONFIG.BG_HEIGHT
          );
          ctx.fillStyle = CONFIG.BG_NAVY_COLOR;
          for (let s = 0; s < CONFIG.BG_FADE_STEPS; s++) {
            const fadeAlpha = 1.0 - (s + 1) / CONFIG.BG_FADE_STEPS;
            if (fadeAlpha <= 0) continue;
            ctx.globalAlpha = fadeAlpha;
            const stepOffset = s * CONFIG.BG_FADE_STEP_PX;
            ctx.fillRect(screenX + stepOffset, 0, CONFIG.BG_FADE_STEP_PX, CONFIG.BG_HEIGHT);
            ctx.fillRect(
              screenX + seg.width - CONFIG.BG_FADE_STEP_PX - stepOffset,
              0,
              CONFIG.BG_FADE_STEP_PX,
              CONFIG.BG_HEIGHT
            );
          }
          ctx.globalAlpha = 1.0;
        } else {
          const partNum = String(idx + 1).padStart(2, '0');
          const svgImg = assets.images.get(`backgrounds/Space_Unique/rendered/Part_${partNum}.svg`);
          if (svgImg) {
            ctx.drawImage(svgImg, screenX, 0, seg.width, CONFIG.BG_HEIGHT);
          }
        }
      }
    }
  }

  const flashCanvas = document.createElement('canvas');
  flashCanvas.width = 256;
  flashCanvas.height = 256;
  const flashCtx = flashCanvas.getContext('2d');

  // Native-size tint textures are reusable across every projectile, scale and frame.
  const spriteTintCache=new Map();
  function drawTintedSprite(relPath,cx,cy,size,scale,angleRad,tintColor,alpha=0.65,frameIdx=null) {
    const img=assets.images.get(relPath),[w,h]=size,dw=Math.round(w*scale),dh=Math.round(h*scale);
    const sheetInfo = frameIdx !== null ? getLoadedSheetInfo(relPath, w, h) : null;
    const clampedIdx = sheetInfo
      ? (((Math.floor(frameIdx) % sheetInfo.frameCount) + sheetInfo.frameCount) % sheetInfo.frameCount)
      : null;
    const key = clampedIdx !== null ? `${relPath}|${w},${h}|${tintColor}|f${clampedIdx}` : `${relPath}|${w},${h}|${tintColor}`;
    let tinted=spriteTintCache.get(key);
    if(!tinted && img) {
      tinted=document.createElement('canvas');tinted.width=w;tinted.height=h;
      const paint=tinted.getContext('2d');paint.imageSmoothingEnabled=false;
      if (clampedIdx !== null && sheetInfo) {
        const sx = sheetInfo.vertical ? 0 : clampedIdx * w;
        const sy = sheetInfo.vertical ? clampedIdx * h : 0;
        paint.drawImage(img, sx, sy, w, h, 0, 0, w, h);
      } else {
        paint.drawImage(img,0,0,w,h);
      }
      paint.globalCompositeOperation='source-in';paint.fillStyle=tintColor;paint.fillRect(0,0,w,h);
      paint.globalCompositeOperation='source-over';
      if(spriteTintCache.size>=128)spriteTintCache.delete(spriteTintCache.keys().next().value);
      spriteTintCache.set(key,tinted);
    }
    ctx.save();ctx.globalAlpha=alpha;
    if(angleRad===0) {
      if(tinted)ctx.drawImage(tinted,Math.round(cx)-Math.round(dw/2),Math.round(cy)-Math.round(dh/2),dw,dh);
      else {ctx.fillStyle=tintColor;ctx.fillRect(Math.round(cx-dw/2),Math.round(cy-dh/2),dw,dh);}
    } else {
      ctx.translate(Math.round(cx),Math.round(cy));ctx.rotate(angleRad);
      if(tinted)ctx.drawImage(tinted,-Math.round(dw/2),-Math.round(dh/2),dw,dh);
      else {ctx.fillStyle=tintColor;ctx.fillRect(-Math.round(dw/2),-Math.round(dh/2),dw,dh);}
    }
    ctx.restore();
  }

  // Animated rear jetpack / thruster pixel regions (in native UP-facing sprite coordinates)
  const THRUSTER_FLAME_SPECS = {
    'enemies/Tier_03/Enemy_01.png': { padBottom: 4, rects: [{ x: 15, y: 25, w: 2, h: 2 }] },
    'enemies/Tier_03/Enemy_02.png': { padBottom: 4, rects: [{ x: 7, y: 21, w: 1, h: 2 }, { x: 15, y: 25, w: 2, h: 4 }, { x: 24, y: 21, w: 1, h: 2 }] },
    'enemies/Tier_03/Enemy_03.png': { padBottom: 4, rects: [{ x: 7, y: 22, w: 1, h: 2 }, { x: 15, y: 26, w: 2, h: 4 }, { x: 24, y: 22, w: 1, h: 2 }] },
    'enemies/Tier_03/Enemy_04.png': { padBottom: 4, rects: [{ x: 5, y: 21, w: 1, h: 2 }, { x: 15, y: 25, w: 2, h: 4 }, { x: 26, y: 21, w: 1, h: 2 }] },
    'bosses/Tier_03/Boss.png':     { padBottom: 4, rects: [{ x: 5, y: 21, w: 1, h: 2 }, { x: 15, y: 26, w: 2, h: 4 }, { x: 26, y: 21, w: 1, h: 2 }] },

    'enemies/Tier_04/Enemy_01.png': { padBottom: 4, rects: [{ x: 6, y: 20, w: 1, h: 2 }, { x: 15, y: 26, w: 2, h: 2 }, { x: 25, y: 20, w: 1, h: 2 }] },
    'enemies/Tier_04/Enemy_03.png': { padBottom: 4, rects: [{ x: 6, y: 20, w: 1, h: 2 }, { x: 15, y: 27, w: 2, h: 2 }, { x: 25, y: 20, w: 1, h: 2 }] },
    'enemies/Tier_04/Enemy_04.png': { padBottom: 4, rects: [{ x: 15, y: 27, w: 2, h: 2 }] },
    'bosses/Tier_04/Boss_Body.png':  { padBottom: 4, rects: [{ x: 2, y: 19, w: 1, h: 2 }, { x: 15, y: 27, w: 2, h: 2 }, { x: 29, y: 19, w: 1, h: 2 }] },

    'enemies/Tier_05/Enemy_04.png': { padBottom: 4, rects: [{ x: 3, y: 24, w: 2, h: 4 }, { x: 15, y: 27, w: 2, h: 4 }, { x: 27, y: 24, w: 2, h: 4 }] },
    'bosses/Tier_05/Boss.png':     { padBottom: 4, rects: [{ x: 3, y: 25, w: 2, h: 3 }, { x: 15, y: 28, w: 2, h: 4 }, { x: 27, y: 25, w: 2, h: 3 }] },

    'enemies/Tier_06/Enemy_01.png': { padBottom: 4, rects: [{ x: 14, y: 24, w: 4, h: 5 }] },
    'enemies/Tier_06/Enemy_02.png': { padBottom: 4, rects: [{ x: 7, y: 22, w: 2, h: 5 }, { x: 14, y: 24, w: 4, h: 7 }, { x: 23, y: 22, w: 2, h: 5 }] },
    'enemies/Tier_06/Enemy_03.png': { padBottom: 4, rects: [{ x: 2, y: 24, w: 2, h: 5 }, { x: 8, y: 21, w: 2, h: 5 }, { x: 14, y: 24, w: 4, h: 7 }, { x: 22, y: 21, w: 2, h: 5 }, { x: 28, y: 24, w: 2, h: 5 }] },
    'enemies/Tier_06/Enemy_04.png': { padBottom: 4, rects: [{ x: 2, y: 24, w: 2, h: 5 }, { x: 8, y: 21, w: 2, h: 5 }, { x: 14, y: 24, w: 4, h: 7 }, { x: 22, y: 21, w: 2, h: 5 }, { x: 28, y: 24, w: 2, h: 5 }] },
    'bosses/Tier_06/Boss.png':     { padBottom: 4, rects: [{ x: 2, y: 24, w: 2, h: 6 }, { x: 8, y: 21, w: 2, h: 7 }, { x: 14, y: 24, w: 4, h: 8 }, { x: 22, y: 21, w: 2, h: 7 }, { x: 28, y: 24, w: 2, h: 6 }] },

    'enemies/Tier_07/Enemy_01.png': { padBottom: 4, rects: [{ x: 13, y: 25, w: 8, h: 8 }] },
    'enemies/Tier_07/Enemy_02.png': { padBottom: 4, rects: [{ x: 13, y: 25, w: 8, h: 8 }] },
    'enemies/Tier_07/Enemy_03.png': { padBottom: 4, rects: [{ x: 7, y: 23, w: 3, h: 2 }, { x: 13, y: 25, w: 8, h: 8 }, { x: 24, y: 23, w: 3, h: 2 }] },
    'enemies/Tier_07/Enemy_04.png': { padBottom: 4, rects: [{ x: 6, y: 31, w: 4, h: 2 }, { x: 13, y: 25, w: 8, h: 8 }, { x: 24, y: 31, w: 4, h: 2 }] },
    'bosses/Tier_07/Boss.png':     { padBottom: 4, rects: [{ x: 2, y: 33, w: 6, h: 2 }, { x: 13, y: 28, w: 8, h: 8 }, { x: 26, y: 33, w: 6, h: 2 }] },

    'enemies/Tier_08/Enemy_01.png': { padBottom: 4, rects: [{ x: 11, y: 29, w: 10, h: 7 }] },
    'enemies/Tier_08/Enemy_02.png': { padBottom: 4, rects: [{ x: 11, y: 29, w: 10, h: 7 }] },
    'enemies/Tier_08/Enemy_03.png': { padBottom: 4, rects: [{ x: 11, y: 33, w: 10, h: 7 }] },
    'enemies/Tier_08/Enemy_04.png': { padBottom: 4, rects: [{ x: 11, y: 33, w: 10, h: 7 }] },
    'bosses/Tier_08/Boss.png':     { padBottom: 4, rects: [{ x: 3, y: 38, w: 2, h: 2 }, { x: 11, y: 33, w: 10, h: 7 }, { x: 27, y: 38, w: 2, h: 2 }] },

    'enemies/Tier_12/Enemy_01.png': { padBottom: 4, rects: [{ x: 6, y: 31, w: 4, h: 2 }, { x: 13, y: 25, w: 8, h: 8 }, { x: 24, y: 31, w: 4, h: 2 }] },
    'enemies/Tier_12/Enemy_02.png': { padBottom: 4, rects: [{ x: 4, y: 28, w: 2, h: 4 }, { x: 16, y: 31, w: 2, h: 4 }, { x: 28, y: 28, w: 2, h: 5 }] },
    'enemies/Tier_12/Enemy_03.png': { padBottom: 4, rects: [{ x: 11, y: 33, w: 10, h: 7 }] },
    'enemies/Tier_12/Enemy_04.png': { padBottom: 4, rects: [{ x: 2, y: 28, w: 2, h: 5 }, { x: 8, y: 25, w: 2, h: 5 }, { x: 14, y: 28, w: 4, h: 7 }, { x: 22, y: 25, w: 2, h: 5 }, { x: 28, y: 28, w: 2, h: 5 }] },

    'bosses/Final_Boss/Final_Boss_Revealed_Body.png': {
      padBottom: 4,
      rects: [{ x: 9, y: 47, w: 3, h: 3 }, { x: 24, y: 47, w: 2, h: 2 }, { x: 31, y: 42, w: 9, h: 8 }, { x: 44, y: 47, w: 2, h: 2 }, { x: 58, y: 47, w: 3, h: 3 }]
    },
    'bosses/Final_Boss/Escorts/Final_Minion_01.png': { padBottom: 4, rects: [{ x: 8, y: 12, w: 1, h: 2 }] },
    'bosses/Final_Boss/Escorts/Final_Minion_02.png': { padBottom: 4, rects: [{ x: 7, y: 12, w: 1, h: 2 }] },
    'bosses/Final_Boss/Escorts/Final_Minion_03.png': { padBottom: 4, rects: [{ x: 8, y: 12, w: 1, h: 2 }] },
    'bosses/Final_Boss/Escorts/Final_Minion_04.png': { padBottom: 4, rects: [{ x: 7, y: 12, w: 1, h: 2 }] },

    'player/주인공.png': {
      padBottom: 4,
      rects: [{ x: 14, y: 24, w: 4, h: 5, additive: true, palette: ['#ebfdff', '#45ebff', '#1b82ff'] }]
    }
  };

  const animatedThrusterCache = new Map();
  const customImageIds = typeof WeakMap === 'function' ? new WeakMap() : null;
  let nextCustomImageId = 1;

  function isFlamePixelColor(r, g, b, a) {
    if (a < 64) return false;
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    return lum >= 75 || Math.max(r, g, b) >= 215;
  }

  function rgbToCss(rgb) {
    return `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
  }

  function brightenRgb(rgb, boost = 0.35) {
    return [
      Math.min(255, Math.round(rgb[0] + (255 - rgb[0]) * boost)),
      Math.min(255, Math.round(rgb[1] + (255 - rgb[1]) * boost)),
      Math.min(255, Math.round(rgb[2] + (255 - rgb[2]) * boost))
    ];
  }

  function hexToRgbTuple(hex) {
    const clean = hex.replace('#', '');
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16)
    ];
  }

  function getAnimatedThrusterEntry(relPath, baseImg, nativeSize, customImage = null) {
    const spec = THRUSTER_FLAME_SPECS[relPath];
    if (!spec || !baseImg || typeof document === 'undefined') return null;

    let customId = 0;
    if (customImage && customImageIds) {
      customId = customImageIds.get(customImage) || 0;
      if (!customId) {
        customId = nextCustomImageId++;
        customImageIds.set(customImage, customId);
      }
    }
    const cacheKey = `${relPath}#${customId}`;
    if (animatedThrusterCache.has(cacheKey)) {
      return animatedThrusterCache.get(cacheKey);
    }

    const [w, h] = nativeSize;
    const padBottom = spec.padBottom || 4;
    const sampleCanvas = document.createElement('canvas');
    sampleCanvas.width = w;
    sampleCanvas.height = h;
    const sCtx = sampleCanvas.getContext('2d');
    if (!sCtx || typeof sCtx.getImageData !== 'function') {
      animatedThrusterCache.set(cacheKey, null);
      return null;
    }
    sCtx.imageSmoothingEnabled = false;
    sCtx.clearRect(0, 0, w, h);
    sCtx.drawImage(baseImg, 0, 0, w, h);

    let imgData;
    try {
      imgData = sCtx.getImageData(0, 0, w, h);
    } catch (_err) {
      animatedThrusterCache.set(cacheKey, null);
      return null;
    }
    if (!imgData || !imgData.data || imgData.data.length < w * h * 4) {
      animatedThrusterCache.set(cacheKey, null);
      return null;
    }

    const data = imgData.data;
    const preserveHull = new Uint8Array(w * h);
    const clearFlame = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) {
      const a = data[i * 4 + 3];
      if (a >= 64 && !isFlamePixelColor(data[i * 4], data[i * 4 + 1], data[i * 4 + 2], a)) {
        preserveHull[i] = 1;
      }
    }

    const sampledRects = [];
    const glows = [];
    let hasAnyFlame = false;

    for (const r of spec.rects) {
      const samples = [];
      let minTopY = h;
      let maxBotY = -1;
      if (!r.additive) {
        for (let py = r.y; py < Math.min(h, r.y + r.h); py++) {
          for (let px = r.x; px < Math.min(w, r.x + r.w); px++) {
            const pIdx = py * w + px;
            const o = pIdx * 4;
            if (isFlamePixelColor(data[o], data[o + 1], data[o + 2], data[o + 3])) {
              clearFlame[pIdx] = 1;
              samples.push({ x: px, y: py, rgb: [data[o], data[o + 1], data[o + 2]] });
              if (py < minTopY) minTopY = py;
              if (py > maxBotY) maxBotY = py;
              hasAnyFlame = true;
            }
          }
        }
      } else {
        hasAnyFlame = true;
        minTopY = r.y;
        maxBotY = r.y + Math.max(1, r.h - 2);
      }

      if (samples.length === 0 && !r.additive) {
        continue;
      }

      let coreRgb, midRgb, tipRgb;
      if (r.palette && r.palette.length >= 3) {
        coreRgb = hexToRgbTuple(r.palette[0]);
        midRgb = hexToRgbTuple(r.palette[1]);
        tipRgb = hexToRgbTuple(r.palette[2]);
      } else {
        const topRow = samples.filter(s => s.y === minTopY);
        const byLumaDesc = (a, b) => (0.299 * b.rgb[0] + 0.587 * b.rgb[1] + 0.114 * b.rgb[2]) - (0.299 * a.rgb[0] + 0.587 * a.rgb[1] + 0.114 * a.rgb[2]);
        const sortedTop = [...topRow].sort(byLumaDesc);
        const topSamples = samples.filter(s => s.y <= minTopY + Math.floor((maxBotY - minTopY) * 0.34));
        const midSamples = samples.filter(s => s.y >= minTopY + Math.floor((maxBotY - minTopY) * 0.33) && s.y <= minTopY + Math.ceil((maxBotY - minTopY) * 0.68));
        const botSamples = samples.filter(s => s.y >= minTopY + Math.floor((maxBotY - minTopY) * 0.65));

        coreRgb = (sortedTop[0] || topSamples[0] || samples[0]).rgb;
        midRgb = (midSamples[Math.floor(midSamples.length / 2)] || samples[Math.floor(samples.length / 2)]).rgb;
        tipRgb = (botSamples[botSamples.length - 1] || samples[samples.length - 1]).rgb;

        if (coreRgb[0] === tipRgb[0] && coreRgb[1] === tipRgb[1] && coreRgb[2] === tipRgb[2]) {
          coreRgb = brightenRgb(coreRgb, 0.55);
          tipRgb = [Math.max(0, midRgb[0] - 25), Math.max(0, midRgb[1] - 15), Math.min(255, midRgb[2])];
        }
      }

      const topRowX = samples.filter(s => s.y === minTopY || s.y === minTopY + 1).map(s => s.x);
      const nozzleLeft = topRowX.length ? Math.min(...topRowX) : r.x;
      const nozzleRight = topRowX.length ? Math.max(...topRowX) : (r.x + r.w - 1);
      const baseH = Math.max(1, maxBotY - minTopY + 1);

      sampledRects.push({
        rect: r,
        topY: minTopY,
        baseH,
        nozzleLeft,
        nozzleRight,
        coreCss: rgbToCss(coreRgb),
        midCss: rgbToCss(midRgb),
        tipCss: rgbToCss(tipRgb)
      });

      glows.push({
        cx: (nozzleLeft + nozzleRight + 1) * 0.5,
        cy: minTopY + baseH * 0.45,
        radius: Math.max(2.6, (nozzleRight - nozzleLeft + 1) * 0.85 + baseH * 0.45),
        rgb: `${midRgb[0]},${midRgb[1]},${midRgb[2]}`
      });
    }

    if (!hasAnyFlame) {
      animatedThrusterCache.set(cacheKey, null);
      return null;
    }

    // Build cleanly stripped base canvas (original hull 100% preserved, old static flame pixels cleared)
    const cleanCanvas = document.createElement('canvas');
    cleanCanvas.width = w;
    cleanCanvas.height = h;
    const cCtx = cleanCanvas.getContext('2d');
    const cleanData = cCtx.createImageData(w, h);
    cleanData.data.set(data);
    for (let i = 0; i < w * h; i++) {
      if (clearFlame[i]) {
        cleanData.data[i * 4 + 3] = 0;
      }
    }
    cCtx.putImageData(cleanData, 0, 0);

    // Pre-bake 4 crisp pixel-art flame frames (w x (h + padBottom))
    const frames = [];
    for (let f = 0; f < 4; f++) {
      const fCanvas = document.createElement('canvas');
      fCanvas.width = w;
      fCanvas.height = h + padBottom;
      const fCtx = fCanvas.getContext('2d');
      fCtx.imageSmoothingEnabled = false;
      fCtx.drawImage(cleanCanvas, 0, 0);

      const putPx = (px, py, css) => {
        if (px < 0 || px >= w || py < 0 || py >= h + padBottom) return;
        if (py < h && preserveHull[py * w + px]) return;
        fCtx.fillStyle = css;
        fCtx.fillRect(px, py, 1, 1);
      };

      for (const s of sampledRects) {
        const r = s.rect;
        const nozzleW = Math.max(1, s.nozzleRight - s.nozzleLeft + 1);
        const lenDelta = f === 0 ? (s.baseH >= 4 ? 2 : 1)
          : f === 1 ? 0
            : f === 2 ? (s.baseH >= 5 ? -2 : (s.baseH >= 2 ? -1 : 0))
              : 1;
        const len = Math.max(1, s.baseH + lenDelta);
        const swayDir = f === 1 ? -1 : (f === 3 ? 1 : 0);

        for (let dy = 0; dy < len; dy++) {
          const py = s.topY + dy;
          const t = len <= 1 ? 0 : dy / (len - 1);
          const taper = Math.max(0, t - 0.32) * (nozzleW <= 2 ? 0.95 : 1.15);
          let span = Math.max(1, Math.round(nozzleW * (1 - taper)));
          if (f === 2 && dy === 0 && r.w >= 3) span = Math.min(r.w, nozzleW + 1);
          if (dy === 0 && s.baseH === 1) span = nozzleW;

          const baseCenter = (s.nozzleLeft + s.nozzleRight) * 0.5;
          const shift = (dy >= 2 || (dy === 1 && len <= 3)) ? swayDir : 0;
          const rowLeft = Math.max(r.x, Math.min(r.x + r.w - span, Math.round(baseCenter - (span - 1) * 0.5) + shift));

          for (let dx = 0; dx < span; dx++) {
            const px = rowLeft + dx;
            const distFromCenter = Math.abs(px - (rowLeft + (span - 1) * 0.5));
            const coreDepth = f === 0 ? 0.56 : (f === 2 ? 0.48 : 0.45);
            let css;
            if (t <= coreDepth && (distFromCenter <= Math.max(0.5, (span - 1) * 0.34) || dy === 0)) {
              css = s.coreCss;
            } else if (t >= 0.66) {
              css = s.tipCss;
            } else {
              css = s.midCss;
            }
            putPx(px, py, css);
          }

          // Pixel-art tongue & side flame licks for wider jetpacks
          if (r.w >= 6 && dy >= 1 && dy < len - 1 && (dy + f) % 2 === 0) {
            if (f === 1) putPx(rowLeft - 1, py, s.midCss);
            if (f === 3) putPx(rowLeft + span, py, s.midCss);
          }
        }

        // Detached plasma / ember spark trailing behind nozzle
        if (f === 0 || f === 2 || f === 3) {
          const sparkGap = f === 2 ? 2 : 1;
          const sparkX = Math.max(0, Math.min(w - 1, Math.round((s.nozzleLeft + s.nozzleRight) * 0.5) + (f === 3 ? 1 : (f === 2 ? -1 : 0))));
          const sparkY = s.topY + len + sparkGap - 1;
          putPx(sparkX, sparkY, f === 2 ? s.midCss : s.tipCss);
        }
      }
      frames.push(fCanvas);
    }

    const entry = { frames, padBottom, glows };
    animatedThrusterCache.set(cacheKey, entry);
    return entry;
  }

  function hashPathPhase(relPath) {
    let h = 0;
    for (let i = 0; i < relPath.length; i++) {
      h = ((h << 5) - h + relPath.charCodeAt(i)) | 0;
    }
    return Math.abs(h % 97) * 0.13;
  }

  function drawRotatedSprite(relPath, cx, cy, size, scale, angleRad, flashWhite, customImage = null, thrusterPhase = 0) {
    const img = customImage || assets.images.get(relPath);
    const [w, h] = size;
    const dw = Math.round(w * scale);
    const dh = Math.round(h * scale);

    ctx.save();
    ctx.translate(Math.round(cx), Math.round(cy));
    if (angleRad !== 0) {
      ctx.rotate(angleRad);
    }

    if (img) {
      if (flashWhite && flashCtx && typeof flashCtx.clearRect === 'function') {
        if (flashCanvas.width < dw) flashCanvas.width = dw;
        if (flashCanvas.height < dh) flashCanvas.height = dh;
        flashCtx.imageSmoothingEnabled = false;
        flashCtx.globalCompositeOperation = 'source-over';
        flashCtx.clearRect(0, 0, dw, dh);
        flashCtx.drawImage(img, 0, 0, dw, dh);
        flashCtx.globalCompositeOperation = 'source-atop';
        flashCtx.fillStyle = 'rgba(255, 255, 255, 0.65)';
        flashCtx.fillRect(0, 0, dw, dh);
        ctx.drawImage(flashCanvas, 0, 0, dw, dh, Math.round(-dw / 2), Math.round(-dh / 2), dw, dh);
      } else {
        const thrusterEntry = THRUSTER_FLAME_SPECS[relPath]
          ? getAnimatedThrusterEntry(relPath, img, size, customImage)
          : null;
        if (thrusterEntry) {
          const nowSec = (typeof performance !== 'undefined' ? performance.now() : Date.now()) * 0.001;
          const phaseVal = nowSec * 16 + hashPathPhase(relPath) + (thrusterPhase || 0);
          const frameIdx = Math.floor(phaseVal) & 3;
          const ox = Math.round(-dw / 2);
          const oy = Math.round(-dh / 2);
          const pxScaleY = dh / h;

          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const pulse = 0.20 + 0.08 * Math.sin(phaseVal * 1.1);
          for (const g of thrusterEntry.glows) {
            const gx = ox + g.cx * (dw / w);
            const gy = oy + g.cy * pxScaleY;
            const gr = g.radius * scale;
            const grad = makeSafeRadialGradient(
              gx, gy, 0, gx, gy, gr,
              [[0, `rgba(${g.rgb}, ${pulse.toFixed(2)})`], [1, `rgba(${g.rgb}, 0)`]]
            );
            if (grad) {
              ctx.fillStyle = grad;
              ctx.beginPath();
              ctx.arc(gx, gy, gr, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          ctx.restore();

          ctx.drawImage(
            thrusterEntry.frames[frameIdx],
            0, 0, w, h + thrusterEntry.padBottom,
            ox, oy, dw, pxScaleY * (h + thrusterEntry.padBottom)
          );
        } else {
          ctx.drawImage(img, Math.round(-dw / 2), Math.round(-dh / 2), dw, dh);
        }
      }
    } else {
      ctx.fillStyle = flashWhite ? '#ffffff' : '#50e5ff';
      ctx.fillRect(Math.round(-dw / 2), Math.round(-dh / 2), dw, dh);
    }
    ctx.restore();
  }

  function drawDebugEntityBoundsAndMuzzles(entity, isPlayer) {
    const b = getRotatedBounds(entity.x, entity.y, entity.spec, isPlayer, entity.scale);
    ctx.save();
    ctx.strokeStyle = isPlayer ? '#50e5ff' : '#a8ec46';
    ctx.lineWidth = 1;
    ctx.strokeRect(
      Math.round(b.left),
      Math.round(b.top),
      Math.round(b.width),
      Math.round(b.height)
    );

    const muzzles = getWorldMuzzles(entity.x, entity.y, entity.spec, isPlayer, entity.scale);
    ctx.fillStyle = '#ffe366';
    for (const m of muzzles) {
      ctx.fillRect(m.x - 2, m.y - 2, 5, 5);
    }
    ctx.restore();
  }

  // ============================================================================
  // 15. PIXEL UI RENDERING (8x8 Heart, 3x5 Glyphs, 64x32 Boss Bar)
  // ============================================================================
  const BOSS_TEXT_BITMAPS = {
    B: ['110', '101', '110', '101', '110'],
    O: ['111', '101', '101', '101', '111'],
    S: ['111', '100', '111', '001', '111']
  };

  function drawPixelGlyph(glyphName, x, y, scale = CONFIG.FONT_SCALE) {
    const img = assets.images.get(`ui/font/Glyph_${glyphName}.png`);
    if (img) {
      ctx.drawImage(img, Math.round(x), Math.round(y), 3 * scale, 5 * scale);
    }
  }

  function drawPixelBossText(x, y, scale = CONFIG.FONT_SCALE, color = '#ffcc45') {
    const word = ['B', 'O', 'S', 'S'];
    ctx.save();
    ctx.fillStyle = color;
    word.forEach((ch, idx) => {
      const map = BOSS_TEXT_BITMAPS[ch];
      const gx = Math.round(x + idx * 4 * scale);
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 3; c++) {
          if (map[r][c] === '1') {
            ctx.fillRect(gx + c * scale, Math.round(y + r * scale), scale, scale);
          }
        }
      }
    });
    ctx.restore();
  }

  function getFormattedTimerText() {
    if (state.phase !== 'WAVE') {
      return 'Boss';
    }
    const totalSec = Math.floor(state.cumulativeWaveTime + 1e-6);
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function renderPixelUI() {
    updatePlayerSkillUI();
    // 1. Top-Left Player HP: [Current HP Number] × [Single 8x8 Heart]
    const hp = state.player ? state.player.hp : 0;
    const hpStr = String(hp);
    const fontScale = CONFIG.FONT_SCALE;
    const heartScale = CONFIG.HEART_SCALE;

    let cursorX = 20;
    const topY = 18;
    const glyphY = topY + 4;

    for (const ch of hpStr) {
      drawPixelGlyph(ch, cursorX, glyphY, fontScale);
      cursorX += 4 * fontScale;
    }

    cursorX += 2;
    drawPixelGlyph('Times', cursorX, glyphY, fontScale);
    cursorX += 4 * fontScale + 6;

    let heartKey = 'Heart_Full';
    if (hp <= 0) {
      heartKey = 'Heart_Empty';
    } else if (state.player && state.player.hitFlashTimer > 0) {
      heartKey = 'Heart_Hit';
    }
    const heartImg = assets.images.get(`ui/player/${heartKey}.png`);
    if (heartImg) {
      ctx.drawImage(heartImg, Math.round(cursorX), Math.round(topY), 8 * heartScale, 8 * heartScale);
    }

    // 2. Top-Center Timer: MM:SS during normal waves, 'Boss' during all boss encounters
    const timerText = getFormattedTimerText();
    const timerScale = CONFIG.FONT_SCALE;
    const timerY = 16;

    if (timerText === 'Boss') {
      const totalW = 15 * timerScale;
      const startX = Math.round((CONFIG.CANVAS_WIDTH - totalW) / 2);
      drawPixelBossText(startX, timerY, timerScale, '#ffcc45');
    } else {
      const totalW = (timerText.length * 4 - 1) * timerScale;
      let tx = Math.round((CONFIG.CANVAS_WIDTH - totalW) / 2);
      for (const ch of timerText) {
        const glyphKey = ch === ':' ? 'Colon' : ch;
        drawPixelGlyph(glyphKey, tx, timerY, timerScale);
        tx += 4 * timerScale;
      }
    }

    // 3. Top-Center Boss Health Bar (64x32 native at 4x = 256x128)
    if (state.boss && state.phase !== 'WAVE') {
      const handBars=state.boss.errorP3?.hands;
      for(const [barIndex,health] of (handBars||[state.boss]).entries()) {
      const barId = state.boss.barId;
      const barScale = CONFIG.BOSS_BAR_SCALE;
      const barW = CONFIG.BOSS_BAR_NATIVE_W * barScale;
      const barH = CONFIG.BOSS_BAR_NATIVE_H * barScale;
      const barX = Math.round((CONFIG.CANVAS_WIDTH - barW) / 2+(handBars?(barIndex===0?-145:145):0));
      const barY = 38;

      const emptyImg = assets.images.get(`ui/boss_bars/${barId}_Empty.png`);
      const fillImg  = assets.images.get(`ui/boss_bars/${barId}_Fill.png`);
      const frameImg = assets.images.get(`ui/boss_bars/${barId}_Frame.png`);

      if (emptyImg) {
        ctx.drawImage(emptyImg, barX, barY, barW, barH);
      }

      const p3State = state.boss.tier === 8 ? state.boss.tier8P3 : (state.boss.tier === 13 ? state.boss.tier13P3 : null);
      const t14P3 = state.boss.tier === 14 ? state.boss.tier14P3 : null;
      const ratio = p3State
        ? Math.max(0, Math.min(1, p3State.remaining / p3State.duration))
        : Math.max(0, Math.min(1, health.hp / health.maxHp));
      const fillRect = CONFIG.BOSS_FILL_RECT;
      const isTier8P3 = state.boss.tier === 8 && state.boss.tier8P3;
      const isTier13P3 = state.boss.tier === 13 && state.boss.tier13P3;
      const isSurvivalP3 = !!(isTier8P3 || isTier13P3);
      const fillNativeW = (isSurvivalP3 ? p3State.remaining > 0 : health.hp > 0) ? Math.max(1, Math.round(fillRect.width * ratio)) : 0;

      if (fillImg && fillNativeW > 0) {
        if (isSurvivalP3) {
          ctx.fillStyle = isTier13P3 ? '#7df9ff' : '#ff263d';
          ctx.fillRect(
            barX + fillRect.x * barScale,
            barY + fillRect.y * barScale,
            fillNativeW * barScale,
            fillRect.height * barScale
          );
        } else {
          ctx.drawImage(
            fillImg,
            fillRect.x, fillRect.y, fillNativeW, fillRect.height,
            barX + fillRect.x * barScale,
            barY + fillRect.y * barScale,
            fillNativeW * barScale,
            fillRect.height * barScale
          );
        }
      }

      if (frameImg) {
        ctx.drawImage(frameImg, barX, barY, barW, barH);
      }
      if (t14P3) {
        ctx.save();
        if (t14P3.phase === 'REVIVING') {
          ctx.textAlign = 'center';
          ctx.fillStyle = '#ffd54a';
          ctx.font = 'bold 13px monospace';
          ctx.fillText(`REVIVING · ${Math.ceil(health.hp)} / ${health.maxHp}`, barX + barW / 2, barY + barH - 6);
        } else {
          const totalMins = Math.min(720, Math.floor(t14P3.clockHours * 60 + 1e-6));
          const hh = Math.floor(totalMins / 60);
          const mm = totalMins % 60;
          const clockStr = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')} / 12:00`;
          const boxX = barX + 10;
          const boxY = barY + barH - 22;
          const boxW = barW - 20;
          const boxH = 38;
          ctx.fillStyle = 'rgba(8, 10, 22, 0.84)';
          ctx.fillRect(boxX, boxY, boxW, boxH);
          ctx.strokeStyle = t14P3.clockHours >= 9 ? '#ff4872' : '#ffd54a';
          ctx.lineWidth = 1.4;
          ctx.strokeRect(boxX, boxY, boxW, boxH);

          // Mini analog clock dial showing real-time Hour & Minute rotation
          const dialX = boxX + 20;
          const dialY = boxY + 12;
          ctx.strokeStyle = '#ffd54a';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(dialX, dialY, 8, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = '#ff4872';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(dialX, dialY);
          ctx.lineTo(dialX + Math.cos(t14P3.hourAngle) * 4.5, dialY + Math.sin(t14P3.hourAngle) * 4.5);
          ctx.stroke();
          ctx.strokeStyle = '#7bfaff';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(dialX, dialY);
          ctx.lineTo(dialX + Math.cos(t14P3.minuteAngle) * 7, dialY + Math.sin(t14P3.minuteAngle) * 7);
          ctx.stroke();

          ctx.textAlign = 'left';
          ctx.fillStyle = t14P3.clockHours >= 9 ? '#ff7092' : '#ffd54a';
          ctx.font = 'bold 12px monospace';
          ctx.fillText(`DOOMSDAY CLOCK ${clockStr}`, boxX + 34, boxY + 16);

          // Active cumulative milestone pills
          const badges = [
            { label: `Lv.${t14P3.normalBuffStacks}`, on: t14P3.normalBuffStacks > 0, col: '#ffd54a' },
            { label: 'III', on: t14P3.zoneDoubleActive, col: '#38f6ff' },
            { label: 'VI', on: t14P3.rewindBuffActive, col: '#ff4872' },
            { label: 'IX', on: t14P3.arenaWarpActive, col: '#d28eff' },
            { label: 'XII', on: t14P3.clockHours >= 12, col: '#ffffff' }
          ];
          let bxCur = boxX + 12;
          ctx.font = 'bold 11px monospace';
          for (const bd of badges) {
            ctx.fillStyle = bd.on ? bd.col : '#4b5a72';
            ctx.fillText(`[${bd.label}]`, bxCur, boxY + 32);
            bxCur += bd.label.length * 7 + 22;
          }
        }
        ctx.restore();
      } else if (isSurvivalP3) {
        ctx.save();
        ctx.textAlign = 'center';
        ctx.fillStyle = isTier13P3
          ? (p3State.remaining <= 10 ? '#ff80fc' : '#b8faff')
          : (p3State.remaining <= 10 ? '#ff6278' : '#ffb8c2');
        ctx.font = 'bold 13px monospace';
        ctx.fillText(
          isTier13P3 ? `BERSERK NEUTRON PULSAR · ${p3State.remaining.toFixed(1)}s` : `FINAL SURVIVAL · ${p3State.remaining.toFixed(1)}s`,
          barX + barW / 2,
          barY + barH - 6
        );
        ctx.restore();
      }
      if(handBars) {
        ctx.save();ctx.textAlign='center';ctx.fillStyle=health.hp>0?'#b8faff':'#915576';ctx.font='bold 12px monospace';
        ctx.fillText(`${barIndex===0?'UPPER':'LOWER'} HAND · ${Math.ceil(health.hp)} / ${health.maxHp}`,barX+barW/2,barY+barH-8);ctx.restore();
      }
      }
    }
  }

  // ============================================================================
  // 16. UI OVERLAYS, PAUSE, RESIZE & CONTROLS
  // ============================================================================
  function updateHudBadges() {
    const stageEl = document.getElementById('stage-label');
    const scoreEl = document.getElementById('score-label');
    const buildEl = document.getElementById('build-label');

    if (stageEl) {
      if (state.mode === 'REWARD') {
        stageEl.textContent = `TIER ${String(state.rewardPendingTier).padStart(2,'0')} REWARD`;
      } else if (state.phase === 'WAVE') {
        stageEl.textContent = `TIER ${String(getStageNumber(state.currentTier)).padStart(2,'0')} WAVE`;
      } else if (state.phase === 'TEST') {
        stageEl.textContent = `TIER ${String(getStageNumber(state.currentTier)).padStart(2,'0')} PATTERN TEST`;
      } else if (state.phase === 'BOSS') {
        stageEl.textContent = state.boss?.kind==='CHAIN_BOSS'
          ? (state.boss.campaign ? `TIER ${String(getStageNumber(11)).padStart(2,'0')} · CHAIN BOSS` : 'CHAIN BOSS · PROTOTYPE')
          : (state.boss?.tier===8&&state.boss?.tier8P3
            ? `TIER ${String(getStageNumber(8)).padStart(2,'0')} FINAL SURVIVAL`
            : (state.boss?.tier===13&&state.boss?.tier13P3
              ? `TIER ${String(getStageNumber(13)).padStart(2,'0')} BERSERK NEUTRON STAR`
              : (state.boss?.tier===14&&state.boss?.tier14P3
                ? (state.boss.tier14P3.phase === 'REVIVING'
                  ? `TIER ${String(getStageNumber(14)).padStart(2,'0')} REVIVAL`
                  : `TIER ${String(getStageNumber(14)).padStart(2,'0')} DOOMSDAY CLOCK`)
                : `TIER ${String(getStageNumber(state.currentTier)).padStart(2,'0')} BOSS`)));
      } else if (state.phase === 'FINAL_SHADOW') {
        stageEl.textContent = 'FINAL BOSS (SHADOW)';
      } else if (state.phase === 'FINAL_REVEALED') {
        stageEl.textContent = 'FINAL BOSS (TRUE FORM)';
      }
    }
    if (scoreEl) {
      scoreEl.textContent = String(state.score).padStart(6, '0');
    }
    if (buildEl && state.player) {
      const p = state.player;
      const maxWp = CONFIG.MAX_WEAPON_LEVEL;
      const wpDisplay = p.weaponLevel + 1;
      const wpProgress = p.weaponLevel >= maxWp
        ? `Lv${maxWp + 1} MAX`
        : `Lv${wpDisplay} (${state.bossesDefeatedCount % CONFIG.WEAPON_AUTO_UPGRADE_EVERY}/${CONFIG.WEAPON_AUTO_UPGRADE_EVERY})`;
      const droneStr = state.allyDrones.length > 0 ? ` / 보조기×${state.allyDrones.length}` : '';
      buildEl.textContent = `HP+${p.vitalityLevel} (${p.hp}/${p.maxHp}) / WP ${wpProgress} / MOB+${p.mobilityLevel}${droneStr}`;
    }
    const wpBtn = document.getElementById('btn-cycle-weapon');
    if (wpBtn && state.player) {
      wpBtn.textContent = `장비 레벨: Lv${state.player.weaponLevel + 1}/${CONFIG.MAX_WEAPON_LEVEL + 1}`;
    }
    const skillBtn=document.getElementById('btn-cycle-skills');
    if(skillBtn && state.player) skillBtn.textContent=`스킬 강화: +${state.player.skillLevel}`;
    const mobBtn = document.getElementById('btn-cycle-mobility');
    if (mobBtn && state.player) {
      mobBtn.textContent = `기동성: +${state.player.mobilityLevel}`;
    }
  }

  function showOverlay(title, subtitle, showResume) {
    const ov = document.getElementById('overlay-screen');
    const titleEl = document.getElementById('overlay-title');
    const subEl = document.getElementById('overlay-subtitle');
    const statsEl = document.getElementById('overlay-stats');
    const resumeBtn = document.getElementById('btn-overlay-resume');

    if (!ov) return;
    titleEl.textContent = title;
    subEl.textContent = subtitle;
    const p = state.player;
    statsEl.innerHTML = [
      `도달 단계: ${document.getElementById('stage-label')?.textContent || ''}`,
      `누적 웨이브 타이머: ${getFormattedTimerText()} (누적 ${Math.floor(state.cumulativeWaveTime)}초)`,
      `선택 강화: 체력 +${p ? p.vitalityLevel : 0} / 장비 Lv${(p ? p.weaponLevel : 0) + 1} / 기동성 +${p ? p.mobilityLevel : 0} / 스킬 +${p ? p.skillLevel : 0}`,
      `최종 점수: ${state.score.toLocaleString()}`
    ].join('<br/>');

    if (resumeBtn) {
      resumeBtn.style.display = showResume ? 'inline-block' : 'none';
    }
    ov.classList.remove('hidden');
  }

  function hideOverlay() {
    document.getElementById('overlay-screen')?.classList.add('hidden');
  }

  function togglePause() {
    // Do not allow pause overlay to skip or override active REWARD selection
    if (state.mode === 'REWARD' || state.mode === 'SUPPLY') return;
    if (state.mode === 'PLAYING') {
      state.mode = 'PAUSED';
      showOverlay('PAUSED', '일시정지 상태입니다. ESC 또는 계속하기 버튼을 눌러 재개하세요.', true);
    } else if (state.mode === 'PAUSED') {
      state.mode = 'PLAYING';
      hideOverlay();
    }
  }

  function triggerGameOver() {
    state.mode = 'GAMEOVER';
    showOverlay('GAME OVER', '기체가 파괴되었습니다. N 키 또는 재시작 버튼으로 다시 도전하세요.', false);
  }

  function triggerGameClear() {
    state.mode = 'CLEAR';
    showOverlay(
      'GAME CLEAR!',
      '본모습 최종보스 본체를 격파하고 모든 호위기와 탄막을 정리했습니다!',
      false
    );
  }

  function fitCanvasToViewport() {
    const wrap = document.getElementById('viewport-wrap');
    const stage = document.getElementById('canvas-stage');
    if (!wrap || !stage) return;

    const availW = Math.max(320, wrap.clientWidth - 12);
    const availH = Math.max(200, wrap.clientHeight - 12);
    const scale = Math.min(availW / CONFIG.CANVAS_WIDTH, availH / CONFIG.CANVAS_HEIGHT);

    const dispW = Math.floor(CONFIG.CANVAS_WIDTH * scale);
    const dispH = Math.floor(CONFIG.CANVAS_HEIGHT * scale);

    canvas.style.width = `${dispW}px`;
    canvas.style.height = `${dispH}px`;
    stage.style.width = `${dispW}px`;
    stage.style.height = `${dispH}px`;
    const skills=document.getElementById('player-skills');
    if(skills) {skills.style.left=`${120*scale}px`;skills.style.top=`${12*scale}px`;skills.style.transform=`scale(${scale})`;}
    ctx.imageSmoothingEnabled = false;
  }

  window.addEventListener('resize', fitCanvasToViewport);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state.mode === 'PLAYING') {
      togglePause();
    }
  });

  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    keys.add(e.code);

    if(state.mode==='SUPPLY') {
      if(!e.repeat) {
        const choice={Digit1:'heal',Numpad1:'heal',Digit2:'cooldown',Numpad2:'cooldown',Digit3:'drones',Numpad3:'drones'}[e.code];
        if(choice)applySupplyChoice(choice);
        if(e.code==='KeyN')resetGame();
      }
      return;
    }

    // Reward Selection Keys (1: 체력+1, 2: 기동성 버프, 3: 스킬 업그레이드) when reward modal is active
    if (state.mode === 'REWARD') {
      if (!e.repeat) {
        if (e.code === 'Digit1' || e.code === 'Numpad1') {
          applyRewardChoice('vitality');
        } else if (e.code === 'Digit2' || e.code === 'Numpad2') {
          applyRewardChoice('mobility');
        } else if (e.code === 'Digit3' || e.code === 'Numpad3') {
          applyRewardChoice('skills');
        }
      }
      if (e.code === 'KeyN') {
        resetGame();
      }
      return;
    }

    if(!e.repeat && state.mode==='PLAYING') {
      const skillId={KeyE:'laser',KeyR:'heal',KeyT:'shield'}[e.code];
      if(skillId) {e.preventDefault();usePlayerSkill(skillId);return;}
    }
    if (e.code === 'Escape' || e.code === 'KeyP') {
      togglePause();
    } else if (e.code === 'KeyN') {
      resetGame();
    } else if (e.code === 'F2') {
      e.preventDefault();
      document.getElementById('debug-panel')?.classList.toggle('hidden');
      fitCanvasToViewport();
    }
  });

  window.addEventListener('keyup', (e) => {
    keys.delete(e.code);
  });

  document.getElementById('supply-screen')?.addEventListener('click',(e)=>{
    const card=e.target.closest('button[data-supply]');
    if(card)applySupplyChoice(card.dataset.supply);
  });

  // Reward Card Click Listeners
  document.getElementById('reward-screen')?.addEventListener('click', (e) => {
    const card = e.target.closest('button[data-reward]');
    if (!card) return;
    applyRewardChoice(card.dataset.reward);
  });

  document.getElementById('reward-continue')?.addEventListener('click',()=>applyRewardChoice('continue'));

  document.getElementById('btn-pause')?.addEventListener('click', togglePause);
  document.getElementById('btn-restart')?.addEventListener('click', resetGame);
  document.getElementById('btn-overlay-resume')?.addEventListener('click', togglePause);
  document.getElementById('btn-overlay-restart')?.addEventListener('click', resetGame);
  document.getElementById('btn-debug-toggle')?.addEventListener('click', () => {
    document.getElementById('debug-panel')?.classList.toggle('hidden');
    fitCanvasToViewport();
  });

  for(const id of ['laser','heal','shield']) {
    document.getElementById(`skill-${id}`)?.addEventListener('click',()=>usePlayerSkill(id));
  }

  // Debug Panel Actions
  document.getElementById('debug-panel')?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;

    if (action === 'v4-enemy-demo') {
      const tier = Number(btn.dataset.tier);
      hideRewardModal(); hideOverlay();
      state.mode = 'PLAYING'; state.phase = 'TEST'; state.currentTier = tier;
      clearAllCombatHazards(); state.boss = null;
      for (let stage = 1; stage <= 4; stage++) {
        const enemy = spawnWaveEnemy(tier, { enemyIdx: stage });
        if (tier !== 8) {
          enemy.entering = false; enemy.x = enemy.homeX;
          if (tier === 6) { enemy.hp = 0; beginEnemySuicide(enemy); }
          if (tier === 5 && stage >= 3) enemy.specialCooldown = 0.5;
          if (tier === 7 && stage >= 3) enemy.fireCooldown = 0.5 + stage * 0.2;
          if (tier === 13 || tier === 14 || tier === 15) { enemy.x = enemy.homeX = 1040; enemy.y = enemy.homeY = 120 + (stage - 1) * 165; enemy.fireCooldown = 0.25 + stage * 0.1; }
        }
      }
    } else if (action === 'jump-tier') {
      const tier = Number(btn.dataset.tier) || 1;
      jumpToTierWave(tier);
    } else if (action === 'jump-boss') {
      const tier = Number(btn.dataset.tier) || state.currentTier;
      hideRewardModal();
      hideOverlay();
      state.mode = 'PLAYING';
      state.currentTier = tier;
      state.tierWaveElapsed = state.waveDuration;
      state.cumulativeWaveTime = getStageNumber(tier) * CONFIG.WAVE_DURATION;
      startTierBoss(tier);
    } else if (action === 'jump-shadow') {
      hideRewardModal();
      hideOverlay();
      state.mode = 'PLAYING';
      state.currentTier = 8;
      state.cumulativeWaveTime = 8 * CONFIG.WAVE_DURATION;
      startShadowBoss();
    } else if (action === 'jump-revealed') {
      hideRewardModal();
      hideOverlay();
      state.mode = 'PLAYING';
      state.currentTier = 8;
      state.cumulativeWaveTime = 8 * CONFIG.WAVE_DURATION;
      startRevealedFinalBoss();
    } else if (action === 'trigger-b5-dash') {
      if (!state.boss || state.boss.tier !== 5) {
        state.currentTier = 5;
        state.cumulativeWaveTime = 5 * CONFIG.WAVE_DURATION;
        startTierBoss(5);
        state.boss.entering = false;
        state.boss.x = state.boss.homeX;
      }
      state.boss.dashState = 'WARN';
      state.boss.dashTimer = 0.85;
      state.boss.dashY = state.player
        ? Math.round(Math.max(120, Math.min(CONFIG.CANVAS_HEIGHT - 120, state.player.y)))
        : Math.round(state.boss.y);
      state.boss.dashStartX = state.boss.x;
      state.boss.dashStartY = state.boss.dashY;
    } else if (action === 'trigger-b6-missiles') {
      if (!state.boss || state.boss.tier !== 6) {
        state.currentTier = 6;
        state.cumulativeWaveTime = 6 * CONFIG.WAVE_DURATION;
        startTierBoss(6);
        state.boss.entering = false;
        state.boss.x = state.boss.homeX;
      }
      prepareTier6SalvoTargets(state.boss);
      state.boss.missileState = 'FIRE';
      state.boss.missileStateTimer = 0.30;
    } else if (action === 'trigger-b7-laser') {
      if (!state.boss || state.boss.tier !== 7) {
        state.currentTier = 7;
        state.cumulativeWaveTime = 7 * CONFIG.WAVE_DURATION;
        startTierBoss(7);
        state.boss.entering = false;
        state.boss.x = state.boss.homeX;
      }
      state.lasers = [];
      state.boss.laserMode = 'PRIMARY';
      state.boss.laserShotCount = 1; // Trigger smooth angular sweep variant immediately
      fireBossPrimaryLaser(state.boss, 'Lime', 2, 0.70, 0.40, 0.85);
      state.boss.laserModeTimer = 2.9;
    } else if (action === 'trigger-b8-ult') {
      if (!state.boss || state.boss.tier !== 8) {
        state.currentTier = 8;
        state.cumulativeWaveTime = 8 * CONFIG.WAVE_DURATION;
        startTierBoss(8);
        state.boss.entering = false;
        state.boss.x = state.boss.homeX;
      }
      state.lasers = [];
      startTier8UltimateLasers(state.boss);
    } else if (action === 'trigger-b8-dash') {
      if (!state.boss || state.boss.tier !== 8) {
        state.currentTier = 8;
        state.cumulativeWaveTime = 8 * CONFIG.WAVE_DURATION;
        startTierBoss(8);
        state.boss.entering = false;
        state.boss.x = state.boss.homeX;
      }
      for (let b = 0; b < 3; b++) {
        scheduleTier8Dasher(state.boss, null, b, 3);
      }
    } else if (action === 'trigger-b8-p3' || action === 'trigger-b8-p3-formation' || action === 'trigger-b8-p3-wheel') {
      hideRewardModal();
      hideOverlay();
      state.mode = 'PLAYING';
      state.currentTier = 8;
      state.cumulativeWaveTime = getStageNumber(8) * CONFIG.WAVE_DURATION;
      if (!state.boss || state.boss.tier !== 8) {
        startTierBoss(8);
      }
      state.boss.entering = false;
      state.boss.x = state.boss.homeX;
      if (!state.boss.tier8P3) enterTier8Phase3(state.boss);
      if (action === 'trigger-b8-p3-formation') {
        state.boss.tier8P3.wheelStarted = false;
        state.boss.tier8P3.remaining = Math.max(20, state.boss.tier8P3.remaining);
        triggerTier8P3Formation(state.boss);
      } else if (action === 'trigger-b8-p3-wheel') {
        state.boss.tier8P3.remaining = CONFIG.TIER8_P3_WHEEL_TIME;
        startTier8P3Wheel(state.boss);
      }
      updateHudBadges();
    } else if (action === 'trigger-final-rush') {
      if (!state.boss || state.boss.kind !== 'FINAL_REVEALED') {
        state.currentTier = 8;
        state.cumulativeWaveTime = 8 * CONFIG.WAVE_DURATION;
        startRevealedFinalBoss();
        state.boss.entering = false;
        state.boss.revealTimer = 0;
      }
      state.lasers = state.lasers.filter(b => !['FINAL_VOLLEY', 'FINAL_PRIMARY'].includes(b.kind));
      state.boss.finalSweep = null;
      startFinalSweep(state.boss);
      state.boss.attackTimer = 2.2;
    } else if (action === 'trigger-escort-laser') {
      if (!state.boss || state.boss.kind !== 'FINAL_REVEALED') {
        state.currentTier = 8;
        state.cumulativeWaveTime = 8 * CONFIG.WAVE_DURATION;
        startRevealedFinalBoss();
        state.boss.entering = false;
        state.boss.revealTimer = 0;
      }
      if (state.escorts.length > 0) {
        for (let i = 0; i < Math.min(2, state.escorts.length); i++) {
          spawnEscortLaser(state.escorts[i]);
        }
      }
    } else if(action==='trigger-chain-p2') {
      hideRewardModal();hideOverlay();state.mode='PLAYING';
      const b=state.boss?.kind==='CHAIN_BOSS'&&!state.boss.phase2Triggered?state.boss:startChainBoss({combat:true,campaign:true,skipEntrance:true});
      b.combat=true;b.entering=false;b.pathState='ROAM';state.phase='BOSS';b.hp=b.maxHp*0.4;
      beginChainPhase2(b);updateHudBadges();
    } else if (action === 'trigger-b13-railgun') {
      hideRewardModal();
      hideOverlay();
      state.mode = 'PLAYING';
      state.currentTier = 13;
      state.cumulativeWaveTime = getStageNumber(13) * CONFIG.WAVE_DURATION;
      if (!state.boss || state.boss.tier !== 13 || state.boss.tier13P3) startTierBoss(13);
      state.boss.entering = false;
      state.boss.x = state.boss.homeX;
      fireTier13GravityRailgun(state.boss);
      updateHudBadges();
    } else if (action === 'trigger-b13-p3' || action === 'trigger-b13-magwave') {
      hideRewardModal();
      hideOverlay();
      state.mode = 'PLAYING';
      state.currentTier = 13;
      state.cumulativeWaveTime = getStageNumber(13) * CONFIG.WAVE_DURATION;
      if (!state.boss || state.boss.tier !== 13) startTierBoss(13);
      state.boss.entering = false;
      state.boss.x = state.boss.homeX;
      if (!state.boss.tier13P3) enterTier13Phase3(state.boss);
      if (action === 'trigger-b13-magwave') fireTier13MagneticWave(state.boss);
      updateHudBadges();
    } else if (['trigger-b14-swords', 'trigger-b14-swords-dash', 'trigger-b14-swords-slash', 'trigger-b14-zones', 'trigger-b14-timestop', 'trigger-b14-bullet-rewind', 'trigger-b14-rewind', 'trigger-b14-p3', 'trigger-b14-p3-hour', 'trigger-b14-p3-exec'].includes(action)) {
      hideRewardModal();
      hideOverlay();
      state.mode = 'PLAYING';
      state.currentTier = 14;
      state.cumulativeWaveTime = getStageNumber(14) * CONFIG.WAVE_DURATION;
      const isP3Action = ['trigger-b14-p3', 'trigger-b14-p3-hour', 'trigger-b14-p3-exec'].includes(action);
      if (!state.boss || state.boss.tier !== 14 || (!isP3Action && state.boss.tier14P3)) startTierBoss(14);
      state.boss.entering = false;
      state.boss.x = state.boss.homeX;
      if (action === 'trigger-b14-swords' || action === 'trigger-b14-swords-dash') {
        triggerTier14SwordThrust(state.boss, -1);
        triggerTier14SwordThrust(state.boss, 1);
      } else if (action === 'trigger-b14-swords-slash') {
        triggerTier14SwordSlash(state.boss, -1);
        triggerTier14SwordSlash(state.boss, 1);
      } else if (action === 'trigger-b14-zones') {
        spawnRandomBossChronoZones(state.boss);
        fireTier14BossPattern(state.boss);
      } else if (action === 'trigger-b14-timestop' || action === 'trigger-b14-bullet-rewind' || action === 'trigger-b14-rewind') {
        state.boss.hp = Math.max(1, Math.floor(state.boss.maxHp * 0.5));
        checkAndTriggerBossPhase2(state.boss);
        state.chronoRewind = null;
        state.chronoRewindFx = null;
        if (action === 'trigger-b14-timestop') startTier14TimeStop(state.boss);
        else if (action === 'trigger-b14-bullet-rewind') {
          if (state.enemyBullets.length < 4) fireTier14BossPattern(state.boss);
          startTier14BulletRewind(state.boss);
        } else startTier14Rewind(state.boss);
      } else if (action === 'trigger-b14-p3') {
        state.chronosExecution = null;
        if (state.boss.tier14P3) state.boss.tier14P3 = null;
        enterTier14Phase3(state.boss);
      } else if (action === 'trigger-b14-p3-hour') {
        state.chronosExecution = null;
        if (state.player && state.player.hp <= 0) state.player.hp = state.player.maxHp;
        advanceTier14Phase3ToHour(state.boss, Number(btn.dataset.hour) || 3);
      } else if (action === 'trigger-b14-p3-exec') {
        state.chronosExecution = null;
        if (state.player && state.player.hp <= 0) state.player.hp = state.player.maxHp;
        advanceTier14Phase3ToHour(state.boss, 12);
      }
      updateHudBadges();
    } else if (['trigger-b15-spray', 'trigger-b15-drums', 'trigger-b15-bomb', 'trigger-b15-exec'].includes(action)) {
      hideRewardModal();
      hideOverlay();
      state.mode = 'PLAYING';
      state.currentTier = 15;
      state.cumulativeWaveTime = getStageNumber(15) * CONFIG.WAVE_DURATION;
      if (!state.boss || state.boss.tier !== 15) startTierBoss(15);
      state.boss.entering = false;
      state.boss.x = state.boss.homeX;
      state.lasers = [];
      if (action === 'trigger-b15-spray') {
        startTier15AcidSpray(state.boss);
      } else if (action === 'trigger-b15-drums') {
        launchTier15AcidDrums(state.boss);
      } else if (action === 'trigger-b15-bomb') {
        const m = getWorldMuzzles(state.boss.x, state.boss.y, state.boss.spec, false, state.boss.scale);
        const core = m[2] || { x: state.boss.x, y: state.boss.y };
        fireAcidCoreBomb(core.x, core.y, state.player?.x ?? 260, state.player?.y ?? 362);
      } else if (action === 'trigger-b15-exec') {
        state.debugInvincible = false;
        const invBtn = document.getElementById('btn-invincible');
        if (invBtn) {
          invBtn.textContent = '무적: OFF';
          invBtn.classList.remove('active-toggle');
        }
        addAcidExposure(CONFIG.TIER15_EXPOSURE_MAX || 100, 'DEBUG EXEC');
      }
      updateHudBadges();
    } else if (['trigger-b5-p2', 'trigger-b6-p2', 'trigger-b7-p2', 'trigger-b8-p2', 'trigger-electric-p2', 'trigger-error-p2', 'trigger-b13-p2', 'trigger-b15-p2'].includes(action)) {
      const tierMap = {
        'trigger-b5-p2': 5,
        'trigger-b6-p2': 6,
        'trigger-b7-p2': 7,
        'trigger-b8-p2': 8,
        'trigger-electric-p2': 9,
        'trigger-error-p2': 12,
        'trigger-b13-p2': 13,
        'trigger-b15-p2': 15
      };
      const tier = tierMap[action];
      hideRewardModal();
      hideOverlay();
      state.mode = 'PLAYING';
      state.currentTier = tier;
      state.cumulativeWaveTime = getStageNumber(tier) * CONFIG.WAVE_DURATION;
      startTierBoss(tier);
      state.boss.entering = false;
      state.boss.x = state.boss.homeX;
      const threshold = CONFIG.BOSS_PHASE2_THRESHOLDS[tier] || 0.25;
      state.boss.hp = Math.max(1, Math.floor(state.boss.maxHp * threshold));
      checkAndTriggerBossPhase2(state.boss);
      updateHudBadges();
    } else if (action === 'open-supply') {
      hideRewardModal();
      hideOverlay();
      if (state.mode === 'PAUSED') state.mode = 'PLAYING';
      if (state.mode === 'PLAYING') {
        state.pendingSupplyChoices += 1;
        openPendingSupplyChoice();
      }
    } else if (action === 'open-reward') {
      const stage=getStageNumber(state.currentTier);
      const evenTier = isEvenRewardTier(stage) ? stage : 2;
      openRewardSelection(evenTier);
    } else if (action === 'cycle-weapon') {
      if (state.player) {
        state.player.weaponLevel = (state.player.weaponLevel + 1) % (CONFIG.MAX_WEAPON_LEVEL + 1);
        updateHudBadges();
      }
    } else if (action === 'cycle-skills') {
      if(state.player) {state.player.skillLevel=(state.player.skillLevel+1)%5;updatePlayerSkillUI();updateHudBadges();}
    } else if (action === 'cycle-mobility') {
      if (state.player) {
        state.player.mobilityLevel = (state.player.mobilityLevel + 1) % 5;
        syncPlayerUpgradeStats(state.player);
        updateHudBadges();
      }
    } else if (action === 'damage-boss') {
      if (state.boss) {
        state.boss.entering = false;
        if(state.boss.errorP3)for(const h of state.boss.errorP3.hands)window.ErrorPhase3.hit(state.boss.errorP3,h,2500);
        else if (state.boss.tier14P3 && state.boss.tier14P3.phase !== 'COMBAT') { /* revives invulnerably */ }
        else state.boss.hp = Math.max(1, Math.floor(state.boss.hp - state.boss.maxHp * 0.25));
        checkAndTriggerBossPhase2(state.boss);
        updateHudBadges();
      }
    } else if (action === 'kill-boss') {
      if (state.boss) {
        if(state.boss.errorP3) {state.boss.errorP3.age=Math.max(6,state.boss.errorP3.age);for(const h of state.boss.errorP3.hands)window.ErrorPhase3.hit(state.boss.errorP3,h,h.maxHp);}
        else if (state.boss.tier8P3) { state.boss.tier8P3.remaining = 0; finishTier8Phase3(state.boss); }
        else if (state.boss.tier13P3) { state.boss.tier13P3.remaining = 0; finishTier13Phase3(state.boss); }
        else if (state.boss.tier14P3) { state.chronosExecution = null; state.boss.tier14P3.phase = 'COMBAT'; state.boss.hp = 0; handleBossDefeated(); }
        else {state.boss.hp = 0;handleBossDefeated();}
      }
    } else if (action === 'toggle-invincible') {
      state.debugInvincible = !state.debugInvincible;
      btn.textContent = `무적: ${state.debugInvincible ? 'ON' : 'OFF'}`;
      btn.classList.toggle('active-toggle', state.debugInvincible);
    } else if(action==='preview-error-hands') {
      startErrorHandPreview();
    } else if(action==='error-phase3-combat') {
      startErrorPhase3Test();
    } else if(action==='error-hand-swing'||action==='error-hand-laser'||action==='error-hand-edge'||action==='error-hand-grab'||action==='error-hand-rear'||action==='error-hand-thrust'||action==='error-hand-hook'||action==='error-hand-rake'||action==='error-hand-gap'||action==='error-hand-wrap') {
      previewErrorHandAttack(action.slice('error-hand-'.length));
    } else if(action==='toggle-boss-range') {
      state.debugShowBossRange=!state.debugShowBossRange;btn.textContent=`보스 이동 범위: ${state.debugShowBossRange?'ON':'OFF'}`;btn.classList.toggle('active-toggle',state.debugShowBossRange);
    } else if(action==='toggle-player-range') {
      togglePlayerRange();
    } else if (action === 'toggle-hitboxes') {
      state.debugShowHitboxes = !state.debugShowHitboxes;
      btn.textContent = `판정/총구/1/3선: ${state.debugShowHitboxes ? 'ON' : 'OFF'}`;
      btn.classList.toggle('active-toggle', state.debugShowHitboxes);
    } else if (action === 'heal-player') {
      if (state.player) state.player.hp = state.player.maxHp;
      updateHudBadges();
    }
  });

  function jumpToTierWave(tier) {
    const t = Math.max(1, Math.min(CONFIG.TOTAL_TIERS, tier));
    state.mode = 'PLAYING';
    hideOverlay();
    hideRewardModal();
    clearAllCombatHazards();
    state.boss = null;
    if (state.player) {
      state.player.acidExposure = 0;
      state.player.acidExposureFlash = 0;
    }
    state.acidExecution = null;
    state.currentTier = t;
    state.phase = 'WAVE';
    state.tierWaveElapsed = 0.0;
    state.cumulativeWaveTime = (getStageNumber(t) - 1) * CONFIG.WAVE_DURATION;
    state.enemySpawnTimer = 0.25;
    if(t===11)startChainBoss({combat:false,campaign:true});
    updateHudBadges();
  }

  // Expose deterministic inspection & step API for automated verification
  window.__GAME_DEBUG__ = {
    CONFIG,
    getStageNumber,
    getPatternTier,
    BOSS_HP_TABLE,
    SPACE_UNIQUE_LAYOUT,
    SPRITE_SPECS,
    TIER8_DASH_DIRECTIONS,
    state,
    assets,
    spawnSupply,
    maybeDropSupply,
    grantSupplyReward,
    applySupplyChoice,
    openPendingSupplyChoice,
    deployAllyDrones,
    updateAllyDrones,
    getAllyDroneCombatStats,
    getCurrentStageReferenceBossHp,
    updateSupplies,
    spawnMeteorFromWarning,
    spawnEnemyBullet,
    BULLET_SHAPES,
    spawnWaveEnemy,
    beginEnemySuicide,
    startEnemyDash,
    updateEnemySpecial,
    fireSmallEnemyLaser,
    updatePlayerBullets,
    clearAllCombatHazards,
    updateGame,
    renderLaserBeam,
    getLaserStrip,
    spawnExplosion,
    stepParticles,
    renderParticles,
    getEnemyMaxHp,
    getLaserStageThicknessPx,
    computeEnemyFireInterval,
    getRotatedBounds,
    getWorldMuzzles,
    getRotatedEntityMuzzles,
    THRUSTER_FLAME_SPECS,
    getFormattedTimerText,
    resetGame,
    jumpToTierWave,
    startTierBoss,
    initializeChainWhipPhysics,
    advanceChainWhipPhysics,
    getChainWhipDrive,
    beginChainFrontStrike,
    getChainCurrentPoints,
    startChainBoss,
    beginChainPhase2,
    prepareChainRush,
    isChainCorridorPart,
    previewChainCorridors,
    sampleChainBody,
    getChainBladeCapsules,
    getChainSawPoses,
    fireChainLaser,
    startShadowBoss,
    startRevealedFinalBoss,
    startTier8UltimateLasers,
    scheduleTier8Dasher,
    prepareTier6SalvoTargets,
    fireSingleTier6WingMissile,
    fireBossPrimaryLaser,
    fireTier5DashSideBullets,
    checkAndTriggerBossPhase2,
    enterTier5Phase2,
    prepareTier5Phase2Dash,
    enterTier6Phase2,
    triggerTier6GlobalExplosionWave,
    detonateGlobalBlastWave,
    renderGlobalBlastWave,
    renderMissile,
    renderEnemySpecialWarning,
    enterTier7Phase2,
    performTier7Phase2BlinkAndLaser,
    getFacingBossMuzzles,
    getTier8Phase2LaneCenterY,
    enterTier8Phase2,
    prepareTier8RaidWave,
    finishTier8Phase2,
    recolorTier8BlueToRedPixels,
    applyTier8CrippledDamagePixels,
    getTier8AwakenedSprite,
    getTier8CrippledBossSprite,
    spawnAwakenedDasher,
    enterTier8Phase3,
    triggerTier8P3Formation,
    startTier8P3Wheel,
    updateTier8Phase3,
    startTier8Phase3Ending,
    finishTier8Phase3,
    spawnElectricVolley,
    updateElectricVolleys,
    renderElectricVolleys,
    firePurpleCoreCurrent,
    emitEmpWave,
    applyEmpScramble,
    updateEmpWaves,
    renderEmpWaves,
    renderEmpScreenEffect,
    spawnElectricSweep,
    updateElectricSweepScheduler,
    updateElectricSweeps,
    renderElectricSweeps,
    startElectricBossField,
    updateElectricBossField,
    renderElectricBossField,
    startElectricBossLasers,
    getElectricBossLaserMuzzles,
    fireElectricEnemyLaser,
    getElectricLinks,
    getElectricOrbCharge,
    fireEnemyPattern,
    ERROR_SOURCE_TIERS,
    updateErrorEffects,
    renderErrorScreenEffect,
    renderErrorLaser,renderHandLaserModel,handLaserModelCache,
    renderErrorEnemyArtifacts,
    spriteTintCache,errorHullStampCache,
    renderErrorBossMechanics,
    initErrorBoss,updateErrorBoss,beginErrorWave,enterErrorPhase2,
    enterErrorPhase3,updateErrorPhase3,startErrorPhase3Test,previewErrorHandAttack,beginErrorPlayerCapture,renderCapturedPlayer,getErrorHandTargets,errorPhase3:window.ErrorPhase3,
    isPlayerSectorRestricted,
    isErrorAttackContext,startErrorHandPreview,
    errorHands:window.ErrorHands,
    togglePlayerRange,renderSpawnSectorBoundary,
    canDamageBossWithPlayerAttack,
    applyErrorCorruption,infectPlayerBullet,createErrorNodes,openErrorNodeWindow,hitErrorNode,
    fireErrorBossPattern,beginErrorTeleport,
    renderGame,
    firePlayerWeapon,
    spawnPlayerBullet,
    usePlayerSkill,
    getSkillStats,
    canChooseReward,
    upgradePlayerSkills,
    applyPlayerSkillLaserTick,
    getPlayerSkillLaserOrigin,
    advancePlayerSkills,
    damagePlayer,
    updatePlayerSkillUI,
    spawnEscortLaser,
    startFinalSweep,
    fireFinalPrimaryLasers,
    checkLaserHitsPlayer,
    fireEscortMinionPattern,
    openRewardSelection,
    applyRewardChoice,
    handleBossDefeated,
    initTier13Boss,
    fireTier13MinionPattern,
    fireEnemyMiniRailgun,
    spawnMicroBlackHole,
    spawnPurpleGravityMeteor,
    bendPurpleMeteorTowardPlayer,
    triggerTier13GravityWave,
    fireTier13GravityRailgun,
    fireTier13MagneticWave,
    enterTier13Phase2,
    startTier13Phase2Cycle,
    killPlayerBySingularity,
    enterTier13Phase3,
    startTier13Phase3Ending,
    finishTier13Phase3,
    getTier13BossCorePos,
    getTier13RailgunMuzzle,
    getLoadedSheetInfo,
    recolorTier13PurpleToLightSkyPixels,
    getTier13WhiteHoleBossSprite,
    isTier13WhiteHoleActive,
    initTier14Boss,
    initTier14Swords,
    triggerTier14SwordThrust,
    triggerTier14SwordSlash,
    fireTier14MinionPattern,
    fireTier14BossPattern,
    spawnChronoBullet,
    spawnChronoZone,
    spawnRandomBossChronoZones,
    getChronoZonePlayerSpeedMult,
    getChronoZoneBulletSpeedMult,
    recordChronoTimelineSnapshot,
    getChronoSnapshotAt,
    executeTier14RewindSnap,
    enterTier14Phase2,
    startTier14TimeStop,
    startTier14BulletRewind,
    startTier14Rewind,
    startTier14SnapRewind,
    enterTier14Phase3,
    applyTier14Phase3HourBuff,
    advanceTier14Phase3ToHour,
    getTier14Phase3Multipliers,
    getTier14ArenaWarpPlayerMult,
    getTier14ArenaWarpEnemyBulletMult,
    startTier14MidnightExecution,
    updateChronosExecution,
    playChronosBellSound,
    initTier15Boss,
    startTier15AcidSpray,
    launchTier15AcidDrums,
    spawnAcidDrum,
    detonateAcidDrum,
    updateAcidDrums,
    updateAcidExplosions,
    fireAcidCoreBomb,
    spawnAcidPool,
    enterTier15Phase2,
    fireTier15MinionPattern,
    spawnAcidSprayDroplet,
    updateAcidJets,
    updateAcidGasPuffs,
    renderAcidJets,
    renderAcidGasPuffs,
    renderAcidDrums,
    renderAcidExplosions,
    getAcidPlumeHalfWidth,
    renderAcidGasOverlay,
    renderAcidExposureBorder,
    renderAcidExposureHUD,
    addAcidExposure,
    killPlayerByAcidExposure,
    computeEnemyFireInterval,
    step: (dt) => {
      updateGame(dt);
      renderGame();
    }
  };

  // ============================================================================
  // 17. MAIN ANIMATION LOOP (Clamped Game Delta Time)
  // ============================================================================
  let lastTimestamp = 0;
  function rafLoop(timestamp) {
    if (!lastTimestamp) lastTimestamp = timestamp;
    const rawDt = (timestamp - lastTimestamp) / 1000;
    const dt = Math.min(0.05, Math.max(0, rawDt));
    lastTimestamp = timestamp;

    updateGame(dt);
    renderGame();
    requestAnimationFrame(rafLoop);
  }

  fitCanvasToViewport();
  resetGame();
  preloadAllAssets().then(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('hitboxes') === '1') {
      state.debugShowHitboxes = true;
    }
    if(params.get('skills')) state.player.skillLevel=Math.max(0,Math.min(4,Number(params.get('skills')) || 0));
    if (params.get('wp')) {
      state.player.weaponLevel = Math.max(0, Math.min(CONFIG.MAX_WEAPON_LEVEL, Number(params.get('wp')) || 0));
    }
    if (params.get('mob')) {
      state.player.mobilityLevel = Math.max(0, Math.min(4, Number(params.get('mob')) || 0));
      syncPlayerUpgradeStats(state.player);
    }
    if(params.get('errorHands')==='1') {
      startErrorHandPreview();
    } else if(params.get('errorDemo')==='1') {
      jumpToTierWave(12);state.phase='TEST';state.meteorSpawnTimer=1e6;
      for(let i=1;i<=6;i++) {
        const e=spawnWaveEnemy(12,{errorVariant:i});e.entering=false;
        e.x=e.homeX=1050+(i%2)*95;e.y=e.homeY=105+(i-1)*105;
        e.specialState='NORMAL';e.exemptFromRightThird=false;e.fireCooldown=0.15+i*0.12;
      }
      const seconds=Math.max(0,Math.min(10,Number(params.get('simSeconds'))||0));
      for(let i=0;i<seconds*50;i++)updateGame(0.02);
    } else if(params.get('errorWave')==='1') {
      jumpToTierWave(12);
    } else if(params.get('chainBoss')==='1') {
      const chain=startChainBoss({combat:params.get('wave')!=='1',campaign:true,skipEntrance:params.get('p2')==='1'});
      if(params.get('p2')==='1' && chain.combat){chain.hp=chain.maxHp*0.4;beginChainPhase2(chain);}
      if(params.get('preview')==='lanes' && chain.phase2Triggered)previewChainCorridors(chain);
      const secs=params.get('preview')==='lanes'?0:Math.max(0,Math.min(30,Number(params.get('simSeconds')) || 0));
      for(let i=0;i<secs*25;i++)updateGame(0.04);
    } else if(params.get('empDemo')==='1') {
      state.phase='TEST';state.currentTier=10;
      for(let i=1;i<=4;i++) {const e=spawnWaveEnemy(10,{enemyIdx:i});e.entering=false;e.x=e.homeX=1060;e.y=e.homeY=100+i*115;e.fireCooldown=0.4+i*0.1;}
    } else if (params.get('electricDemo') === '1') {
      state.phase='TEST';state.currentTier=9;
      for(let i=1;i<=4;i++) {
        const e=spawnWaveEnemy(9,{enemyIdx:i});
        e.entering=false;e.x=e.homeX=1060;e.y=e.homeY=100+i*115;e.fireCooldown=0.2+i*0.1;
      }
      const secs=Math.max(0,Math.min(10,Number(params.get('simSeconds')) || 0));
      for(let i=0;i<secs*25;i++) updateGame(0.04);
    } else if (params.get('reward')) {
      const rt = Number(params.get('reward')) || 2;
      openRewardSelection(rt);
    } else if (params.get('tier13Wave') === '1' || params.get('tier14Wave') === '1' || params.get('tier15Wave') === '1') {
      const waveTier = params.get('tier15Wave') === '1' ? 15 : (params.get('tier14Wave') === '1' ? 14 : 13);
      state.phase = 'WAVE';
      state.currentTier = waveTier;
      for (let i = 1; i <= 4; i++) {
        const e = spawnWaveEnemy(waveTier, { enemyIdx: i });
        e.entering = false;
        e.x = e.homeX = 1040;
        e.y = e.homeY = 120 + (i - 1) * 165;
        e.fireCooldown = 0.25 + i * 0.1;
      }
      const secs = Math.max(0, Math.min(10, Number(params.get('simSeconds')) || 0));
      for (let i = 0; i < secs * 25; i++) updateGame(0.04);
    } else if (params.get('phase') === 'boss') {
      if (params.get('inv') === '1') state.debugInvincible = true;
      const t = getPatternTier(Number(params.get('tier')) || 1);
      state.currentTier = t;
      state.cumulativeWaveTime = getStageNumber(t) * CONFIG.WAVE_DURATION;
      startTierBoss(t);
      state.boss.entering = false;
      if(state.boss.kind!=='CHAIN_BOSS')state.boss.x = state.boss.homeX;
      if(params.get('p3')==='1' && t===12) {enterErrorPhase3(state.boss);state.player.x=CONFIG.CANVAS_WIDTH/2;}
      if(params.get('p3')==='1' && t===13) {
        enterTier13Phase3(state.boss);
        if(params.get('magWave')==='1')fireTier13MagneticWave(state.boss);
        if(params.get('p3End')==='1')startTier13Phase3Ending(state.boss);
      }
      if(params.get('p3')==='1' && t===14) {
        enterTier14Phase3(state.boss);
        if(params.get('p3Hour') !== null) advanceTier14Phase3ToHour(state.boss, Number(params.get('p3Hour')) || 0);
        if(params.get('p3Exec')==='1') advanceTier14Phase3ToHour(state.boss, 12);
      }
      if((params.get('swords')==='1' || params.get('swordDash')==='1') && t===14) {
        triggerTier14SwordThrust(state.boss, -1);
        triggerTier14SwordThrust(state.boss, 1);
      }
      if(params.get('swordSlash')==='1' && t===14) {
        triggerTier14SwordSlash(state.boss, -1);
        triggerTier14SwordSlash(state.boss, 1);
      }
      if(params.get('zones')==='1' && t===14) {
        spawnRandomBossChronoZones(state.boss);
        fireTier14BossPattern(state.boss);
      }
      if(params.get('railgun')==='1' && t===13) {fireTier13GravityRailgun(state.boss);}
      if(params.get('handAttack') && t===12)previewErrorHandAttack(params.get('handAttack'));
      if(params.get('errorPulse')==='1' && t===12) {beginErrorWave(state.boss);}
      if(params.get('emp')==='1' && t===10) state.boss.empCooldown=0.25;
      if(params.get('sweeps')==='1' && t===9) {state.boss.hp=state.boss.maxHp*0.60;state.boss.attackTimer=100;}
      if(params.get('electricLaser')==='1' && t===9) startElectricBossLasers(state.boss);
      if(t===15) {
        if(params.get('acidSpray')==='1') {
          startTier15AcidSpray(state.boss);
          state.boss.acidTimer = 0.01;
        }
        if(params.get('acidDrum')==='1') launchTier15AcidDrums(state.boss);
        if(params.get('acidBomb')==='1') {
          const m = getWorldMuzzles(state.boss.x, state.boss.y, state.boss.spec, false, state.boss.scale);
          const core = m[2] || { x: state.boss.x, y: state.boss.y };
          fireAcidCoreBomb(core.x, core.y, state.player?.x ?? 320, state.player?.y ?? 362);
        }
      }
      if (params.get('p2') === '1' && CONFIG.BOSS_PHASE2_THRESHOLDS[t]) {
        state.boss.hp = Math.max(1, Math.floor(state.boss.maxHp * CONFIG.BOSS_PHASE2_THRESHOLDS[t]));
        checkAndTriggerBossPhase2(state.boss);
        if (t === 14 && params.get('timeStop') === '1') startTier14TimeStop(state.boss);
        if (t === 14 && params.get('bulletRewind') === '1') {
          state.boss.rewindCooldown = 99;
          fireTier14BossPattern(state.boss);
          for (let si = 0; si < 20; si++) updateGame(0.04);
          startTier14BulletRewind(state.boss);
          state.boss.p2EdgeFade = 1;
        }
        if (t === 14 && params.get('rewind') === '1') {
          state.boss.p2EdgeFade = 0;
          state.boss.rewindCooldown = 99;
          for (let si = 0; si < 135; si++) {
            const ang = si * 0.08;
            state.player.x = 270 + Math.cos(ang) * 145;
            state.player.y = 362 + Math.sin(ang) * 155;
            updateGame(0.04);
          }
          startTier14Rewind(state.boss);
        }
        if (t === 13 && params.get('whiteHole') === '1' && state.boss.singularityCore) {
          state.boss.singularityCore.phase = 'WHITE_HOLE';
          state.boss.singularityCore.timer = 0.2;
          state.boss.singularityCore.shotTimer = 0.2;
        }
        if (t === 13 && params.get('suckDemo') === '1' && state.boss.singularityCore) {
          state.boss.singularityCore.phase = 'BLACK_HOLE';
          state.boss.singularityCore.timer = 1.0;
          state.debugInvincible = false;
          state.player.x = state.boss.singularityCore.x - 42;
          state.player.y = state.boss.singularityCore.y;
          killPlayerBySingularity(state.boss.singularityCore);
        }
      }
      if (params.get('ult') === '1' && t === 8) {
        startTier8UltimateLasers(state.boss);
      }
      if (params.get('p3') === '1' && t === 8) {
        enterTier8Phase3(state.boss);
        const mode = params.get('p3Mode');
        if (mode === 'formation') {
          triggerTier8P3Formation(state.boss, params.get('p3Kind') || null, params.get('p3Var') || null);
        } else if (mode === 'wheel') {
          state.boss.tier8P3.remaining = CONFIG.TIER8_P3_WHEEL_TIME;
          startTier8P3Wheel(state.boss);
        } else if (mode === 'ending') {
          state.boss.tier8P3.remaining = CONFIG.TIER8_P3_WHEEL_TIME;
          startTier8P3Wheel(state.boss);
          for (let i = 0; i < 30; i++) updateGame(0.04);
          startTier8Phase3Ending(state.boss);
        }
      }
      if (params.get('rush') === '1' && t === 5) {
        state.boss.dashState = 'WARN';
        state.boss.dashTimer = 0.85;
        state.boss.dashY = 362;
      }
      if (params.get('simSeconds')) {
        const secs = Number(params.get('simSeconds')) || 2;
        for (let i = 0; i < secs * 25; i++) updateGame(0.04);
      }
      if (t === 15 && params.get('acidExposure') !== null && state.player) {
        const expVal = Math.max(0, Math.min(100, Number(params.get('acidExposure')) || 0));
        state.player.acidExposure = expVal;
        state.player.acidExposureFlash = expVal > 0 ? 0.30 : 0;
        if (expVal >= 100 && !state.debugInvincible) killPlayerByAcidExposure();
      }
    } else if (params.get('phase') === 'shadow') {
      state.currentTier = 8;
      state.cumulativeWaveTime = 8 * CONFIG.WAVE_DURATION;
      startShadowBoss();
      state.boss.entering = false;
      state.boss.x = state.boss.homeX;
      for (let i = 0; i < 20; i++) updateGame(0.08);
    } else if (params.get('phase') === 'revealed') {
      state.currentTier = 8;
      state.cumulativeWaveTime = 8 * CONFIG.WAVE_DURATION;
      startRevealedFinalBoss();
      state.boss.entering = false;
      state.boss.revealTimer = 0;
      if (params.get('rush') === '1') {
        startFinalSweep(state.boss, 1);
        state.boss.attackTimer = 2.2;
      }
      if (params.get('escortLasers') === '1' && state.escorts.length >= 2) {
        spawnEscortLaser(state.escorts[0]);
        spawnEscortLaser(state.escorts[2]);
      }
      const simSteps = Number(params.get('simSteps')) || 25;
      for (let i = 0; i < simSteps; i++) updateGame(0.08);
    } else if (params.get('simSeconds')) {
      const secs = Number(params.get('simSeconds')) || 5;
      for (let i = 0; i < secs * 20; i++) updateGame(0.05);
    }

    if(params.get('chainCurrentPreview')==='1'&&state.boss?.kind==='CHAIN_BOSS') {
      const b=state.boss,index=b.segments.findIndex((p,i)=>i>0&&p.x>150&&p.x<1100&&p.y>150&&p.y<600&&isChainCorridorPart(b,p,i));
      if(index>0){const beam=fireChainLaser(b,index);beam.stage=3;beam.stageTimer=beam.stage3Time;beam.elapsed=1.5;}
    }
    if(params.get('chainWhip')==='1'&&state.boss?.kind==='CHAIN_BOSS'&&state.boss.pathState==='P2_LASER')beginChainFrontStrike(state.boss,'WHIP');
    if(params.get('chainStrike')==='1' && state.boss?.kind==='CHAIN_BOSS' && state.boss.pathState==='P2_LASER')beginChainFrontStrike(state.boss);
    if((params.get('motionSeconds')||params.get('whipSeconds'))&&state.boss?.frontStrike) {
      const seconds=Math.max(0,Math.min(12,Number(params.get('motionSeconds')||params.get('whipSeconds'))||0)),p=state.player;
      try {p.invulnTimer=1e6;p.fireCooldown=1e6;for(let t=0;t<seconds-1e-9;t+=1/120)updateGame(Math.min(1/120,seconds-t));}
      finally {p.hp=p.maxHp;p.invulnTimer=0;p.hitFlashTimer=0;p.fireCooldown=.15;}
    }
    if(params.get('supplies')==='1') {
      spawnSupply(state.player.x+160,state.player.y);spawnSupply(state.player.x+320,state.player.y-100);
      spawnMeteorFromWarning({y:state.player.y+170,speed:480});state.meteors[0].x=950;
    }
    if(params.get('errorNodes')==='1' && state.boss?.tier===12) {
      const b=state.boss;b.hp=b.maxHp*0.5;checkAndTriggerBossPhase2(b);createErrorNodes(b);openErrorNodeWindow(b);
      applyErrorCorruption();
    }
    if(params.get('errorScreen')==='1')state.errorFx.remaining=4.6;
    if(params.get('supplyChoice')==='1') {state.pendingSupplyChoices++;openPendingSupplyChoice();}
    updateHudBadges();
    if(params.get('shock')==='1') {state.player.invulnTimer=0;damagePlayer(1,'ELECTRIC TEST',0.3,'Cyan');updateHudBadges();}
    if (params.get('paused') === '1') togglePause();
    if(params.get('errorPreview')==='1' && state.mode==='PAUSED')hideOverlay();
    fitCanvasToViewport();
    renderGame();
    requestAnimationFrame(rafLoop);
  });
})();
