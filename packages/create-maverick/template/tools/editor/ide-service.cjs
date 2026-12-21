'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { webExportZip } = require('./ide-export.cjs');
const { resolveDefinition } = require('./ide-definition.cjs');
const { wireInputSignal } = require('./ide-code-wiring.cjs');

const MAX_BODY = 64 * 1024 * 1024;
const MAX_OUTPUT = 2 * 1024 * 1024;
function send(response, status, value) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  response.end(JSON.stringify(value));
}
async function body(request) {
  const declared = Number(request.headers['content-length']);
  if (Number.isFinite(declared) && declared > MAX_BODY) throw new Error('IDE request is too large.');
  const chunks = []; let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BODY) throw new Error('IDE request is too large.');
    chunks.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { throw new Error('IDE request must contain valid JSON.'); }
}
function sameOrigin(request) {
  const origin = request.headers.origin;
  const host = request.headers.host;
  if (!origin || !host || request.headers['x-maverick-ide'] !== '1' || request.headers['sec-fetch-site'] && request.headers['sec-fetch-site'] !== 'same-origin') return false;
  try { const url = new URL(origin); return url.host === host && ['http:', 'https:'].includes(url.protocol); }
  catch { return false; }
}
function runNode(root, script, args = []) {
  const output = execFileSync(process.execPath, [script, ...args], { cwd: root, encoding: 'utf8', timeout: 120000, maxBuffer: MAX_OUTPUT, stdio: ['ignore', 'pipe', 'pipe'] });
  return output.trim();
}
function buildBase(root) {
  const packageData = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  const match = /(?:^|\s)vite build --base=(\S+)(?:\s|$)/.exec(packageData.scripts?.build ?? '');
  const value = match?.[1];
  if (!value || !/^(?:\.\/|\/(?:[a-zA-Z0-9._~-]+\/)*)$/.test(value) ||
      value.startsWith('/') && value.split('/').some(part => part === '.' || part === '..')) throw new Error('Project build has no valid Maverick hosting base.');
  return value;
}
function runGate(root, kind, project) {
  if (kind === 'check') {
    if (fs.existsSync(path.join(root, '.maverick-transaction'))) throw new Error('Incomplete project transaction; run recover:project.');
    project.validate(root);
    return 'Managed project check passed.';
  }
  if (kind === 'typecheck') return runNode(root, path.join(root, 'node_modules/typescript/bin/tsc'), ['--noEmit']);
  if (kind === 'build') {
    runGate(root, 'check', project);
    const types = runGate(root, 'typecheck', project);
    const built = runNode(root, path.join(root, 'node_modules/vite/bin/vite.js'), ['build', `--base=${buildBase(root)}`]);
    return [types, built].filter(Boolean).join('\n');
  }
  if (kind === 'test') {
    const packageData = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
    if (!packageData.scripts?.test) throw new Error('This project has no test script yet.');
    const npmCli = process.env.npm_execpath;
    if (!npmCli || !fs.existsSync(npmCli)) throw new Error('Run the IDE through npm run dev to enable project tests.');
    return runNode(root, npmCli, ['run', 'test']);
  }
  throw new Error('Unknown IDE check.');
}

