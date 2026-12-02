// Compile dedicated crisp cel-shaded arcade pixel-art spritesheets for Tier 15 Acid / Bio-Chemical
// sprays, heavy industrial hazard drums, liquid acid craters, and splash ruptures.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'assets', 'effects', 'Acid_Bio');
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
const setPx = (im, x, y, rgba) => {
  const ix = Math.round(x);
  const iy = Math.round(y);
  if (ix < 0 || iy < 0 || ix >= im.w || iy >= im.h) return;
  const idx = (iy * im.w + ix) * 4;
  im.data[idx] = rgba[0];
  im.data[idx + 1] = rgba[1];
  im.data[idx + 2] = rgba[2];
  im.data[idx + 3] = rgba.length > 3 ? rgba[3] : 255;
};

function blendPx(im, x, y, rgba, yMin = 0, yMax = im.h) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  if (ix < 0 || iy < yMin || ix >= im.w || iy >= yMax) return;
  const sa = (rgba.length > 3 ? rgba[3] : 255) / 255;
  if (sa <= 0) return;
  const idx = (iy * im.w + ix) * 4;
  const da = im.data[idx + 3] / 255;
  const oa = sa + da * (1 - sa);
  if (oa <= 0.001) return;
  im.data[idx] = Math.round((rgba[0] * sa + im.data[idx] * da * (1 - sa)) / oa);
  im.data[idx + 1] = Math.round((rgba[1] * sa + im.data[idx + 1] * da * (1 - sa)) / oa);
  im.data[idx + 2] = Math.round((rgba[2] * sa + im.data[idx + 2] * da * (1 - sa)) / oa);
  im.data[idx + 3] = Math.min(255, Math.round(oa * 255));
}

function drawDisc(im, cx, cy, r, rgba, yMin = 0, yMax = im.h) {
  const r2 = r * r;
  const minX = Math.floor(cx - r);
  const maxX = Math.ceil(cx + r);
  const minY = Math.floor(cy - r);
  const maxY = Math.ceil(cy + r);
  for (let y = minY; y <= maxY; y++) {
    if (y < yMin || y >= yMax) continue;
    for (let x = minX; x <= maxX; x++) {
      const dx = x - cx;
      const dy = y - cy;
      if (dx * dx + dy * dy <= r2) setPx(im, x, y, rgba);
    }
  }
}

function drawOutlinedDroplet(im, cx, cy, r, fillCol, outlineCol, specCol, yMin = 0, yMax = im.h) {
  drawDisc(im, cx, cy, r + 1.1, outlineCol, yMin, yMax);
  drawDisc(im, cx, cy, r, fillCol, yMin, yMax);
  if (specCol && r >= 2.0) setPx(im, cx - r * 0.35, cy - r * 0.35, specCol);
}

// 5-band 3D spherical cel-shaded smoke palette (dark outline -> deep shadow -> emerald -> lime -> froth -> crisp highlight)
const CEL_SMOKE = {
  OUTLINE: [7, 36, 16, 245],
  SHADOW_DEEP: [12, 63, 24, 248],
  SHADOW_MID: [29, 138, 40, 250],
  BODY_LIME: [94, 232, 43, 252],
  FROTH: [198, 255, 94, 255],
  HIGHLIGHT: [244, 255, 226, 255]
};

const DRUM_PAL = {
  RIM_DARK: [18, 22, 28, 255],
  RIM_MID: [58, 72, 88, 255],
  RIM_LIGHT: [118, 138, 158, 255],
  RIM_SPEC: [204, 222, 238, 255],
  YEL_SHADOW: [140, 77, 4, 255],
  YEL_DARK: [204, 128, 8, 255],
  YEL_MID: [246, 184, 16, 255],
  YEL_BRIGHT: [255, 226, 48, 255],
  YEL_HIGH: [255, 249, 184, 255],
  ACID_DARK: [18, 120, 26, 255],
  ACID_GLOW: [106, 255, 42, 255],
  ACID_HOT: [238, 255, 168, 255]
};

