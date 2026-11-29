import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { footprints } from '../tools/fit-sprite-footprints.mjs';

// Decode the RGBA PNGs without adding a runtime dependency to the sample.
function alphaBounds(file, count) {
  const png = readFileSync(file);
  assert.equal(png.subarray(1, 4).toString(), 'PNG');
  const width = png.readUInt32BE(16);
  const height = png.readUInt32BE(20);
  assert.equal(png[24], 8, 'sprites use 8-bit channels');
  assert.equal(png[25], 6, 'sprites use RGBA PNG');
  assert.equal(width, count * 224);
  assert.equal(height, 224);
  const chunks = [];
  for (let offset = 8; offset < png.length;) {
    const length = png.readUInt32BE(offset);
    const type = png.toString('ascii', offset + 4, offset + 8);
    if (type === 'IDAT') chunks.push(png.subarray(offset + 8, offset + 8 + length));
    offset += length + 12;
    if (type === 'IEND') break;
  }
  const data = inflateSync(Buffer.concat(chunks));
  const stride = width * 4;
  const previous = Buffer.alloc(stride);
  const current = Buffer.alloc(stride);
  const bounds = Array.from({ length: count }, () => ({ left: 224, top: 224, right: -1, bottom: -1 }));
  for (let y = 0, source = 0; y < height; y++) {
    const filter = data[source++];
    for (let i = 0; i < stride; i++) {
      const left = i >= 4 ? current[i - 4] : 0;
      const up = previous[i];
      const upperLeft = i >= 4 ? previous[i - 4] : 0;
      let predictor = 0;
      if (filter === 1) predictor = left;
      else if (filter === 2) predictor = up;
      else if (filter === 3) predictor = (left + up) >> 1;
      else if (filter === 4) {
        const p = left + up - upperLeft;
        const a = Math.abs(p - left), b = Math.abs(p - up), c = Math.abs(p - upperLeft);
        predictor = a <= b && a <= c ? left : b <= c ? up : upperLeft;
      } else assert.equal(filter, 0, `unsupported PNG filter ${filter}`);
      current[i] = (data[source++] + predictor) & 255;
    }
    for (let x = 0; x < width; x++) {
      if (current[x * 4 + 3] < 128) continue;
      const box = bounds[Math.floor(x / 224)];
      const localX = x % 224;
      box.left = Math.min(box.left, localX);
      box.top = Math.min(box.top, y);
      box.right = Math.max(box.right, localX);
      box.bottom = Math.max(box.bottom, y);
    }
    current.copy(previous);
  }
  return bounds;
}

test('modern fighter poses stay within combat art footprints', () => {
  for (const [name, targets] of Object.entries(footprints)) {
    const file = fileURLToPath(new URL(`../src/content/spritesheets/${name}.png`, import.meta.url));
    const actual = alphaBounds(file, targets.length);
    for (let pose = 0; pose < targets.length; pose++) {
      const match = /^(\d+)x(\d+)\+(\d+)\+(\d+)$/.exec(targets[pose]);
      assert.ok(match);
      const [, width, height, packedX, y] = match.map(Number);
      const x = name === 'wang' && pose === 6 ? 224 - packedX - width : packedX;
      const box = actual[pose];
      assert.ok(box.right >= 0, `${name} pose ${pose} is visible`);
      assert.ok(box.left >= x && box.top >= y && box.right < x + width && box.bottom < y + height,
        `${name} pose ${pose} escaped its ${targets[pose]} footprint: ${JSON.stringify(box)}`);
      if (pose < 9 && name !== 'bonus_objects') {
        assert.ok(box.bottom >= y + height - 3, `${name} pose ${pose} lost its ground anchor`);
      }
    }
  }
});
