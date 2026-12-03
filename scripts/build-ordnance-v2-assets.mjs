// Compile crisp cel-shaded arcade pixel-art spritesheets for Tier 06 Ordnance:
// Wing Missiles, Metal-Slug-style Fireball Explosions, Crimson Suicide Blasts, and Tactical Reticles.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'assets', 'effects', 'Ordnance_V2');
const TAU = Math.PI * 2;

function crc(b) {
  let c = 0xffffffff;
  for (const v of b) {
    c ^= v;
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ ((c & 1) ? 0xedb88320 : 0);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function encodePng(img) {
  const chunk = (tag, d) => {
    const t = Buffer.from(tag);
    const n = Buffer.alloc(4);
    const c = Buffer.alloc(4);
    n.writeUInt32BE(d.length);
    c.writeUInt32BE(crc(Buffer.concat([t, d])));
    return Buffer.concat([n, t, d, c]);
  };
  const hdr = Buffer.alloc(13);
  hdr.writeUInt32BE(img.w);
  hdr.writeUInt32BE(img.h, 4);
  hdr[8] = 8;
  hdr[9] = 6;
  const rows = [];
  for (let y = 0; y < img.h; y++) {
    rows.push(Buffer.from([0]), img.data.subarray(y * img.w * 4, (y + 1) * img.w * 4));
  }
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', hdr),
    chunk('IDAT', zlib.deflateSync(Buffer.concat(rows))),
    chunk('IEND', Buffer.alloc(0))
  ]);
}

const createImage = (w, h) => ({ w, h, data: Buffer.alloc(w * h * 4) });

function setPx(im, x, y, rgba, yMin = 0, yMax = im.h) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  if (ix < 0 || iy < yMin || ix >= im.w || iy >= yMax) return;
  const idx = (iy * im.w + ix) * 4;
  im.data[idx] = rgba[0];
  im.data[idx + 1] = rgba[1];
  im.data[idx + 2] = rgba[2];
  im.data[idx + 3] = rgba.length > 3 ? rgba[3] : 255;
}

function getPx(im, x, y, yMin = 0, yMax = im.h) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  if (ix < 0 || iy < yMin || ix >= im.w || iy >= yMax) return [0, 0, 0, 0];
  const idx = (iy * im.w + ix) * 4;
  return [im.data[idx], im.data[idx + 1], im.data[idx + 2], im.data[idx + 3]];
}

function hash2(n, s = 1) {
  const v = Math.sin(n * 127.1 + s * 311.7) * 43758.5453123;
  return v - Math.floor(v);
}

// Add a crisp 1px dark silhouette around opaque pixels within [yMin, yMax)
function applyOutlinePass(im, yMin, yMax, outlineRgba) {
  const w = im.w;
  const h = yMax - yMin;
  const snap = Buffer.from(im.data.subarray(yMin * w * 4, yMax * w * 4));
  const isOpaque = (x, ly) => {
    if (x < 0 || x >= w || ly < 0 || ly >= h) return false;
    return snap[(ly * w + x) * 4 + 3] >= 128;
  };
  for (let ly = 0; ly < h; ly++) {
    for (let x = 0; x < w; x++) {
      if (isOpaque(x, ly)) continue;
      if (isOpaque(x - 1, ly) || isOpaque(x + 1, ly) || isOpaque(x, ly - 1) || isOpaque(x, ly + 1)) {
        setPx(im, x, yMin + ly, outlineRgba, yMin, yMax);
      }
    }
  }
}

