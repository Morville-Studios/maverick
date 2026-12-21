const { maverickIdeService } = require('./tools/editor/ide-service.cjs');

module.exports = { server: { watch: { ignored: ['**/.maverick-room/**', '**/public/room.json*'] } }, plugins: [maverickIdeService(), require('./tools/editor/room-files.cjs').roomEntry()] };
