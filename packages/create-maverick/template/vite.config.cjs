const { maverickIdeService } = require('./tools/editor/ide-service.cjs');

module.exports = { plugins: [maverickIdeService()] };
