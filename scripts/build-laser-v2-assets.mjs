// Compile brand-new multi-frame animated pixel-art laser spritesheets (Beam, Muzzle, Charge)
// for all 8 LASER_COLORS into assets/effects/Lasers_V2/.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'assets', 'effects', 'Lasers_V2');
const TAU = Math.PI * 2;

const COLOR_HEX = {
  Cyan: '#00eeff',
  Blue: '#2468ff',
  Red: '#ff2838',
  Orange: '#ff8811',
  Yellow: '#ffea18',
  Lime: '#88f522',
  Violet: '#aa33ff',
  Pink: '#ff55b8'
};

function rgb(hex) {
  return hex.match(/[a-f\d]{2}/gi).map(v => parseInt(v, 16));
}

function mix(a, b, t) {
  return [
    Math.round(a[0] * (1 - t) + b[0] * t),
    Math.round(a[1] * (1 - t) + b[1] * t),
    Math.round(a[2] * (1 - t) + b[2] * t)
  ];
}

function makePalette(hex) {
  const base = rgb(hex);
  const deep = mix(base, [4, 6, 18], 0.38);
  const midGlow = mix(base, [255, 255, 255], 0.16);
  const bright = mix(base, [255, 255, 255], 0.58);
  const hot = mix(base, [255, 255, 255], 0.86);
  return {
    BASE_RGB: base,
    DEEP_RGB: deep,
    MID_RGB: midGlow,
    BRIGHT_RGB: bright,
    HOT_RGB: hot,
    SHEATH: [...deep, 175],
    GLOW: [...midGlow, 230],
    MAIN: [...base, 255],
    BRIGHT: [...bright, 255],
    HOT: [...hot, 255],
    WHITE: [255, 255, 255, 255]
  };
}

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

function drawSoftDisc(im, cx, cy, r, rgba, yMin, yMax) {
  const minX = Math.floor(cx - r);
  const maxX = Math.ceil(cx + r);
  const minY = Math.floor(cy - r);
  const maxY = Math.ceil(cy + r);
  const inv = 1 / Math.max(0.5, r);
  const baseA = rgba.length > 3 ? rgba[3] : 255;
  for (let y = minY; y <= maxY; y++) {
    if (y < yMin || y >= yMax) continue;
    for (let x = minX; x <= maxX; x++) {
      const dist = Math.hypot(x - cx, y - cy) * inv;
      if (dist >= 1) continue;
      const fall = Math.pow(1 - dist, 1.85);
      const a = Math.round(baseA * fall);
      if (a <= 1) continue;
      blendPx(im, x, y, [rgba[0], rgba[1], rgba[2], a], yMin, yMax);
    }
  }
}

function drawLanceStreak(im, cx, cy, rx, ry, rgba, yMin, yMax, wrapW = 0) {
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
      const a = Math.round(baseA * Math.pow(1 - Math.sqrt(d2), 1.45));
      if (a <= 1) continue;
      const px = wrapW > 0 ? ((x % wrapW) + wrapW) % wrapW : x;
      blendPx(im, px, y, [rgba[0], rgba[1], rgba[2], a], yMin, yMax);
    }
  }
}

