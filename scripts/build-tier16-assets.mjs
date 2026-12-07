// Compile crisp pixel-art assets for Stage 16 (Heavy Artillery Fleet & Triple-Laser Carrier):
//   1. assets/bullets/Enemy_Orange_Bolt_Sheet.png (24x72, 6 frames — legacy recolor kept for continuity)
//   2. assets/bullets/Enemy_Tier16_376_Shot_Sheet.png (24x72, 6 frames — rapid energy-orb dart for 376)
//   3. assets/bullets/Enemy_Tier16_514_Shell_Sheet.png (28x108, 6 frames — heavy explosive energy shell for 514)
//   4. assets/bullets/Enemy_Tier16_509_MegaOrb_Sheet.png (44x192, 6 frames — colossal plasma sphere with Lv3 wake for 509->932)
//   5. assets/enemies/Tier_16/Enemy_03_Transition_Sheet.png (64x192, 6 frames — 509 -> 932 cannon opening animation)
//   6. assets/bosses/Tier_16/{Boss_Body_Front,Boss_Laser_Pod,Boss_Upper_Head}.png — articulated 670 parts (from active layers in .pixil)
//   7. assets/effects/Tier16_Cannon_Charge_Sheet.png (32x192, 6 frames — crisp pixel charge ring & sparks)
//   8. assets/ui/boss_bars/Tier_16_{Empty,Fill,Frame,Full}.png (64x32 — artillery orange boss bar)
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const at = (rel) => path.join(root, 'assets', rel);
const previewPath = process.env.TIER16_PREVIEW_PATH || '';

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

function decodePngBuffer(b, label = 'buffer') {
  let w = 0, h = 0, type = 6, depth = 8;
  const chunks = [];
  for (let i = 8; i < b.length;) {
    const n = b.readUInt32BE(i);
    const tag = b.toString('ascii', i + 4, i + 8);
    const d = b.subarray(i + 8, i + 8 + n);
    if (tag === 'IHDR') {
      w = d.readUInt32BE(0);
      h = d.readUInt32BE(4);
      depth = d[8];
      type = d[9];
    }
    if (tag === 'IDAT') chunks.push(d);
    i += n + 12;
  }
  if (depth !== 8 || ![6, 2].includes(type)) throw new Error(`Unsupported PNG format: ${label}`);
  const channels = type === 6 ? 4 : 3;
  const stride = w * channels;
  const raw = zlib.inflateSync(Buffer.concat(chunks));
  const out = Buffer.alloc(w * h * 4);
  let prev = Buffer.alloc(stride);
  let pos = 0;
  const paeth = (a, bp, c) => {
    const p = a + bp - c;
    const aa = Math.abs(p - a), bb = Math.abs(p - bp), cc = Math.abs(p - c);
    return aa <= bb && aa <= cc ? a : (bb <= cc ? bp : c);
  };
  for (let y = 0; y < h; y++) {
    const filter = raw[pos++];
    const row = Buffer.alloc(stride);
    for (let x = 0; x < stride; x++) {
      const a = x >= channels ? row[x - channels] : 0;
      const bp = prev[x];
      const c = x >= channels ? prev[x - channels] : 0;
      row[x] = (raw[pos++] + [0, a, bp, (a + bp) >> 1, paeth(a, bp, c)][filter]) & 255;
    }
    for (let x = 0; x < w; x++) {
      const j = (y * w + x) * 4;
      row.copy(out, j, x * channels, x * channels + 3);
      out[j + 3] = channels === 4 ? row[x * channels + 3] : 255;
    }
    prev = row;
  }
  return { w, h, data: out };
}

function decodePng(file) {
  return decodePngBuffer(fs.readFileSync(file), file);
}

const createImage = (w, h) => ({ w, h, data: Buffer.alloc(w * h * 4) });
const setPx = (im, x, y, rgba, yMin = 0, yMax = im.h) => {
  const ix = Math.round(x), iy = Math.round(y);
  if (ix < 0 || iy < yMin || ix >= im.w || iy >= yMax) return;
  const i = (iy * im.w + ix) * 4;
  im.data[i] = rgba[0];
  im.data[i + 1] = rgba[1];
  im.data[i + 2] = rgba[2];
  im.data[i + 3] = rgba.length > 3 ? rgba[3] : 255;
};
const getPx = (im, x, y) => {
  const ix = Math.round(x), iy = Math.round(y);
  if (ix < 0 || iy < 0 || ix >= im.w || iy >= im.h) return [0, 0, 0, 0];
  const i = (iy * im.w + ix) * 4;
  return [im.data[i], im.data[i + 1], im.data[i + 2], im.data[i + 3]];
};
const blendPx = (im, x, y, rgba, yMin = 0, yMax = im.h) => {
  const ix = Math.round(x), iy = Math.round(y);
  if (ix < 0 || iy < yMin || ix >= im.w || iy >= yMax) return;
  const sa = (rgba.length > 3 ? rgba[3] : 255) / 255;
  if (sa <= 0) return;
  const i = (iy * im.w + ix) * 4;
  const da = im.data[i + 3] / 255;
  const oa = sa + da * (1 - sa);
  if (oa <= 0) return;
  im.data[i] = Math.round((rgba[0] * sa + im.data[i] * da * (1 - sa)) / oa);
  im.data[i + 1] = Math.round((rgba[1] * sa + im.data[i + 1] * da * (1 - sa)) / oa);
  im.data[i + 2] = Math.round((rgba[2] * sa + im.data[i + 2] * da * (1 - sa)) / oa);
  im.data[i + 3] = Math.round(oa * 255);
};
const savePng = (rel, im) => {
  const full = at(rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, encodePng(im));
};

