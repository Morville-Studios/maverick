'use strict';

const path = require('node:path');
const fs = require('node:fs');

const files = Object.freeze(['project.cjs', 'project-data.cjs', 'project-resources.cjs', 'project-generation.cjs', 'project-physics.cjs',
    'project-paths.cjs', 'project-scenes.cjs', 'project-media.cjs', 'project-validation.cjs']);

// The CLI and QA fixtures must install the same complete, dependency-free checker.
module.exports = function installProjectTools(root, backups) {
  for (const name of files) {
    const target = path.join(root, 'tools', name);
    if (backups) backups.set(target, fs.existsSync(target) ? fs.readFileSync(target) : null);
    fs.copyFileSync(path.join(__dirname, name), target);
  }
};
module.exports.files = files;