// -----------------------------------------------------------------------------
// 1. Wing_Missile_Sheet.png (48x144 -> 6 frames of 48x24, nose pointing RIGHT)
// -----------------------------------------------------------------------------
function buildWingMissileSheet() {
  const W = 48;
  const H = 24;
  const FRAMES = 6;
  const im = createImage(W, H * FRAMES);

  const COL_OUTLINE = [20, 16, 28, 255];
  const COL_WARHEAD_HI = [255, 224, 178, 255];
  const COL_WARHEAD_TOP = [255, 72, 82, 255];
  const COL_WARHEAD_MID = [226, 24, 48, 255];
  const COL_WARHEAD_DARK = [132, 12, 34, 255];

  const COL_HAZARD_YEL = [255, 214, 48, 255];
  const COL_HAZARD_BLK = [34, 28, 44, 255];

  const COL_BODY_GLEAM = [242, 247, 255, 255];
  const COL_BODY_LIGHT = [194, 206, 228, 255];
  const COL_BODY_MID = [124, 138, 166, 255];
  const COL_BODY_DARK = [66, 74, 98, 255];
  const COL_NOZZLE = [48, 52, 70, 255];
  const COL_NOZZLE_RIM = [94, 104, 126, 255];

  const COL_FIN_BRIGHT = [255, 88, 92, 255];
  const COL_FIN_MID = [204, 24, 46, 255];
  const COL_FIN_DARK = [118, 12, 30, 255];

  const COL_CORE = [255, 252, 230, 255];
  const COL_YEL = [255, 222, 68, 255];
  const COL_ORG = [255, 124, 24, 255];
  const COL_RED = [224, 36, 24, 255];

  const cy = 11.5;

  for (let f = 0; f < FRAMES; f++) {
    const y0 = f * H;
    const yMax = y0 + H;

    // Animated afterburner plume (x = 1..15) painted before/under outline pass on exhaust,
    // wait — outline only hull first, then overlay hot glowing plasma plume + embers!
    // Actually paint hull cleanly first -> outline -> then overlay glowing afterburner flame cleanly.
    // Tail fins (swept sweptback wings at x = 16..24)
    for (let x = 16; x <= 24; x++) {
      const finReach = 3.5 + ((24 - x) / 8) * 5.2;
      for (let dy = -Math.ceil(finReach); dy <= Math.ceil(finReach); dy++) {
        if (Math.abs(dy) < 3) continue;
        const y = cy + dy;
        const isEdge = Math.abs(dy) > finReach - 1.0;
        const col = dy < 0
          ? (isEdge || x <= 18 ? COL_FIN_BRIGHT : COL_FIN_MID)
          : (isEdge || x <= 18 ? COL_FIN_DARK : COL_FIN_MID);
        setPx(im, x, y0 + y, col, y0, yMax);
      }
    }

    // Small forward control canards (x = 32..35)
    for (let x = 32; x <= 35; x++) {
      const reach = 3.2 + (35 - x) * 0.65;
      setPx(im, x, y0 + cy - Math.round(reach), COL_BODY_MID, y0, yMax);
      setPx(im, x, y0 + cy + Math.round(reach), COL_BODY_DARK, y0, yMax);
    }

    // Main fuselage + tapered ogive warhead (x = 15..46)
    for (let x = 15; x <= 46; x++) {
      let halfH = 3.5;
      if (x >= 38) {
        const t = (x - 38) / 8.2;
        halfH = Math.max(0.4, 3.6 * Math.pow(Math.max(0, 1 - t * t), 0.72));
      } else if (x <= 16) {
        halfH = 2.8;
      }

      for (let py = Math.floor(cy - halfH); py <= Math.ceil(cy + halfH); py++) {
        if (Math.abs(py - cy) > halfH + 0.15) continue;
        const relY = py - cy;
        let col;

        if (x <= 16) {
          col = relY < -0.5 ? COL_NOZZLE_RIM : COL_NOZZLE;
        } else if (x >= 37) {
          // Crimson warhead cone
          if (relY < -halfH * 0.45 && x <= 43) col = COL_WARHEAD_HI;
          else if (relY < 0.2) col = COL_WARHEAD_TOP;
          else if (relY < halfH * 0.55) col = COL_WARHEAD_MID;
          else col = COL_WARHEAD_DARK;
        } else if (x >= 34 && x <= 36) {
          // Hazard diagonal yellow/black collar band
          const stripe = ((x + Math.round(relY + 4) + (f % 2 === 0 ? 0 : 0)) % 2 === 0);
          col = stripe ? COL_HAZARD_YEL : COL_HAZARD_BLK;
        } else {
          // Armored titanium fuselage with top specular gleam & bottom shadow
          if (relY <= -2.2) col = COL_BODY_GLEAM;
          else if (relY <= -0.3) col = COL_BODY_LIGHT;
          else if (relY <= 1.8) col = COL_BODY_MID;
          else col = COL_BODY_DARK;

          // Subtle dorsal panel seam & blinking armed LED at x=26..27
          if (x === 25 && Math.abs(relY) <= 2.4) col = COL_BODY_DARK;
          if ((x === 27 || x === 28) && relY >= -1.8 && relY <= -0.6) {
            col = f % 2 === 0 ? [255, 76, 98, 255] : [255, 232, 128, 255];
          }
        }
        setPx(im, x, y0 + py, col, y0, yMax);
      }
    }

    // Crisp 1px dark outline around entire missile fuselage, warhead & fins
    applyOutlinePass(im, y0, yMax, COL_OUTLINE);

    // Animated roaring rocket exhaust behind nozzle (x = 14 down to 2)
    const lengthCycle = [12, 10, 13, 9, 11, 12][f];
    const wobble = [0, -1, 1, 0, 1, -1][f];
    for (let dx = 0; dx < lengthCycle; dx++) {
      const px = 14 - dx;
      const t = dx / Math.max(1, lengthCycle - 1);
      const halfSpan = dx <= 2 ? 2.6 - dx * 0.18 : Math.max(0.55, 2.3 * (1 - t * 0.88));
      const rowShift = t > 0.45 ? wobble * 0.65 : 0;

      for (let py = Math.floor(cy - halfSpan); py <= Math.ceil(cy + halfSpan); py++) {
        const d = Math.abs(py - (cy + rowShift));
        if (d > halfSpan + 0.12) continue;
        let col;
        if (t < 0.28 && d < halfSpan * 0.58) col = COL_CORE;
        else if (t < 0.54 && d < halfSpan * 0.72) col = COL_YEL;
        else if (t < 0.82) col = COL_ORG;
        else col = COL_RED;
        setPx(im, px, y0 + py, col, y0, yMax);
      }
    }

    // Detached flying rocket sparks trailing behind the jet plume
    const sparkX1 = 2 + (f % 3);
    const sparkX2 = 4 + ((f * 2 + 1) % 5);
    setPx(im, sparkX1, y0 + cy + wobble, f % 2 === 0 ? COL_YEL : COL_ORG, y0, yMax);
    setPx(im, sparkX2, y0 + cy - (wobble || 1) * 2, COL_RED, y0, yMax);
    setPx(im, 14, y0 + Math.round(cy), COL_CORE, y0, yMax);
  }

  return im;
}