// 1. Orange animated energy bolt (6 frames, exact recolor of Player_Energy_Bolt_Sheet.png)
function buildOrangeBoltSheet() {
  const src = decodePng(at('bullets/Player_Energy_Bolt_Sheet.png'));
  const out = createImage(src.w, src.h);
  for (let i = 0; i < src.data.length; i += 4) {
    const a = src.data[i + 3];
    if (!a) continue;
    const r = src.data[i], g = src.data[i + 1], b = src.data[i + 2];
    let dst;
    if (r >= 245 && g >= 245 && b >= 245) {
      dst = [255, 250, 224]; // incandescent white-gold core
    } else if (r >= 150 && g >= 220) {
      dst = [255, 218, 104]; // bright solar gold
    } else if (r >= 90 && g >= 195) {
      dst = [255, 152, 36]; // medium hot orange
    } else {
      dst = [255, 76, 12]; // outer deep ember orange
    }
    out.data[i] = dst[0];
    out.data[i + 1] = dst[1];
    out.data[i + 2] = dst[2];
    out.data[i + 3] = a;
  }
  savePng('bullets/Enemy_Orange_Bolt_Sheet.png', out);
  return out;
}

// 2. 509 -> 932 cannon armor opening transition sheet (6 frames of 64x32 = 64x192)
function buildEnemy03TransitionSheet() {
  const closed = decodePng(at('enemies/Tier_16/Enemy_03.png'));
  const open = decodePng(at('enemies/Tier_16/Enemy_03_Open.png'));
  const fw = 64, fh = 32, frames = 6;
  const out = createImage(fw, fh * frames);

  // Copy closed body as baseline, animate central jaw region [x=24..39, y=2..11]
  for (let f = 0; f < frames; f++) {
    const y0 = f * fh;
    const y1 = y0 + fh;
    if (f === 0) {
      closed.data.copy(out.data, y0 * fw * 4, 0, fw * fh * 4);
      continue;
    }
    if (f === frames - 1) {
      open.data.copy(out.data, y0 * fw * 4, 0, fw * fh * 4);
      continue;
    }

    // Start from closed hull outside the central cannon aperture
    closed.data.copy(out.data, y0 * fw * 4, 0, fw * fh * 4);

    // Clear the moving upper jaw pixels in [x=24..39, y=2..11] so open barrel + sliding doors paint cleanly
    for (let y = 2; y <= 12; y++) {
      for (let x = 24; x <= 39; x++) {
        // Preserve static center barrel column (x=30..33, y=0..11) from open frame
        const pxOpen = getPx(open, x, y);
        setPx(out, x, y0 + y, [0, 0, 0, 0], y0, y1);
        if (x >= 30 && x <= 33) {
          setPx(out, x, y0 + y, pxOpen, y0, y1);
        }
      }
    }

    // Slide the left & right claw flaps smoothly outward toward their exact 932 positions
    const frac = f / (frames - 1); // 0.2, 0.4, 0.6, 0.8
    const shiftX = Math.round(frac * 4); // 1, 2, 2, 3 px outward
    for (let y = 4; y <= 11; y++) {
      // Closed hull shoulder pixels at x=27..30 (left) and x=33..36 (right) separate cleanly
      for (let dx = 0; dx < 3; dx++) {
        const lx = 28 + dx;
        const rx = 35 - dx;
        const lp = getPx(closed, lx, y);
        const rp = getPx(closed, rx, y);
        if (lp[3]) setPx(out, lx - shiftX, y0 + y, lp, y0, y1);
        if (rx !== lx && rp[3]) setPx(out, rx + shiftX, y0 + y, rp, y0, y1);
      }
    }

    // Add progressive warm orange internal capacitor glow inside the opening breach
    const glowAlpha = Math.round(90 + frac * 165);
    setPx(out, 29, y0 + 7, [255, 118, 22, glowAlpha], y0, y1);
    setPx(out, 34, y0 + 7, [255, 118, 22, glowAlpha], y0, y1);
    if (f >= 3) {
      setPx(out, 31, y0 + 5, [255, 220, 120, Math.round(140 * frac)], y0, y1);
      setPx(out, 32, y0 + 5, [255, 220, 120, Math.round(140 * frac)], y0, y1);
    }
  }

  savePng('enemies/Tier_16/Enemy_03_Transition_Sheet.png', out);
  return out;
}

// 3. Crisp 6-frame artillery charge reticle / converging spark ring (32x192)
function buildCannonChargeSheet() {
  const fw = 32, fh = 32, frames = 6;
  const out = createImage(fw, fh * frames);
  const cx = 15.5, cy = 15.5;
  const cDark = [255, 86, 12, 255];
  const cMid = [255, 168, 42, 255];
  const cLight = [255, 226, 122, 255];
  const cWhite = [255, 252, 232, 255];

  for (let f = 0; f < frames; f++) {
    const y0 = f * fh;
    const y1 = y0 + fh;
    const u = f / (frames - 1);
    const outerR = Math.round(13 - u * 8);
    const coreR = Math.max(1.5, 1.5 + u * 2.8);

    // Contracting segmented charge ring
    for (let y = 0; y < fh; y++) {
      for (let x = 0; x < fw; x++) {
        const d = Math.hypot(x - cx, y - cy);
        const ang = Math.atan2(y - cy, x - cx);
        if (Math.abs(d - outerR) <= 0.72) {
          const arcMask = Math.sin(ang * 4 + f * 0.9) > -0.35;
          if (arcMask) setPx(out, x, y0 + y, f >= 4 ? cLight : cMid, y0, y1);
        } else if (d <= coreR) {
          setPx(out, x, y0 + y, d <= coreR * 0.55 ? cWhite : (f >= 3 ? cLight : cMid), y0, y1);
        }
      }
    }

    // 4 converging pixel spark needles flying inward toward center
    const sparkDist = Math.round(12 - u * 7);
    for (let k = 0; k < 4; k++) {
      const a = k * (Math.PI / 2) + f * 0.35;
      for (let s = 0; s < 3; s++) {
        const sd = sparkDist + s;
        const sx = cx + Math.cos(a) * sd;
        const sy = cy + Math.sin(a) * sd;
        setPx(out, sx, y0 + sy, s === 0 ? cWhite : s === 1 ? cMid : cDark, y0, y1);
      }
    }
  }
  savePng('effects/Tier16_Cannon_Charge_Sheet.png', out);
  return out;
}