function buildBeamSheet(P) {
  const fw = 128, fh = 48, frames = 6;
  const im = createImage(fw, fh * frames);
  const cy = (fh - 1) / 2;

  for (let f = 0; f < frames; f++) {
    const oy = f * fh;
    const t = f / frames;
    const yMin = oy;
    const yMax = oy + fh;

    // 1. Smooth volumetric Gaussian vertical plasma sheath + focused longitudinal energy ribbons
    for (let x = 0; x < fw; x++) {
      const u = x / fw;
      const env = 19.5 + 1.0 * Math.sin(TAU * (2 * u - t)) + 0.5 * Math.cos(TAU * (4 * u - t * 2));
      const h1 = 3.4 * Math.sin(TAU * (2 * u - t));
      const h2 = -3.4 * Math.sin(TAU * (2 * u - t));
      const coreMod = 2.6 + 0.65 * Math.sin(TAU * (3 * u - t * 2));

      for (let y = 0; y < fh; y++) {
        const dy = y - cy;
        const ady = Math.abs(dy);
        const norm = ady / env;
        if (norm >= 1) continue;

        const gauss = Math.exp(-norm * norm * 3.4);
        const ribbonA = 1 - Math.min(1, Math.abs(dy - h1) / 1.8);
        const ribbonB = 1 - Math.min(1, Math.abs(dy - h2) / 1.8);
        const braid = Math.max(ribbonA, ribbonB);

        const sheathA = Math.round(235 * Math.pow(gauss, 1.15));
        const col = ady <= coreMod
          ? P.WHITE
          : ady <= coreMod + 2.4
            ? [...P.HOT_RGB, Math.min(255, Math.round(248 * gauss + 30))]
            : [...P.BASE_RGB, sheathA];
        blendPx(im, x, oy + y, col, yMin, yMax);

        if (braid > 0.05) {
          const bAlpha = Math.round(125 * braid * (1 - norm * 0.4));
          blendPx(im, x, oy + y, [...(braid > 0.55 ? P.HOT_RGB : P.BRIGHT_RGB), bAlpha], yMin, yMax);
        }
      }

      // Subtle peeling ionized edge wisps smoothly trailing the outer sheath
      if ((x + f * 17) % 21 === 0) {
        drawLanceStreak(im, x, oy + cy - 11.5 - Math.sin(u * TAU * 3) * 1.0, 4.5, 1.0, [...P.BRIGHT_RGB, 130], yMin, yMax, fw);
      }
      if ((x + f * 13 + 9) % 23 === 0) {
        drawLanceStreak(im, x, oy + cy + 11.5 + Math.cos(u * TAU * 3) * 1.0, 4.5, 1.0, [...P.HOT_RGB, 130], yMin, yMax, fw);
      }
    }

    // 2. Sleek lance-shaped bright core energy surges racing smoothly along spine
    for (let k = 0; k < 2; k++) {
      const nx = ((k * 64 + t * fw + 16) % fw);
      drawLanceStreak(im, nx, oy + cy, 18, 4.2, [...P.HOT_RGB, 210], yMin, yMax, fw);
      drawLanceStreak(im, nx + 2, oy + cy, 11, 2.2, P.WHITE, yMin, yMax, fw);
    }
  }
  return im;
}

function buildMuzzleSheet(P) {
  const fw = 48, fh = 48, frames = 6;
  const im = createImage(fw, fh * frames);
  const cx = 14, cy = 24;

  for (let f = 0; f < frames; f++) {
    const oy = f * fh;
    const t = f / frames;
    const yMin = oy;
    const yMax = oy + fh;
    const pulse = 0.5 + 0.5 * Math.sin(t * TAU);

    // 1. Tight radial aperture bloom anchored cleanly at muzzle origin
    drawSoftDisc(im, cx, oy + cy, 15.0, [...P.DEEP_RGB, 175], yMin, yMax);
    drawSoftDisc(im, cx, oy + cy, 10.5, [...P.BASE_RGB, 225], yMin, yMax);
    drawSoftDisc(im, cx, oy + cy, 7.2, [...P.BRIGHT_RGB, 240], yMin, yMax);

    // 2. Smooth forward-swept plasma exhaust cone tapering into beam body
    for (let step = 0; step < 24; step++) {
      const u = step / 23;
      const px = cx + step * 1.35;
      const ry = (4.8 + (1 - u) * 3.8) * (1 - u * 0.25);
      const outerA = Math.round(215 * (1 - u * 0.58));
      const hotA = Math.round(240 * (1 - u * 0.45));
      drawLanceStreak(im, px, oy + cy, 2.2, ry, [...P.BRIGHT_RGB, outerA], yMin, yMax);
      drawLanceStreak(im, px, oy + cy, 1.8, ry * 0.48, [...P.HOT_RGB, hotA], yMin, yMax);
    }
    drawLanceStreak(im, cx + 13, oy + cy, 16, 4.4, [...P.BRIGHT_RGB, 200], yMin, yMax);
    drawLanceStreak(im, cx + 12, oy + cy, 13, 2.2, P.WHITE, yMin, yMax);

    // 3. Subtle emitter-plane flash + short tight back-vent glint
    drawLanceStreak(im, cx, oy + cy, 1.8, 12.5 + pulse * 1.4, [...P.HOT_RGB, 220], yMin, yMax);
    drawLanceStreak(im, cx - 3, oy + cy, 6.0 + pulse * 1.2, 1.5, [...P.WHITE, 235], yMin, yMax);

    // 4. Directional forward-spraying micro-sparks
    const sparkAngles = [-0.58, -0.28, 0.28, 0.58];
    sparkAngles.forEach((ang, idx) => {
      const u = (t + idx * 0.25) % 1;
      const dist = 5 + u * 13;
      const alpha = Math.round(240 * (1 - u * 0.65));
      for (let s = 0; s < 4; s++) {
        const backDist = Math.max(1.5, dist - s * 1.4);
        const sx = cx + Math.cos(ang) * backDist;
        const sy = cy + Math.sin(ang) * backDist;
        const sr = (1.6 - s * 0.28) * (1 - u * 0.35);
        if (sr <= 0.3) continue;
        const col = s === 0 ? [...P.WHITE.slice(0, 3), alpha] : [...P.BRIGHT_RGB, Math.round(alpha * 0.8)];
        drawSoftDisc(im, sx, oy + sy, sr, col, yMin, yMax);
      }
    });

    // 5. Intense blazing white core disc
    drawSoftDisc(im, cx, oy + cy, 5.4 + (f % 2) * 0.5, P.WHITE, yMin, yMax);
  }
  return im;
}

