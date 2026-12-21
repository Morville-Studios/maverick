'use strict';

const fs = require('node:fs');
const path = require('node:path');

const SOURCE_LIMIT = 1024 * 1024;
const sourceName = /\.[cm]?[jt]sx?$/;
const gamePath = /^src\/(?:game|content\/systems)\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]+\.[cm]?[jt]sx?$/;

function authoredPaths(root, index) {
  const result = new Set(['src/main.ts', 'src/main.js']);
  for (const resource of index.resources ?? []) if (typeof resource.script === 'string' && sourceName.test(resource.script)) result.add(resource.script);
  for (const prefix of ['src/game', 'src/content/systems']) {
    const start = path.join(root, prefix);
    if (!fs.existsSync(start)) continue;
    const scan = directory => {
      for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
        if (entry.isSymbolicLink()) continue;
        const absolute = path.join(directory, entry.name);
        if (entry.isDirectory()) scan(absolute);
        else if (entry.isFile()) {
          const relative = path.relative(root, absolute).replace(/\\/g, '/');
          if (gamePath.test(relative)) result.add(relative);
        }
      }
    };
    scan(start);
  }
  return new Set([...result].filter(relative => {
    if (!relative.startsWith('src/') || relative.includes('..') || relative.includes('\\')) return false;
    const absolute = path.join(root, relative);
    try { return fs.statSync(absolute).isFile() && fs.realpathSync(absolute).startsWith(fs.realpathSync(root) + path.sep); }
    catch { return false; }
  }));
}

/** Resolves only authored project definitions with the installed TypeScript language service. */
function resolveDefinition(root, index, input, typescript) {
  if (input?.projectId !== index.projectId) throw new Error('Definition request belongs to a different Maverick project.');
  const allowed = authoredPaths(root, index);
  if (typeof input.path !== 'string' || !allowed.has(input.path)) throw new Error('Definition request requires an authored source path.');
  if (typeof input.source !== 'string' || input.source.includes('\0') || Buffer.byteLength(input.source) > SOURCE_LIMIT) throw new Error('Definition source is invalid or exceeds 1 MiB.');
  if (!Number.isSafeInteger(input.position) || input.position < 0 || input.position > input.source.length) throw new Error('Definition position is invalid.');
  const ts = typescript ?? require(path.join(root, 'node_modules/typescript'));
  const configPath = path.join(root, 'tsconfig.json');
  const config = ts.readConfigFile(configPath, ts.sys.readFile);
  if (config.error) throw new Error('Project TypeScript configuration is invalid.');
  const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, root, undefined, configPath);
  if (parsed.errors.length) throw new Error('Project TypeScript configuration is invalid.');
  const requested = path.join(root, input.path);
  const scriptFiles = parsed.fileNames.includes(requested) ? parsed.fileNames : [...parsed.fileNames, requested];
  const options = /\.[cm]?js$/.test(requested) ? { ...parsed.options, allowJs: true } : parsed.options;
  const host = {
    getScriptFileNames: () => scriptFiles,
    getScriptVersion: fileName => path.resolve(fileName) === requested ? '1' : '0',
    getScriptSnapshot: fileName => {
      if (path.resolve(fileName) === requested) return ts.ScriptSnapshot.fromString(input.source);
      const content = ts.sys.readFile(fileName);
      return content === undefined ? undefined : ts.ScriptSnapshot.fromString(content);
    },
    getCurrentDirectory: () => root,
    getCompilationSettings: () => options,
    getDefaultLibFileName: options => ts.getDefaultLibFilePath(options),
    fileExists: ts.sys.fileExists,
    readFile: ts.sys.readFile,
    readDirectory: ts.sys.readDirectory,
    directoryExists: ts.sys.directoryExists,
    getDirectories: ts.sys.getDirectories,
  };
  const service = ts.createLanguageService(host);
  try {
    const definitions = service.getDefinitionAtPosition(requested, input.position) ?? [];
    for (const definition of definitions) {
      const relative = path.relative(root, definition.fileName).replace(/\\/g, '/');
      if (!allowed.has(relative)) continue;
      const target = service.getProgram()?.getSourceFile(definition.fileName);
      if (!target) continue;
      const location = target.getLineAndCharacterOfPosition(definition.textSpan.start);
      return { found: true, path: relative, position: definition.textSpan.start, line: location.line + 1, column: location.character + 1 };
    }
    return { found: false, reason: definitions.length ? 'Definition is outside authored project source.' : 'No definition found at the cursor.' };
  } finally { service.dispose(); }
}

module.exports = { resolveDefinition, authoredPaths };
