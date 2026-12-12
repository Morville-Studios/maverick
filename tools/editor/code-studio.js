import { openCodeProject, readCodeSource, createCodeSaveBundle, createSystemScriptBundle } from './code-project.mjs';
import { saveIdeOrExport, showIdeGates } from './ide-service.mjs';

const $ = id => document.getElementById(id);
let project = null, selected = '', dirty = false;
function status(message, error = false) { $('status').textContent = message; $('status').classList.toggle('error', error); }
function setDirty() { dirty = true; document.title = '* Maverick Code Studio'; }
function download(bundle) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(bundle, null, 2) + '\n'], { type: 'application/json' }));
  const link = document.createElement('a'); link.href = url; link.download = `${selected.split('/').at(-1)}.code-bundle.json`; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function discardAllowed() { return !dirty || window.confirm('Discard unsaved TypeScript edits?'); }
async function selectSource(relative) {
  const { source } = await readCodeSource(project, relative);
  selected = relative; $('source').value = source; $('source').disabled = false; $('export').disabled = false;
  $('path').textContent = relative; dirty = false; document.title = 'Maverick Code Studio';
  status(`Opened ${relative}. Save a checked bundle after editing.`);
}
$('open').onclick = async () => { try {
  if (!discardAllowed()) return;
  if (!window.showDirectoryPicker) throw new Error('Folder access requires localhost or HTTPS in a supported browser.');
  const directory = await window.showDirectoryPicker({ mode: 'read' });
  project = await openCodeProject(directory); selected = ''; dirty = false;
  await showIdeGates(project);
  $('new-system').disabled = false;
  $('diagnostics').disabled = false; $('diagnostic-list').replaceChildren();
  $('files').replaceChildren();
  for (const relative of project.codePaths) $('files').add(new Option(relative, relative));
  $('source').value = ''; $('source').disabled = true; $('export').disabled = true;
  $('path').textContent = 'No file selected.';
  status(`Opened ${project.index.projectId}: ${project.codePaths.length} authored TypeScript files.`);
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
  if (!discardAllowed()) { $('files').value = selected; return; }
  await selectSource($('files').value);
} catch (error) { status(error.message, true); } };
$('source').oninput = () => { if (selected) setDirty(); };
$('export').onclick = async () => { try {
  if (!selected) throw new Error('Select an authored TypeScript file first.');
  const bundle = createCodeSaveBundle(project, selected, $('source').value);
  const saved = await saveIdeOrExport(project, bundle, () => download(bundle));
  if (saved) { const path = selected; project = await openCodeProject(project.directory); await selectSource(path); status(`Saved ${path} to project.`); }
  else status(`Downloaded checked save bundle for ${selected}. Apply it and reopen the project.`);
} catch (error) { status(error.message, true); } };
window.addEventListener('beforeunload', event => { if (dirty) { event.preventDefault(); event.returnValue = ''; } });
