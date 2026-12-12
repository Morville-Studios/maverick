import { openObjectProject, readObjectFootprint, createObjectFootprintBundle } from './object-project.mjs';
import { saveIdeOrExport, showIdeGates } from './ide-service.mjs';

const $ = id => document.getElementById(id);
const base = $('footprint'), preview = $('preview');
const SIZE = 64, CENTER = 3;
let project = null, data = null, mode = 'solid', dirty = false;
function status(message, error = false) { $('status').textContent = message; $('status').style.color = error ? '#ff9999' : ''; }
function fail(error) { if (error?.name !== 'AbortError') status(error.message ?? String(error), true); }
function drawGrid(canvas, cells) {
  const ctx = canvas.getContext('2d'); ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#0b1625'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (let row = -CENTER; row <= CENTER; row++) for (let col = -CENTER; col <= CENTER; col++) {
    const x = (col + CENTER) * SIZE, y = (row + CENTER) * SIZE;
    const cell = cells.find(item => item.dx === col && item.dy === row);
    if (cell) {
      ctx.fillStyle = cell.solid && cell.interaction ? '#a855f7' : cell.solid ? '#ef4444' : cell.interaction ? '#38bdf8' : '#64748b';
      ctx.fillRect(x + 3, y + 3, SIZE - 6, SIZE - 6);
    }
    ctx.strokeStyle = col === 0 && row === 0 ? '#facc15' : '#334155';
    ctx.lineWidth = col === 0 && row === 0 ? 3 : 1; ctx.strokeRect(x + 1, y + 1, SIZE - 2, SIZE - 2);
    ctx.fillStyle = '#e2e8f0'; ctx.font = '12px sans-serif'; ctx.fillText(`${col},${row}`, x + 6, y + 16);
  }
}
function rotatedCells() {
  const turns = Number($('quarter-turn').value);
  return data.footprint.map(cell => { let { dx, dy } = cell; for (let i = 0; i < turns; i++) [dx, dy] = [-dy, dx]; return { ...cell, dx, dy }; });
}
function draw() {
  if (!data) return;
  drawGrid(base, data.footprint); drawGrid(preview, rotatedCells());
  $('visual-height').value = data.visualHeight ?? 0;
  $('data-preview').textContent = JSON.stringify(data, null, 2);
}
function changed() { dirty = true; document.title = '* Maverick Object Studio'; draw(); }
function download(bundle) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(bundle, null, 2) + '\n'], { type: 'application/json' }));
  const link = document.createElement('a'); link.href = url; link.download = `${data.id}.object-bundle.json`; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
async function selectObject(id) {
  if (dirty && !confirm('Discard unsaved footprint edits?')) return;
  const item = project.index.resources.find(resource => resource.kind === 'object' && resource.id === id);
  if (!item) throw new Error(`Unknown indexed object: ${id}`);
  data = item.format === 'maverick-object-v1' ? await readObjectFootprint(project, id)
    : { schemaVersion: 1, id, visualHeight: 0, footprint: [{ dx: 0, dy: 0, solid: true, interaction: false }] };
  dirty = false; document.title = 'Maverick Object Studio'; draw();
  status(`${id} opened. Export a checked bundle to save changes.`);
}
$('open').onclick = async () => { try {
  project = await openObjectProject(await showDirectoryPicker({ mode: 'read' }));
  await showIdeGates(project);
  if (project.index.schemaVersion < 5) throw new Error('Object Studio needs project schema v5. Preview and apply an upgrade first.');
  $('objects').replaceChildren();
  for (const item of project.index.resources.filter(resource => resource.kind === 'object')) $('objects').add(new Option(item.id, item.id));
  if ($('objects').options.length) { $('objects').selectedIndex = 0; await selectObject($('objects').value); }
} catch (error) { fail(error); } };
$('objects').onchange = async () => { try { await selectObject($('objects').value); } catch (error) { fail(error); } };
for (const id of ['solid', 'interaction', 'both', 'cutout', 'clear']) $(id).onclick = () => {
  mode = id; for (const key of ['solid', 'interaction', 'both', 'cutout', 'clear']) $(key).classList.toggle('active', key === id);
};
base.onpointerdown = event => { if (!data) return;
  const rect = base.getBoundingClientRect();
  const dx = Math.floor((event.clientX - rect.left) * base.width / rect.width / SIZE) - CENTER;
  const dy = Math.floor((event.clientY - rect.top) * base.height / rect.height / SIZE) - CENTER;
  if (dx < -CENTER || dx > CENTER || dy < -CENTER || dy > CENTER) return;
  if (dx === 0 && dy === 0 && mode === 'clear') return status('The anchor cell (0,0) must remain in the footprint.', true);
  data.footprint = data.footprint.filter(cell => cell.dx !== dx || cell.dy !== dy);
  if (mode !== 'clear') data.footprint.push({ dx, dy,
    solid: mode === 'solid' || mode === 'both', interaction: mode === 'interaction' || mode === 'both' });
  data.footprint.sort((a, b) => a.dy - b.dy || a.dx - b.dx); changed();
};
$('quarter-turn').onchange = draw;
$('visual-height').onchange = () => { if (!data) return; const value = Number($('visual-height').value);
  if (!Number.isFinite(value) || value < 0) return status('Visual height must be a nonnegative number.', true);
  data.visualHeight = value; changed(); };
$('save').onclick = async () => { try { if (!project || !data) throw new Error('Open an indexed object first.');
  const id = data.id, bundle = createObjectFootprintBundle(project, id, data);
  const saved = await saveIdeOrExport(project, bundle, () => download(bundle));
  if (saved) { project = await openObjectProject(project.directory); dirty = false; await selectObject(id); status(`Saved ${id} to project.`); }
  else status('Footprint bundle downloaded. Apply it in the game folder, then reopen.');
} catch (error) { fail(error); } };
window.addEventListener('beforeunload', event => { if (dirty) { event.preventDefault(); event.returnValue = ''; } });
