import { openSpriteProject, readSpriteSheet, spriteSaveBundle } from './sprite-project.mjs';
import { sliceSpriteGrid } from './sprite-grid.mjs';
import { saveIdeOrExport, showIdeGates } from './ide-service.mjs';

const $ = id => document.getElementById(id);
const canvas = $('canvas');
const ctx = canvas.getContext('2d');
const runtimePreview = $('runtime-preview');
const previewCtx = runtimePreview.getContext('2d');
const colors = { body: '#22c55e', hurt: '#38bdf8', hit: '#fb5757', trigger: '#eab308', interaction: '#c084fc' };
let project = null, sheet = null, imageFile = null, bitmap = null, clips = [];
let frameIndex = 0, regionIndex = -1, clipIndex = -1, eventIndex = -1, activeDirection = 'default', dirty = false, timer = null, previewPlayer = null, drag = null;
let removedClips = new Set();
const number = (id, fallback = 0) => Number($(id)?.value ?? fallback);
const activeFrame = () => sheet?.frames[frameIndex];
const activeRegion = () => activeFrame()?.regions[regionIndex];
function status(message, error = false) { $('status').textContent = message; $('status').style.color = error ? '#ff9b9b' : ''; }
function changed() { dirty = true; document.title = '* Maverick Sprite Studio'; draw(); }
function requireSheet() { if (!sheet || !imageFile || !bitmap) throw new Error('Import or open a PNG sheet first.'); }
function validId(id) { return /^[a-z][a-z0-9-]*$/.test(id); }
async function decode(file) {
  if (!file.name.toLowerCase().endsWith('.png') || (file.type && file.type !== 'image/png')) throw new Error('Select a PNG file.');
  try { return await createImageBitmap(file); }
  catch { throw new Error(`Cannot decode ${file.name} as PNG. Check that the file is complete.`); }
}
function stop() { if (timer) clearInterval(timer); timer = null; previewPlayer = null; $('play').textContent = 'Play clip'; }
function field(label, id, value, min = null) { return `<label>${label}<input id="${id}" type="number" step="1" ${min === null ? '' : `min="${min}"`} value="${value}"></label>`; }
function renderFields() {
  const frame = activeFrame();
  $('frame-title').textContent = frame ? `${frame.id} (${frameIndex + 1}/${sheet.frames.length})` : 'Select a frame';
  $('frames').innerHTML = sheet?.frames.map((item, i) => `<li data-index="${i}" class="${i === frameIndex ? 'active' : ''}">${item.id} · ${item.rect.width}×${item.rect.height}</li>`).join('') ?? '';
  $('frame-fields').innerHTML = frame ? `<label>Stable frame ID<input id="frame-id" value="${frame.id}"></label><div class="grid">${field('Crop X','crop-x',frame.rect.x)}${field('Crop Y','crop-y',frame.rect.y)}${field('Width','crop-w',frame.rect.width,1)}${field('Height','crop-h',frame.rect.height,1)}${field('Pivot X','pivot-x',frame.pivot.x)}${field('Pivot Y','pivot-y',frame.pivot.y)}</div>` : '';
  $('regions').innerHTML = frame?.regions.map((item, i) => `<option value="${i}">${item.id} · ${item.role}</option>`).join('') ?? '';
  $('regions').selectedIndex = regionIndex;
  const region = activeRegion();
  $('region-fields').innerHTML = region ? `<label>Region ID<input id="region-id" value="${region.id}"></label><label>Role<select id="region-role">${Object.keys(colors).map(role => `<option ${role === region.role ? 'selected' : ''}>${role}</option>`).join('')}</select></label><label><input id="region-enabled" type="checkbox" ${region.enabled !== false ? 'checked' : ''}> Enabled</label><div class="grid">${field('X','region-x',region.x)}${field('Y','region-y',region.y)}${field('Width','region-w',region.width,1)}${field('Height','region-h',region.height,1)}</div><div class="grid"><label>Contact layer override<input id="region-layer" type="number" min="0" max="4294967295" step="1" value="${region.layer ?? ''}" placeholder="Element layer"></label><label>Contact mask override<input id="region-mask" type="number" min="0" max="4294967295" step="1" value="${region.mask ?? ''}" placeholder="Element mask"></label></div>` : '';
  $('clips').innerHTML = clips.map((clip, i) => `<option value="${i}">${clip.id}</option>`).join('');
  $('clips').selectedIndex = clipIndex;
  const clip = clips[clipIndex];
  $('fps').value = clip?.fps ?? 8; $('loop').checked = clip?.loop ?? true;
  if (activeDirection !== 'default' && !clip?.directions?.[activeDirection]) activeDirection = 'default';
  $('clip-direction').innerHTML = `<option value="default">Default</option>${Object.keys(clip?.directions ?? {}).map(direction => `<option value="${direction}">${direction}</option>`).join('')}`;
  $('clip-direction').value = activeDirection;
  $('clip-frame-label').textContent = `${activeDirection === 'default' ? 'Default' : activeDirection} frame IDs in order, comma separated`;
  $('clip-frames').value = (activeDirection === 'default' ? clip?.frames : clip?.directions?.[activeDirection])?.join(',') ?? '';
  $('remove-direction').disabled = !clip || activeDirection === 'default';
  $('clip-events').innerHTML = (clip?.events ?? []).map((event, index) => `<option value="${index}">${event.id} · ${event.startFrame}–${event.endFrame}</option>`).join('');
  $('clip-events').selectedIndex = eventIndex;
  const cue = clip?.events?.[eventIndex];
  $('event-fields').innerHTML = cue ? `<label>Event ID<input id="event-id" value="${cue.id}"></label><div class="grid">${field('Start frame (0-based)','event-start',cue.startFrame,0)}${field('End frame (inclusive)','event-end',cue.endFrame,0)}</div>` : '';
  draw();
}
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawRuntimePreview();
  if (!bitmap) return;
  const zoom = number('zoom', 4);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(bitmap, 0, 0, bitmap.width * zoom, bitmap.height * zoom);
  const frame = activeFrame();
  if (!frame) return;
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#fff'; ctx.strokeRect(frame.rect.x * zoom, frame.rect.y * zoom, frame.rect.width * zoom, frame.rect.height * zoom);
  const pivotX = (frame.rect.x + frame.pivot.x) * zoom, pivotY = (frame.rect.y + frame.pivot.y) * zoom;
  ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.moveTo(pivotX - 7, pivotY); ctx.lineTo(pivotX + 7, pivotY); ctx.moveTo(pivotX, pivotY - 7); ctx.lineTo(pivotX, pivotY + 7); ctx.stroke();
  frame.regions.forEach((region, i) => {
    if (region.enabled === false) return;
    const x = (frame.rect.x + region.x) * zoom, y = (frame.rect.y + region.y) * zoom;
    ctx.strokeStyle = colors[region.role]; ctx.lineWidth = i === regionIndex ? 3 : 2;
    ctx.strokeRect(x, y, region.width * zoom, region.height * zoom);
    ctx.fillStyle = colors[region.role]; ctx.font = 'bold 12px sans-serif'; ctx.fillText(region.id, x + 3, y + 13);
  });
}
function drawRuntimePreview() {
  previewCtx.clearRect(0, 0, runtimePreview.width, runtimePreview.height);
  const frame = activeFrame();
  const info = $('runtime-preview-info');
  if (!bitmap || !frame) { info.textContent = 'Select a PNG frame to see its in-game placement.'; return; }
  const transform = window.__maverickFrameRuntime?.frameRegionToWorld;
  if (typeof transform !== 'function') { info.textContent = 'Maverick frame transform is unavailable; reopen this editor from a built project or the hosted tutorial.'; return; }
  const instanceScale = number('preview-scale');
  const scale = sheet.renderScale * instanceScale;
  if (!Number.isFinite(scale) || scale <= 0) { info.textContent = 'Preview scale must be greater than zero.'; return; }
  const flipX = $('preview-flip-x').checked, flipY = $('preview-flip-y').checked;
  const origin = { x: runtimePreview.width / 2, y: runtimePreview.height / 2 };
  const element = { Config: { name: 'preview', flipX, flipY, spriteScale: instanceScale }, getWorldPosition: () => origin };
  previewCtx.imageSmoothingEnabled = false;
  previewCtx.strokeStyle = '#64748b';
  previewCtx.beginPath(); previewCtx.moveTo(origin.x, 0); previewCtx.lineTo(origin.x, runtimePreview.height);
  previewCtx.moveTo(0, origin.y); previewCtx.lineTo(runtimePreview.width, origin.y); previewCtx.stroke();
  previewCtx.save();
  previewCtx.translate(origin.x, origin.y);
  previewCtx.scale(flipX ? -1 : 1, flipY ? -1 : 1);
  previewCtx.drawImage(bitmap, frame.rect.x, frame.rect.y, frame.rect.width, frame.rect.height,
    -frame.pivot.x * scale, -frame.pivot.y * scale, frame.rect.width * scale, frame.rect.height * scale);
  previewCtx.restore();
  for (const region of frame.regions) {
    if (region.enabled === false) continue;
    const world = transform(element, sheet, frame, region);
    previewCtx.strokeStyle = colors[region.role] ?? '#ffffff';
    previewCtx.lineWidth = 2;
    previewCtx.strokeRect(world.x, world.y, world.width, world.height);
    previewCtx.fillStyle = previewCtx.strokeStyle;
    previewCtx.font = '12px sans-serif';
    previewCtx.fillText(region.id, world.x + 2, world.y + 12);
  }
  info.textContent = `${sheet.id}/${frame.id} · total scale ${scale} · ${frame.regions.filter(region => region.enabled !== false).length} enabled regions. Outlines use Maverick's runtime frame transform.`;
}
function download(value, name) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(value, null, 2) + '\n'], { type: 'application/json' }));
  const anchor = document.createElement('a'); anchor.href = url; anchor.download = name; anchor.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
