import { openCodeProject, readCodeSource, createCodeSaveBundle, createSystemScriptBundle } from './code-project.mjs';
import { setIdeBreakpoint, resolveIdeDefinition, wireIdeInputSignal, saveIdeOrExport, showIdeGates } from './ide-service.mjs';
import { highlightTokens } from './code-highlight.mjs';
import { breakpointKey, sceneHookLines } from './play-breakpoints.mjs';
import { openBreakpointState } from './play-breakpoint-state.mjs';

const $ = id => document.getElementById(id);
let project = null, selected = '', dirty = false;
let breakpointState = null;
const drafts = new Map(), navigation = [];
const wiringPrograms = new Map();
function renderHighlight() {
  const target = $('source-highlight'); target.replaceChildren();
  for (const token of highlightTokens($('source').value)) {
    if (!token.kind) target.append(document.createTextNode(token.text));
    else { const span = document.createElement('span'); span.className = token.kind; span.textContent = token.text; target.append(span); }
  }
  target.append(document.createTextNode('\n'));
  target.scrollTop = $('source').scrollTop; target.scrollLeft = $('source').scrollLeft;
}
function status(message, error = false) { $('status').textContent = message; $('status').classList.toggle('error', error); }
function setDirty() { dirty = true; document.title = '* Maverick Code Studio'; }
function renderBreakpoint() {
  const scene = project?.index.resources.find(item => item.kind === 'scene' && item.script === selected);
  const lines = scene ? sceneHookLines($('source').value) : {};
  for (const [phase, button] of [['update', $('scene-breakpoint')], ['draw', $('draw-breakpoint')]]) {
    const active = scene && breakpointState?.value === breakpointKey(scene.id, phase);
    button.disabled = !active && !lines[phase];
    button.setAttribute('aria-pressed', String(Boolean(active)));
    button.textContent = active ? 'Clear scene ' + phase + ' breakpoint' : 'Break after scene ' + phase;
    button.title = lines[phase] ? 'Source line ' + lines[phase] : 'No authored scene ' + phase + ' hook';
  }
}
function download(bundle) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(bundle, null, 2) + '\n'], { type: 'application/json' }));
  const link = document.createElement('a'); link.href = url; link.download = `${selected.split('/').at(-1)}.code-bundle.json`; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function discardAllowed() { return !dirty || window.confirm('Discard unsaved TypeScript edits?'); }
