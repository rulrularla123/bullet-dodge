// Compile crisp 6-frame flying-animated vertical spritesheets from the user's two bullet sprites.
// Outputs:
//   assets/bullets/Player_Energy_Bolt_Sheet.png (24x72 -> 6 frames of 24x12, rotated right)
//   assets/bullets/Player_Energy_Wave_Sheet.png (30x216 -> 6 frames of 30x36, black BG keyed out)
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'assets', 'bullets');
const previewOut = process.env.BULLET_PREVIEW_PATH || '';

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

function blendPx(im, x, y, rgba, yMin = 0, yMax = im.h) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  if (ix < 0 || iy < yMin || ix >= im.w || iy >= yMax) return;
  const sa = (rgba.length > 3 ? rgba[3] : 255) / 255;
  if (sa <= 0) return;
  const idx = (iy * im.w + ix) * 4;
  const da = im.data[idx + 3] / 255;
  const oa = sa + da * (1 - sa);
  if (oa <= 0) return;
  im.data[idx] = Math.round((rgba[0] * sa + im.data[idx] * da * (1 - sa)) / oa);
  im.data[idx + 1] = Math.round((rgba[1] * sa + im.data[idx + 1] * da * (1 - sa)) / oa);
  im.data[idx + 2] = Math.round((rgba[2] * sa + im.data[idx + 2] * da * (1 - sa)) / oa);
  im.data[idx + 3] = Math.round(oa * 255);
}

function getPx(im, x, y, yMin = 0, yMax = im.h) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  if (ix < 0 || iy < yMin || ix >= im.w || iy >= yMax) return [0, 0, 0, 0];
  const idx = (iy * im.w + ix) * 4;
  return [im.data[idx], im.data[idx + 1], im.data[idx + 2], im.data[idx + 3]];
}

function sameRgb(a, b) {
  return a[3] > 0 && a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
}

// Exact palette from the user's uploaded sprites
const C_OUTER = [3, 169, 244, 255];
const C_MID = [107, 211, 255, 255];
const C_LIGHT = [166, 230, 255, 255];
const C_WHITE = [255, 255, 255, 255];

const withAlpha = (rgba, alpha) => [rgba[0], rgba[1], rgba[2], Math.round(alpha)];

// Source 1: media_1796278509768_a7169ea2.png active 6x14 bbox (cols 7..12, rows 8..21), pointing UP
const BOLT_SRC = [
  '..OO..',
  '.OMMO.',
  '.OMMO.',
  '.OMMO.',
  'OOMMOO',
  'OMLMMO',
  'OMLLMO',
  'OMWLMO',
  'OMWLMO',
  'WWWLLW',
  'W.WLLW',
  'W.WWWW',
  '..W.W.',
  '....L.'
];

const BOLT_CHAR = { O: C_OUTER, M: C_MID, L: C_LIGHT, W: C_WHITE };

// Source 2: media_1796278411119_d2bab399.png (20x32, pointing RIGHT; '#' = opaque black background -> transparent)
const WAVE_SRC = [
  '###*********########',
  '##***@@@@****#######',
  '##@@@@@@@@****######',
  '#==++@@@@@@****#####',
  '##==+++@@@@@***#####',
  '##===+++@@@@@***####',
  '####=++++@@@@***####',
  '======+++@@@@***####',
  '#####=++++@@@@***###',
  '####==++++@@@@***###',
  '#===++++++@@@@***###',
  '######=+++@@@@***###',
  '####===+++@@@@****##',
  '######++++@@@@@***##',
  '#####==++++@@@@***##',
  '##===++++++@@@@***##',
  '######=++++@@@@***##',
  '####===+++@@@@****##',
  '######=+++@@@@@***##',
  '#####==+++@@@@****##',
  '###=++++++@@@@***###',
  '===###=+++@@@@***###',
  '#####=++++@@@@***###',
  '###=++++++@@@@***###',
  '#####=+++@@@@***####',
  '#==++++++@@@@***####',
  '==++++++@@@@@***####',
  '##=++++@@@@@***#####',
  '#==++@@@@@@****#####',
  '##@@@@@@@@****######',
  '##***@@@@****#######',
  '###*********########'
];

const WAVE_CHAR = { '*': C_OUTER, '@': C_MID, '+': C_LIGHT, '=': C_WHITE };

