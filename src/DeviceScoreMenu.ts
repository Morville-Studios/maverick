/** Player-facing text. Include the tested settings and any unverified resources. */
export interface DeviceScoreDisplay {
  summary: string;
  details: readonly string[];
}

/** Each runner must release its resources on abort and settle after cleanup. */
export interface DeviceScoreMenu {
  run(signal: AbortSignal, progress: (label: string) => void): Promise<DeviceScoreDisplay>;
  /** Called directly from a button click so the host can request immersive VR. */
  runVR?(signal: AbortSignal, progress: (label: string) => void): Promise<DeviceScoreDisplay>;
}

export function mountDeviceScore(dialog: HTMLDialogElement, menu: DeviceScoreMenu) {
  const doc = dialog.ownerDocument;
  const panel = doc.createElement('fieldset');
  panel.style.cssText = 'min-width:0;overflow-wrap:anywhere;margin:0 0 16px';
  const title = doc.createElement('legend');
  title.textContent = 'Device Score';
  const hint = doc.createElement('p');
  hint.textContent = 'The test increases workload and may briefly slow this device. Results never block play.';
  if (menu.runVR) hint.textContent += ' In VR, face forward and use Select to cancel.';
  panel.append(title,hint);
  dialog.appendChild(panel);

  const buttons: HTMLButtonElement[] = [];
  const outputs: HTMLElement[] = [];
  let active: AbortController | undefined;
  let disposed = false;
  const cancel = () => active?.abort();

  function addTest(label: string, mode: string, run: DeviceScoreMenu['run']) {
    const button = doc.createElement('button');
    button.type = 'button';
    button.style.whiteSpace = 'normal';
    const output = doc.createElement('p');
    output.style.whiteSpace = 'pre-line';
    output.setAttribute('role','status');
    output.setAttribute('aria-atomic','true');
    buttons.push(button);
    outputs.push(output);
    panel.append(button,output);

    const name = (text: string) => {
      button.textContent = text;
      button.setAttribute('aria-label',text);
    };
    name(label);
    button.onclick = async () => {
      if (disposed || !dialog.open) return;
      if (active) { cancel(); return; }
      const controller = new AbortController();
      active = controller;
      for (const other of buttons) other.disabled = other !== button;
      name('Cancel test');
      const progress = (text: string) => {
        if (!disposed && dialog.open && active === controller && !controller.signal.aborted) {
          output.textContent = mode+' · '+text;
        }
      };
      controller.signal.onabort = () => {
        if (!disposed) output.textContent = mode+' · Test cancelled.';
      };
      progress('Starting…');
      try {
        const result = await run.call(menu,controller.signal,progress);
        progress([result.summary,...result.details].join('\n'));
      } catch {
        progress('Unverified. The test could not finish. Try again.');
      } finally {
        active = undefined;
        if (!disposed) {
          name(label);
          for (const other of buttons) other.disabled = false;
        }
      }
    };
  }

  addTest('Test device','Screen',menu.run);
  if (menu.runVR) addTest('Test in VR','VR',menu.runVR);
  return {
    cancel,
    invalidate() {
      cancel();
      for (const output of outputs) output.textContent = '';
    },
    dispose() {
      disposed = true;
      cancel();
      for (const button of buttons) button.onclick = null;
    }
  };
}