// Renders a crisp 3D cel-shaded union of spherical smoke lobes with a 1px silhouette outline & lobe crease lines
function renderCelSmokeCluster(im, oy, w, h, lobes, light = [-0.52, -0.62, 0.58], wrapW = 0) {
  const yMin = oy;
  const yMax = oy + h;
  const bufH = new Float32Array(w * h);
  const bufH2 = new Float32Array(w * h);
  const bufNx = new Float32Array(w * h);
  const bufNy = new Float32Array(w * h);
  const bufNz = new Float32Array(w * h);

  for (let y = 1; y < h - 1; y++) {
    for (let x = (wrapW > 0 ? 0 : 1); x < (wrapW > 0 ? w : w - 1); x++) {
      let bestH = 0;
      let secondH = 0;
      let bNx = 0, bNy = 0, bNz = 1;
      for (const lb of lobes) {
        let dx = x - lb.x;
        if (wrapW > 0) {
          if (dx > wrapW * 0.5) dx -= wrapW;
          if (dx < -wrapW * 0.5) dx += wrapW;
        }
        const dy = y - lb.y;
        const r2 = lb.r * lb.r;
        const d2 = dx * dx + dy * dy;
        if (d2 >= r2) continue;
        const z = Math.sqrt(r2 - d2);
        const hNorm = z / lb.r;
        const nVal = hNorm * (lb.weight ?? 1);
        if (nVal > bestH) {
          secondH = bestH;
          bestH = nVal;
          bNx = dx / lb.r;
          bNy = dy / lb.r;
          bNz = hNorm;
        } else if (nVal > secondH) {
          secondH = nVal;
        }
      }
      const idx = y * w + x;
      bufH[idx] = bestH;
      bufH2[idx] = secondH;
      bufNx[idx] = bNx;
      bufNy[idx] = bNy;
      bufNz[idx] = bNz;
    }
  }

  for (let y = 1; y < h - 1; y++) {
    for (let x = (wrapW > 0 ? 0 : 1); x < (wrapW > 0 ? w : w - 1); x++) {
      const idx = y * w + x;
      const ch = bufH[idx];
      if (ch <= 0) {
        const xm = wrapW > 0 ? (x - 1 + w) % w : x - 1;
        const xp = wrapW > 0 ? (x + 1) % w : x + 1;
        if (bufH[y * w + xm] > 0 || bufH[y * w + xp] > 0 || bufH[(y - 1) * w + x] > 0 || bufH[(y + 1) * w + x] > 0) {
          setPx(im, x, oy + y, CEL_SMOKE.OUTLINE);
        }
        continue;
      }

      const ndotl = bufNx[idx] * light[0] + bufNy[idx] * light[1] + bufNz[idx] * light[2];
      const crease = bufH2[idx] > 0.25 && Math.abs(ch - bufH2[idx]) < 0.085;

      let tier = 0;
      if (ndotl > 0.72) tier = 4;
      else if (ndotl > 0.44) tier = 3;
      else if (ndotl > 0.14) tier = 2;
      else if (ndotl > -0.22) tier = 1;
      else tier = 0;

      if (crease && tier > 0 && ndotl < 0.64) tier -= 1;

      const palette = [
        CEL_SMOKE.SHADOW_DEEP,
        CEL_SMOKE.SHADOW_MID,
        CEL_SMOKE.BODY_LIME,
        CEL_SMOKE.FROTH,
        CEL_SMOKE.HIGHLIGHT
      ];
      blendPx(im, x, oy + y, palette[tier], yMin, yMax);
    }
  }
}

function drawSoftMistLobe(im, cx, cy, r, rgba, yMin = 0, yMax = im.h, wrapW = 0) {
  const minX = Math.floor(cx - r);
  const maxX = Math.ceil(cx + r);
  const minY = Math.floor(cy - r);
  const maxY = Math.ceil(cy + r);
  const invR = 1 / Math.max(0.5, r);
  const baseA = rgba.length > 3 ? rgba[3] : 255;
  for (let y = minY; y <= maxY; y++) {
    if (y < yMin || y >= yMax) continue;
    for (let x = minX; x <= maxX; x++) {
      const dist = Math.hypot(x - cx, y - cy) * invR;
      if (dist >= 1) continue;
      const falloff = dist < 0.25 ? 1 : Math.pow(1 - (dist - 0.25) / 0.75, 2.0);
      const a = Math.round(baseA * falloff);
      if (a <= 1) continue;
      const px = wrapW > 0 ? ((x % wrapW) + wrapW) % wrapW : x;
      blendPx(im, px, y, [rgba[0], rgba[1], rgba[2], a], yMin, yMax);
    }
  }
}

function drawFluidStreak(im, cx, cy, rx, ry, rgba, yMin = 0, yMax = im.h, wrapW = 0) {
  const minX = Math.floor(cx - rx);
  const maxX = Math.ceil(cx + rx);
  const minY = Math.floor(cy - ry);
  const maxY = Math.ceil(cy + ry);
  const baseA = rgba.length > 3 ? rgba[3] : 255;
  for (let y = minY; y <= maxY; y++) {
    if (y < yMin || y >= yMax) continue;
    for (let x = minX; x <= maxX; x++) {
      const nx = (x - cx) / Math.max(0.5, rx);
      const ny = (y - cy) / Math.max(0.5, ry);
      const d2 = nx * nx + ny * ny;
      if (d2 >= 1) continue;
      const d = Math.sqrt(d2);
      const alpha = Math.round(baseA * (d < 0.45 ? 1 : Math.pow(1 - (d - 0.45) / 0.55, 1.5)));
      if (alpha <= 1) continue;
      const px = wrapW > 0 ? ((x % wrapW) + wrapW) % wrapW : x;
      blendPx(im, px, y, [rgba[0], rgba[1], rgba[2], alpha], yMin, yMax);
    }
  }
}

function saveSheet(name, im) {
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, name), encodePng(im));
}