// 4. Industrial orange Boss Bar (64x32) matching existing boss_bars format
function buildTier16BossBar() {
  const mix = (a, b, t) => a.map((v, i) => Math.round(v * (1 - t) + b[i] * t));
  const base = [255, 118, 22];
  const bright = mix(base, [255, 255, 255], 0.55);
  const dark = mix(base, [6, 10, 18], 0.78);
  const layers = {};

  for (const part of ['Empty', 'Fill', 'Frame', 'Full']) {
    const im = decodePng(at(`ui/boss_bars/templates/Tier_01_${part}.png`));
    if (part === 'Fill') {
      for (let i = 0; i < im.data.length; i += 4) {
        if (!im.data[i + 3]) continue;
        im.data[i] = base[0];
        im.data[i + 1] = base[1];
        im.data[i + 2] = base[2];
      }
    } else {
      for (let i = 0; i < im.data.length; i += 4) {
        if (!im.data[i + 3]) continue;
        const p = [im.data[i], im.data[i + 1], im.data[i + 2]];
        if (Math.max(...p) - Math.min(...p) > 25) {
          const tint = mix(base, [255, 255, 255], (Math.max(...p) / 255) * 0.42);
          im.data[i] = tint[0];
          im.data[i + 1] = tint[1];
          im.data[i + 2] = tint[2];
        }
      }
    }
    layers[part] = im;
  }

  for (const im of [layers.Frame, layers.Full]) {
    // Crisp orange artillery chevron/sighting pips in transparent frame margins
    const add = (x, y, c) => {
      if (!im.data[(y * 64 + x) * 4 + 3]) setPx(im, x, y, [...c, 255]);
    };
    for (const [cx, dir] of [[8, -1], [55, 1]]) {
      add(cx, 6, bright);
      add(cx + dir, 5, base);
      add(cx + dir, 7, base);
      add(cx + dir * 2, 6, dark);
    }
  }

  for (const [part, im] of Object.entries(layers)) {
    savePng(`ui/boss_bars/Tier_16_${part}.png`, im);
  }
  return layers;
}

function buildContactPreview(bolt, shot376, shell514, mega509, trans, charge, bossBar, modParts) {
  const sc = 4;
  const W = 1220, H = 860;
  const cv = createImage(W, H);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const chk = ((Math.floor(x / 16) + Math.floor(y / 16)) & 1) === 0;
      setPx(cv, x, y, chk ? [14, 20, 34, 255] : [20, 28, 44, 255]);
    }
  }
  const blitCell = (src, sx0, sy0, fw, fh, dx, dy, k = sc) => {
    for (let y = 0; y < fh; y++) {
      for (let x = 0; x < fw; x++) {
        const px = getPx(src, sx0 + x, sy0 + y);
        if (!px[3]) continue;
        for (let py = 0; py < k; py++) {
          for (let pxOff = 0; pxOff < k; pxOff++) {
            blendPx(cv, dx + x * k + pxOff, dy + y * k + py, px);
          }
        }
      }
    }
  };
  for (let f = 0; f < 6; f++) {
    blitCell(shot376, 0, f * 12, 24, 12, 20 + f * 116, 16, 4);
    blitCell(shell514, 0, f * 18, 28, 18, 20 + f * 130, 82, 4);
    blitCell(mega509, 0, f * 32, 44, 32, 20 + f * 195, 172, 4);
    blitCell(trans, 0, f * 32, 64, 32, 20 + f * 150, 322, 2);
    blitCell(charge, 0, f * 32, 32, 32, 20 + f * 120, 412, 3);
  }
  blitCell(bossBar.Full, 0, 0, 64, 32, 20, 540, 4);
  if (modParts) {
    blitCell(modParts.bodyFront, 0, 0, 65, 96, 340, 530, 3);
    blitCell(modParts.laserPod, 0, 0, 11, 20, 590, 540, 5);
    blitCell(modParts.upperHead, 0, 0, 27, 20, 700, 540, 5);
  }
  return cv;
}

// 1b. Bespoke 376 rapid spherical energy-dart (24x72, 6 frames of 24x12, pointing RIGHT)
function buildShot376Sheet() {
  const fw = 24, fh = 12, frames = 6;
  const out = createImage(fw, fh * frames);
  const cCore = [255, 252, 228, 255];
  const cGold = [255, 224, 108, 255];
  const cHot = [255, 152, 34, 255];
  const cRim = [242, 74, 12, 255];
  const cx = 17.5, cy = 5.5;

  for (let f = 0; f < frames; f++) {
    const y0 = f * fh;
    const y1 = y0 + fh;
    // Condensed glowing energy sphere head
    for (let y = 0; y < fh; y++) {
      for (let x = 12; x < fw; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= 1.45 + (f % 2) * 0.25) setPx(out, x, y0 + y, cCore, y0, y1);
        else if (d <= 2.35) setPx(out, x, y0 + y, cGold, y0, y1);
        else if (d <= 3.15) setPx(out, x, y0 + y, cHot, y0, y1);
        else if (d <= 3.75) setPx(out, x, y0 + y, cRim, y0, y1);
      }
    }
    // Lv3-inspired dart tip highlight & flickering twin energy wake
    setPx(out, 21, y0 + 5, cGold, y0, y1);
    setPx(out, 21, y0 + 6, cGold, y0, y1);
    const waveOff = [0, 1, 0, -1, 0, 1][f];
    const tailLen = 9 + (f % 3);
    for (let dx = 1; dx <= tailLen; dx++) {
      const tx = 14 - dx;
      const spread = dx <= 4 ? 1.8 : Math.max(0.4, 2.2 - dx * 0.16);
      const centerWobble = dx >= 4 ? waveOff * 0.5 : 0;
      const colCore = dx <= 4 ? cGold : (dx <= 7 ? cHot : cRim);
      setPx(out, tx, y0 + Math.round(5.5 + centerWobble), colCore, y0, y1);
      if (dx <= 7 && (dx + f) % 2 === 0) {
        setPx(out, tx, y0 + Math.round(5.5 - spread), cHot, y0, y1);
        setPx(out, tx, y0 + Math.round(5.5 + spread), cHot, y0, y1);
      }
    }
    // Detached trailing sparks cycling every frame
    const spX = 4 - (f % 3);
    const spY = (f % 2 === 0) ? 3 : 8;
    setPx(out, spX, y0 + spY, cGold, y0, y1);
    setPx(out, Math.max(1, spX - 2), y0 + (f % 2 === 0 ? 7 : 4), cRim, y0, y1);
  }
  savePng('bullets/Enemy_Tier16_376_Shot_Sheet.png', out);
  return out;
}

