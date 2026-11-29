import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Pack replacement illustrations into the gameplay footprints of the ROM art.
// Coordinates are physical pixels in the 4x (224 px) sprite cell. Keep these
// bounds stable when changing illustrations: CombatRules uses logical pixels.
export const footprints = {
  lee: ['92x128+56+64', '76x128+72+64', '116x128+96+64', '116x132+108+60', '152x96+0+96', '140x104+48+88', '144x108+72+84', '120x132+104+60', '212x120+0+72', '152x64+16+128', '152x64+16+128'],
  wang: ['108x160+92+32', '108x160+92+32', '132x128+92+64', '132x128+92+64', '164x128+4+64', '164x128+4+64', '168x128+16+64', '168x128+16+64', '160x72+36+120'],
  tao: ['108x128+96+64', '100x128+64+64', '100x128+64+64', '92x128+80+64', '92x128+80+64', '96x64+48+128', '96x64+48+128', '160x72+36+120', '160x72+36+120', '48x32+72+80'],
  chen: ['128x144+48+48', '152x144+24+48', '184x144+24+48', '144x144+80+48', '120x128+48+64', '120x128+48+64', '140x128+16+64', '140x128+16+64', '160x72+36+120', '40x40+92+92'],
  lang: ['80x124+104+68', '64x124+72+68', '108x128+48+64', '108x128+48+64', '108x128+48+64', '84x96+60+96', '84x96+60+96', '116x52+64+140', '116x52+64+140', '48x32+72+80'],
  mu: ['124x128+68+64', '124x128+68+64', '124x128+68+64', '132x128+16+64', '132x128+16+64', '164x96+24+96', '164x96+24+96', '160x72+36+120', '160x72+36+120'],
  bonus_objects: ['128x160+48+16', '48x32+72+80'],
};

function fitSprites() {
  if (!process.argv[2] || !process.argv[3]) {
    throw new Error('Usage: node tools/fit-sprite-footprints.mjs <unfitted-sheet-directory> <output-directory>');
  }
  const magick = process.env.MAGICK ?? 'magick';
  const sourceDir = resolve(process.argv[2]);
  const outputDir = resolve(process.argv[3]);
  mkdirSync(outputDir, { recursive: true });

  for (const [name, targets] of Object.entries(footprints)) {
  const input = resolve(sourceDir, `${name}.png`);
  const cells = [];
  for (let i = 0; i < targets.length; i++) {
    const box = execFileSync(magick, [input, '-crop', `224x224+${i * 224}+0`, '+repage', '-alpha', 'extract', '-threshold', '50%', '-format', '%@', 'info:'], { encoding: 'utf8' }).trim();
    const source = /^(\d+)x(\d+)\+(\d+)\+(\d+)$/.exec(name === 'chen' && i === 9 ? '70x92+110+61' : box);
    const target = /^(\d+)x(\d+)\+(\d+)\+(\d+)$/.exec(targets[i]);
    if (!source || !target) throw new Error(`Missing alpha in ${name} pose ${i}: ${box}`);
    const [, sw, sh, sx, sy] = source.map(Number);
    const [, tw, th, tx, ty] = target.map(Number);
    const cell = resolve(outputDir, `${name}-${i}.png`);
    execFileSync(magick, [input, '-crop', `224x224+${i * 224}+0`, '+repage', '-crop', `${sw}x${sh}+${sx}+${sy}`, '+repage', '-resize', `${tw}x${th}`, '-background', 'none', '-gravity', 'south', '-extent', `${tw}x${th}`, '-gravity', 'northwest', '-splice', `${tx}x${ty}`, '-extent', '224x224', ...(name === 'wang' && i === 6 ? ['-flop'] : []), cell]);
    cells.push(cell);
  }
  execFileSync(magick, [...cells, '+append', resolve(outputDir, `${name}.png`)]);
    console.log(`${name}: ${targets.length} cells fitted`);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) fitSprites();