// 1. Acid_Spray_Stream_Sheet.png (192x384, 6 frames of 192x64, high-pressure glossy liquid-foam stream)
{
  const fw = 192, fh = 64, frames = 6;
  const im = createImage(fw, fh * frames);
  const cy = (fh - 1) / 2;
  for (let f = 0; f < frames; f++) {
    const oy = f * fh;
    const t = f / frames;
    const yMin = oy;
    const yMax = oy + fh;

    // 1. Turbulent swirling fluid sheet with wet glossy crest highlights & velocity shear
    for (let x = 0; x < fw; x++) {
      const u = x / fw;
      const waveCenter = 3.2 * Math.sin(TAU * (2 * u - t)) + 1.8 * Math.cos(TAU * (3 * u - t * 2));
      const bandHalf = 21.5 + 3.4 * Math.sin(TAU * (3 * u - t));
      for (let y = 0; y < fh; y++) {
        const dy = y - cy - waveCenter * 0.55;
        const d = Math.abs(dy) / bandHalf;
        if (d > 1.22) continue;

        const envAlpha = d < 0.35 ? 1 : Math.pow(Math.max(0, 1 - (d - 0.35) / 0.87), 1.55);
        // Turbulent longitudinal fluid streaks (elongated liquid filaments)
        const streamA = Math.sin(TAU * (3 * u - t) + dy * 0.44 + Math.cos(TAU * (5 * u - t) + dy * 0.18));
        const streamB = Math.cos(TAU * (6 * u - t * 2) - dy * 0.52);
        const crest = streamA * 0.65 + streamB * 0.35;

        let base;
        if (d < 0.24 && crest > 0.18) {
          base = [248, 255, 232, Math.round(215 * envAlpha)];
        } else if (crest > 0.48) {
          base = [212, 255, 138, Math.round(198 * envAlpha)];
        } else if (crest > 0.05 || d < 0.42) {
          base = [96, 242, 54, Math.round(176 * envAlpha)];
        } else if (crest > -0.45) {
          base = [36, 194, 42, Math.round(145 * envAlpha)];
        } else {
          base = [14, 120, 32, Math.round(92 * envAlpha)];
        }
        blendPx(im, x, oy + y, base, yMin, yMax);
      }
    }

    // 2. Stretched liquid spray ribbons & frothy pressurized bubbles shooting forward
    for (let s = 0; s < 16; s++) {
      const sx = ((s * 12 + t * fw * 2) % fw);
      const sy = cy + Math.sin(s * 2.3 + t * TAU) * 14.5;
      const rx = 10 + (s % 4) * 5;
      const ry = 1.6 + (s % 3) * 0.6;
      const isHot = s % 3 === 0;
      drawFluidStreak(im, sx, oy + sy, rx, ry, isHot ? [246, 255, 224, 210] : [168, 255, 96, 180], yMin, yMax, fw);
    }
    for (let b = 0; b < 14; b++) {
      const bx = ((b * 13.7 + t * fw * 2) % fw);
      const by = cy + Math.cos(b * 1.9 - t * TAU) * 18;
      drawFluidStreak(im, bx, oy + by, 4.2, 2.0, [224, 255, 168, 175], yMin, yMax, fw);
    }
  }
  saveSheet('Acid_Spray_Stream_Sheet.png', im);
}

// 2. Acid_Spray_Nozzle_Sheet.png (64x384, 6 frames of 64x64, rich pressurized acid-lime Fireman extinguisher nozzle puff burst + aerosol specks at (6, 32))
{
  const fw = 64, fh = 64, frames = 6;
  const im = createImage(fw, fh * frames);
  const cx = 6, cy = 32;
  for (let f = 0; f < frames; f++) {
    const oy = f * fh;
    const t = f / frames;
    const yMin = oy;
    const yMax = oy + fh;

    // 1. Dense saturated pressurized acid-lime extinguisher gas cushion erupting out of cannon tip
    drawSoftMistLobe(im, cx + 12, oy + cy, 14.5, [44, 198, 34, 165], yMin, yMax);
    drawSoftMistLobe(im, cx + 9, oy + cy, 11.5, [118, 246, 52, 215], yMin, yMax);
    for (let k = 0; k < 6; k++) {
      const ph = ((k / 6 + t) % 1);
      const px = cx + 6 + ph * 28;
      const side = (k % 2 === 0 ? -1 : 1) * (2.5 + ph * 9.5);
      const py = cy + side + Math.sin(t * TAU + k * 2.1) * 2.2;
      const pr = 5.5 + ph * 6.5;
      drawSoftMistLobe(im, px, oy + py, pr, [44, 198, 34, Math.round(180 * (1 - ph * 0.40))], yMin, yMax);
      drawSoftMistLobe(im, px - 1.5, oy + py - 1, pr * 0.68, [168, 255, 86, Math.round(220 * (1 - ph * 0.35))], yMin, yMax);
    }
    drawSoftMistLobe(im, cx + 6, oy + cy, 8.0, [214, 255, 128, 242], yMin, yMax);

    // 2. Fine pressurized acid-lime extinguisher aerosol/powder specks bursting forward from the nozzle
    for (let s = 0; s < 14; s++) {
      const ph = ((s / 14 + t * 1.5) % 1);
      const dist = 7 + ph * 45;
      const spread = (Math.sin(s * 3.7 + f * 1.1) * 0.42) * (0.28 + dist * 0.02);
      const sx = cx + Math.cos(spread) * dist;
      const sy = cy + Math.sin(spread) * dist * 1.35;
      const alpha = Math.round(240 * (1 - ph * 0.45));
      const col = s % 3 === 0 ? [216, 255, 114, alpha] : s % 2 === 0 ? [126, 255, 46, alpha] : [54, 214, 32, alpha];
      drawDisc(im, sx, oy + sy, s % 4 === 0 ? 1.5 : 1.0, col, yMin, yMax);
    }
  }
  saveSheet('Acid_Spray_Nozzle_Sheet.png', im);
}

