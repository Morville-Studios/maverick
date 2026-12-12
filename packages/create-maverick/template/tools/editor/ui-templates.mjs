const rect = (x, y, width, height) => ({ x, y, width, height });
const panel = (id, bounds) => ({ id, type: 'panel', bounds, color: '#172033' });
const label = (id, text, bounds) => ({ id, type: 'label', bounds, text });
const button = (id, text, command, bounds, focusOrder) => ({ id, type: 'button', bounds, text, command, ...(focusOrder === undefined ? {} : { focusOrder }) });

export const UI_TEMPLATE_NAMES = ['blank', 'title', 'hud', 'pause', 'settings', 'save-load'];

/** Creates editable starting data. Command names are contracts for game code to bind. */
export function createUiTemplate(template, id) {
  if (!UI_TEMPLATE_NAMES.includes(template)) throw new Error(`Unknown UI template: ${template}`);
  if (typeof id !== 'string' || !/^[a-z][a-z0-9-]*$/.test(id)) throw new Error('UI layout ID must be lowercase letters, digits and hyphens.');
  const layouts = {
    blank: () => [panel('background', rect(16, 16, 320, 180)), label('heading', 'New screen', rect(32, 32, 260, 36))],
    title: () => [{ ...panel('background', rect(80, 30, 480, 300)), anchors: { horizontal: 'stretch', vertical: 'stretch' } },
      { ...label('heading', 'Game title', rect(130, 70, 380, 58)), anchors: { horizontal: 'center' } },
      { ...button('play', 'Play', 'start-game', rect(230, 156, 180, 42), 1), anchors: { horizontal: 'center', vertical: 'center' } },
      { ...button('settings', 'Settings', 'open-settings', rect(230, 214, 180, 42), 2), anchors: { horizontal: 'center', vertical: 'center' } }],
    hud: () => [panel('status-panel', rect(12, 12, 220, 82)), label('score', 'Score: 0', rect(24, 20, 180, 28)),
      { id: 'health', type: 'progress', bounds: rect(24, 55, 180, 16), value: 1, color: '#22c55e' }],
    pause: () => [panel('background', rect(140, 50, 360, 260)), label('heading', 'Paused', rect(210, 78, 220, 44)),
      button('resume', 'Resume', 'resume-game', rect(230, 140, 180, 38), 1), button('settings', 'Settings', 'open-settings', rect(230, 190, 180, 38), 2),
      button('quit', 'Quit to title', 'quit-to-title', rect(230, 240, 180, 38), 3)],
    settings: () => [panel('background', rect(100, 40, 440, 280)), label('heading', 'Settings', rect(160, 65, 320, 42)),
      label('volume-label', 'Music volume', rect(160, 116, 160, 28)),
      { id: 'music-volume', type: 'slider', bounds: rect(315, 122, 160, 24), min: 0, max: 1, step: 0.05, value: 0.8, command: 'set-music-volume', focusOrder: 1 },
      { id: 'mute-audio', type: 'checkbox', bounds: rect(160, 168, 180, 30), text: 'Mute audio', checked: false, command: 'set-muted', focusOrder: 2 },
      button('back', 'Back', 'close-settings', rect(230, 238, 180, 38), 3)],
    'save-load': () => [panel('background', rect(100, 40, 440, 280)), label('heading', 'Save / Load', rect(160, 65, 320, 42)),
      { id: 'slot', type: 'text-input', bounds: rect(160, 125, 320, 32), value: 'slot-1', placeholder: 'Slot name', maxLength: 32, command: 'select-slot', focusOrder: 1 },
      button('save', 'Save', 'save-slot', rect(160, 190, 140, 38), 2), button('load', 'Load', 'load-slot', rect(340, 190, 140, 38), 3),
      button('back', 'Back', 'close-save-load', rect(230, 248, 180, 38), 4)],
  };
  return { schemaVersion: 1, id, referenceSize: { width: 640, height: 360 }, nodes: layouts[template]() };
}