// 1c. Bespoke 514 heavy explosive artillery orb-shell (28x108, 6 frames of 28x18, pointing RIGHT)
function buildShell514Sheet() {
  const fw = 28, fh = 18, frames = 6;
  const out = createImage(fw, fh * frames);
  const cCore = [255, 250, 222, 255];
  const cGold = [255, 212, 88, 255];
  const cMagma = [255, 118, 20, 255];
  const cCrimson = [216, 38, 8, 255];
  const cSteelDark = [34, 44, 58, 255];
  const cSteelLight = [84, 108, 134, 255];
  const cx = 18.5, cy = 8.5;

  for (let f = 0; f < frames; f++) {
    const y0 = f * fh;
    const y1 = y0 + fh;
    const corePulse = (f % 2 === 0) ? 2.6 : 3.2;

    // Dense pressurized magma sphere
    for (let y = 1; y < fh - 1; y++) {
      for (let x = 11; x < 26; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= corePulse) setPx(out, x, y0 + y, cCore, y0, y1);
        else if (d <= 4.3) setPx(out, x, y0 + y, cGold, y0, y1);
        else if (d <= 5.7) setPx(out, x, y0 + y, cMagma, y0, y1);
        else if (d <= 6.5) setPx(out, x, y0 + y, cCrimson, y0, y1);
      }
    }

    // Gunmetal caliper armor claws framing top & bottom with overloading hot seam
    for (const sgn of [-1, 1]) {
      const yRim = Math.round(cy + sgn * 5.2);
      const yOut = Math.round(cy + sgn * 6.2);
      for (let x = 14; x <= 21; x++) {
        setPx(out, x, y0 + yOut, cSteelDark, y0, y1);
        setPx(out, x, y0 + yRim, (x >= 16 && x <= 19) ? cSteelLight : cSteelDark, y0, y1);
      }
      setPx(out, 22, y0 + yRim, cGold, y0, y1);
      setPx(out, 17 + (f % 3), y0 + Math.round(cy + sgn * 4.2), f % 2 ? cCore : cMagma, y0, y1);
    }

    // Lv3-style jagged explosive exhaust wake + volatile popping embers
    for (let x = 2; x <= 12; x++) {
      const dist = 12 - x;
      const half = Math.max(0.5, 3.2 - dist * 0.25 + ((x + f) % 2 ? 0.6 : 0));
      for (let y = Math.round(cy - half); y <= Math.round(cy + half); y++) {
        const dy = Math.abs(y - cy);
        const col = dist <= 3 && dy <= 1.2 ? cGold : (dy <= 1.6 ? cMagma : cCrimson);
        setPx(out, x, y0 + y, col, y0, y1);
      }
    }
    setPx(out, 1 + (f % 3), y0 + (f % 2 ? 5 : 12), cGold, y0, y1);
    setPx(out, 3 + ((f * 2) % 4), y0 + (f % 2 ? 12 : 4), cCrimson, y0, y1);
  }
  savePng('bullets/Enemy_Tier16_514_Shell_Sheet.png', out);
  return out;
}

// 1d. Bespoke 509->932 colossal condensed plasma sphere with Lv3 energy wake (44x192, 6 frames of 44x32, pointing RIGHT)
function buildMegaOrb509Sheet() {
  const fw = 44, fh = 32, frames = 6;
  const out = createImage(fw, fh * frames);
  const cCore = [255, 254, 240, 255];
  const cGold = [255, 228, 122, 255];
  const cHot = [255, 146, 28, 255];
  const cRim = [232, 64, 12, 255];
  const cx = 27.5, cy = 15.5;

  for (let f = 0; f < frames; f++) {
    const y0 = f * fh;
    const y1 = y0 + fh;
    const spin = f * (Math.PI / 3);

    // Subtle Lv3-inspired triple plasma streamers behind the sphere
    for (const sOffset of [-4.5, 0, 4.5]) {
      const startX = sOffset === 0 ? 15 : 17;
      for (let x = 2; x <= startX; x++) {
        const u = (x - 2) / (startX - 1); // 0 tail -> 1 joins sphere
        const wave = Math.sin(x * 0.55 - spin + sOffset) * (sOffset === 0 ? 1.1 : 0.85);
        const py = Math.round(cy + sOffset * (0.45 + 0.55 * u) + wave);
        const col = u > 0.72 ? cGold : (u > 0.36 ? cHot : cRim);
        setPx(out, x, y0 + py, col, y0, y1);
        if (sOffset === 0 && u > 0.35) {
          setPx(out, x, y0 + py - 1, u > 0.65 ? cCore : cHot, y0, y1);
          setPx(out, x, y0 + py + 1, cHot, y0, y1);
        }
      }
    }

    // Colossal condensed energy sphere with swirling internal plasma turbulence
    for (let y = 1; y < fh - 1; y++) {
      for (let x = 14; x < fw - 2; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > 12.6) continue;
        const ang = Math.atan2(dy, dx);
        const swirl = Math.sin(ang * 3 + d * 0.55 - spin * 1.4);
        if (d <= 4.3 + swirl * 0.45) {
          setPx(out, x, y0 + y, cCore, y0, y1);
        } else if (d <= 8.2 + swirl * 0.85) {
          setPx(out, x, y0 + y, swirl > 0.35 ? cCore : cGold, y0, y1);
        } else if (d <= 11.1 + swirl * 0.55) {
          setPx(out, x, y0 + y, swirl > 0.45 ? cGold : cHot, y0, y1);
        } else if (d <= 12.4) {
          setPx(out, x, y0 + y, swirl > 0.62 ? cGold : cRim, y0, y1);
        }
      }
    }

    // Perimeter orbiting energy arcs & shedding plasma droplets (trailing Lv3 feel)
    for (let k = 0; k < 4; k++) {
      const a = spin + k * (Math.PI / 2);
      const ax = cx + Math.cos(a) * 12.5;
      const ay = cy + Math.sin(a) * 12.5;
      setPx(out, ax, y0 + ay, cGold, y0, y1);
      setPx(out, ax - Math.sin(a), y0 + ay + Math.cos(a), cCore, y0, y1);
    }
    const drops = [
      [3 + (f % 3), 9 + (f % 2) * 2],
      [6 + ((f + 1) % 3), 21 - (f % 2) * 2],
      [9 + ((f + 2) % 3), 15 + ((f % 3) - 1)]
    ];
    for (const [dx, dy] of drops) {
      setPx(out, dx, y0 + dy, cGold, y0, y1);
      setPx(out, dx - 1, y0 + dy, cHot, y0, y1);
    }
  }
  savePng('bullets/Enemy_Tier16_509_MegaOrb_Sheet.png', out);
  return out;
}