function buildEnergyBoltSheet() {
  const fw = 24;
  const fh = 12;
  const frames = 6;
  const im = createImage(fw, fh * frames);
  const ox = 9;
  const oy = 3;

  // Tail exhaust & flying spark schedules across the 6-frame seamless loop
  const tongueLenOffsets = [
    [0, 1, -1],
    [1, 0, 1],
    [2, -1, 0],
    [1, 1, 1],
    [0, 2, 0],
    [-1, 1, 2]
  ];
  const finShearX = [11, 8, 5, 10, 7, 4];

  for (let f = 0; f < frames; f++) {
    const y0 = f * fh;
    const y1 = y0 + fh;

    // 1. Place rotated 90deg CW base hull & nose (rx = 13 - r => nose tip right, ry = c => 0..5)
    // Preserve nose + shoulder fins firmly (rx >= 4), animate rear exhaust columns cleanly below
    for (let r = 0; r < BOLT_SRC.length; r++) {
      for (let c = 0; c < BOLT_SRC[r].length; c++) {
        const ch = BOLT_SRC[r][c];
        if (ch === '.') continue;
        const rx = 13 - r;
        const ry = c;
        if (rx < 4) continue; // animated by dynamic exhaust tongues & wake sparks
        let col = BOLT_CHAR[ch];
        // Pulse the bright inner core between ice-light and pure white smoothly along travel axis
        if (rx >= 5 && rx <= 8 && (ry === 2 || ry === 3) && sameRgb(col, C_LIGHT)) {
          if (f === 1 || f === 2 || (f === 4 && rx === 6)) col = C_WHITE;
        }
        setPx(im, ox + rx, y0 + oy + ry, col, y0, y1);
      }
    }

    // 2. Subtle nose plasma gleam ON the tip pixels (no detached overhang protruding ahead)
    if (f % 3 === 1) {
      setPx(im, 22, y0 + 5, C_MID, y0, y1);
      setPx(im, 22, y0 + 6, C_MID, y0, y1);
      setPx(im, 21, y0 + 5, C_LIGHT, y0, y1);
      setPx(im, 21, y0 + 6, C_LIGHT, y0, y1);
    }

    // 3. Animated whipping rear plasma exhaust tongues (anchored at x = 12, extending left to x = 4..9)
    const [oTop, oMid, oBot] = tongueLenOffsets[f];
    const tongues = [
      { y: 4, len: 5 + oTop },
      { y: 5, len: 7 + oMid },
      { y: 6, len: 6 - oMid },
      { y: 7, len: 4 + oBot }
    ];
    for (const tg of tongues) {
      for (let k = 0; k < tg.len; k++) {
        const px = 12 - k;
        let col;
        if (k <= 1) col = C_WHITE;
        else if (k <= 3) col = C_LIGHT;
        else if (k <= 5) col = C_MID;
        else col = withAlpha(C_OUTER, 210);
        setPx(im, px, y0 + tg.y, col, y0, y1);
      }
    }

    // Inner bright nozzle flare along y = 5..6 & crisp side-fin exhaust taper at y = 3, 8
    const coreWobble = f % 2 === 0 ? 1 : 0;
    setPx(im, 13, y0 + 5, C_WHITE, y0, y1);
    setPx(im, 13, y0 + 6, C_WHITE, y0, y1);
    setPx(im, 12 - coreWobble, y0 + 5, C_WHITE, y0, y1);
    setPx(im, 11, y0 + 6, C_WHITE, y0, y1);
    if (f % 2 === 0) {
      setPx(im, 12, y0 + 3, withAlpha(C_LIGHT, 200), y0, y1);
      setPx(im, 12, y0 + 8, withAlpha(C_LIGHT, 200), y0, y1);
    }

    // 4. Streaming detached plasma wake droplets (loop smoothly x: 7 -> 1 across 6 frames)
    const droplets = [
      { phase: 0, y: 5, c1: C_WHITE, c2: C_LIGHT },
      { phase: 2, y: 7, c1: C_LIGHT, c2: C_MID },
      { phase: 4, y: 4, c1: C_LIGHT, c2: C_OUTER }
    ];
    for (const dp of droplets) {
      const step = (f + dp.phase) % 6;
      const xHead = 7 - step * 1.25;
      const alpha = step < 4 ? 245 : 165;
      setPx(im, xHead, y0 + dp.y, withAlpha(dp.c1, alpha), y0, y1);
      if (step < 4) {
        setPx(im, xHead - 1, y0 + dp.y, withAlpha(dp.c2, Math.round(alpha * 0.65)), y0, y1);
      }
    }

    // 5. Crisp 2px aerodynamic slipstream streaks shearing backward off upper/lower shoulder fins
    const sx = finShearX[f];
    setPx(im, sx, y0 + 2, withAlpha(C_LIGHT, 200), y0, y1);
    setPx(im, sx - 1, y0 + 2, withAlpha(C_MID, 120), y0, y1);
    const sxBot = finShearX[(f + 3) % 6];
    setPx(im, sxBot, y0 + 9, withAlpha(C_LIGHT, 200), y0, y1);
    setPx(im, sxBot - 1, y0 + 9, withAlpha(C_MID, 120), y0, y1);
  }

  return im;
}