async function selectSource(relative) {
  const { source } = await readCodeSource(project, relative);
  selected = relative; $('source').value = drafts.get(relative) ?? source; $('source').disabled = false; $('export').disabled = false; $('definition').disabled = false;
  renderHighlight();
  renderBreakpoint(); updateCursor();
  $('path').textContent = relative; dirty = drafts.size > 0; document.title = dirty ? '* Maverick Code Studio' : 'Maverick Code Studio';
  status(`Opened ${relative}. Save a checked bundle after editing.`);
  await renderWiring();
}
async function textAt(relative) {
  let handle = project.directory;
  const parts = relative.split('/');
  for (const part of parts.slice(0, -1)) handle = await handle.getDirectoryHandle(part);
  return (await (await handle.getFileHandle(parts.at(-1))).getFile()).text();
}
async function renderWiring() {
  const scene = project?.index.resources.find(item => item.kind === 'scene' && item.script === selected && (item.behaviorIds ?? []).length);
  $('signal-wiring').hidden = !scene;
  if (!scene) return;
  $('wire-behavior').replaceChildren(); wiringPrograms.clear();
  for (const id of scene.behaviorIds) {
    const resource = project.index.resources.find(item => item.kind === 'behavior' && item.id === id);
    if (!resource) continue;
    const program = JSON.parse(await textAt(resource.data));
    wiringPrograms.set(id, program);
    $('wire-behavior').add(new Option(id, id));
  }
  $('wire-action').replaceChildren();
  const preset = await textAt('src/game/InputPreset.ts');
  const actions = [...preset.matchAll(/\.bindAction\(\s*['"]([a-z][a-z0-9-]*)['"]/g)].map(match => match[1]);
  for (const action of new Set(actions)) $('wire-action').add(new Option(action, action));
  refreshSignals();
}
function refreshSignals() {
  $('wire-signal').replaceChildren();
  const program = wiringPrograms.get($('wire-behavior').value);
  for (const id of new Set(program?.rules.filter(rule => rule.event?.kind === 'signal').map(rule => rule.event.id) ?? [])) $('wire-signal').add(new Option(id, id));
  $('wire-insert').disabled = !$('wire-signal').value || !$('wire-action').value;
}
function moveCursor(position) {
  const at = Math.max(0, Math.min(Number(position) || 0, $('source').value.length));
  $('source').focus(); $('source').setSelectionRange(at, at);
  const line = $('source').value.slice(0, at).split('\n').length;
  updateCursor();
  const rowHeight = Number.parseFloat(getComputedStyle($('source')).lineHeight) || 20;
  $('source').scrollTop = Math.max(0, (line - 4) * rowHeight);
}
async function navigateDefinition() {
  if (!project || !selected) throw new Error('Open an authored source file first.');
  const original = { path: selected, position: $('source').selectionStart };
  const result = await resolveIdeDefinition(project, selected, $('source').value, original.position);
  if (!result.found) { status(result.reason); return; }
  navigation.push(original); $('back').disabled = false;
  if (result.path !== selected) { $('files').value = result.path; await selectSource(result.path); }
  moveCursor(result.position);
  status(`Definition: ${result.path}:${result.line}:${result.column}.`);
}
$('open').onclick = async () => { try {
  if (!discardAllowed()) return;
  if (!window.showDirectoryPicker) throw new Error('Folder access requires localhost or HTTPS in a supported browser.');
  const directory = await window.showDirectoryPicker({ mode: 'read' });
  project = await openCodeProject(directory); selected = ''; dirty = false; drafts.clear(); navigation.length = 0; $('back').disabled = true; $('definition').disabled = true; $('signal-wiring').hidden = true;
  breakpointState?.close(); breakpointState = openBreakpointState(project.index.projectId, renderBreakpoint); renderBreakpoint();
  await showIdeGates(project);
  $('new-system').disabled = false;
  $('diagnostics').disabled = false; $('diagnostic-list').replaceChildren();
  $('files').replaceChildren();
  for (const relative of project.codePaths) $('files').add(new Option(relative, relative));
  $('source').value = ''; $('source').disabled = true; $('export').disabled = true;
  renderHighlight();
  $('path').textContent = 'No file selected.';
  status(`Opened ${project.index.projectId}: ${project.codePaths.length} authored TypeScript files.`);
  const requested = new URL(location.href).searchParams.get('path');
  if (requested && project.codePaths.includes(requested)) {
    $('files').value = requested; await selectSource(requested);
    const line = Number(new URL(location.href).searchParams.get('line'));
    if (Number.isSafeInteger(line) && line > 0) {
      let position = 0; for (let i = 1; i < line; i++) { const next = $('source').value.indexOf('\n', position); if (next < 0) break; position = next + 1; }
      moveCursor(position);
    }
  }
  else if (requested) status(`Opened project, but ${requested} is not an authored TypeScript file.`, true);
} catch (error) { if (error?.name !== 'AbortError') status(error.message, true); } };
$('diagnostics').onclick = async () => { try {
  if (!project) throw new Error('Open a managed project folder first.');
  const artifacts = await project.directory.getDirectoryHandle('.artifacts');
  const file = await (await artifacts.getFileHandle('diagnostics.json')).getFile();
  const report = JSON.parse(await file.text());
  if (report.schemaVersion !== 1 || report.projectId !== project.index.projectId || !Array.isArray(report.entries)) throw new Error('Diagnostics file does not match this managed project.');
  $('diagnostic-list').replaceChildren();
  for (const entry of report.entries) {
    const item = document.createElement('li');
    item.textContent = `${entry.stage}: ${entry.resourceId} · ${entry.path}${entry.line ? `:${entry.line}:${entry.column}` : ''} — ${entry.message}`;
    if (project.codePaths.includes(entry.path)) {
      const jump = document.createElement('button'); jump.type = 'button'; jump.textContent = 'Open source';
      jump.onclick = async () => { try {
        $('files').value = entry.path; await selectSource(entry.path);
        if (Number.isSafeInteger(entry.line) && entry.line > 0) {
          let position = 0; for (let i = 1; i < entry.line; i++) { const next = $('source').value.indexOf('\n', position); if (next < 0) break; position = next + 1; }
          moveCursor(position + Math.max(0, (entry.column ?? 1) - 1));
        }
      } catch (error) { status(error.message, true); } };
      item.append(' ', jump);
    }
    $('diagnostic-list').append(item);
  }
  status(report.entries.length ? `Loaded ${report.entries.length} project diagnostics.` : 'Project check, TypeScript and build passed.');
} catch (error) { status(`Diagnostics unavailable: ${error.message}. Run npm run diagnose:project in the game folder.`, true); } };
$('new-system').onclick = async () => { try {
  if (!project) throw new Error('Open a managed project folder first.');
  const id = window.prompt('New system script ID:');
  if (id === null) return;
  const bundle = createSystemScriptBundle(project, id.trim());
  const relative = bundle.writes[0].path;
  const saved = await saveIdeOrExport(project, bundle, () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(bundle, null, 2) + '\n'], { type: 'application/json' }));
    const link = document.createElement('a'); link.href = url; link.download = `${id.trim()}.system-bundle.json`; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  if (saved) { project = await openCodeProject(project.directory); $('files').replaceChildren(); for (const path of project.codePaths) $('files').add(new Option(path, path)); $('files').value = relative; await selectSource(relative); status(`Created ${relative} in project.`); }
  else status(`Downloaded new script bundle for ${relative}. Apply it and reopen the project.`);
} catch (error) { status(error.message, true); } };
$('files').onchange = async () => { try {
  await selectSource($('files').value);
} catch (error) { status(error.message, true); } };
$('source').oninput = () => { renderHighlight(); renderBreakpoint(); if (selected) { drafts.set(selected, $('source').value); setDirty(); } };
function toggleBreakpoint(phase) {
  const scene = project?.index.resources.find(item => item.kind === 'scene' && item.script === selected);
  if (!scene || !breakpointState) return;
  const key = breakpointKey(scene.id, phase);
  breakpointState.set(breakpointState.value === key ? '' : key);
  status(breakpointState.value ? 'Play will pause after the frame containing ' + scene.id + ' ' + phase + '.' : 'Scene breakpoint cleared.');
}
$('scene-breakpoint').onclick = () => toggleBreakpoint('update');
$('draw-breakpoint').onclick = () => toggleBreakpoint('draw');
$('source').onscroll = () => { $('source-highlight').scrollTop = $('source').scrollTop; $('source-highlight').scrollLeft = $('source').scrollLeft; };
$('wire-behavior').onchange = refreshSignals;
$('wire-insert').onclick = async () => { try {
  if (!selected || !$('wire-signal').value || !$('wire-action').value) throw new Error('Select a scene, signal event and input action first.');
  const result = await wireIdeInputSignal(project, selected, $('source').value, $('wire-behavior').value, $('wire-signal').value, $('wire-action').value);
  if (!result.inserted) { status('This input-to-signal hook is already present.'); return; }
  $('source').value = result.source; renderHighlight(); drafts.set(selected, result.source); setDirty();
  status(`Staged ${$('wire-action').value} → ${$('wire-signal').value} in ${selected}. Review and save the script.`);
} catch (error) { status(error.message, true); } };
$('definition').onclick = () => { navigateDefinition().catch(error => status(error.message, true)); };
$('back').onclick = async () => { try {
  const previous = navigation.pop(); if (!previous) return;
  $('back').disabled = navigation.length === 0;
  if (previous.path !== selected) { $('files').value = previous.path; await selectSource(previous.path); }
  moveCursor(previous.position);
  status(`Returned to ${previous.path}.`);
} catch (error) { status(error.message, true); } };
$('source').addEventListener('keydown', event => { if (event.key === 'F12') { event.preventDefault(); navigateDefinition().catch(error => status(error.message, true)); } });
$('export').onclick = async () => { try {
  if (!selected) throw new Error('Select an authored TypeScript file first.');
  const bundle = createCodeSaveBundle(project, selected, $('source').value);
  const saved = await saveIdeOrExport(project, bundle, () => download(bundle));
  if (saved) { const path = selected; drafts.delete(path); project = await openCodeProject(project.directory); await selectSource(path); status(`Saved ${path} to project.`); }
  else status(`Downloaded checked save bundle for ${selected}. Apply it and reopen the project.`);
} catch (error) { status(error.message, true); } };
window.addEventListener('beforeunload', event => { if (dirty) { event.preventDefault(); event.returnValue = ''; } });

function cursorLine() {
  return $('source').value.slice(0, $('source').selectionStart).split('\n').length;
}
function updateCursor() {
  $('line-number').value = cursorLine();
}
$('source').addEventListener('click', updateCursor);
$('source').addEventListener('keyup', updateCursor);
$('source').addEventListener('input', updateCursor);
$('go-line').onclick = () => {
  const line = $('line-number').valueAsNumber;
  const rows = $('source').value.split('\n');
  if (!Number.isSafeInteger(line) || line < 1 || line > rows.length) return status('Choose a line from 1 to ' + rows.length + '.', true);
  moveCursor(rows.slice(0, line - 1).reduce((offset, row) => offset + row.length + 1, 0));
};
$('find-next').onclick = () => {
  const query = $('find-text').value;
  if (!query) return;
  const source = $('source');
  let start = source.value.indexOf(query, source.selectionEnd);
  if (start < 0) start = source.value.indexOf(query);
  if (start < 0) return status('No match.', true);
  moveCursor(start);
  source.setSelectionRange(start, start + query.length);
};
async function setLine(clear) {
  if (!project || (!clear && !selected)) return status('Open a project and select a saved source file.', true);
  if (!clear && drafts.has(selected)) return status('Save changes before setting a breakpoint.', true);
  try {
    const { location } = await setIdeBreakpoint(project, clear ? { clear } : {
      path: selected, source: $('source').value, line: cursorLine(), devtools: $('stop-devtools').checked,
    });
    status((location ? 'Breakpoint before ' + location.path + ':' + location.line + '.' : 'Line breakpoint cleared.')
      + ' Open or reload Scene Editor and start Play to apply the change.');
  } catch (error) { status(error.message, true); }
}
$('break-line').onclick = () => setLine(false);
$('clear-line').onclick = () => setLine(true);