// 5. Extract 5 articulated 670 modular Boss parts directly from active layers in ㄴㅁㅇㄹ.pixil (layers 3..9; 0..2 have active:false)
function buildBoss670ModularParts() {
  const pixilPath = '/Users/kimmingun/Downloads/ㄴㅁㅇㄹ.pixil';
  const legacyBack = at('bosses/Tier_16/Boss_Body_Back.png');
  if (fs.existsSync(legacyBack)) fs.rmSync(legacyBack, { force: true });
  const rels = {
    bodyFront: 'bosses/Tier_16/Boss_Body_Front.png',
    hatchLeft: 'bosses/Tier_16/Boss_Hatch_Left.png',
    hatchRight: 'bosses/Tier_16/Boss_Hatch_Right.png',
    laserPod: 'bosses/Tier_16/Boss_Laser_Pod.png',
    upperHead: 'bosses/Tier_16/Boss_Upper_Head.png'
  };
  if (!fs.existsSync(pixilPath)) {
    const allExist = Object.values(rels).every((rel) => fs.existsSync(at(rel)));
    if (allExist) {
      return {
        bodyFront: decodePng(at(rels.bodyFront)),
        hatchLeft: decodePng(at(rels.hatchLeft)),
        hatchRight: decodePng(at(rels.hatchRight)),
        laserPod: decodePng(at(rels.laserPod)),
        upperHead: decodePng(at(rels.upperHead))
      };
    }
    throw new Error(`Missing ${pixilPath} and prebuilt modular 670 parts.`);
  }

  const pix = JSON.parse(fs.readFileSync(pixilPath, 'utf8'));
  const layers = pix.frames[0].layers.map((l) => ({
    active: l.active !== false,
    img: decodePngBuffer(Buffer.from(l.src.split(',')[1], 'base64'), `pixil:${l.name}`)
  }));
  const w = layers[0].img.w, h = layers[0].img.h;

  const compositeIndices = (indices) => {
    const out = createImage(w, h);
    for (const idx of indices) {
      const layer = layers[idx];
      if (!layer || !layer.active) continue;
      const src = layer.img;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const px = getPx(src, x, y);
          if (px[3] > 0) blendPx(out, x, y, px);
        }
      }
    }
    return out;
  };

  const cropImg = (src, x0, y0, cw, ch) => {
    const out = createImage(cw, ch);
    for (let y = 0; y < ch; y++) {
      for (let x = 0; x < cw; x++) {
        setPx(out, x, y, getPx(src, x0 + x, y0 + y));
      }
    }
    return out;
  };

  const bodyFront = compositeIndices([6, 7, 8]);
  // Front upper steel armor hatch plates sitting over left/right hangar mouths
  const hatchLeft = cropImg(bodyFront, 4, 20, 12, 7);
  const hatchRight = cropImg(bodyFront, 49, 20, 12, 7);

  // Carve recessed dark hangar cavities underneath the hatch plates on Boss_Body_Front
  const cVoid = [10, 14, 22, 255];
  const cRail = [42, 54, 70, 255];
  const cAmber = [255, 138, 28, 255];
  const cGlow = [255, 220, 120, 255];
  const carveBay = (xStart, xEnd, railA, railB) => {
    for (let y = 21; y <= 25; y++) {
      for (let x = xStart; x <= xEnd; x++) {
        const isRail = x === railA || x === railB;
        let col = isRail ? cRail : cVoid;
        if (isRail && y === 22) col = cAmber;
        else if (isRail && y === 24) col = cGlow;
        setPx(bodyFront, x, y, col);
      }
    }
  };
  carveBay(5, 14, 7, 12);
  carveBay(50, 59, 52, 57);
  // Clear outer protruding hatch lip pixels so open hatches reveal clean stepped wings
  for (let y = 23; y <= 25; y++) {
    setPx(bodyFront, 4, y, [0, 0, 0, 0]);
    setPx(bodyFront, 60, y, [0, 0, 0, 0]);
  }

  const laserPod = cropImg(layers[3].img, 46, 8, 11, 20);
  const upperHead = cropImg(layers[9].img, 19, 28, 27, 20);

  savePng(rels.bodyFront, bodyFront);
  savePng(rels.hatchLeft, hatchLeft);
  savePng(rels.hatchRight, hatchRight);
  savePng(rels.laserPod, laserPod);
  savePng(rels.upperHead, upperHead);
  return { bodyFront, hatchLeft, hatchRight, laserPod, upperHead };
}

function buildCarrierDroneSprite() {
  const uploadSrc = '/Users/kimmingun/.gemini/antigravity/brain/fbac08d7-37f0-4aff-a2cf-7385dd221058/.user_uploaded/media_1796611141532_446bf83b.png';
  const rel = 'enemies/Tier_16/Carrier_Drone.png';
  const srcPath = fs.existsSync(uploadSrc) ? uploadSrc : at(rel);
  if (!fs.existsSync(srcPath)) {
    throw new Error(`Missing Carrier Drone sprite at ${uploadSrc} or ${at(rel)}.`);
  }
  const img = decodePng(srcPath);
  savePng(rel, img);
  return img;
}