// -----------------------------------------------------------------------------
// 2 & 3. Cel-Shaded Cauliflower Pixel Explosions (Missile & Crimson Suicide)
// -----------------------------------------------------------------------------
function buildExplosionSheet(variant) {
  const S = 96;
  const FRAMES = 10;
  const im = createImage(S, S * FRAMES);
  const cx = S / 2 - 0.5;
  const cy = S / 2 - 0.5;
  const isSuicide = variant === 'SUICIDE';

  // Curated 7-stop cel palettes (highest heat -> darkest soot) + crisp dark outline
  const pal = isSuicide
    ? {
        outline: [20, 10, 22, 255],
        smokeDark: [52, 22, 44, 255],
        smokeMid: [110, 28, 62, 255],
        crimson: [212, 20, 58, 255],
        hot: [255, 68, 96, 255],
        bright: [255, 212, 118, 255],
        core: [255, 248, 255, 255],
        ring: [255, 132, 168, 255]
      }
    : {
        outline: [24, 18, 28, 255],
        smokeDark: [66, 48, 64, 255],
        smokeMid: [122, 62, 50, 255],
        crimson: [216, 44, 24, 255],
        hot: [255, 126, 20, 255],
        bright: [255, 224, 64, 255],
        core: [255, 252, 234, 255],
        ring: [255, 232, 138, 255]
      };

  // Pre-seed deterministic cauliflower explosion puffs expanding outward
  const lobes = [];
  lobes.push({ ang: 0.4, distFrac: 0.04, rBase: 0.40, swirl: 0.12 });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + (hash2(i, 3) - 0.5) * 0.36 + (isSuicide ? 0.35 : 0);
    lobes.push({
      ang: a,
      distFrac: 0.32 + hash2(i, 7) * 0.16,
      rBase: 0.31 + hash2(i, 11) * 0.11,
      swirl: (i % 2 === 0 ? 1 : -1) * 0.18
    });
  }
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * TAU + 0.24 + (hash2(i, 19) - 0.5) * 0.30;
    lobes.push({
      ang: a,
      distFrac: 0.56 + hash2(i, 23) * 0.20,
      rBase: 0.21 + hash2(i, 29) * 0.10,
      swirl: (i % 2 === 0 ? -1 : 1) * 0.20
    });
  }

  for (let f = 0; f < FRAMES; f++) {
    const y0 = f * S;
    const yMax = y0 + S;
    const t = f / (FRAMES - 1); // 0 .. 1

    const expandR = S * (0.17 + Math.pow(t, 0.55) * 0.30);
    const holeFrac = Math.max(0, (t - 0.52) / 0.48);

    // Frame 0-2: sharp expanding pixel shockwave ring
    if (f <= 2) {
      const shockR = S * (0.27 + f * 0.11);
      for (let py = 0; py < S; py++) {
        for (let px = 0; px < S; px++) {
          const d = Math.hypot(px - cx, py - cy);
          if (Math.abs(d - shockR) <= (f === 0 ? 1.35 : 0.9)) {
            setPx(im, px, y0 + py, f === 0 ? pal.core : pal.ring, y0, yMax);
          }
          if (isSuicide && f <= 1 && Math.abs(d - shockR * 0.68) <= 0.85) {
            setPx(im, px, y0 + py, pal.hot, y0, yMax);
          }
        }
      }
    }

    // Frame 0-2: crisp radial starburst spikes
    if (f <= 1 || (isSuicide && f <= 2)) {
      const spikeCount = isSuicide ? 8 : 6;
      const spikeLen = S * (f === 0 ? 0.45 : f === 1 ? 0.34 : 0.25);
      for (let s = 0; s < spikeCount; s++) {
        const ang = (s / spikeCount) * TAU + (isSuicide ? f * 0.18 : 0.35);
        const ca = Math.cos(ang);
        const sa = Math.sin(ang);
        for (let step = 4; step <= spikeLen; step += 0.6) {
          const wFrac = Math.max(0.4, (1 - step / spikeLen) * (f === 0 ? 2.4 : 1.7));
          const sx = cx + ca * step;
          const sy = cy + sa * step;
          for (let ox = -Math.ceil(wFrac); ox <= Math.ceil(wFrac); ox++) {
            for (let oy = -Math.ceil(wFrac); oy <= Math.ceil(wFrac); oy++) {
              if (ox * ox + oy * oy <= wFrac * wFrac) {
                const col = step < spikeLen * 0.42 ? pal.core : (step < spikeLen * 0.72 ? pal.bright : pal.hot);
                setPx(im, sx + ox, y0 + sy + oy, col, y0, yMax);
              }
            }
          }
        }
      }
    }

    // Compute active puff lobes & asymmetrical dissipation voids for late smoke frames
    const activeLobes = [];
    for (let li = 0; li < lobes.length; li++) {
      const l = lobes[li];
      if (li === 0 && t > 0.56) continue;
      const lateShrink = t > 0.60 ? 1 - ((t - 0.60) / 0.40) * 0.48 : 1.0;
      const dist = l.distFrac * expandR * (1 + t * 0.44);
      const r = Math.max(1.8, l.rBase * expandR * lateShrink);
      const ang = l.ang + l.swirl * t;
      activeLobes.push({
        x: cx + Math.cos(ang) * dist,
        y: cy + Math.sin(ang) * dist - t * 3.8,
        r
      });
    }

    const voidSpots = holeFrac > 0 ? [0, 1, 2].map(vi => {
      const va = vi * 2.15 + (isSuicide ? 0.6 : 0.1);
      const vd = S * (0.04 + 0.09 * holeFrac);
      return {
        x: cx + Math.cos(va) * vd,
        y: cy - t * 3.8 + Math.sin(va) * vd,
        r: S * (0.06 + 0.14 * holeFrac)
      };
    }) : [];

    // Rasterize volumetric cel-shaded fireball + billowing smoke
    for (let py = 2; py < S - 2; py++) {
      for (let px = 2; px < S - 2; px++) {
        if (voidSpots.length) {
          let carved = false;
          for (const vs of voidSpots) {
            const lumNoise = Math.sin(px * 0.31 + py * 0.23 + f) * 2.0;
            if (Math.hypot(px - vs.x, py - vs.y) < vs.r + lumNoise) {
              carved = true;
              break;
            }
          }
          if (carved) continue;
        }

        let bestHeat = -1;
        for (const lb of activeLobes) {
          const dx = px - lb.x;
          const dy = py - lb.y;
          const dist = Math.hypot(dx, dy);
          const lump = 1 + 0.14 * Math.sin(px * 0.34 + dy * 0.25 + lb.x * 0.17) +
            0.09 * Math.cos(py * 0.41 - dx * 0.31);
          const effR = lb.r * lump;
          if (dist <= effR) {
            const normD = dist / Math.max(1, effR);
            const lightBias = (-dx * 0.62 - dy * 0.72) / Math.max(1, effR);
            const lobeHeat = (1 - normD * normD) * 0.88 + lightBias * 0.34;
            if (lobeHeat > bestHeat) bestHeat = lobeHeat;
          }
        }

        if (bestHeat <= 0) continue;

        const centerProx = Math.max(0, 1 - Math.hypot(px - cx, py - cy) / Math.max(1, expandR * 1.08));
        // Curate color band curve so Frames 2-6 show chunky multi-tier fire->crimson->smoke folds
        const globalTemp = (0.94 - t * 1.12) + centerProx * 0.32 + bestHeat * 0.56;

        let col;
        if (f <= 2 && globalTemp > 1.32) col = pal.core;
        else if (globalTemp > 1.06) col = pal.bright;
        else if (globalTemp > 0.76) col = pal.hot;
        else if (globalTemp > 0.52) col = pal.crimson;
        else if (globalTemp > 0.29) col = pal.smokeMid;
        else col = pal.smokeDark;

        setPx(im, px, y0 + py, col, y0, yMax);
      }
    }

    // Crisp 1px dark soot border around cauliflower puff silhouette on frames 1..9
    if (f >= 1 && f <= 9) {
      applyOutlinePass(im, y0, yMax, pal.outline);
    }

    // Flying glowing shrapnel chunks & embers outside main cloud (frames 1..8)
    if (f >= 1 && f <= 8) {
      const emberCount = isSuicide ? 16 : 12;
      for (let ei = 0; ei < emberCount; ei++) {
        const ang = (ei / emberCount) * TAU + hash2(ei, 41) * 0.45;
        const spd = 0.68 + hash2(ei, 53) * 0.55;
        const rEmber = expandR * (0.62 + t * 0.95 * spd);
        const ex = cx + Math.cos(ang) * rEmber;
        const ey = cy + Math.sin(ang) * rEmber - t * 2.5;
        const col = ei % 3 === 0 ? pal.bright : (ei % 3 === 1 ? pal.hot : pal.crimson);
        setPx(im, ex, y0 + ey, col, y0, yMax);
        if (f <= 4 && ei % 2 === 0) {
          setPx(im, ex - Math.cos(ang), y0 + ey - Math.sin(ang), pal.crimson, y0, yMax);
        }
      }
    }
  }

  return im;
}

