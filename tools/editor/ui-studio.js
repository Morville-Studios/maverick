import { openUiProject, readManagedUILayout, createUILayoutBundle } from './ui-project.mjs';
import { createUiTemplate } from './ui-templates.mjs';
import { saveIdeOrExport, showIdeGates } from './ide-service.mjs';

const $ = id => document.getElementById(id);
const runtime = window.__maverickUIRuntime;
const canvas = $('stage'), context = canvas.getContext('2d');
const idPattern = /^[a-z][a-z0-9-]*$/;
let project = null, layout = null, selected = -1, dirty = false, previewGame = null, drag = null;
const types = ['panel','label','button','progress','slider','checkbox','text-input'];
const fields = ['node-id','x','y','width','height','zIndex','focusOrder','text','variableBinding','textKey','command','fontId','color','value','min','max','step','placeholder','maxLength','ariaLabel','visible','enabled','checked'];
const relevant = {
  panel: ['color'], label: ['text','variableBinding','textKey','fontId'], button: ['text','textKey','fontId','command'],
  progress: ['value','color'], slider: ['value','min','max','step','command'],
  checkbox: ['text','textKey','command','checked'], 'text-input': ['value','placeholder','maxLength','command'],
};
function message(value, error = false) { $('status').textContent = value; $('status').classList.toggle('error', error); }
function stopPreview() {
  if (!previewGame) return;
  previewGame.unmount(); previewGame = null;
  $('preview-root').replaceChildren(); $('preview-root').style.display = 'none';
  canvas.style.display = 'block'; $('stop').disabled = true; $('preview').disabled = false;
}
function markDirty() { stopPreview(); dirty = true; document.title = '* Maverick UI Studio'; render(); }
function current() { return layout?.nodes[selected] ?? null; }
function setPreviewSizeToReference() { $('preview-width').value = layout?.referenceSize?.width ?? 640; $('preview-height').value = layout?.referenceSize?.height ?? 360; }
function shown(kind, key) { return ['node-id','x','y','width','height','zIndex','ariaLabel','visible','enabled'].includes(key) || (key === 'focusOrder' && ['button','slider','checkbox','text-input'].includes(kind)) || relevant[kind]?.includes(key); }
function renderInspector() {
  const node = current();
  $('inspector').hidden = !node;
  if (!node) return;
  $('node-id').value = node.id; $('node-type').value = node.type;
  $('horizontal-anchor').value = node.anchors?.horizontal ?? 'left';
  $('vertical-anchor').value = node.anchors?.vertical ?? 'top';
  for (const key of ['x','y','width','height']) $(key).value = node.bounds[key];
  for (const key of fields) {
    if (['node-id','x','y','width','height'].includes(key)) continue;
    const input = $(key);
    if (input.type === 'checkbox') input.checked = node[key] ?? (key !== 'checked');
    else input.value = node[key] ?? '';
    input.parentElement.hidden = !shown(node.type, key);
  }
}
function render() {
  canvas.width = layout?.referenceSize?.width ?? 640;
  canvas.height = layout?.referenceSize?.height ?? 360;
  canvas.style.width = `${canvas.width}px`; canvas.style.height = 'auto';
  $('nodes').replaceChildren();
  if (layout) layout.nodes.forEach((node, index) => {
    const li = document.createElement('li'); li.textContent = `${node.id} · ${node.type}`;
    if (index === selected) li.classList.add('active');
    li.addEventListener('click', () => { selected = index; render(); }); $('nodes').append(li);
  });
  $('layout-id').value = layout?.id ?? '';
  $('layout-id').disabled = Boolean(project?.index.resources.some(item => item.kind === 'ui' && item.id === layout?.id));
  $('source-path').textContent = layout ? `Source: src/content/ui/${layout.id}.ui.json` : 'Source: —';
  renderInspector(); draw();
}
function draw() {
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = '#101820'; context.fillRect(0, 0, canvas.width, canvas.height);
  if (!layout) return;
  for (const [index, node] of layout.nodes.entries()) {
    const b = node.bounds;
    context.fillStyle = node.color || (node.type === 'button' ? '#24506b' : node.type === 'panel' ? '#1e293b' : '#203044');
    context.fillRect(b.x, b.y, b.width, b.height);
    context.strokeStyle = index === selected ? '#ff8c1a' : '#60a5fa'; context.lineWidth = index === selected ? 2 : 1;
    context.strokeRect(b.x, b.y, b.width, b.height);
    context.fillStyle = '#fff'; context.font = '13px sans-serif';
    context.fillText((node.text || node.textKey || node.id).slice(0, 30), b.x + 5, b.y + Math.min(18, b.height - 3));
  }
}
function saveInspector() {
  const old = current(); if (!old) return;
  const id = $('node-id').value.trim();
  if (!idPattern.test(id) || layout.nodes.some((node, index) => index !== selected && node.id === id)) throw new Error('Widget ID must be unique lowercase letters, digits and hyphens.');
  const node = { id, type: old.type, bounds: {} };
  for (const key of ['x','y','width','height']) node.bounds[key] = Number($(key).value);
  const zIndex = $('zIndex').value.trim(); if (zIndex) node.zIndex = Number(zIndex);
  const focusOrder = $('focusOrder').value.trim(); if (focusOrder && shown(old.type, 'focusOrder')) node.focusOrder = Number(focusOrder);
  const horizontal = $('horizontal-anchor').value, vertical = $('vertical-anchor').value;
  if (horizontal !== 'left' || vertical !== 'top') node.anchors = { horizontal, vertical };
  node.visible = $('visible').checked; node.enabled = $('enabled').checked;
  const ariaLabel = $('ariaLabel').value.trim(); if (ariaLabel) node.ariaLabel = ariaLabel;
  for (const key of relevant[old.type]) {
    const input = $(key);
    if (input.type === 'checkbox') { node[key] = input.checked; continue; }
    const raw = input.value.trim(); if (!raw) continue;
    node[key] = ['min','max','step','maxLength'].includes(key) || (key === 'value' && old.type !== 'text-input') ? Number(raw) : raw;
  }
  const candidate = { ...layout, referenceSize: layout.referenceSize ?? (node.anchors ? { width: canvas.width, height: canvas.height } : undefined), nodes: layout.nodes.map((item, i) => i === selected ? node : item) };
  runtime.validateManagedUILayout(candidate);
  if (candidate.referenceSize) layout.referenceSize = candidate.referenceSize;
  layout.nodes[selected] = node;
  markDirty();
}
function newNode(type) {
  const used = new Set((layout?.nodes ?? []).map(node => node.id));
  let count = 1; while (used.has(`${type.replace(/[^a-z]/g, '')}-${count}`)) count++;
  const id = `${type.replace(/[^a-z]/g, '')}-${count}`;
  const node = { id, type, bounds: { x: 30, y: 30, width: type === 'panel' ? 260 : 150, height: type === 'panel' ? 130 : 34 } };
  if (type === 'label' || type === 'button') node.text = type === 'label' ? 'New label' : 'Button';
  if (type === 'button' || type === 'slider' || type === 'checkbox' || type === 'text-input') node.command = `${id}-changed`;
  if (type === 'progress') node.value = 0.5;
  if (type === 'panel') node.color = '#1e293b';
  return node;
}
function populateLayouts() {
  $('layouts').replaceChildren(new Option('New layout', ''));
  for (const item of project.index.resources.filter(item => item.kind === 'ui' && item.format === 'maverick-ui-v1')) $('layouts').add(new Option(item.id, item.id));
}
function download(bundle) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(bundle, null, 2) + '\n'], { type: 'application/json' }));
  const link = document.createElement('a'); link.href = url; link.download = `${layout.id}.ui-bundle.json`; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function checkDiscard() { return !dirty || window.confirm('Discard unsaved UI layout edits?'); }
