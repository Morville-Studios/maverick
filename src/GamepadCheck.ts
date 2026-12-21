/** Apply a radial dead zone and preserve direction, even on diagonal input. */
export function gamepadStick(x: number, y: number, deadzone = 0.15) {
  if (!(deadzone >= 0 && deadzone < 1)) throw new RangeError('Expected deadzone in [0, 1)');
  const length = Math.hypot(x, y);
  if (!Number.isFinite(length) || length <= deadzone) return { x: 0, y: 0, magnitude: 0 };
  const magnitude = (Math.min(1, length) - deadzone) / (1 - deadzone);
  return { x: x / length * magnitude, y: y / length * magnitude, magnitude };
}

function buttonState() {
  return { down: false, value: 0, peak: 0, presses: 0, releases: 0, heldMs: 0, longestMs: 0 };
}
function axisState() {
  return { value: 0, min: 0, max: 0, centered: false };
}

/** Local history for one controller. Sample with a monotonic millisecond clock. */
export class GamepadCheck {
  readonly buttons: ReturnType<typeof buttonState>[] = [];
  readonly axes: ReturnType<typeof axisState>[] = [];
  maxSimultaneous = 0;
  private lastMs = 0;

  /** Drop live state on blur or disconnect without recording a successful release. */
  suspend() {
    for (const button of this.buttons) {
      button.down = false;
      button.value = button.heldMs = 0;
    }
    for (const axis of this.axes) axis.value = 0;
  }

  sample(pad: Pick<Gamepad, 'axes' | 'buttons'>, nowMs: number) {
    const dt = Math.max(0, nowMs - this.lastMs);
    this.lastMs = nowMs;
    let count = 0;
    this.buttons.length = pad.buttons.length;
    pad.buttons.forEach(({ pressed, value }, i) => {
      const b = this.buttons[i] ??= buttonState();
      b.value = value;
      b.peak = Math.max(value, b.peak);
      if (b.down) {
        b.heldMs += dt;
        b.longestMs = Math.max(b.heldMs, b.longestMs);
        if (!pressed) b.releases++;
      } else if (pressed) {
        b.presses++;
        b.heldMs = 0;
      }
      b.down = pressed;
      if (pressed) count++;
    });
    this.maxSimultaneous = Math.max(this.maxSimultaneous, count);
    this.axes.length = pad.axes.length;
    pad.axes.forEach((value, i) => {
      const a = this.axes[i] ??= axisState();
      a.value = value;
      a.min = Math.min(a.min, value);
      a.max = Math.max(a.max, value);
      if (value <= -0.65 || value >= 0.65) a.centered = false;
      if (Math.abs(value) < 0.15 && a.min <= -0.65 && a.max >= 0.65) a.centered = true;
    });
  }
}