// 3. Acid_Edge_Splash_Sheet.png (64x384, 6 frames of 64x64, high-pressure fluid hose impact splatter on map wall)
{
  const fw = 64, fh = 64, frames = 6;
  const im = createImage(fw, fh * frames);
  const wx = 48, cy = 32;
  for (let f = 0; f < frames; f++) {
    const oy = f * fh;
    const t = f / frames;
    const yMin = oy;
    const yMax = oy + fh;

    // Arching translucent liquid spray fan curling up & down the wall edge
    for (let k = -4; k <= 4; k++) {
      const frac = ((t + (k + 4) / 9) % 1);
      const py = cy + k * (4.4 + frac * 1.4);
      const px = wx - Math.abs(k) * 2.8 - frac * 5;
      const rx = 6.2 - Math.abs(k) * 0.4;
      const ry = 10.5 - Math.abs(k) * 0.7;
      drawFluidStreak(im, px, oy + py, rx, ry, [48, 212, 50, 125], yMin, yMax);
      drawFluidStreak(im, px - 2, oy + py, rx * 0.72, ry * 0.72, [164, 255, 96, 155], yMin, yMax);
      if (Math.abs(k) <= 2) {
        drawFluidStreak(im, px - 3, oy + py, rx * 0.45, ry * 0.48, [238, 255, 206, 185], yMin, yMax);
      }
    }

    // Rebounding stretched wet liquid droplets & splashes shooting left off the wall
    for (let s = 0; s < 12; s++) {
      const ang = (s - 5.5) * 0.30 + 0.16 * Math.sin(t * TAU + s);
      const dist = 10 + ((f * 6 + s * 5) % 28);
      const dx = wx - Math.cos(ang) * dist;
      const dy = cy + Math.sin(ang) * dist;
      drawFluidStreak(im, dx, oy + dy, 6.2, 1.4, s % 2 === 0 ? [242, 255, 210, 230] : [132, 255, 62, 215], yMin, yMax);
    }
  }
  saveSheet('Acid_Edge_Splash_Sheet.png', im);
}

// 4. Acid_Gas_Puff_Sheet.png (64x384, 6 frames of 64x64, rich saturated toxic-green aerosol mist & foam veil - zero dark outline)
{
  const fw = 64, fh = 64, frames = 6;
  const im = createImage(fw, fh * frames);
  const cx = 32, cy = 32;
  for (let f = 0; f < frames; f++) {
    const oy = f * fh;
    const t = f / frames;
    const yMin = oy;
    const yMax = oy + fh;

    drawSoftMistLobe(im, cx, oy + cy, 29, [18, 128, 24, 122], yMin, yMax);
    drawSoftMistLobe(im, cx, oy + cy, 23, [44, 188, 34, 154], yMin, yMax);

    for (let k = 0; k < 7; k++) {
      const ang = (k / 7) * TAU + t * (TAU / 3);
      const dist = 8.5 + 3.0 * Math.sin(k * 2.1 + t * TAU);
      const lx = cx + Math.cos(ang) * dist;
      const ly = cy + Math.sin(ang) * dist;
      const lr = 13.5 + 2.2 * Math.cos(k * 1.9 - t * TAU);
      drawSoftMistLobe(im, lx, oy + ly, lr, [88, 234, 44, 168], yMin, yMax);
      if (k % 2 === 0) {
        drawSoftMistLobe(im, lx - 1, oy + ly - 1, lr * 0.65, [152, 255, 78, 156], yMin, yMax);
      }
    }
    drawSoftMistLobe(im, cx - 2, oy + cy - 2, 10, [196, 255, 122, 148], yMin, yMax);
  }
  saveSheet('Acid_Gas_Puff_Sheet.png', im);
}

