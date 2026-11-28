import { CollisionBox } from './CollisionBox';
import { GameElement } from './GameElement';

function boxesOverlap(a: CollisionBox, b: CollisionBox): boolean {
  return (
    a.XPos <= b.X2Pos &&
    a.X2Pos >= b.XPos &&
    a.YPos <= b.Y2Pos &&
    a.Y2Pos >= b.YPos
  );
}

/** Collection of `CollisionBox` instances attached to a `GameElement` for AABB overlap queries. */
export class CollisionSets {
  private boxes: CollisionBox[];
  private isActive: boolean;

  /** Creates an inactive, empty collision set. */
  constructor() {
    this.boxes = [];
    this.isActive = false;
  }

  /** Whether this collision set participates in `collidesWithElement` checks. */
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

  /**
   * Checks whether any box in this set overlaps any box on `element2` using AABB intersection.
   * Returns `false` if either set has `Active === false`.
   * @param element2 - Target element to test against.
   */
  collidesWithElement(element2: GameElement): boolean {
    if (!this.isActive || !element2.Config.collisions?.Active) {
      return false;
    }
    const otherBoxes = element2.Config.collisions.Boxes;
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