// -----------------------------------------------------------------------------
// 4. Ordnance_Reticle_Sheet.png (64x384 -> 6 frames of 64x64)
// -----------------------------------------------------------------------------
function buildReticleSheet() {
  const S = 64;
  const FRAMES = 6;
  const im = createImage(S, S * FRAMES);
  const cx = S / 2 - 0.5;
  const cy = S / 2 - 0.5;

  const COL_OUTLINE = [20, 14, 24, 255];
  const COL_RED = [255, 74, 98, 255];
  const COL_ORANGE = [255, 162, 48, 255];
  const COL_GOLD = [255, 236, 138, 255];
  const COL_CORE = [255, 252, 240, 255];

  for (let f = 0; f < FRAMES; f++) {
    const y0 = f * S;
    const yMax = y0 + S;
    const pulse = Math.round(Math.sin((f / FRAMES) * TAU) * 2.5);
    const armDist = 21 + pulse;
    const armLen = 9;
    const hotFrame = f % 2 === 0;

    // 4 Corner Tactical Lock Brackets (thick 2px bars with dark outline applied afterward)
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        const bx = cx + sx * armDist;
        const by = cy + sy * armDist;
        for (let k = 0; k < armLen; k++) {
          const px1 = bx - sx * k;
          const py2 = by - sy * k;
          for (let t = 0; t <= 1; t++) {
            setPx(im, px1, y0 + by - sy * t, k < 3 ? COL_GOLD : COL_RED, y0, yMax);
            setPx(im, bx - sx * t, y0 + py2, k < 3 ? COL_GOLD : COL_RED, y0, yMax);
          }
        }
      }
    }

    // 4 Cardinal Aim Ticks pointing inward
    const tickOuter = 16 + Math.round(pulse * 0.5);
    const tickInner = 9;
    for (let r = tickInner; r <= tickOuter; r++) {
      const col = r < tickInner + 3 ? COL_GOLD : COL_ORANGE;
      setPx(im, cx, y0 + cy - r, col, y0, yMax);
      setPx(im, cx, y0 + cy + r, col, y0, yMax);
      setPx(im, cx - r, y0 + cy, col, y0, yMax);
      setPx(im, cx + r, y0 + cy, col, y0, yMax);
    }

    // Central pulsing hazard diamond crosshair
    const dRadius = hotFrame ? 4 : 3;
    for (let dy = -dRadius; dy <= dRadius; dy++) {
      for (let dx = -dRadius; dx <= dRadius; dx++) {
        const man = Math.abs(dx) + Math.abs(dy);
        if (man === dRadius) {
          setPx(im, cx + dx, y0 + cy + dy, hotFrame ? COL_CORE : COL_GOLD, y0, yMax);
        } else if (man === 0) {
          setPx(im, cx, y0 + cy, COL_RED, y0, yMax);
        }
      }
    }

    applyOutlinePass(im, y0, yMax, COL_OUTLINE);
  }

  return im;
}

fs.mkdirSync(outDir, { recursive: true });
const sheets = [
  ['Wing_Missile_Sheet.png', buildWingMissileSheet()],
  ['Missile_Explosion_Sheet.png', buildExplosionSheet('MISSILE')],
  ['Suicide_Blast_Sheet.png', buildExplosionSheet('SUICIDE')],
  ['Ordnance_Reticle_Sheet.png', buildReticleSheet()]
];

for (const [name, im] of sheets) {
  const dest = path.join(outDir, name);
  fs.writeFileSync(dest, encodePng(im));
  console.log(`Generated ${name} (${im.w}x${im.h})`);
}