// 5. Acid_Drum_Sheet.png (64x512, 8 frames of 64x64, heavy 3D-shaded yellow steel biohazard drum + acid leak)
{
  const fw = 64, fh = 64, frames = 8;
  const im = createImage(fw, fh * frames);
  const cx = 32, cy = 32;
  for (let f = 0; f < frames; f++) {
    const oy = f * fh;
    const t = f / frames;
    const yMin = oy;
    const yMax = oy + fh;
    const rot = t * TAU;
    const ca = Math.cos(rot);
    const sa = Math.sin(rot);

    const hw = 15.2;
    const hh = 21.4;

    for (let py = 3; py < fh - 3; py++) {
      for (let px = 3; px < fw - 3; px++) {
        const dx = px - cx;
        const dy = py - cy;
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        const ax = Math.abs(lx);
        const ay = Math.abs(ly);

        // Gently rounded cylinder corners
        const cornerOver = Math.max(0, ax - (hw - 2.2)) ** 2 + Math.max(0, ay - (hh - 2.0)) ** 2;
        if (ax > hw + 1.5 || ay > hh + 1.5 || cornerOver > 12) continue;

        // Crisp 1.4px dark steel outline around the whole drum
        if (ax > hw - 0.05 || ay > hh - 0.05 || cornerOver > 6.8) {
          setPx(im, px, oy + py, DRUM_PAL.RIM_DARK);
          continue;
        }

        // Cylindrical metallic curvature lighting (-1 left lit -> +1 right shadowed)
        const cylFrac = lx / hw;

        // Crimped steel top/bottom end caps + twin protruding steel rolling hoops + rivets
        const isCap = ay > hh - 3.6;
        const isRib = Math.abs(Math.abs(ly) - 7.4) < 1.85;
        if (isCap || isRib) {
          const ribEdge = isRib && Math.abs(Math.abs(ly) - 7.4) > 1.25;
          const isRivet = (isCap && Math.abs(Math.abs(ly) - (hh - 1.9)) < 0.95 && (Math.abs(lx + 9) < 1.0 || Math.abs(lx - 9) < 1.0 || Math.abs(lx) < 1.0));
          const c = ribEdge
            ? DRUM_PAL.RIM_DARK
            : isRivet
              ? DRUM_PAL.RIM_SPEC
              : cylFrac < -0.45
                ? DRUM_PAL.RIM_SPEC
                : cylFrac < -0.10
                  ? DRUM_PAL.RIM_LIGHT
                  : cylFrac < 0.38
                    ? DRUM_PAL.RIM_MID
                    : DRUM_PAL.RIM_DARK;
          setPx(im, px, oy + py, c);
          continue;
        }

        // Center containment band: cracked glowing bio-acid reactor window + black trefoil emblem
        const distCenter = Math.hypot(lx, ly);
        const coreR = 5.4 + 0.4 * Math.sin(t * TAU * 2);
        if (distCenter < coreR + 1.3) {
          if (distCenter > coreR) {
            setPx(im, px, oy + py, DRUM_PAL.RIM_DARK);
          } else {
            // Subtle dark biohazard ring segment inside the glowing window
            const wAng = Math.atan2(ly, lx);
            const inFoil = distCenter > 1.6 && distCenter < 3.6 && Math.sin(wAng * 3 + t * TAU) > 0.55;
            setPx(im, px, oy + py, inFoil ? DRUM_PAL.ACID_DARK : (distCenter < 2.2 ? DRUM_PAL.ACID_HOT : DRUM_PAL.ACID_GLOW));
          }
          continue;
        }

        // Top compartment hazard black diagonal chevron stripes
        const stripe = Math.floor((lx + ly * 0.9 + 40) / 5.4) % 2;
        if (ly > 9.6 && ly < hh - 4.0 && stripe === 0) {
          setPx(im, px, oy + py, DRUM_PAL.RIM_DARK);
          continue;
        }
        // Thin warning stripe accent near upper band
        if (ly < -9.6 && ly > -(hh - 4.0) && Math.abs(ly + 13.8) < 1.3 && Math.abs(lx) < 11) {
          setPx(im, px, oy + py, DRUM_PAL.RIM_DARK);
          continue;
        }

        // Curved specular metallic yellow drum paint
        const yc = cylFrac < -0.48
          ? DRUM_PAL.YEL_HIGH
          : cylFrac < 0.08
            ? DRUM_PAL.YEL_BRIGHT
            : cylFrac < 0.48
              ? DRUM_PAL.YEL_MID
              : cylFrac < 0.76
                ? DRUM_PAL.YEL_DARK
                : DRUM_PAL.YEL_SHADOW;
        setPx(im, px, oy + py, yc);
      }
    }

    // Flying dark-outlined corrosive leak droplets peeling off the drum rim
    const tailAng = rot + Math.PI;
    for (let d = 0; d < 2; d++) {
      const dist = 23 + d * 4.5;
      const off = d === 0 ? -4 : 5;
      const tx = cx + Math.cos(tailAng) * dist - Math.sin(tailAng) * off;
      const ty = cy + Math.sin(tailAng) * dist + Math.cos(tailAng) * off;
      drawOutlinedDroplet(im, tx, oy + ty, d === 0 ? 2.6 : 1.8, DRUM_PAL.ACID_GLOW, CEL_SMOKE.OUTLINE, CEL_SMOKE.HIGHLIGHT, yMin, yMax);
    }
  }
  saveSheet('Acid_Drum_Sheet.png', im);
}

