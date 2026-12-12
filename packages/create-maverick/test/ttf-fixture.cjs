'use strict';

/** Structural TrueType table-directory fixture; browser glyph decoding requires a real font file. */
function makeTtf() {
  const tags = ['head', 'maxp', 'cmap', 'glyf', 'loca'];
  const bytes = Buffer.alloc(12 + tags.length * 16 + tags.length * 4);
  bytes.writeUInt32BE(0x00010000, 0); bytes.writeUInt16BE(tags.length, 4);
  tags.forEach((tag, i) => {
    const at = 12 + i * 16; bytes.write(tag, at, 'ascii');
    bytes.writeUInt32BE(12 + tags.length * 16 + i * 4, at + 8); bytes.writeUInt32BE(4, at + 12);
  });
  return bytes;
}
module.exports = { makeTtf };
