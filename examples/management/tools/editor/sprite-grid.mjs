/** Return new frame records for a regular grid; never mutates an existing sheet. */
export function sliceSpriteGrid(image, options, existingIds = []) {
  const { width, height } = image;
  const { frameWidth, frameHeight, marginX = 0, marginY = 0, gapX = 0, gapY = 0, prefix } = options;
  const positive = value => Number.isSafeInteger(value) && value > 0;
  const nonnegative = value => Number.isSafeInteger(value) && value >= 0;
  if (!positive(width) || !positive(height) || !positive(frameWidth) || !positive(frameHeight) ||
      !nonnegative(marginX) || !nonnegative(marginY) || !nonnegative(gapX) || !nonnegative(gapY)) {
    throw new Error('Grid dimensions, margins and gaps must be whole nonnegative pixels; frame size must be positive.');
  }
  if (typeof prefix !== 'string' || !/^[a-z][a-z0-9-]*$/.test(prefix)) throw new Error('Grid prefix must be a lowercase ID.');
  const columns = Math.floor((width - marginX + gapX) / (frameWidth + gapX));
  const rows = Math.floor((height - marginY + gapY) / (frameHeight + gapY));
  if (columns < 1 || rows < 1) throw new Error('No complete grid frame fits inside the PNG.');
  if (columns * rows > 256) throw new Error('A grid slice may add at most 256 frames.');
  const used = new Set(existingIds);
  const frames = [];
  for (let row = 0; row < rows; row++) for (let col = 0; col < columns; col++) {
    const id = `${prefix}-${row + 1}-${col + 1}`;
    if (used.has(id)) throw new Error(`Frame ID already exists: ${id}`);
    frames.push({ id, rect: { x: marginX + col * (frameWidth + gapX), y: marginY + row * (frameHeight + gapY), width: frameWidth, height: frameHeight },
      pivot: { x: 0, y: 0 }, regions: [] });
  }
  return frames;
}
