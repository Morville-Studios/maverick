import { CollisionBox } from './CollisionBox';
import { GameElement } from './GameElement';

/** Compare ordered logical bounds. Use 'strict' when touching edges are safe. */
export function boundsOverlap2D(
  ax: number, ay: number, ax2: number, ay2: number,
  bx: number, by: number, bx2: number, by2: number, edges: 'inclusive' | 'strict' = 'inclusive'
): boolean {
  return edges === 'strict'
    ? Math.max(ax, bx) < Math.min(ax2, bx2) && Math.max(ay, by) < Math.min(ay2, by2)
    : ax <= bx2 && ax2 >= bx && ay <= by2 && ay2 >= by;
}

/** Point or summed-radius circle test in logical pixels. */
export function withinRadius2D(x: number, y: number, cx: number, cy: number, radius: number,
  edges: 'inclusive' | 'strict' = 'inclusive'): boolean {
  const distanceSquared = (x - cx) ** 2 + (y - cy) ** 2;
  return radius >= 0 && (edges === 'strict' ? distanceSquared < radius ** 2 : distanceSquared <= radius ** 2);
}

export function boxesOverlap(a: CollisionBox, b: CollisionBox): boolean {
  const ra = a.Radius;
  const rb = b.Radius;
  if (ra !== undefined && rb !== undefined) {
    const ax = a.XPos + a.Width / 2;
    const ay = a.YPos + a.Height / 2;
    const bx = b.XPos + b.Width / 2;
    const by = b.YPos + b.Height / 2;
    return withinRadius2D(ax, ay, bx, by, ra + rb);
  }
  if (ra !== undefined) {
    return circleIntersectsAABB(a.XPos + a.Width / 2, a.YPos + a.Height / 2, ra, b);
  }
  if (rb !== undefined) {
    return circleIntersectsAABB(b.XPos + b.Width / 2, b.YPos + b.Height / 2, rb, a);
  }
  return boundsOverlap2D(a.XPos, a.YPos, a.X2Pos, a.Y2Pos, b.XPos, b.YPos, b.X2Pos, b.Y2Pos);
}

function circleIntersectsAABB(cx: number, cy: number, r: number, box: CollisionBox): boolean {
  const closestX = Math.max(box.XPos, Math.min(cx, box.X2Pos));
  const closestY = Math.max(box.YPos, Math.min(cy, box.Y2Pos));
  return withinRadius2D(cx, cy, closestX, closestY, r);
}

/** Collection of `CollisionBox` instances attached to a `GameElement` with bitmask layer/mask filtering. */
export class CollisionSets {
  private boxes: CollisionBox[];
  private ownedBoxes = new Map<symbol, CollisionBox[]>();
  private isActive: boolean;
  /** Bitmask representing which collision layer(s) this element belongs to (default `1`). */
  layer: number;
  /** Bitmask representing which collision layer(s) this element can collide with (default `0xFFFFFFFF`). */
  mask: number;

  /** Optional callback invoked when a new overlap begins in `CollisionSystem`. */
  onCollisionEnter?: (other: GameElement) => void;
  /** Optional callback invoked on subsequent ticks while an overlap continues in `CollisionSystem`. */
  onCollisionStay?: (other: GameElement) => void;
  /** Optional callback invoked when a previous overlap ends in `CollisionSystem`. */
  onCollisionExit?: (other: GameElement) => void;

  /** Creates an inactive, empty collision set on layer `1` matching all layers. */
  constructor(layer = 1, mask = 0xffffffff) {
    this.boxes = [];
    this.isActive = false;
    this.layer = layer;
    this.mask = mask;
  }

  /** Whether this collision set participates in collision checks. */
  get Active() {
    return this.isActive;
  }

  /** Enables or disables collision checks for this set. */
  set Active(val: boolean) {
    this.isActive = val;
  }

  /** Registered `CollisionBox` instances in this set. */
  get Boxes() {
    return this.boxes;
  }

  /**
   * Appends a `CollisionBox` to this collision set.
   * @param cbox - Collision box to add.
   */
  addBox(cbox: CollisionBox) {
    this.boxes.push(cbox);
  }

  /** Replaces only boxes installed by `owner`, preserving script boxes, other owners and callbacks. */
  replaceOwnedBoxes(owner: symbol, next: readonly CollisionBox[]): void {
    const previous = this.ownedBoxes.get(owner) ?? [];
    for (const box of next) {
      if (this.boxes.includes(box) && !previous.includes(box)) throw new Error('Collision box is already owned by another source.');
    }
    for (const box of previous) {
      const index = this.boxes.indexOf(box);
      if (index >= 0) this.boxes.splice(index, 1);
    }
    this.boxes.push(...next);
    if (next.length) this.ownedBoxes.set(owner, [...next]);
    else this.ownedBoxes.delete(owner);
  }

  /** Returns `true` if `this` and `other` have compatible `layer`/`mask` bitmasks. */
  canCollideWith(other: CollisionSets): boolean {
    return (this.layer & other.mask) !== 0 && (other.layer & this.mask) !== 0;
  }

  /**
   * Checks whether any box in this set overlaps any box on `element2` using AABB intersection
   * and bitmask filtering. Returns `false` if either set has `Active === false`.
   * @param element2 - Target element to test against.
   */
  collidesWithElement(element2: GameElement): boolean {
    const other = element2.Config.collisions;
    if (!this.isActive || !other?.Active || !this.canCollideWith(other)) {
      return false;
    }
    const otherBoxes = other.Boxes;
    for (let i = 0; i < this.boxes.length; i++) {
      for (let j = 0; j < otherBoxes.length; j++) {
        if (boxesOverlap(this.boxes[i], otherBoxes[j])) {
          return true;
        }
      }
    }
    return false;
  }
}
