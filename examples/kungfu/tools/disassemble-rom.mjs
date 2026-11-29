#!/usr/bin/env node
// Best-effort static 6502 code map for the exact mirrored 16 KiB Kung-Fu ROM.
// Runtime indirect jumps and computed table accesses require separate tracing.
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const [romPath, outputArg] = process.argv.slice(2);
if (!romPath) { console.error('Usage: node tools/disassemble-rom.mjs <rom.nes> [output-directory]'); process.exit(2); }
const rom = await readFile(romPath);
const sha256 = createHash('sha256').update(rom).digest('hex');
if (sha256 !== '9cc05dde1284fc1e04ea9b53e1c6547a56804946bed1641523b5a2e3c7f2f3be') throw new Error(`Unsupported ROM revision: ${sha256}`);
const prg = rom.subarray(0x4010, 0x8010);
const output = resolve(outputArg ?? fileURLToPath(new URL('../.artifacts', import.meta.url)));
const opcodes = new Map();
function add(name, entries) {
  for (const [hex, mode] of entries.trim().split(/\s+/).map(pair => pair.split(':'))) opcodes.set(parseInt(hex, 16), { name, mode });
}
add('ADC', '69:imm 65:zp 75:zpx 6D:abs 7D:absx 79:absy 61:indx 71:indy');
add('AND', '29:imm 25:zp 35:zpx 2D:abs 3D:absx 39:absy 21:indx 31:indy');
add('ASL', '0A:acc 06:zp 16:zpx 0E:abs 1E:absx');
add('BCC', '90:rel'); add('BCS', 'B0:rel'); add('BEQ', 'F0:rel'); add('BMI', '30:rel');
add('BNE', 'D0:rel'); add('BPL', '10:rel'); add('BVC', '50:rel'); add('BVS', '70:rel');
add('BIT', '24:zp 2C:abs'); add('BRK', '00:imp');
add('CLC', '18:imp'); add('CLD', 'D8:imp'); add('CLI', '58:imp'); add('CLV', 'B8:imp');
add('SEC', '38:imp'); add('SED', 'F8:imp'); add('SEI', '78:imp');
add('CMP', 'C9:imm C5:zp D5:zpx CD:abs DD:absx D9:absy C1:indx D1:indy');
add('CPX', 'E0:imm E4:zp EC:abs'); add('CPY', 'C0:imm C4:zp CC:abs');
add('DEC', 'C6:zp D6:zpx CE:abs DE:absx'); add('DEX', 'CA:imp'); add('DEY', '88:imp');
add('EOR', '49:imm 45:zp 55:zpx 4D:abs 5D:absx 59:absy 41:indx 51:indy');
add('INC', 'E6:zp F6:zpx EE:abs FE:absx'); add('INX', 'E8:imp'); add('INY', 'C8:imp');
add('JMP', '4C:abs 6C:ind'); add('JSR', '20:abs');
add('LDA', 'A9:imm A5:zp B5:zpx AD:abs BD:absx B9:absy A1:indx B1:indy');
add('LDX', 'A2:imm A6:zp B6:zpy AE:abs BE:absy');
add('LDY', 'A0:imm A4:zp B4:zpx AC:abs BC:absx');
add('LSR', '4A:acc 46:zp 56:zpx 4E:abs 5E:absx');
add('NOP', 'EA:imp'); add('ORA', '09:imm 05:zp 15:zpx 0D:abs 1D:absx 19:absy 01:indx 11:indy');
add('PHA', '48:imp'); add('PHP', '08:imp'); add('PLA', '68:imp'); add('PLP', '28:imp');
add('ROL', '2A:acc 26:zp 36:zpx 2E:abs 3E:absx');
add('ROR', '6A:acc 66:zp 76:zpx 6E:abs 7E:absx');
add('RTI', '40:imp'); add('RTS', '60:imp');
add('SBC', 'E9:imm E5:zp F5:zpx ED:abs FD:absx F9:absy E1:indx F1:indy');
add('STA', '85:zp 95:zpx 8D:abs 9D:absx 99:absy 81:indx 91:indy');
add('STX', '86:zp 96:zpy 8E:abs'); add('STY', '84:zp 94:zpx 8C:abs');
add('TAX', 'AA:imp'); add('TAY', 'A8:imp'); add('TSX', 'BA:imp'); add('TXA', '8A:imp');
add('TXS', '9A:imp'); add('TYA', '98:imp');
const lengths = { imp:1, acc:1, imm:2, zp:2, zpx:2, zpy:2, indx:2, indy:2, rel:2, abs:3, absx:3, absy:3, ind:3 };
const hx = (n, width=4) => n.toString(16).toUpperCase().padStart(width, '0');
const canon = address => address >= 0x8000 && address < 0xc000 ? address + 0x4000 : address;
const read = address => prg[canon(address) - 0xc000];
const word = address => read(address) | (read(address + 1) << 8);
// $D0E9 consumes the JSR return address as an inline pointer-table base, then
// jumps to the selected target. Execution does not resume after the JSR.
const inlineDispatch = new Map([
  [0xc109,9], [0xc1b9,9], [0xc6f7,4], [0xd134,48], [0xd43f,7],
  [0xd63c,5], [0xd6b5,3], [0xe572,7], [0xe5a0,5], [0xec3d,5],
  [0xec4c,10], [0xec72,13], [0xec97,13], [0xecbc,13], [0xece6,12], [0xfe08,5]
]);
const seeds = [0xc010, 0xc070, 0xc104, ...inlineDispatch.keys()];
const queued = seeds.map(canon), seen = new Map(), conflicts = [], invalid = [], indirect = [], refs = new Map();
function refer(target, source, kind) {
  const address = canon(target);
  if (address < 0xc000 || address > 0xffff) return;
  if (!refs.has(address)) refs.set(address, []);
  refs.get(address).push({ source: `$${hx(source)}`, kind });
  queued.push(address);
}
for (let next; (next = queued.pop()) !== undefined;) {
  let pc = next;
  while (pc >= 0xc000 && pc <= 0xffff && !seen.has(pc)) {
    const opcode = read(pc), op = opcodes.get(opcode);
    if (!op) { invalid.push({ address:`$${hx(pc)}`, opcode:`$${hx(opcode,2)}` }); break; }
    const length = lengths[op.mode];
    if (pc + length > 0x10000) break;
    for (let p = pc + 1; p < pc + length; p++) if (seen.has(p)) conflicts.push({ at:`$${hx(p)}`, from:`$${hx(pc)}` });
    const value = length === 3 ? word(pc + 1) : length === 2 ? read(pc + 1) : null;
    let operand = '';
    if (op.mode === 'imm') operand = `#$${hx(value,2)}`;
    else if (['zp','zpx','zpy','indx','indy'].includes(op.mode)) operand = `$${hx(value,2)}${{zp:'',zpx:',X',zpy:',Y',indx:' indexed-indirect,X',indy:' indirect-indexed,Y'}[op.mode]}`;
    else if (['abs','absx','absy','ind'].includes(op.mode)) operand = `${op.mode === 'ind' ? '(' : ''}$${hx(value)}${{abs:'',absx:',X',absy:',Y',ind:')'}[op.mode]}`;
    else if (op.mode === 'acc') operand = 'A';
    else if (op.mode === 'rel') {
      const target = (pc + 2 + (value < 128 ? value : value - 256)) & 0xffff;
      operand = `$${hx(target)}`;
      refer(target, pc, 'branch');
    }
    const bytes = Array.from({length}, (_,i)=>hx(read(pc+i),2)).join(' ');
    seen.set(pc, { address:`$${hx(pc)}`, fileOffset:`0x${hx(pc-0xc000+0x4010)}`, bytes, name:op.name, operand });
    if (op.name === 'JSR') {
      refer(value, pc, 'call');
      if (value === 0xd0e9 && inlineDispatch.has(pc)) {
        for (let i=0; i<inlineDispatch.get(pc); i++) refer(word(pc+3+i*2), pc, `dispatch-${i}`);
        break;
      }
    }
    if (op.name === 'JMP') {
      if (op.mode === 'ind') indirect.push({address:`$${hx(pc)}`, pointer:`$${hx(value)}`});
      else refer(value, pc, 'jump');
      break;
    }
    if (['RTS','RTI','BRK'].includes(op.name)) break;
    pc += length;
  }
}
const instructions = [...seen.values()].sort((a,b)=>parseInt(a.address.slice(1),16)-parseInt(b.address.slice(1),16));
const occupied = new Set();
for (const item of instructions) for (let i=0;i<item.bytes.split(' ').length;i++) occupied.add(parseInt(item.address.slice(1),16)+i);
const listing = instructions.map(item => `${item.address} ${item.fileOffset}  ${item.bytes.padEnd(9)} ${item.name.padEnd(3)} ${item.operand}`).join('\n') + '\n';
await mkdir(output, {recursive:true});
await Promise.all([
  writeFile(join(output,'static-disassembly.txt'),listing),
  writeFile(join(output,'static-code-map.json'),JSON.stringify({sha256,seeds:seeds.map(x=>`$${hx(canon(x))}`),inlineDispatch:Object.fromEntries([...inlineDispatch.entries()].map(([k,v])=>[`$${hx(k)}`,v])),instructionCount:instructions.length,codeBytes:occupied.size,unclassifiedBytes:16384-occupied.size,invalid,conflicts,indirect,refs:Object.fromEntries([...refs.entries()].map(([k,v])=>[`$${hx(k)}`,v]))},null,2)+'\n')
]);
console.log(`${instructions.length} instructions, ${occupied.size}/16384 bytes provisionally code; ${invalid.length} invalid opcodes, ${conflicts.length} overlaps, ${indirect.length} indirect jumps`);