// 6. Acid_Splash_Burst_Sheet.png (96x768, 8 frames of 96x96, violent arcade acid splatter eruption + barrel shrapnel)
{
  const fw = 96, fh = 96, frames = 8;
  const im = createImage(fw, fh * frames);
  const cx = 48, cy = 48;
  const arms = 14;

  for (let f = 0; f < frames; f++) {
    const oy = f * fh;
    const u = f / (frames - 1);
    const yMin = oy;
    const yMax = oy + fh;

    // 1. Expanding cel-shaded smoke blast halo in background on frames 1..5
    if (f >= 1 && f <= 5) {
      const ringR = 14 + u * 28;
      const puffLobes = [];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU + f * 0.4;
        puffLobes.push({ x: cx + Math.cos(a) * ringR * 0.55, y: cy + Math.sin(a) * ringR * 0.55, r: 10 + (1 - u) * 5 });
      }
      renderCelSmokeCluster(im, oy, fw, fh, puffLobes);
    }

    // 2. Jagged 14-arm liquid acid splash crown with dark silhouette outline & wet specular highlights
    const reachBase = 12 + Math.sin(Math.min(1, u * 1.15) * (Math.PI / 2)) * 32;
    const inMask = new Uint8Array(fw * fh);
    const colFrac = new Float32Array(fw * fh);

    for (let y = 2; y < fh - 2; y++) {
      for (let x = 2; x < fw - 2; x++) {
        const dx = x - cx;
        const dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r > 45) continue;
        const ang = Math.atan2(dy, dx);
        const spike = 0.52 + 0.48 * Math.sin(ang * arms + 0.6) * Math.cos(ang * 5 - 0.9);
        const maxR = reachBase * (0.56 + 0.58 * spike);
        if (r > maxR) continue;
        if (f >= 4 && r < maxR * (0.28 + (f - 4) * 0.14)) continue;
        const idx = y * fw + x;
        inMask[idx] = 1;
        colFrac[idx] = r / Math.max(1, maxR);
      }
    }

    for (let y = 2; y < fh - 2; y++) {
      for (let x = 2; x < fw - 2; x++) {
        const idx = y * fw + x;
        if (!inMask[idx]) {
          if (inMask[y * fw + x - 1] || inMask[y * fw + x + 1] || inMask[(y - 1) * fw + x] || inMask[(y + 1) * fw + x]) {
            setPx(im, x, oy + y, CEL_SMOKE.OUTLINE);
          }
          continue;
        }
        const frac = colFrac[idx];
        const c = f <= 1
          ? (frac < 0.45 ? [255, 255, 240, 255] : frac < 0.75 ? DRUM_PAL.YEL_BRIGHT : [142, 255, 52, 255])
          : frac < 0.28
            ? [248, 255, 212, 255]
            : frac < 0.58
              ? [154, 255, 58, 255]
              : frac < 0.84
                ? [52, 218, 36, 250]
                : [18, 124, 26, 245];
        setPx(im, x, oy + y, c);
      }
    }

    // 3. Flying dark-outlined lime slime droplets + torn yellow/black drum casing shards
    for (let a = 0; a < arms; a++) {
      const ang = (a / arms) * TAU + (a % 2 === 0 ? 0.14 : -0.14);
      const dist = 10 + u * 33 + (a % 3) * 2.2;
      if (dist > 44) continue;
      const gx = cx + Math.cos(ang) * dist;
      const gy = cy + Math.sin(ang) * dist;
      const rG = Math.max(1.8, 4.2 - u * 1.7);
      if (a % 3 === 0) {
        drawDisc(im, gx, oy + gy, rG + 1.0, DRUM_PAL.RIM_DARK, yMin, yMax);
        drawDisc(im, gx, oy + gy, rG, DRUM_PAL.YEL_BRIGHT, yMin, yMax);
        setPx(im, gx - 1, oy + gy - 1, DRUM_PAL.YEL_HIGH);
      } else {
        drawOutlinedDroplet(im, gx, oy + gy, rG, [136, 255, 48, 255], CEL_SMOKE.OUTLINE, CEL_SMOKE.HIGHLIGHT, yMin, yMax);
      }
    }

    // 4. Center starburst rupture core on frames 0..2
    if (f <= 2) {
      drawDisc(im, cx, oy + cy, f === 0 ? 11 : f === 1 ? 8 : 5, [255, 255, 242, 255], yMin, yMax);
    }
  }
  saveSheet('Acid_Splash_Burst_Sheet.png', im);
}