$('open').onclick = async () => { try {
  if (!checkDiscard()) return;
  if (!window.showDirectoryPicker) throw new Error('Folder access requires localhost or HTTPS in a supported browser.');
  stopPreview(); project = await openUiProject(await window.showDirectoryPicker({ mode: 'read' }));
  await showIdeGates(project);
  layout = null; selected = -1; dirty = false; populateLayouts(); render(); message(`Opened ${project.index.projectId}. Choose or create a UI layout.`);
} catch (error) { if (error?.name !== 'AbortError') message(error.message, true); } };
$('layouts').onchange = async () => { try {
  if (!checkDiscard()) { $('layouts').value = layout?.id ?? ''; return; }
  stopPreview();
  if (!$('layouts').value) { layout = null; selected = -1; render(); return; }
  layout = (await readManagedUILayout(project, $('layouts').value)).layout;
  setPreviewSizeToReference();
  selected = layout.nodes.length ? 0 : -1; dirty = false; document.title = 'Maverick UI Studio'; render(); message(`Opened UI layout ${layout.id}.`);
} catch (error) { message(error.message, true); } };
$('new').onclick = () => { try {
  if (!project) throw new Error('Open a project folder first.');
  if (!checkDiscard()) return;
  const id = prompt('New UI layout ID:'); if (id === null) return;
  if (!idPattern.test(id) || project.index.resources.some(item => item.kind === 'ui' && item.id === id)) throw new Error('Choose a new lowercase UI layout ID.');
  stopPreview(); layout = createUiTemplate($('template').value, id);
  setPreviewSizeToReference();
  selected = 1; dirty = true; $('layouts').value = ''; render(); message(`New layout ${id}. Export a bundle to save it.`);
} catch (error) { message(error.message, true); } };
$('layout-id').onchange = () => { try {
  if (!layout) return;
  const id = $('layout-id').value.trim();
  if (!idPattern.test(id) || project.index.resources.some(item => item.kind === 'ui' && item.id === id)) throw new Error('Choose a new lowercase UI layout ID.');
  layout.id = id; markDirty();
} catch (error) { message(error.message, true); render(); } };
$('add').onclick = () => { if (!layout) return message('Create or open a layout first.', true); layout.nodes.push(newNode($('new-type').value)); selected = layout.nodes.length - 1; markDirty(); };
$('remove').onclick = () => { if (!current()) return; if (layout.nodes.length === 1) return message('A layout needs at least one widget.', true); layout.nodes.splice(selected, 1); selected = Math.min(selected, layout.nodes.length - 1); markDirty(); };
for (const key of fields) $(key).addEventListener('change', () => { try { saveInspector(); } catch (error) { message(error.message, true); renderInspector(); } });
for (const key of ['horizontal-anchor','vertical-anchor']) $(key).addEventListener('change', () => { try { saveInspector(); } catch (error) { message(error.message, true); renderInspector(); } });
canvas.onpointerdown = event => { if (!layout) return; const b = canvas.getBoundingClientRect(), x = (event.clientX - b.left) * canvas.width / b.width, y = (event.clientY - b.top) * canvas.height / b.height;
  selected = layout.nodes.findLastIndex(node => x >= node.bounds.x && x <= node.bounds.x + node.bounds.width && y >= node.bounds.y && y <= node.bounds.y + node.bounds.height);
  if (selected < 0) return render();
  drag = { x, y, start: structuredClone(current().bounds) }; canvas.setPointerCapture(event.pointerId); render();
};
canvas.onpointermove = event => { if (!drag || !current()) return; const b = canvas.getBoundingClientRect(), x = (event.clientX - b.left) * canvas.width / b.width, y = (event.clientY - b.top) * canvas.height / b.height;
  current().bounds.x = Math.round(drag.start.x + x - drag.x); current().bounds.y = Math.round(drag.start.y + y - drag.y); render();
};
canvas.onpointerup = () => { if (!drag) return; drag = null; markDirty(); };
$('save').onclick = async () => { try {
  if (!project || !layout) throw new Error('Open a project and UI layout first.');
  runtime.validateManagedUILayout(layout);
  const id = layout.id, bundle = createUILayoutBundle(project, layout);
  const saved = await saveIdeOrExport(project, bundle, () => download(bundle));
  if (saved) { project = await openUiProject(project.directory); layout = (await readManagedUILayout(project, id)).layout; dirty = false; document.title = 'Maverick UI Studio'; populateLayouts(); $('layouts').value = id; render(); message(`Saved ui:${id} to project.`); }
  else message(`Bundle downloaded for ui:${id}. Apply it and reopen the project.`);
} catch (error) { message(error.message, true); } };
$('preview').onclick = () => { try {
  if (!layout) throw new Error('Open or create a UI layout first.');
  runtime.validateManagedUILayout(layout);
  const previewWidth = Number($('preview-width').value), previewHeight = Number($('preview-height').value);
  if (![previewWidth, previewHeight].every(value => Number.isInteger(value) && value > 0 && value <= 4096)) throw new Error('Preview logical width and height must be integers from 1 to 4096.');
  stopPreview();
  const copy = structuredClone(layout);
  const commands = Object.fromEntries(copy.nodes.filter(node => node.command).map(node => [node.command, (value, id) => message(`Preview command ${node.command} from ${id}: ${String(value ?? 'activate')}`)]));
  class Preview extends runtime.Game {
    constructor() { super({ name: 'UiStudioPreview', viewport: { width: previewWidth, height: previewHeight, bgColor: '#101820', showFocusIndicator: false } }); this.handle = null; }
    onReady() { this.handle = runtime.mountManagedUI(this, copy, { commands, resolveText: key => `[${key}]` }); }
    onDisengaged() { this.handle?.dispose(); this.handle = null; }
    onDraw() { this.Viewport.clear(); this.UI.draw(this.Viewport); }
  }
  previewGame = new Preview(); canvas.style.display = 'none'; $('preview-root').style.display = 'block';
  $('preview-root').style.width = `${previewWidth}px`; $('preview-root').style.height = `${previewHeight}px`;
  previewGame.mount($('preview-root')); $('stop').disabled = false; $('preview').disabled = true;
  message(`Previewing ui:${copy.id} with Maverick. Commands are logged here; game rules are not run.`);
} catch (error) { stopPreview(); message(error.message, true); } };
$('stop').onclick = () => { stopPreview(); message('Preview stopped.'); };
window.addEventListener('beforeunload', event => { if (dirty) { event.preventDefault(); event.returnValue = ''; } });
render();