function buildEnergyWaveSheet() {
  const fw = 30;
  const fh = 36;
  const frames = 6;
  const im = createImage(fw, fh * frames);
  const ox = 9;
  const oy = 2;

  // Major left spike rows from WAVE_SRC that flutter like high-speed wind-sheared energy ribbons
  const spikePeaks = [
    { r: 7, cStart: 0, phase: 0 },
    { r: 10, cStart: 1, phase: 2 },
    { r: 15, cStart: 2, phase: 4 },
    { r: 21, cStart: 0, phase: 1 },
    { r: 26, cStart: 0, phase: 3 }
  ];

  for (let f = 0; f < frames; f++) {
    const y0 = f * fh;
    const y1 = y0 + fh;
    const phaseAngle = (f / frames) * Math.PI * 2;

    // 1. Copy user crescent sprite cleanly (black BG keyed out) with smooth internal energy ripple
    for (let r = 0; r < WAVE_SRC.length; r++) {
      const dyCenter = Math.abs(r - 15.5) / 15.5;
      const rippleWave = Math.sin(phaseAngle - dyCenter * 3.8);

      for (let c = 0; c < WAVE_SRC[r].length; c++) {
        const ch = WAVE_SRC[r][c];
        if (ch === '#') continue; // strip black background completely!
        let col = WAVE_CHAR[ch];

        // Symmetric energy sheen flowing from blade nose out toward top & bottom tips
        if (sameRgb(col, C_MID) && c >= 12 && c <= 14) {
          if (rippleWave > 0.72) col = C_LIGHT;
        } else if (sameRgb(col, C_LIGHT) && c >= 9 && c <= 12) {
          if (rippleWave > 0.86) col = C_WHITE;
        }
        // Subtle leading edge glint ON existing front nose rim pixels (c=18..19, r=13..18)
        if (r >= 13 && r <= 18 && c >= 17 && sameRgb(col, C_OUTER) && (f === 1 || f === 4)) {
          if (r >= 15 && r <= 16) col = C_MID;
        }

        setPx(im, ox + c, y0 + oy + r, col, y0, y1);
      }
    }

    // 2. Extend & pulse the 5 main left-edge spike tips seamlessly (no detached holes or front bumps)
    for (const sp of spikePeaks) {
      const wave = Math.sin(phaseAngle + sp.phase);
      const xTip = ox + sp.cStart;
      if (wave > 0.35) {
        setPx(im, xTip - 1, y0 + oy + sp.r, C_WHITE, y0, y1);
        setPx(im, xTip - 2, y0 + oy + sp.r, withAlpha(C_LIGHT, 210), y0, y1);
      } else if (wave > -0.35) {
        setPx(im, xTip - 1, y0 + oy + sp.r, withAlpha(C_LIGHT, 225), y0, y1);
      }
    }

    // 3. Six staggered horizontal plasma wake streaks streaming leftward behind the crescent
    const wakes = [
      { y: 6, phase: 0, startX: 10, len: 3, c1: C_WHITE, c2: C_LIGHT },
      { y: 11, phase: 2, startX: 11, len: 3, c1: C_LIGHT, c2: C_MID },
      { y: 16, phase: 4, startX: 10, len: 4, c1: C_WHITE, c2: C_LIGHT },
      { y: 20, phase: 1, startX: 10, len: 4, c1: C_LIGHT, c2: C_MID },
      { y: 25, phase: 3, startX: 11, len: 3, c1: C_WHITE, c2: C_LIGHT },
      { y: 29, phase: 5, startX: 10, len: 3, c1: C_LIGHT, c2: C_OUTER }
    ];
    for (const wk of wakes) {
      const step = (f + wk.phase) % 6; // 0..5 streaming leftward off back edge
      const headX = wk.startX - step * 1.75;
      const headAlpha = step < 4 ? 235 : 155;
      for (let k = 0; k < wk.len; k++) {
        const px = headX - k;
        const c = k === 0 ? wk.c1 : k === 1 ? wk.c2 : C_OUTER;
        const a = Math.round(headAlpha * (1 - k * 0.25));
        blendPx(im, px, y0 + wk.y, withAlpha(c, a), y0, y1);
      }
    }

    // 4. Aerodynamic wingtip vortex ribbons shearing backward from top (y=1) & bottom (y=34) tips
    const topTipX = 11 - ((f * 2) % 8);
    const botTipX = 11 - (((f + 3) * 2) % 8);
    for (let k = 0; k < 3; k++) {
      const c = k === 0 ? C_LIGHT : C_MID;
      blendPx(im, topTipX - k, y0 + 1, withAlpha(c, 210 - k * 55), y0, y1);
      blendPx(im, botTipX - k, y0 + 34, withAlpha(c, 210 - k * 55), y0, y1);
    }
  }

  return im;
}