/** Adds only project-local, development-time checked project operations to Vite. */
function maverickIdeService() {
  let probe = null;
  return {
    name: 'maverick-ide-service',
    apply: 'serve',
    enforce: 'pre',
    transform(source, id) {
      if (!probe || path.resolve(id) !== probe.file || source !== probe.source) return null;
      return { code: probe.code, map: null };
    },
    configureServer(server) {
      const root = path.resolve(server.config.root);
      const project = require('../project.cjs');
      server.middlewares.use(async (request, response, next) => {
        const pathname = new URL(request.url ?? '/', 'http://maverick.local').pathname;
        if (!pathname.startsWith('/__maverick/ide/')) return next();
        if (request.method === 'GET' && pathname === '/__maverick/ide/status') {
          try {
            const index = JSON.parse(fs.readFileSync(path.join(root, 'maverick.project.json'), 'utf8'));
            return send(response, 200, { available: true, projectId: index.projectId, revision: project.revision(root) });
          } catch (error) { return send(response, 500, { error: error.message }); }
        }
        if (request.method !== 'POST') return send(response, 405, { error: 'Method not allowed.' });
        if (!sameOrigin(request) || !/^application\/json(?:;|$)/i.test(request.headers['content-type'] ?? '')) return send(response, 403, { error: 'Same-origin IDE request required.' });
        let localIndex = null, stage = 'validation';
        try {
          localIndex = JSON.parse(fs.readFileSync(path.join(root, 'maverick.project.json'), 'utf8'));
          if (pathname === '/__maverick/ide/room') {
            return send(response, 200, await require('./room-files.cjs').roomRequest(root, await body(request)));
          }
          if (pathname === '/__maverick/ide/apply') {
            const bundle = await body(request);
            if (bundle?.index?.projectId !== localIndex.projectId) throw new Error('Operation belongs to a different Maverick project.');
            return send(response, 200, { revision: project.applyOperation(root, bundle) });
          }
          if (pathname === '/__maverick/ide/check') {
            const input = await body(request);
            if (!['check', 'typecheck', 'test', 'build'].includes(input?.kind)) throw new Error('Unknown IDE check.');
            stage = input.kind === 'typecheck' ? 'typecheck' : input.kind === 'check' ? 'validation' : 'build';
            return send(response, 200, { projectId: localIndex.projectId, kind: input.kind, output: runGate(root, input.kind, project) });
          }
          if (pathname === '/__maverick/ide/breakpoint') {
            const nextProbe = require('./play-debug.cjs').prepareProbe(root, localIndex, await body(request));
            const files = new Set([probe?.file, nextProbe?.file]);
            probe = nextProbe;
            for (const file of files) if (file) {
              const modules = server.moduleGraph?.getModulesByFile(file.split(path.sep).join('/'));
              for (const mod of modules ?? []) server.moduleGraph.invalidateModule(mod);
            }
            return send(response, 200, { location: probe?.location ?? null });
          }
          if (pathname === '/__maverick/ide/definition') {
            const input = await body(request);
            return send(response, 200, resolveDefinition(root, localIndex, input));
          }
          if (pathname === '/__maverick/ide/wire-input') {
            const input = await body(request);
            return send(response, 200, wireInputSignal(root, localIndex, input));
          }
          if (pathname === '/__maverick/ide/export') {
            stage = 'build';
            const input = await body(request);
            if (input?.kind !== 'web') throw new Error('Unknown IDE export.');
            runGate(root, 'build', project);
            const bytes = webExportZip(root);
            response.writeHead(200, { 'Content-Type': 'application/zip', 'Content-Disposition': `attachment; filename="${localIndex.projectId}-web.zip"`,
              'Content-Length': bytes.length, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
            response.end(bytes);
            return;
          }
          if (pathname === '/__maverick/ide/recover') {
            const input = await body(request);
            if (input?.kind !== 'project') throw new Error('Unknown IDE recovery request.');
            const output = runNode(root, path.join(root, 'tools/project.cjs'), ['recover']);
            return send(response, 200, { projectId: localIndex.projectId, output, revision: project.revision(root) });
          }
          return send(response, 404, { error: 'Unknown IDE endpoint.' });
        } catch (error) {
          const output = [error.stdout, error.stderr, error.message].filter(Boolean).join('\n').slice(0, MAX_OUTPUT);
          const diagnostics = [];
          if (localIndex) {
            try { diagnostics.push(project.diagnosticEntry(localIndex, stage, output)); } catch { /* Keep the primary failure. */ }
          }
          return send(response, /changed|revision|stale/i.test(output) ? 409 : 422, { error: output, diagnostics });
        }
      });
    },
  };
}

module.exports = { maverickIdeService };
