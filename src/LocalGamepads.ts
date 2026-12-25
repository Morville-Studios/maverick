/** A zero-based local player paired with a browser Gamepad.index. */
export interface GamepadSeat {
  readonly player: number;
  readonly gamepadIndex: number;
}

export interface GamepadRosterChange {
  readonly left: readonly GamepadSeat[];
  readonly joined: readonly GamepadSeat[];
}

type Pad = Pick<Gamepad, 'id' | 'index' | 'connected'> & {
  readonly buttons: readonly Pick<GamepadButton, 'pressed'>[];
};

function validIndex(value: number): boolean {
  return Number.isSafeInteger(value) && value >= 0;
}

/**
 * Drop-in local multiplayer. Pass InputManager.Gamepads after polling each tick.
 * This roster owns no DOM listeners and never polls the browser a second time.
 */
export class LocalGamepads {
  private seats = new Map<number, number>();
  private devices = new Map<number, string>();
  private held = new Set<number>();

  constructor(readonly capacity: number, readonly joinButton = 9) {
    if (!validIndex(capacity) || !capacity || !validIndex(joinButton))
      throw new RangeError('Invalid player count or join button');
  }

  padFor(player: number): number | undefined { return this.seats.get(player); }

  playerFor(gamepadIndex: number): number | undefined {
    for (const [player, index] of Array.from(this.seats)) if (index === gamepadIndex) return player;
    return undefined;
  }

  /** Remove a player without letting their held join button rejoin immediately. */
  leave(player: number): boolean { return this.seats.delete(player); }

  /** Pair a connected, available gamepad. An invalid request leaves existing pairs intact. */
  assign(player: number, gamepadIndex: number): void {
    if (!validIndex(player) || player >= this.capacity || !this.devices.has(gamepadIndex))
      throw new RangeError('Unknown local player or gamepad');
    const owner = this.playerFor(gamepadIndex);
    if (owner !== undefined && owner !== player) throw new Error('Gamepad already paired');
    this.seats.set(player, gamepadIndex);
  }

  /** Disable joining during menus without deferring button presses until the menu closes. */
  update(pads: readonly (Pad | null | undefined)[], allowJoin = true): GamepadRosterChange {
    const active = pads.filter((pad): pad is Pad => !!pad && pad.connected).sort((a,b) => a.index-b.index);
    const next = new Map<number, string>();
    for (const pad of active) {
      if (!validIndex(pad.index) || next.has(pad.index)) throw new RangeError('Invalid or duplicate gamepad index');
      next.set(pad.index, pad.id);
    }
    const left: GamepadSeat[] = [], joined: GamepadSeat[] = [];
    this.seats.forEach((gamepadIndex, player) => {
      if (next.get(gamepadIndex) !== this.devices.get(gamepadIndex)) {
        this.leave(player);
        left.push({player, gamepadIndex});
      }
    });
    // The browser can recycle indices. Require a neutral sample on replacements.
    this.devices.forEach((id, index) => {
      if (next.get(index) !== id) this.held.add(index);
    });
    this.devices = next;
    for (const pad of active) {
      const gamepadIndex = pad.index;
      if (!pad.buttons[this.joinButton]?.pressed) {
        this.held.delete(gamepadIndex);
        continue;
      }
      if (this.held.has(gamepadIndex)) continue;
      this.held.add(gamepadIndex);
      if (!allowJoin || this.seats.size >= this.capacity || this.playerFor(gamepadIndex) !== undefined) continue;
      let player = 0;
      while (this.seats.has(player)) player++;
      this.seats.set(player, gamepadIndex);
      joined.push({player, gamepadIndex});
    }
    return {left, joined};
  }

  /** Discard all pairings and connection history when ending the game. */
  clear(): void {
    this.devices.clear();
    this.seats.clear();
    this.held.clear();
  }
}
