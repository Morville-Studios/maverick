#!/usr/bin/env node
// Inspect a user-supplied iNES ROM. Generated files stay in an ignored .artifacts directory.
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { deflateSync } from 'node:zlib';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const [romPath, outputArg] = process.argv.slice(2);
if (!romPath) {
  console.error('Usage: node tools/extract-rom.mjs <rom.nes> [output-directory]');
  process.exit(2);
}
const output = resolve(outputArg ?? fileURLToPath(new URL('../.artifacts', import.meta.url)));
const rom = await readFile(romPath);
const sha256 = createHash('sha256').update(rom).digest('hex');
const expectedSha256 = '9cc05dde1284fc1e04ea9b53e1c6547a56804946bed1641523b5a2e3c7f2f3be';
if (sha256 !== expectedSha256) throw new Error(`Unsupported ROM revision: SHA-256 ${sha256}`);
if (rom.length < 16 || rom.toString('ascii', 0, 4) !== 'NES\x1a') throw new Error('Not an iNES ROM');
const flags6 = rom[6], flags7 = rom[7];
if ((flags7 & 0x0c) === 0x08) throw new Error('NES 2.0 headers are not supported');
const mapper = (flags6 >> 4) | (flags7 & 0xf0);
if (mapper !== 0) throw new Error(`Expected NROM (mapper 0), got mapper ${mapper}`);
const trainerSize = flags6 & 4 ? 512 : 0;
const prgSize = rom[4] * 16384;
const chrSize = rom[5] * 8192;
const prgOffset = 16 + trainerSize;
const chrOffset = prgOffset + prgSize;
if (rom.length !== chrOffset + chrSize) throw new Error('ROM length differs from iNES header');
if (prgSize !== 32768 || chrSize !== 8192) throw new Error('Expected 32 KiB PRG and 8 KiB CHR');
const prg = rom.subarray(prgOffset, chrOffset);
const chr = rom.subarray(chrOffset);
const word = offset => prg[offset] | (prg[offset + 1] << 8);
const hex = (n, width = 4) => `0x${n.toString(16).toUpperCase().padStart(width, '0')}`;

function crc32(bytes) {
  let value = ~0;
  for (const byte of bytes) {
    value ^= byte;
    for (let i = 0; i < 8; i++) value = value & 1 ? (value >>> 1) ^ 0xedb88320 : value >>> 1;
  }
  return (~value) >>> 0;
}
function chunk(type, data) {
  const name = Buffer.from(type);
  const length = Buffer.alloc(4); length.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([name, data])));
  return Buffer.concat([length, name, data, crc]);
}
function png(width, height, rgba) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0); ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; ihdr[9] = 6;
  const scanlines = Buffer.alloc(height * (1 + width * 4));
  for (let y = 0; y < height; y++) rgba.copy(scanlines, y * (1 + width * 4) + 1, y * width * 4, (y + 1) * width * 4);
  return Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(scanlines)), chunk('IEND', Buffer.alloc(0))]);
}
function atlas(table, scale = 4) {
  const width = 16 * 8 * scale, height = 16 * 8 * scale;
  const rgba = Buffer.alloc(width * height * 4);
  const shades = [0, 85, 170, 255];
  for (let tile = 0; tile < 256; tile++) {
    const base = table * 4096 + tile * 16;
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      const bit = 7 - x;
      const value = ((chr[base + y] >> bit) & 1) | (((chr[base + 8 + y] >> bit) & 1) << 1);
      const tx = ((tile % 16) * 8 + x) * scale;
      const ty = (Math.floor(tile / 16) * 8 + y) * scale;
      for (let sy = 0; sy < scale; sy++) for (let sx = 0; sx < scale; sx++) {
        const pixel = ((ty + sy) * width + tx + sx) * 4;
        rgba[pixel] = rgba[pixel + 1] = rgba[pixel + 2] = shades[value];
        rgba[pixel + 3] = value === 0 ? 0 : 255;
      }
    }
  }
  return png(width, height, rgba);
}