function buildChargeSheet(P) {
  const fw = 40, fh = 40, frames = 6;
  const im = createImage(fw, fh * frames);
  const cx = 20, cy = 20;

  for (let f = 0; f < frames; f++) {
    const oy = f * fh;
    const t = f / frames;
    const yMin = oy;
    const yMax = oy + fh;
    const pulse = 0.5 + 0.5 * Math.sin(t * TAU);

    // Smooth imploding plasma aura + pulsing shrinking containment ring
    drawSoftDisc(im, cx, oy + cy, 16.5, [...P.DEEP_RGB, 165], yMin, yMax);
    drawSoftDisc(im, cx, oy + cy, 10.5, [...P.BASE_RGB, 210], yMin, yMax);
    const ringR = 14.5 - ((t * 1.5) % 1) * 7.2;
    for (let a = 0; a < 36; a++) {
      const ang = (a / 36) * TAU;
      drawSoftDisc(im, cx + Math.cos(ang) * ringR, oy + cy + Math.sin(ang) * ringR, 1.1, [...P.BRIGHT_RGB, 160], yMin, yMax);
    }

    // 8 straight converging radial energy darts rushing inward toward center
    for (let arm = 0; arm < 8; arm++) {
      const ang = (arm / 8) * TAU + (arm % 2) * 0.08;
      const headDist = 17.0 - ((t + arm * 0.125) % 1) * 13.0;
      for (let s = 0; s < 5; s++) {
        const dist = headDist + s * 1.5;
        if (dist > 18.2) continue;
        const sx = cx + Math.cos(ang) * dist;
        const sy = cy + Math.sin(ang) * dist;
        const fade = Math.max(0.25, 1 - s * 0.18);
        const sr = (1.85 - s * 0.25) * (0.75 + 0.25 * (1 - headDist / 17));
        const rgbCol = s === 0 ? P.HOT_RGB : (s <= 2 ? P.BRIGHT_RGB : P.BASE_RGB);
        drawSoftDisc(im, sx, oy + sy, Math.max(0.7, sr), [...rgbCol, Math.round(235 * fade)], yMin, yMax);
      }
    }

    // Crisp 4-point diamond star core
    drawLanceStreak(im, cx, oy + cy, 11.5 + pulse * 1.5, 1.6, P.WHITE, yMin, yMax);
    drawLanceStreak(im, cx, oy + cy, 1.6, 11.5 + pulse * 1.5, P.WHITE, yMin, yMax);
    drawSoftDisc(im, cx, oy + cy, 4.6 + (f % 2) * 0.5, P.WHITE, yMin, yMax);
  }
  return im;
}

fs.mkdirSync(outDir, { recursive: true });
let count = 0;
for (const [name, hex] of Object.entries(COLOR_HEX)) {
  const pal = makePalette(hex);
  fs.writeFileSync(path.join(outDir, `Beam_${name}_Sheet.png`), encodePng(buildBeamSheet(pal)));
  fs.writeFileSync(path.join(outDir, `Muzzle_${name}_Sheet.png`), encodePng(buildMuzzleSheet(pal)));
  fs.writeFileSync(path.join(outDir, `Charge_${name}_Sheet.png`), encodePng(buildChargeSheet(pal)));
  count += 3;
}
console.log(`Compiled ${count} animated Lasers_V2 spritesheets into ${path.relative(root, outDir)}/`);
