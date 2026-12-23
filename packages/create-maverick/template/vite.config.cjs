const { roomEntry } = require('./tools/room-files.cjs');

module.exports = {
  server: { watch: { ignored: ['**/.maverick-room/**', '**/public/room.json*'] } },
  plugins: [roomEntry()],
};
