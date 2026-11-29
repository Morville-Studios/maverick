#!/usr/bin/env node
'use strict';

const { run } = require('../lib/project.cjs');

try {
  run();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
