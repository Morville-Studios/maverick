import type { Game } from '@morvillestudios/maverick';

/** Change these action bindings as the game grows. */
export const inputPreset: 'keyboard' | 'keyboard-gamepad' = 'keyboard-gamepad';

export function configureInput(game: Game): void {
  const pad = inputPreset === 'keyboard-gamepad';
  game.Input.bindAction('left', pad ? ['ArrowLeft', 'a', 'A', { gamepadButton: 14 }] : ['ArrowLeft', 'a', 'A']);
  game.Input.bindAction('right', pad ? ['ArrowRight', 'd', 'D', { gamepadButton: 15 }] : ['ArrowRight', 'd', 'D']);
  game.Input.bindAction('up', pad ? ['ArrowUp', 'w', 'W', { gamepadButton: 12 }] : ['ArrowUp', 'w', 'W']);
  game.Input.bindAction('down', pad ? ['ArrowDown', 's', 'S', { gamepadButton: 13 }] : ['ArrowDown', 's', 'S']);
  game.Input.bindAction('jump', pad ? [' ', 'ArrowUp', 'w', 'W', { gamepadButton: 0 }] : [' ', 'ArrowUp', 'w', 'W']);
  game.Input.bindAction('confirm', pad ? ['Enter', ' ', { gamepadButton: 0 }] : ['Enter', ' ']);
}