async function openSheet(id) {
  stop();
  const data = await readSpriteSheet(project, id);
  const decoded = await decode(data.imageFile);
  if (decoded.width !== data.metadata.image.width || decoded.height !== data.metadata.image.height) throw new Error(`PNG dimensions differ from ${id} metadata.`);
  bitmap?.close(); bitmap = decoded; imageFile = data.imageFile; sheet = data.metadata; clips = data.clips;
  removedClips = new Set();
  frameIndex = 0; regionIndex = -1; clipIndex = clips.length ? 0 : -1; eventIndex = -1; activeDirection = 'default';
  $('sheet-id').value = sheet.id; $('sheet-id').disabled = true; $('scale').value = sheet.renderScale;
  $('image-size').textContent = `${bitmap.width}×${bitmap.height} PNG`; dirty = false; document.title = 'Maverick Sprite Studio'; renderFields(); status(`Opened ${id}.`);
}
function populateSheets() {
  const entries = project.index.resources.filter(item => item.kind === 'spritesheet' && item.format === 'maverick-frames-v1');
  $('sheets').innerHTML = `<option value="">New sheet</option>${entries.map(item => `<option value="${item.id}">${item.id}</option>`).join('')}`;
}
function handle(error) { status(error.message ?? String(error), true); }
$('open').onclick = async () => { try { project = await openSpriteProject(await showDirectoryPicker()); await showIdeGates(project); populateSheets(); status(`Opened ${project.index.projectId}. Choose a sheet or import PNG.`); } catch (error) { handle(error); } };
$('sheets').onchange = async () => { try { if ($('sheets').value) await openSheet($('sheets').value); } catch (error) { handle(error); } };
$('import').onclick = () => $('png').click();
$('png').onchange = async event => { try {
  const file = event.target.files[0]; if (!file) return;
  const decoded = await decode(file); bitmap?.close(); bitmap = decoded; imageFile = file;
  const id = $('sheet-id').value.trim();
  if (!sheet || sheet.id !== id) { sheet = { schemaVersion: 1, id, image: { width: decoded.width, height: decoded.height }, renderScale: number('scale', 1), frames: [] }; clips = []; removedClips = new Set(); frameIndex = 0; regionIndex = -1; clipIndex = -1; eventIndex = -1; activeDirection = 'default'; }
  sheet.image = { width: decoded.width, height: decoded.height };
  $('image-size').textContent = `${decoded.width}×${decoded.height} PNG`; renderFields(); changed(); status(`Imported ${file.name}. Add a frame, then export a bundle.`);
} catch (error) { handle(error); } };
$('sheet-id').oninput = () => { if (sheet) { sheet.id = $('sheet-id').value.trim(); changed(); } };
$('scale').oninput = () => { if (sheet) { sheet.renderScale = number('scale'); changed(); } };
$('add-frame').onclick = () => { try { requireSheet(); const id = prompt('New stable frame ID (lowercase):'); if (!id) return; if (!validId(id) || sheet.frames.some(frame => frame.id === id)) throw new Error('Frame ID must be unique lowercase letters, digits, and hyphens.'); sheet.frames.push({ id, rect: { x: 0, y: 0, width: Math.min(32, bitmap.width), height: Math.min(32, bitmap.height) }, pivot: { x: 0, y: 0 }, regions: [] }); frameIndex = sheet.frames.length - 1; regionIndex = -1; renderFields(); changed(); } catch (error) { handle(error); } };
$('slice-grid').onclick = () => { try {
  requireSheet();
  const frames = sliceSpriteGrid({ width: bitmap.width, height: bitmap.height }, {
    prefix: $('grid-prefix').value.trim(), frameWidth: number('grid-width'), frameHeight: number('grid-height'),
    marginX: number('grid-margin-x'), marginY: number('grid-margin-y'), gapX: number('grid-gap-x'), gapY: number('grid-gap-y'),
  }, sheet.frames.map(frame => frame.id));
  sheet.frames.push(...frames); frameIndex = sheet.frames.length - frames.length; regionIndex = -1;
  renderFields(); changed(); status(`Added ${frames.length} grid frames. Export a bundle to save them.`);
} catch (error) { handle(error); } };
$('copy-frame').onclick = () => { try { requireSheet(); const frame = activeFrame(); if (!frame) return; const id = prompt('New frame ID:', `${frame.id}-copy`); if (!id) return; if (!validId(id) || sheet.frames.some(item => item.id === id)) throw new Error('Choose a unique lowercase frame ID.'); sheet.frames.splice(frameIndex + 1, 0, { ...structuredClone(frame), id }); frameIndex++; renderFields(); changed(); } catch (error) { handle(error); } };
$('remove-frame').onclick = () => { if (!activeFrame()) return; const id = activeFrame().id; sheet.frames.splice(frameIndex, 1); for (const clip of clips) { clip.frames = clip.frames.filter(frame => frame !== id); for (const direction of Object.keys(clip.directions ?? {})) clip.directions[direction] = clip.directions[direction].filter(frame => frame !== id); } frameIndex = Math.max(0, Math.min(frameIndex, sheet.frames.length - 1)); regionIndex = -1; renderFields(); changed(); };
$('frames').onclick = event => { const row = event.target.closest('[data-index]'); if (row) { frameIndex = Number(row.dataset.index); regionIndex = -1; renderFields(); } };
$('frame-fields').onchange = event => { const frame = activeFrame(); if (!frame) return; const id = $('frame-id').value.trim(); if (!validId(id) || sheet.frames.some(item => item !== frame && item.id === id)) return handle(new Error('Frame ID must be unique and lowercase.')); if (id !== frame.id) for (const clip of clips) { clip.frames = clip.frames.map(value => value === frame.id ? id : value); for (const direction of Object.keys(clip.directions ?? {})) clip.directions[direction] = clip.directions[direction].map(value => value === frame.id ? id : value); } frame.id = id; frame.rect = { x: number('crop-x'), y: number('crop-y'), width: number('crop-w'), height: number('crop-h') }; frame.pivot = { x: number('pivot-x'), y: number('pivot-y') }; renderFields(); changed(); };
$('add-region').onclick = () => { const frame = activeFrame(); if (!frame) return; const id = prompt('New region ID:', 'body'); if (!id) return; if (!validId(id) || frame.regions.some(region => region.id === id)) return handle(new Error('Region ID must be unique and lowercase.')); frame.regions.push({ id, role: 'body', x: 0, y: 0, width: frame.rect.width, height: frame.rect.height }); regionIndex = frame.regions.length - 1; renderFields(); changed(); };
$('copy-regions').onclick = () => { if (!activeFrame() || frameIndex === 0) return; activeFrame().regions = structuredClone(sheet.frames[frameIndex - 1].regions); regionIndex = -1; renderFields(); changed(); };
$('remove-region').onclick = () => { if (!activeRegion()) return; activeFrame().regions.splice(regionIndex, 1); regionIndex = -1; renderFields(); changed(); };
$('regions').onchange = () => { regionIndex = Number($('regions').value); renderFields(); };
$('region-fields').onchange = () => { const region = activeRegion(); if (!region) return; const id = $('region-id').value.trim(); if (!validId(id) || activeFrame().regions.some(item => item !== region && item.id === id)) return handle(new Error('Region ID must be unique and lowercase.')); Object.assign(region, { id, role: $('region-role').value, enabled: $('region-enabled').checked, x: number('region-x'), y: number('region-y'), width: number('region-w'), height: number('region-h') }); for (const [fieldId, key] of [['region-layer', 'layer'], ['region-mask', 'mask']]) { const raw = $(fieldId).value.trim(); if (!raw) delete region[key]; else { const value = Number(raw); if (!Number.isInteger(value) || value < 0 || value > 0xffffffff) return handle(new Error(`${key} must be an unsigned 32-bit integer.`)); region[key] = value; } } renderFields(); changed(); };
$('add-clip').onclick = () => { if (!sheet) return; const id = prompt('New clip ID (project-wide):'); if (!id) return; if (!validId(id) || clips.some(clip => clip.id === id)) return handle(new Error('Choose a unique lowercase clip ID.')); clips.push({ schemaVersion: 1, id, sheet: sheet.id, frames: activeFrame() ? [activeFrame().id] : [], fps: 8, loop: true }); clipIndex = clips.length - 1; renderFields(); changed(); };
$('remove-clip').onclick = () => { if (clipIndex < 0) return; const [removed] = clips.splice(clipIndex, 1); if (project?.index.resources.some(item => item.kind === 'animation' && item.id === removed.id && item.format === 'maverick-clip-v1')) removedClips.add(removed.id); clipIndex = clips.length ? 0 : -1; renderFields(); changed(); status(`Clip ${removed.id} will be deleted when its bundle is applied.`); };
$('clips').onchange = () => { clipIndex = Number($('clips').value); activeDirection = 'default'; eventIndex = -1; renderFields(); };
$('clip-direction').onchange = () => { activeDirection = $('clip-direction').value; renderFields(); };
$('add-direction').onclick = () => { const clip = clips[clipIndex]; if (!clip) return handle(new Error('Select a clip first.')); const direction = prompt('New direction ID (lowercase):', 'east'); if (!direction) return; if (!validId(direction) || direction === 'default' || clip.directions?.[direction]) return handle(new Error('Choose a unique lowercase direction ID other than default.')); clip.directions ??= {}; clip.directions[direction] = [...clip.frames]; activeDirection = direction; renderFields(); changed(); };
$('remove-direction').onclick = () => { const clip = clips[clipIndex]; if (!clip || activeDirection === 'default') return; delete clip.directions[activeDirection]; if (!Object.keys(clip.directions).length) delete clip.directions; activeDirection = 'default'; renderFields(); changed(); };
for (const id of ['fps','loop','clip-frames']) $(id).onchange = () => { const clip = clips[clipIndex]; if (!clip) return; clip.fps = number('fps'); clip.loop = $('loop').checked; const frames = $('clip-frames').value.split(',').map(value => value.trim()).filter(Boolean); if (activeDirection === 'default') clip.frames = frames; else clip.directions[activeDirection] = frames; changed(); };
$('add-event').onclick = () => { const clip = clips[clipIndex]; if (!clip) return handle(new Error('Select a clip first.')); const id = prompt('New event ID (lowercase):', 'cue'); if (!id) return; if (!validId(id) || clip.events?.some(event => event.id === id)) return handle(new Error('Choose a unique lowercase event ID.')); clip.events ??= []; clip.events.push({ id, startFrame: 0, endFrame: 0 }); eventIndex = clip.events.length - 1; renderFields(); changed(); };
$('remove-event').onclick = () => { const clip = clips[clipIndex]; if (!clip?.events?.[eventIndex]) return; clip.events.splice(eventIndex, 1); if (!clip.events.length) delete clip.events; eventIndex = -1; renderFields(); changed(); };
$('clip-events').onchange = () => { eventIndex = Number($('clip-events').value); renderFields(); };
$('event-fields').onchange = () => { const clip = clips[clipIndex], cue = clip?.events?.[eventIndex]; if (!cue) return; const id = $('event-id').value.trim(), startFrame = number('event-start'), endFrame = number('event-end'); if (!validId(id) || clip.events.some(event => event !== cue && event.id === id) || !Number.isInteger(startFrame) || !Number.isInteger(endFrame) || startFrame < 0 || endFrame < startFrame) return handle(new Error('Event ID and inclusive frame window must be valid.')); Object.assign(cue, { id, startFrame, endFrame }); renderFields(); changed(); };
$('zoom').oninput = draw;
for (const id of ['preview-flip-x', 'preview-flip-y', 'preview-scale']) $(id).oninput = drawRuntimePreview;
$('step').onclick = () => { if (!sheet?.frames.length) return; frameIndex = (frameIndex + 1) % sheet.frames.length; regionIndex = -1; renderFields(); };
$('play').onclick = () => { if (timer) return stop(); const clip = clips[clipIndex]; if (!clip) return handle(new Error('Select a clip to preview.')); try { const Player = window.__maverickFrameRuntime?.AnimationPlayer; if (!Player) throw new Error('Maverick animation player is unavailable.'); previewPlayer = new Player(); previewPlayer.addClip(clip); previewPlayer.onEvent = (_id, cue) => status(`Event ${cue.id} began at frame ${cue.startFrame}.`); previewPlayer.play(clip.id, true, activeDirection); const sync = () => { const next = sheet.frames.findIndex(frame => frame.id === previewPlayer.CurrentFrame); if (next >= 0) { frameIndex = next; regionIndex = -1; renderFields(); } if (!previewPlayer.IsPlaying) stop(); }; sync(); timer = setInterval(() => { previewPlayer?.update(1 / 60); if (previewPlayer) sync(); }, 1000 / 60); $('play').textContent = 'Stop'; } catch (error) { stop(); handle(error); } };
canvas.onpointerdown = event => { const frame = activeFrame(); if (!frame) return; const box = canvas.getBoundingClientRect(), zoom = number('zoom'); const x = (event.clientX - box.left) * canvas.width / box.width / zoom, y = (event.clientY - box.top) * canvas.height / box.height / zoom; const region = frame.regions.findLastIndex(item => x >= frame.rect.x + item.x && x <= frame.rect.x + item.x + item.width && y >= frame.rect.y + item.y && y <= frame.rect.y + item.y + item.height); if (region >= 0) { regionIndex = region; renderFields(); } drag = { x, y, region: region >= 0 ? activeRegion() : null, start: structuredClone(region >= 0 ? activeRegion() : frame.rect) }; canvas.setPointerCapture(event.pointerId); };
canvas.onpointermove = event => { if (!drag) return; const box = canvas.getBoundingClientRect(), zoom = number('zoom'); const x = (event.clientX - box.left) * canvas.width / box.width / zoom, y = (event.clientY - box.top) * canvas.height / box.height / zoom; const target = drag.region ?? activeFrame()?.rect; if (!target) return; target.x = Math.round(drag.start.x + x - drag.x); target.y = Math.round(drag.start.y + y - drag.y); draw(); };
canvas.onpointerup = () => { if (!drag) return; drag = null; renderFields(); changed(); };
$('save').onclick = async () => { try { if (!project) throw new Error('Open a project folder first.'); requireSheet(); if (!validId(sheet.id)) throw new Error('Enter a valid lowercase sheet ID.'); if (sheet.frames.some(frame => frame.rect.x < 0 || frame.rect.y < 0 || frame.rect.width <= 0 || frame.rect.height <= 0 || frame.rect.x + frame.rect.width > bitmap.width || frame.rect.y + frame.rect.height > bitmap.height)) throw new Error('Frame crop must stay within the PNG.'); const id = sheet.id; const bundle = await spriteSaveBundle(project, sheet, imageFile, clips, [...removedClips]); const saved = await saveIdeOrExport(project, bundle, () => download(bundle, `${id}.sprite-bundle.json`)); if (saved) { project = await openSpriteProject(project.directory); await openSheet(id); populateSheets(); $('sheets').value = id; status(`Saved ${id} to project.`); } else status('Bundle downloaded. Apply it from the game folder, then reopen this project.'); } catch (error) { handle(error); } };
window.addEventListener('beforeunload', event => { if (dirty) { event.preventDefault(); event.returnValue = ''; } });
if (window.__MAVERICK_HOSTED_PROJECT_ID__) status(`Hosted editor for ${window.__MAVERICK_HOSTED_PROJECT_ID__}. Open its folder to author sprites.`);
