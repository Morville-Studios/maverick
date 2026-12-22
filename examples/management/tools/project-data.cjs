'use strict';

const fs = require('node:fs');
const path = require('node:path');
const TS_RESERVED = new Set([
  'break', 'case', 'catch', 'class', 'const', 'continue', 'debugger', 'delete',
  'do', 'else', 'enum', 'export', 'extends', 'false', 'finally', 'for',
  'function', 'if', 'import', 'in', 'instanceof', 'new', 'null', 'return',
  'super', 'switch', 'this', 'throw', 'true', 'try', 'typeof', 'var',
  'void', 'while', 'with', 'implements', 'interface', 'let', 'package',
  'private', 'protected', 'public', 'static', 'yield', 'await', 'default',
]);
function fail(message) { throw new Error(message); }
function isValidTsIdentifier(name) {
  return typeof name === 'string' && /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(name) && !TS_RESERVED.has(name);
}
function candidateBytes(root, relative, options) {
  if (!relative) return null;
  const staged = options.contents?.get(relative);
  if (staged !== undefined) return staged;
  if (options.staged?.has(relative) || options.removed?.has(relative)) return null;
  return fs.readFileSync(path.join(root, relative));
}

function parseManagedJson(root, item, options) {
  const bytes = candidateBytes(root, item.data, options);
  if (bytes === null) return null;
  try { return JSON.parse(bytes.toString('utf8')); }
  catch (error) { fail(`${item.kind}:${item.id}: invalid JSON in ${item.data}: ${error.message}`); }
}

module.exports = { fail, isValidTsIdentifier, candidateBytes, parseManagedJson };
