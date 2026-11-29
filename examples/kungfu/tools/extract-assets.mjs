#!/usr/bin/env node
/**
 * Extracts local per-character sprite sheets, clean arena backgrounds, and
 * ROM-decoded 8-bit NES APU WAV audio from examples/kungfu-concept/.artifacts/
 * into an ignored ROM-reference directory and the sample audio directory.
 * The shipped modern PNG artwork in src/content/spritesheets is never overwritten.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { deflateSync, inflateSync } from 'node:zlib';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const kungfuRoot = resolve(__dirname, '..');
const artifactsRoot = resolve(kungfuRoot, '../kungfu-concept/.artifacts');
const mesenDir = resolve(artifactsRoot, 'tools/mesen-2.2.1/LuaScriptData/trace-rom');
const spritesOut = resolve(kungfuRoot, '.artifacts/rom-spritesheets');
const audioOut = resolve(kungfuRoot, 'src/content/audio');
const rawWavOut = resolve(kungfuRoot, '.artifacts/audio-wav');

mkdirSync(spritesOut, { recursive: true });
mkdirSync(audioOut, { recursive: true });
mkdirSync(rawWavOut, { recursive: true });

const NES_PALETTE = [
  [84,84,84],[0,30,116],[8,16,144],[48,0,136],[68,0,100],[92,0,48],[84,4,0],[60,24,0],
  [32,42,0],[8,58,0],[0,64,0],[0,60,0],[0,50,60],[0,0,0],[0,0,0],[0,0,0],
  [152,150,152],[8,76,196],[48,50,236],[92,30,228],[136,20,176],[160,20,100],[152,34,32],[120,60,0],
  [84,90,0],[40,114,0],[8,124,0],[0,118,40],[0,102,120],[0,0,0],[0,0,0],[0,0,0],
  [236,238,236],[76,154,236],[120,124,236],[176,98,236],[228,84,236],[236,88,180],[236,106,100],[212,136,32],
  [160,170,0],[116,196,0],[76,208,32],[56,204,108],[56,180,204],[60,60,60],[0,0,0],[0,0,0],
  [236,238,236],[168,204,236],[188,188,236],[212,178,236],[236,174,236],[236,174,212],[236,180,176],[228,196,144],
  [204,210,120],[180,222,120],[168,226,144],[152,226,180],[160,214,228],[160,162,160],[0,0,0],[0,0,0],
];

function crc32(bytes) {
  let value = ~0;
  for (const byte of bytes) {
    value ^= byte;
    for (let i = 0; i < 8; i++) value = value & 1 ? (value >>> 1) ^ 0xedb88320 : value >>> 1;
  }
  return (~value) >>> 0;
}

function pngChunk(type, data) {
  const name = Buffer.from(type);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([name, data])));
  return Buffer.concat([length, name, data, crc]);
}

function encodePng(width, height, rgba) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const scanlines = Buffer.alloc(height * (1 + width * 4));
  for (let y = 0; y < height; y++) {
    rgba.copy(scanlines, y * (1 + width * 4) + 1, y * width * 4, (y + 1) * width * 4);
  }
  return Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', deflateSync(scanlines)),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function decodePng(filePath) {
  const buf = readFileSync(filePath);
  let pos = 8;
  let width = 0, height = 0, bitDepth = 8, colorType = 2;
  const idatParts = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.toString('ascii', pos + 4, pos + 8);
    const data = buf.subarray(pos + 8, pos + 8 + len);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
    } else if (type === 'IDAT') {
      idatParts.push(data);
    } else if (type === 'IEND') {
      break;
    }
    pos += 12 + len;
  }
  const bpp = colorType === 6 ? 4 : 3;
  const raw = inflateSync(Buffer.concat(idatParts));
  const stride = width * bpp;
  const pixels = Buffer.alloc(width * height * 4);
  const prev = Buffer.alloc(stride);
  const curr = Buffer.alloc(stride);
  let src = 0;
  for (let y = 0; y < height; y++) {
    const filter = raw[src++];
    for (let i = 0; i < stride; i++) {
      const x = raw[src++];
      const a = i >= bpp ? curr[i - bpp] : 0;
      const b = prev[i];
      const c = i >= bpp ? prev[i - bpp] : 0;
      let val = x;
      if (filter === 1) val = (x + a) & 0xff;
      else if (filter === 2) val = (x + b) & 0xff;
      else if (filter === 3) val = (x + ((a + b) >> 1)) & 0xff;
      else if (filter === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
        val = (x + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c)) & 0xff;
      }
      curr[i] = val;
    }
    curr.copy(prev);
    for (let x = 0; x < width; x++) {
      const di = (y * width + x) * 4;
      const si = x * bpp;
      pixels[di] = curr[si];
      pixels[di + 1] = curr[si + 1];
      pixels[di + 2] = curr[si + 2];
      pixels[di + 3] = bpp === 4 ? curr[si + 3] : 255;
    }
  }
  return { width, height, rgba: pixels };
}

const prg = readFileSync(resolve(artifactsRoot, 'prg.bin'));
const chr = readFileSync(resolve(artifactsRoot, 'chr.bin'));
const base = 0x8000;
const u16 = (addr) => prg[addr - base] | (prg[addr - base + 1] << 8);
const s8 = (b) => (b > 127 ? b - 256 : b);

function drawChrTile(buf, bufW, bufH, tileId, dx, dy, attr, sprPalettes, scale = 4, tableBase = 0x1000, transparent0F = false) {
  const palIdx = attr & 3;
  const flipX = (attr & 0x40) !== 0;
  const flipY = (attr & 0x80) !== 0;
  const tileOffset = tableBase + tileId * 16;
  for (let py = 0; py < 8; py++) {
    const sy = flipY ? 7 - py : py;
    const p0 = chr[tileOffset + sy];
    const p1 = chr[tileOffset + sy + 8];
    for (let px = 0; px < 8; px++) {
      const sx = flipX ? 7 - px : px;
      const bit = 7 - sx;
      const c = ((p0 >> bit) & 1) | (((p1 >> bit) & 1) << 1);
      if (c === 0) continue;
      const nesColor = sprPalettes[palIdx * 4 + c] & 0x3f;
      if (transparent0F && nesColor === 0x0f) continue;
      const [r, g, b] = NES_PALETTE[nesColor];
      for (let oy = 0; oy < scale; oy++) {
        for (let ox = 0; ox < scale; ox++) {
          const tx = (dx + px) * scale + ox;
          const ty = (dy + py) * scale + oy;
          if (tx < 0 || ty < 0 || tx >= bufW || ty >= bufH) continue;
          const idx = (ty * bufW + tx) * 4;
          buf[idx] = r;
          buf[idx + 1] = g;
          buf[idx + 2] = b;
          buf[idx + 3] = 255;
        }
      }
    }
  }
}

const CELL = 56;
const SCALE = 4;

// 1. Lee spritesheet (11 poses from $D7C7)
const pal331 = readFileSync(resolve(mesenDir, 'palette-331.bin'));
const sprPal331 = pal331.subarray(16, 32);
const leeW = 11 * CELL * SCALE;
const leeH = CELL * SCALE;
const leeRgba = Buffer.alloc(leeW * leeH * 4);
for (let pose = 0; pose < 11; pose++) {
  const ptr = u16(0xD7C7 + pose * 2);
  const count = prg[ptr - base];
  const anchorX = pose * CELL + 24;
  const anchorY = 48;
  for (let i = 0; i < count; i++) {
    const off = ptr - base + 1 + i * 4;
    drawChrTile(leeRgba, leeW, leeH, prg[off + 1], anchorX + s8(prg[off + 3]), anchorY + s8(prg[off]), prg[off + 2], sprPal331, SCALE);
  }
}
writeFileSync(resolve(spritesOut, 'lee.png'), encodePng(leeW, leeH, leeRgba));

function decodeF77BGrid(addr) {
  let p = addr - base;
  const grid = new Array(28).fill(0);
  let x = 0;
  while (x < 27) {
    let b = prg[p++];
    for (let k = 0; k < 7 && x < 27; k++) {
      const bit = (b & 0x80) !== 0;
      b = (b << 1) & 0xff;
      grid[x++] = bit ? prg[p++] : 0;
      if (b === 0x80) break;
    }
  }
  return grid;
}

const mesenPosesDir = resolve(kungfuRoot, '.artifacts/poses');

// 2. Per-opponent dedicated spritesheets: cropped from MesenCE PPU output (opp-<0..4>-pose-<0..8>.png)
function exportOpponentSheetFromMesen(oppIndex, outName, extraTile = null) {
  const cols = extraTile ? 10 : 9;
  const w = cols * CELL * SCALE;
  const h = CELL * SCALE;
  const rgba = Buffer.alloc(w * h * 4);
  const pal = readFileSync(resolve(mesenDir, 'palette-331.bin')).subarray(16, 32);

  for (let pose = 0; pose < 9; pose++) {
    const img = decodePng(resolve(mesenPosesDir, `opp-${oppIndex}-pose-${pose}.png`));
    const sx0 = 132;
    const sy0 = 144;
    const sw = 56;
    const sh = 48;
    const dx0 = pose * CELL;
    const dy0 = 0;
    for (let py = 0; py < sh; py++) {
      for (let px = 0; px < sw; px++) {
        const si = ((sy0 + py) * img.width + (sx0 + px)) * 4;
        const r = img.rgba[si], g = img.rgba[si + 1], b = img.rgba[si + 2];
        if (r < 8 && g < 8 && b < 8) continue;
        for (let oy = 0; oy < SCALE; oy++) {
          for (let ox = 0; ox < SCALE; ox++) {
            const tx = (dx0 + px) * SCALE + ox;
            const ty = (dy0 + py) * SCALE + oy;
            if (tx < 0 || ty < 0 || tx >= w || ty >= h) continue;
            const di = (ty * w + tx) * 4;
            rgba[di] = r; rgba[di + 1] = g; rgba[di + 2] = b; rgba[di + 3] = 255;
          }
        }
      }
    }
  }
  if (extraTile) {
    extraTile(rgba, w, h, pal);
  }
  writeFileSync(resolve(spritesOut, outName), encodePng(w, h, rgba));
}

exportOpponentSheetFromMesen(0, 'wang.png');
exportOpponentSheetFromMesen(1, 'tao.png', (rgba, w, h) => {
  const pal = readFileSync(resolve(mesenDir, 'palette-2096.bin')).subarray(16, 32);
  drawChrTile(rgba, w, h, 0xCC, 9 * CELL + 24, 24, 0x01, pal, SCALE, 0x1000);
});
exportOpponentSheetFromMesen(2, 'chen.png', (rgba, w, h) => {
  const pal = readFileSync(resolve(mesenDir, 'palette-2455.bin')).subarray(16, 32);
  const oam = readFileSync(resolve(mesenDir, 'oam-2455.bin'));
  for (let i = 0; i <= 5; i++) {
    const y = oam[i * 4];
    if (y < 0xEF) drawChrTile(rgba, w, h, oam[i * 4 + 1], 9 * CELL + 12 + (oam[i * 4 + 3] - 235), 12 + (y - 152), oam[i * 4 + 2], pal, SCALE, 0x1000);
  }
});
exportOpponentSheetFromMesen(3, 'lang.png', (rgba, w, h) => {
  const pal = readFileSync(resolve(mesenDir, 'palette-3040.bin')).subarray(16, 32);
  drawChrTile(rgba, w, h, 0x64, 9 * CELL + 24, 24, 0x02, pal, SCALE, 0x1000);
  // Replace poses 1 & 2 (which lacked BG leg attributes in forced capture) with intact MesenCE crane & kick frames
  const crane = decodePng(resolve(mesenDir, 'frame-3040.png'));
  const kick = decodePng(resolve(mesenPosesDir, 'opp-3-pose-3.png'));
  const copyPose = (img, sx0, sy0, sw, dxOff, col) => {
    for (let py = 0; py < 48; py++) {
      for (let px = 0; px < sw; px++) {
        const si = ((sy0 + py) * img.width + (sx0 + px)) * 4;
        const r = img.rgba[si], g = img.rgba[si + 1], b = img.rgba[si + 2];
        for (let oy = 0; oy < SCALE; oy++) {
          for (let ox = 0; ox < SCALE; ox++) {
            const tx = (col * CELL + dxOff + px) * SCALE + ox;
            const ty = py * SCALE + oy;
            const di = (ty * w + tx) * 4;
            if (r < 8 && g < 8 && b < 8) {
              rgba[di] = 0; rgba[di + 1] = 0; rgba[di + 2] = 0; rgba[di + 3] = 0;
            } else {
              rgba[di] = r; rgba[di + 1] = g; rgba[di + 2] = b; rgba[di + 3] = 255;
            }
          }
        }
      }
    }
  };
  // Clear col 1 first so no residual Lee pixels appear
  rgba.fill(0, 0, 0); // wait: don't clear whole sheet! Clear only col 1:
  for (let py = 0; py < CELL * SCALE; py++) {
    for (let px = CELL * SCALE; px < 2 * CELL * SCALE; px++) {
      const di = (py * w + px) * 4;
      rgba[di] = 0; rgba[di + 1] = 0; rgba[di + 2] = 0; rgba[di + 3] = 0;
    }
  }
  copyPose(crane, 158, 144, 30, 14, 1);
  copyPose(kick, 132, 144, 56, 0, 2);
});
exportOpponentSheetFromMesen(4, 'mu.png');

// Bonus objects sheet (gong + bonus target)
{
  const w = 2 * CELL * SCALE;
  const h = CELL * SCALE;
  const rgba = Buffer.alloc(w * h * 4);
  const oam = readFileSync(resolve(mesenDir, 'oam-331.bin'));
  const pal = readFileSync(resolve(mesenDir, 'palette-331.bin')).subarray(16, 32);
  const entries = [];
  for (let i = 44; i <= 61; i++) {
    const y = oam[i * 4];
    if (y < 0xEF) entries.push({ x: oam[i * 4 + 3], y, t: oam[i * 4 + 1], a: oam[i * 4 + 2] });
  }
  const minX = Math.min(...entries.map((e) => e.x)), maxX = Math.max(...entries.map((e) => e.x + 8)), maxY = Math.max(...entries.map((e) => e.y + 8));
  const ox = 28 - Math.floor((minX + maxX) / 2), oy = 44 - maxY;
  for (const e of entries) drawChrTile(rgba, w, h, e.t, ox + e.x, oy + e.y, e.a, pal, SCALE, 0x1000);
  const pal2700 = readFileSync(resolve(mesenDir, 'palette-2700.bin')).subarray(16, 32);
  drawChrTile(rgba, w, h, 0xE4, CELL + 24, 24, 0x03, pal2700, SCALE, 0x1000);
  writeFileSync(resolve(spritesOut, 'bonus_objects.png'), encodePng(w, h, rgba));
}

// 3. Clean 256x240 arena backgrounds (preserving all architecture, plaques, lanterns, gong, windows)
function cleanArena(frameName, outName) {
  const img = decodePng(resolve(mesenDir, frameName));
  const out = Buffer.from(img.rgba);
  // Clear top HUD band (y < 56) & bottom KO bar (y >= 200) to black for live HUD
  for (let y = 0; y < 56; y++) {
    for (let x = 0; x < img.width; x++) {
      const i = (y * img.width + x) * 4;
      out[i] = 0; out[i + 1] = 0; out[i + 2] = 0; out[i + 3] = 255;
    }
  }
  // Clear only the black fighter-band [y=149..191, x=12..244] so no baked-in sprites remain
  for (let y = 149; y < 191; y++) {
    for (let x = 12; x < 244; x++) {
      const i = (y * img.width + x) * 4;
      out[i] = 0; out[i + 1] = 0; out[i + 2] = 0; out[i + 3] = 255;
    }
  }
  for (let y = 200; y < img.height; y++) {
    for (let x = 0; x < img.width; x++) {
      const i = (y * img.width + x) * 4;
      out[i] = 0; out[i + 1] = 0; out[i + 2] = 0; out[i + 3] = 255;
    }
  }
  writeFileSync(resolve(spritesOut, outName), encodePng(img.width, img.height, out));
}

const titleImg = decodePng(resolve(mesenDir, 'frame-100.png'));
writeFileSync(resolve(spritesOut, 'title.png'), encodePng(titleImg.width, titleImg.height, titleImg.rgba));
cleanArena('frame-331.png', 'arena1.png');
cleanArena('frame-3040.png', 'arena2.png');
cleanArena('frame-2700.png', 'bonus.png');

// 4. ROM-accurate NES APU Bytecode Interpreter ($CE45 / $CEF9 / $D0D1)
const NOTE_PERIODS = [];
for (let i = 0; i < 12; i++) {
  NOTE_PERIODS.push((prg[0xD0D1 - base + i * 2] << 8) | prg[0xD0D1 - base + i * 2 + 1]);
}
const SR = 22050;
const CPU_CLOCK = 1789773;

function writeWav(filename, samples, outDir = audioOut) {
  const dataLen = samples.length * 2;
  const buf = Buffer.alloc(44 + dataLen);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataLen, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataLen, 40);
  for (let i = 0; i < samples.length; i++) {
    const v = Math.max(-1, Math.min(1, samples[i]));
    buf.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
  }
  writeFileSync(resolve(outDir, filename), buf);
}

function decodeApuEventFrames(eventId, voiceType, maxFrames = 60 * 60, stopOnInfiniteLoop = true) {
  let addr = u16(0xCB40 + (eventId & 0x3f) * 2);
  const frames = [];
  const isSfx = (prg[addr - base] & 0xf0) === 0x20;
  let baseTicks = 1;
  let ctrl = 0x30;
  let duty = 0;
  let sustain = 0;
  let decay = 0;
  let octave = 2;
  const loopCounts = new Map();

  if (isSfx) {
    while (frames.length < maxFrames) {
      const b = prg[addr - base];
      if (b === 0xff) break;
      if (b === 0xfe) {
        const targetCount = prg[addr - base + 1];
        const target = prg[addr - base + 2] | (prg[addr - base + 3] << 8);
        if (targetCount === 0xff && stopOnInfiniteLoop) break;
        const count = (loopCounts.get(addr) ?? 0) + 1;
        if (targetCount !== 0xff && count >= targetCount) {
          loopCounts.delete(addr);
          addr += 4;
          continue;
        }
        loopCounts.set(addr, count);
        addr = target;
        continue;
      }
      if ((b & 0xf0) === 0x20) {
        baseTicks = Math.max(1, b & 0x0f);
        ctrl = prg[addr - base + 1];
        addr += 2;
        continue;
      }
      let curCtrl = ctrl;
      let hi = b;
      if (hi === 0xf8) {
        addr += 1;
        hi = prg[addr - base];
        curCtrl = (ctrl & 0xf0) | (hi >> 4);
      }
      const lo = prg[addr - base + 1];
      addr += 2;
      const timer = ((hi & 0x07) << 8) | lo;
      const vol = voiceType === 'noise'
        ? (hi === 0 && lo === 0 ? 0 : (hi >> 4) & 0x0f)
        : (timer === 0 ? 0 : (curCtrl & 0x0f));
      duty = (curCtrl >> 6) & 3;
      for (let t = 0; t < baseTicks && frames.length < maxFrames; t++) {
        frames.push({ timer, vol, duty, voiceType });
      }
    }
    return frames;
  }

  while (frames.length < maxFrames) {
    const b = prg[addr - base];
    if (b === 0xff) break;
    if (b === 0xfe) {
      const targetCount = prg[addr - base + 1];
      const target = prg[addr - base + 2] | (prg[addr - base + 3] << 8);
      if (targetCount === 0xff && stopOnInfiniteLoop) break;
      const count = (loopCounts.get(addr) ?? 0) + 1;
      if (targetCount === 0 || (targetCount !== 0xff && count >= targetCount)) {
        loopCounts.delete(addr);
        addr += 4;
        continue;
      }
      loopCounts.set(addr, count);
      addr = target;
      continue;
    }
    if ((b & 0xf0) === 0xd0) {
      baseTicks = Math.max(1, b & 0x0f);
      ctrl = prg[addr - base + 1];
      duty = (ctrl >> 6) & 3;
      addr += 2;
      if (voiceType !== 'triangle') {
        const envByte = prg[addr - base];
        sustain = envByte >> 4;
        decay = envByte & 0x0f;
        addr += 1;
      }
      continue;
    }
    if ((b & 0xf0) === 0xe0) {
      octave = b & 0x0f;
      addr += 1;
      continue;
    }
    const noteIdx = (b >> 4) & 0x0f;
    const mult = (b & 0x0f) + 1;
    const dur = baseTicks * mult;
    addr += 1;
    let timer = 0;
    if (noteIdx < 12) {
      timer = NOTE_PERIODS[noteIdx];
      let o = octave;
      while (o < 4) { timer >>= 1; o += 1; }
    }
    let vol = noteIdx === 12 ? 0 : (voiceType === 'triangle' ? 12 : (ctrl & 0x0f));
    for (let t = 0; t < dur && frames.length < maxFrames; t++) {
      if (noteIdx < 12 && voiceType !== 'triangle' && t > sustain && decay > 0 && vol > 0) {
        if ((t - sustain) % decay === 0) vol = Math.max(1, vol - 1);
      }
      frames.push({ timer, vol, duty, voiceType });
    }
  }
  return frames;
}

function renderApuTracks(tracks) {
  const maxFrames = Math.max(...tracks.map((t) => t.frames.length), 1);
  const spf = Math.floor(SR / 60);
  const out = new Float32Array(maxFrames * spf);
  const dutyCycles = [0.125, 0.25, 0.5, 0.75];

  for (const { frames } of tracks) {
    let phase = 0;
    let lfsr = 1;
    for (let f = 0; f < frames.length; f++) {
      const { timer, vol, duty, voiceType } = frames[f];
      if (vol <= 0 || (timer <= 0 && voiceType !== 'noise')) continue;
      const amp = (vol / 15) * 0.22;
      const freq = voiceType === 'triangle'
        ? CPU_CLOCK / (32 * (timer + 1))
        : voiceType === 'noise'
          ? 200 + (15 - (timer & 0x0f)) * 750
          : CPU_CLOCK / (16 * (timer + 1));
      const dc = dutyCycles[duty] ?? 0.5;
      for (let s = 0; s < spf; s++) {
        phase += freq / SR;
        let sample = 0;
        if (voiceType === 'triangle') {
          sample = 1 - 4 * Math.abs(Math.round(phase - 0.25) - (phase - 0.25));
        } else if (voiceType === 'noise') {
          if (phase >= 1) {
            phase %= 1;
            const bit = (lfsr ^ (lfsr >> 1)) & 1;
            lfsr = (lfsr >> 1) | (bit << 14);
          }
          sample = (lfsr & 1) ? 1 : -1;
        } else {
          sample = (phase % 1) < dc ? 1 : -1;
        }
        out[f * spf + s] += sample * amp;
      }
    }
  }
  return out;
}

// Export all 23 raw ROM events to .artifacts/audio-wav/ + combined multi-voice cues to src/content/audio/
for (let id = 1; id <= 23; id++) {
  const voice = id === 3 || id === 5 || id === 12
    ? 'noise'
    : (id === 1 || id === 2 || id === 4 || id === 6 || id === 7 || id === 8 || id === 9 || id === 10 || id === 11 || id === 19 || id === 23)
      ? 'triangle'
      : 'pulse';
  writeWav(`event-${String(id).padStart(2, '0')}.wav`, renderApuTracks([{ frames: decodeApuEventFrames(id, voice) }]), rawWavOut);
}

writeWav('bgm-fight.wav', renderApuTracks([
  { frames: decodeApuEventFrames(13, 'pulse', 60 * 60, true) },
  { frames: decodeApuEventFrames(14, 'pulse', 60 * 60, true) },
]));
writeWav('bgm-title.wav', renderApuTracks([
  { frames: decodeApuEventFrames(17, 'pulse') },
  { frames: decodeApuEventFrames(18, 'pulse') },
  { frames: decodeApuEventFrames(19, 'triangle') },
]));
writeWav('sfx-win.wav', renderApuTracks([
  { frames: decodeApuEventFrames(15, 'pulse') },
  { frames: decodeApuEventFrames(16, 'pulse') },
]));
writeWav('sfx-bonus.wav', renderApuTracks([
  { frames: decodeApuEventFrames(20, 'pulse') },
  { frames: decodeApuEventFrames(21, 'pulse') },
]));
// Trim leading 7-frame silence from 0x81 so punch/kick whoosh triggers immediately on key press
const attackFrames = decodeApuEventFrames(1, 'triangle');
const firstActiveAttack = attackFrames.findIndex((f) => f.vol > 0);
writeWav('sfx-attack.wav', renderApuTracks([{ frames: firstActiveAttack > 0 ? attackFrames.slice(firstActiveAttack) : attackFrames }]));
writeWav('sfx-hit.wav', renderApuTracks([
  { frames: decodeApuEventFrames(2, 'triangle') },
  { frames: decodeApuEventFrames(3, 'noise') },
]));
writeWav('sfx-bonus-hit.wav', renderApuTracks([
  { frames: decodeApuEventFrames(4, 'triangle') },
  { frames: decodeApuEventFrames(5, 'noise') },
]));
writeWav('sfx-hurt.wav', renderApuTracks([{ frames: decodeApuEventFrames(6, 'triangle') }]));
writeWav('sfx-jump.wav', renderApuTracks([{ frames: decodeApuEventFrames(9, 'triangle') }]));
writeWav('sfx-ko.wav', renderApuTracks([
  { frames: decodeApuEventFrames(11, 'triangle') },
  { frames: decodeApuEventFrames(12, 'noise') },
]));
writeWav('sfx-pause.wav', renderApuTracks([{ frames: decodeApuEventFrames(23, 'triangle') }]));

console.log('Extracted ROM-reference PNGs to .artifacts/rom-spritesheets and WAVs to src/content/audio.');
