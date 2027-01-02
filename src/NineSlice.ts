import type { Draw2D } from './GameViewport';
import type { UIRect } from './UINode';

/** Nine-slice sprite border configuration for `drawNineSlice`. */
export interface NineSliceConfig {
  /** Source image to slice into 9 regions. */
  image: HTMLImageElement;
  /** Border inset in source/destination pixels. */
  border: number;
  /** Optional atlas frame within the image. */
  source?: { x: number; y: number; width: number; height: number };
}

/** Draws a nine-slice stretched panel without distorting corners. */
export function drawNineSlice(
  ctx: Draw2D,
  slice: NineSliceConfig,
  bounds: UIRect
) {
  const { image, border } = slice;
  const sx = slice.source?.x ?? 0;
  const sy = slice.source?.y ?? 0;
  const sw = slice.source?.width ?? image.width;
  const sh = slice.source?.height ?? image.height;
  const b = Math.max(1, Math.min(border, Math.floor(sw / 2), Math.floor(sh / 2)));
  const db = Math.min(b, Math.floor(bounds.width / 2), Math.floor(bounds.height / 2));
  const midSW = Math.max(0, sw - b * 2);
  const midSH = Math.max(0, sh - b * 2);
  const midDW = Math.max(0, bounds.width - db * 2);
  const midDH = Math.max(0, bounds.height - db * 2);
  const { x, y, width, height } = bounds;

  // Corners
  ctx.drawImage(image, sx, sy, b, b, x, y, db, db);
  ctx.drawImage(image, sx + sw - b, sy, b, b, x + width - db, y, db, db);
  ctx.drawImage(image, sx, sy + sh - b, b, b, x, y + height - db, db, db);
  ctx.drawImage(image, sx + sw - b, sy + sh - b, b, b, x + width - db, y + height - db, db, db);
  // Edges
  if (midDW > 0) {
    ctx.drawImage(image, sx + b, sy, midSW, b, x + db, y, midDW, db);
    ctx.drawImage(image, sx + b, sy + sh - b, midSW, b, x + db, y + height - db, midDW, db);
  }
  if (midDH > 0) {
    ctx.drawImage(image, sx, sy + b, b, midSH, x, y + db, db, midDH);
    ctx.drawImage(image, sx + sw - b, sy + b, b, midSH, x + width - db, y + db, db, midDH);
  }
  // Center
  if (midDW > 0 && midDH > 0) {
    ctx.drawImage(image, sx + b, sy + b, midSW, midSH, x + db, y + db, midDW, midDH);
  }
}