await mkdir(output, { recursive: true });
const unique = new Set();
const blank = [];
const tileHashes = [];
for (let tile = 0; tile < 512; tile++) {
  const bytes = chr.subarray(tile * 16, tile * 16 + 16);
  const hash = createHash('sha256').update(bytes).digest('hex');
  tileHashes.push(hash);
  unique.add(hash);
  if (bytes.every(byte => byte === 0)) blank.push(tile);
}
// $CB40 is the audio pointer table identified by static disassembly. The final
// boundary is provisional until the event format and driver have been traced.
const audioPointers = Array.from({ length: 24 }, (_, id) => ({ id, cpuAddress: word(0x4b40 + id * 2) }));
const audioStarts = [...new Set(audioPointers.slice(1).map(item => item.cpuAddress))].sort((a, b) => a - b);
const audioStreams = audioStarts.map((start, index) => ({
  cpuStart: start,
  cpuEndExclusive: audioStarts[index + 1] ?? 0xce45,
  eventIds: audioPointers.filter(item => item.cpuAddress === start).map(item => item.id)
}));
const initialPalette = [...prg.subarray(0x44e7, 0x44e7 + 32)];
const report = {
  sha256,
  format: 'iNES 1.0', mapper, prgBytes: prgSize, chrBytes: chrSize,
  mirroring: flags6 & 8 ? 'four-screen' : flags6 & 1 ? 'vertical' : 'horizontal',
  battery: Boolean(flags6 & 2), trainer: Boolean(trainerSize),
  prgFileOffset: hex(prgOffset), chrFileOffset: hex(chrOffset),
  prgHalvesIdentical: prg.subarray(0, 16384).equals(prg.subarray(16384)),
  cpuMap: 'PRG file offset = CPU address - 0x8000 + PRG file offset; if halves are identical, 0x8000-0xBFFF mirrors 0xC000-0xFFFF',
  vectors: { nmi: hex(word(0x7ffa)), reset: hex(word(0x7ffc)), irq: hex(word(0x7ffe)) },
  chr: { tileCount: 512, uniqueTilePatterns: unique.size, blankTileIndices: blank, tileSha256: tileHashes },
  initialPalette: { cpuAddress: '0xC4E7', fileOffset: '0x44F7', nesColorIndices: initialPalette.map(value => hex(value, 2)), note: 'Initialization palette; runtime palette changes require PPU tracing.' },
  audio: {
    pointerTableCpuAddress: '0xCB40',
    pointerTableFileOffset: '0x4B50',
    entries: audioPointers.map(item => ({ id: item.id, cpuAddress: hex(item.cpuAddress) })),
    provisionalStreams: audioStreams.map(item => ({ eventIds: item.eventIds, cpuStart: hex(item.cpuStart), cpuEndExclusive: hex(item.cpuEndExclusive), bytes: item.cpuEndExclusive - item.cpuStart }))
  },
  notes: ['CHR sheets show raw 2bpp pattern tiles; they do not identify palettes, metasprites, animation frames, or game object roles.', 'The four grayscale values represent pattern indices 0-3, not the original NES colors.', 'Audio sequence index 0 is a stop command and is not dereferenced by the observed driver path. Stream boundaries are provisional, and raw data is not decoded music or sound.']
};
await mkdir(join(output, 'audio-raw'), { recursive: true });
await Promise.all([
  writeFile(join(output, 'rom-report.json'), JSON.stringify(report, null, 2) + '\n'),
  writeFile(join(output, 'pattern-table-0.png'), atlas(0)),
  writeFile(join(output, 'pattern-table-1.png'), atlas(1)),
  writeFile(join(output, 'prg.bin'), prg),
  writeFile(join(output, 'chr.bin'), chr),
  ...audioStreams.map(item => writeFile(join(output, 'audio-raw', `event-${String(item.eventIds[0]).padStart(2, '0')}.bin`), prg.subarray(item.cpuStart - 0x8000, item.cpuEndExclusive - 0x8000)))
]);
console.log(`Wrote ${output}`);
console.log(`SHA-256 ${report.sha256}; NMI ${report.vectors.nmi}; RESET ${report.vectors.reset}; IRQ ${report.vectors.irq}`);