// 7. Acid_Pool_Sheet.png (128x1024, 8 frames of 128x128, full circular molten radioactive acid crater with cellular boiling veins)
{
  const fw = 128, fh = 128, frames = 8;
  const im = createImage(fw, fh * frames);
  const cx = 64, cy = 64;

  const satellites = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + (i % 2) * 0.22;
    satellites.push({ a, dist: 50.5 + (i % 3) * 1.6, r: 3.1 + (i % 3) * 0.9 });
  }

  // Cellular Voronoi convection seeds orbiting gently inside the cauldron
  const cellSeeds = [];
  for (let s = 0; s < 14; s++) {
    const a0 = (s / 14) * TAU;
    const rad = s < 5 ? 16 + (s % 2) * 5 : 31 + (s % 3) * 4;
    cellSeeds.push({ a0, rad, dir: s % 2 === 0 ? 1 : -1, wobble: (s * 1.3) });
  }

  for (let f = 0; f < frames; f++) {
    const oy = f * fh;
    const t = f / frames;
    const phase = t * TAU;
    const yMin = oy;
    const yMax = oy + fh;

    const activeSeeds = cellSeeds.map(sd => {
      const a = sd.a0 + sd.dir * phase * 0.5 + 0.08 * Math.sin(phase + sd.wobble);
      const r = sd.rad + Math.sin(phase + sd.wobble) * 3.2;
      return { x: Math.cos(a) * r, y: Math.sin(a) * r };
    });

    for (let py = 2; py < fh - 2; py++) {
      for (let px = 2; px < fw - 2; px++) {
        const dx = px - cx;
        const dy = py - cy;
        const r = Math.hypot(dx, dy);
        if (r > 61) continue;
        const a = Math.atan2(dy, dx);

        // Full circular crater shoreline with natural small organic ripples (no distorted 3-lobe blob)
        const shoreR =
          48.5 +
          2.2 * Math.sin(7 * a + 0.4) +
          1.7 * Math.cos(11 * a - 1.1) +
          1.1 * Math.sin(5 * a + phase);

        let distInside = shoreR - r;
        for (const sat of satellites) {
          const sx = Math.cos(sat.a) * sat.dist;
          const sy = Math.sin(sat.a) * sat.dist;
          const sr = sat.r + 0.35 * Math.sin(phase + sat.a * 3);
          distInside = Math.max(distInside, sr - Math.hypot(dx - sx, dy - sy));
        }

        if (distInside < -3.2) continue;

        // 1. Dark scorched crater halo around outside perimeter + faint neon fracture glow
        if (distInside < 0) {
          const rimFade = 1 + distInside / 3.2;
          const crack = Math.sin(a * 12 + 0.7) > 0.88 && distInside > -2.4;
          const scCol = crack
            ? [110, 255, 58, Math.round(165 * rimFade)]
            : [6, 28, 10, Math.round(185 * rimFade)];
          blendPx(im, px, oy + py, scCol, yMin, yMax);
          continue;
        }

        // 2. Crisp 2px dark corrosive shoreline outline
        if (distInside < 2.2) {
          setPx(im, px, oy + py, [6, 32, 12, 252]);
          continue;
        }
        // 3. Bright wet liquid meniscus edge + top-left crescent specular rim
        if (distInside < 5.0) {
          const topLeft = dx * -0.55 + dy * -0.65 > r * 0.25;
          setPx(im, px, oy + py, topLeft ? [224, 255, 168, 250] : [68, 224, 42, 242]);
          continue;
        }

        // 4. Cellular Voronoi boiling convection currents (crisp web of bright glowing caustic veins over deep emerald bath)
        let d1 = 1e9;
        let d2 = 1e9;
        for (const s of activeSeeds) {
          const d = Math.hypot(dx - s.x, dy - s.y);
          if (d < d1) {
            d2 = d1;
            d1 = d;
          } else if (d < d2) {
            d2 = d;
          }
        }
        const ridge = d2 - d1;

        // Faint rotating 3-blade industrial hazard trefoil submerged deep near crater center
        const trefA = a - phase * 0.25;
        const trefBlade = r > 7 && r < 24 && Math.cos(trefA * 3) > 0.42 && Math.abs(r - 15.5) < 6.5;
        const trefCenter = r < 4.5;

        let rgba;
        if (ridge < 1.9) {
          rgba = [240, 255, 166, 246];
        } else if (ridge < 3.9) {
          rgba = [146, 255, 52, 236];
        } else if (ridge < 6.5) {
          rgba = [48, 198, 36, 224];
        } else if (trefBlade || trefCenter) {
          rgba = [64, 212, 46, 228];
        } else if (distInside < 9.5) {
          rgba = [22, 132, 32, 222];
        } else {
          rgba = [10, 62, 20, 220];
        }
        setPx(im, px, oy + py, rgba);
      }
    }

    // Crisp surface blisters & popping highlight specs on top of boiling veins
    for (let b = 0; b < 5; b++) {
      const ba = b * (TAU / 5) + 0.35 + phase * 0.2;
      const bd = 16 + (b % 2) * 14;
      const br = 2.4 + 1.1 * Math.sin(phase + b * 1.4);
      if (br > 1.8) {
        drawOutlinedDroplet(
          im,
          cx + Math.cos(ba) * bd,
          oy + cy + Math.sin(ba) * bd,
          br,
          [198, 255, 88, 255],
          [8, 48, 16, 240],
          [255, 255, 240, 255],
          yMin,
          yMax
        );
      }
    }
  }
  saveSheet('Acid_Pool_Sheet.png', im);
}

