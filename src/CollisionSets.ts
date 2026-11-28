import { CollisionBox } from './CollisionBox';
import { GameElement } from './GameElement';

export function boxesOverlap(a: CollisionBox, b: CollisionBox): boolean {
  return (
    a.XPos <= b.X2Pos &&
    a.X2Pos >= b.XPos &&
    a.YPos <= b.Y2Pos &&
    a.Y2Pos >= b.YPos
  );
}

/** Collection of `CollisionBox` instances attached to a `GameElement` with bitmask layer/mask filtering. */
export class CollisionSets {
  private boxes: CollisionBox[];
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