// 6. Extract 10 articulated Mech parts from uploaded PNGs + .pixil files (safe skip if already built)
// Left arm (screen bottom): Shield emitter / Heavy fist from arm_left.pixil (horizontally flipped so shoulder faces torso)
// Right arm (screen top): 3-prong cannon (default, arm_left_before.pixil) & bare razor claw (arm_right.pixil) horizontally flipped
function buildMechBossParts() {
  const uploadDir = '/Users/kimmingun/.gemini/antigravity/brain/fbac08d7-37f0-4aff-a2cf-7385dd221058/.user_uploaded';
  const srcs = {
    torso: path.join(uploadDir, 'media_1796574635753_4d94baf6.png'),
    shield: path.join(uploadDir, 'media_1796574635753_3aa5666d.png'),
    armLeft: path.join(uploadDir, 'media_1796574635669_cd4ef73f.pixil'),        // arm_left.pixil
    armRightBare: path.join(uploadDir, 'media_1796574635670_c72025fb.pixil'),  // arm_right.pixil
    armRightCannon: path.join(uploadDir, 'media_1796574635669_9079ab20.pixil') // arm_left_before.pixil
  };
  const rels = {
    torso: 'bosses/Tier_16/Mech_Torso.png',
    leftUpper: 'bosses/Tier_16/Mech_LeftArm_Upper.png',
    leftForearm: 'bosses/Tier_16/Mech_LeftArm_Forearm.png',
    leftFist: 'bosses/Tier_16/Mech_LeftArm_Fist.png',
    rightUpper: 'bosses/Tier_16/Mech_RightArm_Upper.png',
    rightCannon: 'bosses/Tier_16/Mech_RightArm_Cannon.png',
    rightCannonPod: 'bosses/Tier_16/Mech_RightArm_CannonPod.png',
    rightForearm: 'bosses/Tier_16/Mech_RightArm_Forearm.png',
    rightClaw: 'bosses/Tier_16/Mech_RightArm_Claw.png',
    shield: 'bosses/Tier_16/Mech_Shield.png'
  };

  for (const oldRel of [
    'bosses/Tier_16/Mech_LeftArm_ForearmClosed.png',
    'bosses/Tier_16/Mech_LeftArm_ClawClosed.png',
    'bosses/Tier_16/Mech_LeftArm_ForearmOpen.png'
  ]) {
    const oldPath = at(oldRel);
    if (fs.existsSync(oldPath)) fs.rmSync(oldPath, { force: true });
  }

  if (!Object.values(srcs).every((p) => fs.existsSync(p))) {
    if (Object.values(rels).every((r) => fs.existsSync(at(r)))) {
      return Object.fromEntries(Object.entries(rels).map(([k, r]) => [k, decodePng(at(r))]));
    }
    throw new Error(`Missing uploaded mech sources in ${uploadDir} and prebuilt Mech PNGs.`);
  }

  const cropImg = (im, x0, y0, cw, ch) => {
    const out = createImage(cw, ch);
    for (let y = 0; y < ch; y++) {
      for (let x = 0; x < cw; x++) {
        setPx(out, x, y, getPx(im, x0 + x, y0 + y));
      }
    }
    return out;
  };

  const flipX = (im) => {
    const out = createImage(im.w, im.h);
    for (let y = 0; y < im.h; y++) {
      for (let x = 0; x < im.w; x++) {
        setPx(out, im.w - 1 - x, y, getPx(im, x, y));
      }
    }
    return out;
  };

  const decodePixilLayers = (filePath) => {
    const pix = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    return pix.frames[0].layers.map((l) => ({
      active: l.active !== false,
      img: decodePngBuffer(Buffer.from(l.src.split(',')[1], 'base64'), `pixil:${path.basename(filePath)}:${l.name}`)
    }));
  };

  const torso = cropImg(decodePng(srcs.torso), 16, 2, 32, 28);
  const shield = cropImg(decodePng(srcs.shield), 13, 12, 38, 4);

  const lArm = decodePixilLayers(srcs.armLeft);
  const leftUpper = flipX(cropImg(lArm[0].img, 6, 8, 21, 14));
  const leftForearm = flipX(cropImg(lArm[1].img, 27, 11, 19, 11));
  const leftFist = flipX(cropImg(lArm[2].img, 46, 11, 7, 11));

  const rBare = decodePixilLayers(srcs.armRightBare);
  const rightUpper = flipX(cropImg(rBare[0].img, 38, 8, 20, 14));
  const rightForearm = flipX(cropImg(rBare[1].img, 21, 13, 17, 8));
  const rightClaw = flipX(cropImg(rBare[2].img, 13, 14, 9, 7));

  // Composite L1 UNDER L3 across x=[9..37], y=[8..25] so red elbow connector stays seamless, then flipX
  const rCan = decodePixilLayers(srcs.armRightCannon);
  const rightCannonFull = createImage(64, 32);
  for (const idx of [1, 3]) {
    const src = rCan[idx].img;
    for (let y = 0; y < 32; y++) {
      for (let x = 0; x < 64; x++) {
        const px = getPx(src, x, y);
        if (px[3] > 0) blendPx(rightCannonFull, x, y, px);
      }
    }
  }
  const rightCannon = flipX(cropImg(rightCannonFull, 9, 8, 29, 18));
  const rightCannonPod = flipX(cropImg(rCan[3].img, 9, 8, 27, 18));

  const outMap = { torso, leftUpper, leftForearm, leftFist, rightUpper, rightCannon, rightCannonPod, rightForearm, rightClaw, shield };
  for (const [k, rel] of Object.entries(rels)) {
    savePng(rel, outMap[k]);
  }
  return outMap;
}