function buildContactPreview(boltSheet, waveSheet) {
  const scale = 6;
  const pad = 16;
  const frames = 6;
  const boltCellW = boltSheet.w * scale;
  const boltCellH = 12 * scale;
  const waveCellW = waveSheet.w * scale;
  const waveCellH = 36 * scale;
  const W = pad * 2 + Math.max(boltCellW * frames + 12 * 5, waveCellW * frames + 12 * 5);
  const H = pad * 3 + boltCellH + waveCellH + 28;
  const canvas = createImage(W, H);

  // Dark checkerboard / space background so transparency vs solid pixels are crystal-clear
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const chk = ((Math.floor(x / 12) + Math.floor(y / 12)) & 1) === 0;
      const base = chk ? [12, 18, 34, 255] : [18, 26, 46, 255];
      setPx(canvas, x, y, base);
    }
  }

  const blitScaledFrame = (src, fx, fy, fw, fh, dx, dy) => {
    for (let sy = 0; sy < fh; sy++) {
      for (let sx = 0; sx < fw; sx++) {
        const px = getPx(src, fx + sx, fy + sy);
        if (px[3] === 0) continue;
        for (let py = 0; py < scale; py++) {
          for (let pxOff = 0; pxOff < scale; pxOff++) {
            blendPx(canvas, dx + sx * scale + pxOff, dy + sy * scale + py, px);
          }
        }
      }
    }
  };

  for (let f = 0; f < frames; f++) {
    const bx = pad + f * (boltCellW + 12);
    blitScaledFrame(boltSheet, 0, f * 12, 24, 12, bx, pad);
    const wx = pad + f * (waveCellW + 12);
    blitScaledFrame(waveSheet, 0, f * 36, 30, 36, wx, pad * 2 + boltCellH + 16);
  }
  return canvas;
}

const boltSheet = buildEnergyBoltSheet();
const waveSheet = buildEnergyWaveSheet();

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'Player_Energy_Bolt_Sheet.png'), encodePng(boltSheet));
fs.writeFileSync(path.join(outDir, 'Player_Energy_Wave_Sheet.png'), encodePng(waveSheet));
console.log(`Generated Player_Energy_Bolt_Sheet.png (${boltSheet.w}x${boltSheet.h}) & Player_Energy_Wave_Sheet.png (${waveSheet.w}x${waveSheet.h})`);

if (previewOut) {
  fs.mkdirSync(path.dirname(previewOut), { recursive: true });
  const prev = buildContactPreview(boltSheet, waveSheet);
  fs.writeFileSync(previewOut, encodePng(prev));
  console.log(`Generated contact preview at ${previewOut} (${prev.w}x${prev.h})`);
}
