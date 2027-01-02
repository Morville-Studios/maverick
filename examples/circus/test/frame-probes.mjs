// Run the paused scene's commands and inspect this frame before the browser presents it.
export function drawFrame(game) {
  game.Scenes.draw(game, 1 / 60);
  game.Viewport.flush();
}

export function readPixels(game, left, top, width = 1, height = 1) {
  const gl = game.Viewport.Canvas.getContext('webgl2');
  const pixels = new Uint8Array(width * height * 4);
  gl.readPixels(left, gl.drawingBufferHeight - top - height, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
  return pixels;
}

export function pixelAt(game, x, y) {
  const dpr = game.Viewport.DevicePixelRatio;
  return readPixels(game, Math.floor(x * dpr), Math.floor(y * dpr));
}

// Observe only this game. Browser font measurements and the glyph cache are independent.
export function recordText(game) {
  const commands = game.Viewport.Draw;
  const messages = [];
  const fillText = commands.fillText.bind(commands);
  commands.fillText = (text, ...args) => {
    messages.push(String(text));
    return fillText(text, ...args);
  };
  return messages;
}
