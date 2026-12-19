import { openFontProject, readManagedFont, createFontSaveBundle, checkTrueType } from './font-project.mjs';
import { saveIdeOrExport, showIdeGates } from './ide-service.mjs';

const $ = id => document.getElementById(id), canvas = $('canvas'), ctx = canvas.getContext('2d');
let project = null, style = null, file = null, dirty = false, face = null, blobUrl = null, previewGeneration = 0;
function status(message, error = false) { $('status').textContent = message; $('status').style.color = error ? '#ff9999' : ''; }
function handle(error) { if (error?.name !== 'AbortError') status(error.message ?? String(error), true); }
function changed() { dirty = true; document.title = '* Maverick Font Studio'; draw(); }
function releasePreview() { if (face) document.fonts.delete(face); face = null; if (blobUrl) URL.revokeObjectURL(blobUrl); blobUrl = null; }
function draw() { ctx.fillStyle = '#101e30'; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.fillStyle = $('color').value; ctx.font = `${$('style').value} ${$('weight').value} ${$('size').value}px ${face ? face.family : 'sans-serif'}`; ctx.textBaseline = 'top'; ctx.fillText($('sample').value, 24, 64, canvas.width - 48); ctx.fillStyle = '#a9b9ce'; ctx.font = '14px sans-serif'; ctx.fillText(face ? 'Imported font preview' : 'Browser fallback preview', 24, 24); }
async function setFile(next) {
  const generation = ++previewGeneration;
  releasePreview(); file = next; $('asset-path').textContent = file?.name ?? 'No font selected.'; draw();
  if (!file) return;
  if (typeof FontFace !== 'function' || !document.fonts) throw new Error('Font preview needs the browser FontFace API.');
  blobUrl = URL.createObjectURL(file);
  const nextFace = new FontFace(`maverick-preview-${Date.now()}`, `url("${blobUrl}")`, { weight: $('weight').value, style: $('style').value });
  try { await nextFace.load(); if (generation !== previewGeneration) return; document.fonts.add(nextFace); face = nextFace; draw(); }
  catch (error) { if (generation === previewGeneration) { releasePreview(); draw(); throw new Error(`Browser could not load this font: ${error.message}`); } }
}
function sync() { $('font-id').value = style?.id ?? ''; $('size').value = Number.parseInt(style?.size ?? '24px', 10); $('color').value = style?.color ?? '#ffffff'; $('weight').value = style?.weight ?? 'normal'; $('style').value = style?.style ?? 'normal'; draw(); }
function readFields() { if (!style) throw new Error('Create or select a font first.'); return { schemaVersion: 1, id: $('font-id').value.trim(), size: `${$('size').value}px`, color: $('color').value, weight: $('weight').value, style: $('style').value }; }
function list() { $('fonts').replaceChildren(...project.index.resources.filter(item => item.kind === 'font' && item.format === 'maverick-font-v1').map(item => new Option(item.id, item.id))); }
function download(bundle, name) { const url = URL.createObjectURL(new Blob([JSON.stringify(bundle, null, 2) + '\n'], { type: 'application/json' })); const link = document.createElement('a'); link.href = url; link.download = name; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
async function select(id) { if (dirty && !confirm('Discard unsaved font edits?')) { $('fonts').value = style?.id ?? ''; return; } const opened = await readManagedFont(project, id); style = opened.style; dirty = false; document.title = 'Maverick Font Studio'; sync(); await setFile(opened.fontFile); $('asset-path').textContent = opened.assetPath; status(`Opened ${id}. Apply a bundle to save edits.`); }
$('open').onclick = async () => { try { if (dirty && !confirm('Discard unsaved font edits?')) return; if (!window.showDirectoryPicker) throw new Error('Folder access needs localhost or HTTPS in a supported browser.'); project = await openFontProject(await window.showDirectoryPicker({ mode: 'read' })); await showIdeGates(project); style = null; await setFile(null); dirty = false; document.title = 'Maverick Font Studio'; sync(); list(); status(`Opened ${project.index.projectId}. Select or create a font.`); } catch (error) { handle(error); } };
$('fonts').onchange = async () => { try { await select($('fonts').value); } catch (error) { handle(error); } };
$('new').onclick = async () => { try { if (!project) throw new Error('Open a project first.'); if (dirty && !confirm('Discard unsaved font edits?')) return; style = { schemaVersion: 1, id: '', size: '24px', color: '#ffffff', weight: 'normal', style: 'normal' }; await setFile(null); sync(); changed(); status('Enter a stable ID and choose a TrueType file.'); } catch (error) { handle(error); } };
$('ttf').onchange = async () => { try { const next = $('ttf').files?.[0]; if (!next) return; checkTrueType(await next.arrayBuffer()); await setFile(next); changed(); status(`Loaded ${next.name}; the browser rendered its preview.`); } catch (error) { handle(error); } };
for (const id of ['font-id','size','color','weight','style']) $(id).onchange = async () => { if (!style) return; style = readFields(); changed(); if (file && (id === 'weight' || id === 'style')) try { await setFile(file); } catch (error) { handle(error); } };
$('sample').oninput = draw;
$('save').onclick = async () => { try { if (!project) throw new Error('Open a project first.'); if (!face) throw new Error('The browser must load the font successfully before export.'); style = readFields(); const id = style.id; const bundle = await createFontSaveBundle(project, style, file); const saved = await saveIdeOrExport(project, bundle, () => download(bundle, `${id}.font-bundle.json`)); if (saved) { project = await openFontProject(project.directory); dirty = false; list(); $('fonts').value = id; await select(id); status(`Saved ${id} to project.`); } else status('Font bundle downloaded. Apply it from the game folder, then reopen.'); } catch (error) { handle(error); } };
window.addEventListener('beforeunload', event => { ++previewGeneration; releasePreview(); if (dirty) { event.preventDefault(); event.returnValue = ''; } });
draw();