function renderFiremanGasCloud(im, oy, fw, fh, frameIdx, frames, palette) {
  const cx = fw * 0.5;
  const cy = fh * 0.5;
  const t = frameIdx / frames;
  const lobes = [
    { x: cx + Math.cos(t * TAU) * 1.4, y: cy + Math.sin(t * TAU) * 1.4, r: 14.5 }
  ];
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * TAU + t * (TAU / 3) + Math.sin(i * 1.7 + t * TAU) * 0.16;
    const radial = 10.5 + 2.8 * Math.cos(i * 2.3 - t * TAU);
    const radius = 10.5 + 2.4 * Math.sin(i * 1.9 + t * TAU);
    const lx = Math.max(3 + radius, Math.min(fw - 3 - radius, cx + Math.cos(ang) * radial));
    const ly = Math.max(3 + radius, Math.min(fh - 3 - radius, cy + Math.sin(ang) * radial));
    lobes.push({ x: lx, y: ly, r: radius });
  }

  for (let py = 3; py <= fh - 3; py++) {
    for (let px = 3; px <= fw - 3; px++) {
      let density = 0;
      let wNx = 0;
      let wNy = 0;
      let wNz = 0;
      let top1 = 0;
      let top2 = 0;

      for (const lb of lobes) {
        const dx = px - lb.x;
        const dy = py - lb.y;
        const r2 = lb.r * lb.r;
        const d2 = dx * dx + dy * dy;
        if (d2 >= r2) continue;
        const q = 1 - d2 / r2;
        const w = q * q;
        density += w;
        const nz = Math.sqrt(q);
        wNx += (dx / lb.r) * w;
        wNy += (dy / lb.r) * w;
        wNz += nz * w;
        if (nz > top1) {
          top2 = top1;
          top1 = nz;
        } else if (nz > top2) {
          top2 = nz;
        }
      }

      if (density <= 0.045) continue;
      const nLen = Math.hypot(wNx, wNy, wNz) || 1;
      const nx = wNx / nLen;
      const ny = wNy / nLen;
      const nz = wNz / nLen;
      const edgeA = Math.min(1, (density - 0.045) / 0.18);
      let ndotl = nx * -0.42 + ny * -0.58 + nz * 0.69;
      if (top2 > 0.18 && Math.abs(top1 - top2) < 0.11) ndotl -= 0.14;

      let tier;
      if (ndotl > 0.56) tier = 0;
      else if (ndotl > 0.30) tier = 1;
      else if (ndotl > 0.02) tier = 2;
      else if (ndotl > -0.26) tier = 3;
      else tier = 4;

      const base = palette[tier];
      const alpha = Math.max(1, Math.round(base[3] * edgeA));
      setPx(im, px, oy + py, [base[0], base[1], base[2], alpha]);
    }
  }
}

// 8. Acid_Extinguisher_Core_Sheet.png (64x384, 6 frames of 64x64, vivid pressurized acid-lime Fireman puff)
{
  const fw = 64, fh = 64, frames = 6;
  const im = createImage(fw, fh * frames);
  const corePalette = [
    [214, 255, 132, 252],
    [138, 246, 56, 248],
    [68, 212, 34, 240],
    [28, 152, 26, 224],
    [14, 96, 20, 192]
  ];
  for (let f = 0; f < frames; f++) {
    renderFiremanGasCloud(im, f * fh, fw, fh, f, frames, corePalette);
  }
  saveSheet('Acid_Extinguisher_Core_Sheet.png', im);
}

// 9. Acid_Fireman_Cloud_Sheet.png (64x384, 6 frames of 64x64, heavy rich dark-toxic Fireman extinguisher billow)
{
  const fw = 64, fh = 64, frames = 6;
  const im = createImage(fw, fh * frames);
  const cloudPalette = [
    [174, 255, 76, 252],
    [102, 232, 36, 248],
    [44, 182, 28, 242],
    [18, 124, 22, 228],
    [8, 72, 16, 198]
  ];
  for (let f = 0; f < frames; f++) {
    renderFiremanGasCloud(im, f * fh, fw, fh, f, frames, cloudPalette);
  }
  saveSheet('Acid_Fireman_Cloud_Sheet.png', im);
}

// Clean up deprecated Tier 15 laser spritesheets
for (const oldFile of ['Acid_Laser_Beam_Sheet.png', 'Acid_Laser_Muzzle_Sheet.png']) {
  const fullPath = path.join(outDir, oldFile);
  if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
}

console.log(`Compiled 9 crisp Acid_Bio spritesheets into ${path.relative(root, outDir)}/`);