// 7. Ultra-slow compact volatile pure-red plasma orb (24x144, 6 frames of 24x24)
function buildMechNukeOrbSheet() {
  const fw = 24, fh = 24, frames = 6;
  const out = createImage(fw, fh * frames);
  const cx = 11.5, cy = 11.5;
  const cCore = [255, 228, 232, 255];
  const cBright = [255, 76, 88, 255];
  const cRed = [232, 20, 36, 255];
  const cDeep = [155, 10, 22, 255];
  const cDarkRim = [86, 4, 14, 235];

  for (let f = 0; f < frames; f++) {
    const y0 = f * fh, y1 = y0 + fh;
    const spin = (f / frames) * Math.PI * 2;
    const pulse = Math.sin(spin) * 0.4;
    for (let y = 0; y < fh; y++) {
      for (let x = 0; x < fw; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > 8.9) continue;
        const ang = Math.atan2(dy, dx);
        const flare = Math.sin(ang * 4 - spin) * 0.65 + Math.cos(ang * 3 + spin * 2) * 0.45;
        if (d <= 2.3 + pulse * 0.35) {
          setPx(out, x, y0 + y, cCore, y0, y1);
        } else if (d <= 4.3 + flare * 0.45) {
          setPx(out, x, y0 + y, flare > 0.35 ? cCore : cBright, y0, y1);
        } else if (d <= 6.6 + flare * 0.5) {
          setPx(out, x, y0 + y, flare > 0.45 ? cBright : cRed, y0, y1);
        } else if (d <= 8.0) {
          setPx(out, x, y0 + y, flare > 0.55 ? cRed : cDeep, y0, y1);
        } else if (d <= 8.7) {
          setPx(out, x, y0 + y, cDarkRim, y0, y1);
        }
      }
    }
    // 4 tiny orbiting pure-crimson plasma sparks inside [2..21]
    for (let k = 0; k < 4; k++) {
      const a = spin + k * (Math.PI / 2);
      const r = 8.4 + Math.sin(spin * 2 + k) * 0.8;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      setPx(out, px, y0 + py, cBright, y0, y1);
    }
  }
  savePng('bullets/Enemy_Tier16_Mech_NukeOrb_Sheet.png', out);
  return out;
}

// 8. Bespoke 12-frame 128x128 cel-shaded pixel-art crimson explosion sheet (128x1536)
function buildMechBlastSheet() {
  const fw = 128, fh = 128, frames = 12;
  const out = createImage(fw, fh * frames);
  const cx = 63.5, cy = 63.5;

  const cOutline = [28, 4, 10, 255];
  const cSmoke = [58, 8, 18, 248];
  const cDark = [136, 10, 26, 255];
  const cMid = [226, 20, 40, 255];
  const cLight = [255, 80, 98, 255];
  const cWhite = [255, 236, 242, 255];

  // Deterministic 22 billowing cloud lobes (inner core -> mid canopy -> outer rim)
  const lobes = [];
  for (let i = 0; i < 22; i++) {
    const ring = i < 6 ? 0 : (i < 14 ? 1 : 2);
    const baseAng = ring === 0
      ? (i / 6) * Math.PI * 2 + 0.3
      : (ring === 1 ? ((i - 6) / 8) * Math.PI * 2 + 0.12 : ((i - 14) / 8) * Math.PI * 2 + 0.45);
    const distBase = ring === 0 ? 11 + (i % 2) * 4 : (ring === 1 ? 26 + (i % 3) * 4 : 38 + (i % 2) * 5);
    const radBase = ring === 0 ? 17 + (i % 2) * 3 : (ring === 1 ? 16 + (i % 3) * 2 : 13 + (i % 3) * 2);
    lobes.push({
      ang: baseAng,
      dist: distBase,
      rad: radBase,
      ring,
      fadeBias: ((i * 7) % 11) / 11
    });
  }

  for (let f = 0; f < frames; f++) {
    const y0 = f * fh, y1 = y0 + fh;
    const u = f / (frames - 1);
    const grid = new Int8Array(fw * fh).fill(-1); // -1 empty, 0 outline, 1 smoke, 2 dark, 3 mid, 4 light, 5 white

    const plot = (px, py, lv) => {
      const ix = Math.round(px), iy = Math.round(py);
      if (ix < 5 || iy < 5 || ix >= fw - 5 || iy >= fh - 5) return;
      if (Math.hypot(ix - cx, iy - cy) > 58) return;
      const idx = iy * fw + ix;
      if (lv > grid[idx]) grid[idx] = lv;
    };

    const paintPuff = (px, py, rad, tempBoost, smokeDrift) => {
      if (rad < 1.5) return;
      const rInt = Math.ceil(rad);
      for (let dy = -rInt; dy <= rInt; dy++) {
        for (let dx = -rInt; dx <= rInt; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > rad) continue;
          // Directional top-left cel highlight vs bottom-right shadow
          const shade = (-dx * 0.62 - dy * 0.62) / Math.max(1, rad);
          const radial = 1 - d / rad;
          const heat = radial * 0.85 + shade * 0.42 + tempBoost - smokeDrift;
          let lv = 1;
          if (heat >= 0.88) lv = 5;
          else if (heat >= 0.56) lv = 4;
          else if (heat >= 0.24) lv = 3;
          else if (heat >= -0.06) lv = 2;
          else lv = 1;
          plot(px + dx, py + dy, lv);
        }
      }
    };

    // Frame 0..2: Incandescent shockwave pinch expanding rapidly
    if (f <= 4) {
      const shR = 16 + f * 10.5;
      for (let a = 0; a < 96; a++) {
        const ang = (a / 96) * Math.PI * 2;
        const jitter = ((a * 3 + f) % 5 === 0) ? 1 : 0;
        plot(cx + Math.cos(ang) * (shR + jitter), cy + Math.sin(ang) * (shR + jitter), f <= 1 ? 5 : 4);
        plot(cx + Math.cos(ang) * (shR - 1), cy + Math.sin(ang) * (shR - 1), f <= 2 ? 4 : 3);
      }
    }

    // Core fireball on early frames
    if (f <= 6) {
      const coreR = f === 0 ? 15 : (f <= 2 ? 25 + f * 4 : Math.max(10, 32 - (f - 2) * 5));
      const coreHeat = f <= 2 ? 0.65 : (0.45 - (f - 2) * 0.14);
      paintPuff(cx, cy, coreR, coreHeat, 0);
    }

    // Billowing cauliflower lobes
    const expand = f <= 4 ? (0.28 + (f / 4) * 0.72) : (1.0 + (f - 4) * 0.035);
    const cool = Math.max(0, (f - 3) / 8) * 0.88;
    for (const lb of lobes) {
      if (f === 0 && lb.ring > 0) continue;
      if (f === 1 && lb.ring === 2) continue;
      if (f >= 9 && lb.fadeBias + (f - 9) * 0.34 < 0.55) continue;
      const drift = Math.max(0, f - 4) * (lb.ring === 0 ? 1.1 : 1.8);
      const lx = cx + Math.cos(lb.ang) * (lb.dist * expand + drift);
      const ly = cy + Math.sin(lb.ang) * (lb.dist * expand + drift) - (f >= 6 ? (f - 5) * 1.4 : 0);
      const radiusFade = f >= 7 ? Math.max(0.25, 1 - (f - 6) * 0.14) : 1.0;
      const rad = lb.rad * Math.min(1.05, expand * 0.92 + 0.12) * radiusFade;
      const heatBoost = (lb.ring === 0 ? 0.38 : (lb.ring === 1 ? 0.12 : -0.10)) - (u * 0.25);
      paintPuff(lx, ly, rad, heatBoost, cool);
    }

    // Sharp hot crimson pixel embers erupting radially on later frames
    if (f >= 2 && f <= 10) {
      for (let k = 0; k < 14; k++) {
        const ea = (k / 14) * Math.PI * 2 + 0.21 * f;
        const er = Math.min(55, 18 + f * 4.4 + (k % 3) * 3);
        const ex = cx + Math.cos(ea) * er;
        const ey = cy + Math.sin(ea) * er;
        plot(ex, ey, f <= 6 ? 5 : 4);
        plot(ex - Math.cos(ea), ey - Math.sin(ea), 3);
      }
    }

    // Add 1px dark silhouette outline around cloud puffs on active explosion frames (f <= 9)
    const outGrid = Int8Array.from(grid);
    if (f <= 9) {
      for (let y = 5; y < fh - 5; y++) {
        for (let x = 5; x < fw - 5; x++) {
          if (grid[y * fw + x] !== -1) continue;
          if (grid[y * fw + (x - 1)] >= 1 || grid[y * fw + (x + 1)] >= 1 ||
              grid[(y - 1) * fw + x] >= 1 || grid[(y + 1) * fw + x] >= 1) {
            outGrid[y * fw + x] = 0;
          }
        }
      }
    }

    const palette = [cOutline, cSmoke, cDark, cMid, cLight, cWhite];
    const frameAlpha = f >= 9 ? Math.max(0.32, 1 - (f - 8) * 0.22) : 1;
    for (let y = 0; y < fh; y++) {
      for (let x = 0; x < fw; x++) {
        const lv = outGrid[y * fw + x];
        if (lv < 0) continue;
        const c = palette[lv];
        setPx(out, x, y0 + y, [c[0], c[1], c[2], Math.round(c[3] * frameAlpha)], y0, y1);
      }
    }
  }

  savePng('effects/Tier16_Mech_Blast_Sheet.png', out);
  return out;
}

