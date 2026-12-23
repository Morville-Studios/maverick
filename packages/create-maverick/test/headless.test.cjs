'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

test('all CLI templates and startup choices validate offline without an IDE', t => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'maverick-cli-'));
  t.after(() => fs.rmSync(temporary, { recursive: true, force: true }));
  const command = path.join(__dirname, '../bin/create-maverick.js');
  for (const template of ['starter', 'blank', 'isometric', 'top-down', 'platformer', 'visual-game']) {
    for (const startup of ['starter', 'title']) {
      const root = path.join(temporary, template + '-' + startup);
      execFileSync(process.execPath, [command, root, '--template', template, '--startup-scene', startup,
        '--base-path', '/games/test/', '--input-preset', 'keyboard-gamepad']);
      execFileSync(process.execPath, ['tools/project.cjs', 'check'], { cwd: root });
      const index = JSON.parse(fs.readFileSync(path.join(root, 'maverick.project.json'), 'utf8'));
      const { scripts } = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
      assert.equal(scripts.preview, 'vite preview --base=/games/test/');
      assert.equal(index.startupSceneId, startup);
      assert.equal(index.schemaVersion, template === 'visual-game' ? 6 : 4);
      assert.equal(fs.existsSync(path.join(root, 'tools/editor')), false);
      assert.doesNotMatch(fs.readFileSync(path.join(root, 'README.md'), 'utf8'), /tools\/editor/);
      const config = require(path.join(root, 'vite.config.cjs'));
      assert.deepEqual(config.plugins.map(plugin => plugin.name), ['maverick-room']);
      const [room] = config.plugins;
      const ctx = { filename: path.join(root, 'index.html') };
      const html = fs.readFileSync(ctx.filename, 'utf8');
      room.configResolved({ root, command: 'build' });
      assert.equal(room.transformIndexHtml.handler(html, ctx), html);
      fs.mkdirSync(path.join(root, 'public'));
      fs.writeFileSync(path.join(root, 'public/room.json'), '{}');
      const entry = room.transformIndexHtml.handler(html, ctx);
      assert.match(entry, /src="\/tools\/room-entry.js"/);
      assert.ok(fs.existsSync(path.join(root, 'tools/room-entry.js')));
    }
  }
});