// 9. Articulated Astro Detainer Boss parts (from uploaded body PNG + detainer arm.pixil 6 layers)
function buildDetainerBossParts() {
  const armPixil = '/Users/kimmingun/Downloads/detainer arm.pixil';
  const bodyPng = '/Users/kimmingun/.gemini/antigravity/brain/fbac08d7-37f0-4aff-a2cf-7385dd221058/.user_uploaded/media_1796622701296_956eea0f.png';
  const rels = {
    body: 'bosses/Tier_16/Detainer_Body.png',
    shoulder: 'bosses/Tier_16/Detainer_Arm_Shoulder.png',
    upper: 'bosses/Tier_16/Detainer_Arm_Upper.png',
    boom: 'bosses/Tier_16/Detainer_Arm_Boom.png',
    hub: 'bosses/Tier_16/Detainer_Arm_Hub.png',
    clawTop: 'bosses/Tier_16/Detainer_Claw_Top.png',
    clawBot: 'bosses/Tier_16/Detainer_Claw_Bottom.png'
  };

  if (!fs.existsSync(armPixil) || !fs.existsSync(bodyPng)) {
    if (Object.values(rels).every((r) => fs.existsSync(at(r)))) {
      return Object.fromEntries(Object.entries(rels).map(([k, r]) => [k, decodePng(at(r))]));
    }
    throw new Error('Missing Detainer sources (detainer arm.pixil / body PNG) and prebuilt Detainer PNGs.');
  }

  const cropImg = (im, x0, y0, cw, ch) => {
    const out = createImage(cw, ch);
    for (let y = 0; y < ch; y++) {
      for (let x = 0; x < cw; x++) {
        setPx(out, x, y, getPx(im, x0 + x, y0 + y));
      }
    }
    return out;
  };

  const pix = JSON.parse(fs.readFileSync(armPixil, 'utf8'));
  const layers = pix.frames[0].layers.map((l) =>
    decodePngBuffer(Buffer.from(l.src.split(',')[1], 'base64'), `pixil:detainer:${l.name}`)
  );
  const bodySrc = decodePng(bodyPng);

  const outMap = {
    body: cropImg(bodySrc, 20, 3, 25, 27),
    shoulder: cropImg(layers[5], 1, 10, 9, 11),
    upper: cropImg(layers[0], 5, 11, 21, 8),
    boom: cropImg(layers[1], 26, 11, 18, 8),
    hub: cropImg(layers[2], 44, 13, 9, 4),
    clawTop: cropImg(layers[3], 45, 3, 13, 10),
    clawBot: cropImg(layers[4], 45, 17, 13, 10)
  };
  for (const [k, rel] of Object.entries(rels)) {
    savePng(rel, outMap[k]);
  }
  return outMap;
}

const bolt = buildOrangeBoltSheet();
const shot376 = buildShot376Sheet();
const shell514 = buildShell514Sheet();
const mega509 = buildMegaOrb509Sheet();
const trans = buildEnemy03TransitionSheet();
const charge = buildCannonChargeSheet();
const bossBar = buildTier16BossBar();
const modParts = buildBoss670ModularParts();
const carrierDrone = buildCarrierDroneSprite();
const mechParts = buildMechBossParts();
const detainerParts = buildDetainerBossParts();
const mechNuke = buildMechNukeOrbSheet();
const mechBlast = buildMechBlastSheet();
console.log('Generated Tier 16 bullets, 670 parts, Carrier Drone, 7 Detainer parts, 10 Mech parts, 12-frame Mech Blast, Transition, Charge Ring, and Boss Bar cleanly.');

if (previewPath) {
  const prev = buildContactPreview(bolt, shot376, shell514, mega509, trans, charge, bossBar, modParts);
  fs.mkdirSync(path.dirname(previewPath), { recursive: true });
  fs.writeFileSync(previewPath, encodePng(prev));
  console.log(`Generated contact preview at ${previewPath} (${prev.w}x${prev.h})`);
}
