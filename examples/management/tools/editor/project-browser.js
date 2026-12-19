import { openManagedProject } from './managed-project.mjs';
import { inspectProjectResources } from './project-browser.mjs';
import { createAssetImportBundle, createAssetPathMoveBundle, inspectAssetFile } from './asset-project.mjs';
import { saveIdeOrExport, showIdeGates, showIdeError } from './ide-service.mjs';

const status = document.getElementById('status');
const list = document.getElementById('resources');
const search = document.getElementById('search');
const kind = document.getElementById('kind');
let resources = [];
let project = null;
const form = document.getElementById('import-asset');
const assetKind = document.getElementById('asset-kind');
const assetFile = document.getElementById('asset-file');
function download(bundle, name) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(bundle, null, 2) + '\n'], { type: 'application/json' }));
  const link = document.createElement('a'); link.href = url; link.download = name; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
function errorStatus(error) { status.classList.add('error'); showIdeError(status, error); }
async function refresh() {
  project = await openManagedProject(project.directory);
  resources = await inspectProjectResources(project);
  for (const item of resources) {
    const indexed = project.index.resources.find(value => value.kind === item.kind && value.id === item.id);
    if (indexed?.asset) item.assetInfo = await inspectAssetFile(project, indexed);
  }
  kind.replaceChildren(new Option('All kinds', ''));
  for (const value of [...new Set(resources.map(item => item.kind))].sort()) kind.add(new Option(value, value));
  render(); await showIdeGates(project);
}
async function save(bundle, label) {
  const saved = await saveIdeOrExport(project, bundle, () => download(bundle, `${label}.asset-bundle.json`));
  if (saved) { await refresh(); status.classList.remove('error'); status.textContent = `Saved ${label} to project.`; }
  else { status.classList.remove('error'); status.textContent = 'Checked bundle downloaded. Apply it from the project terminal, then reopen the folder.'; }
}

function render() {
  list.replaceChildren();
  const query = search.value.trim().toLowerCase();
  const shown = resources.filter(item => (!kind.value || item.kind === kind.value) &&
    (!query || [item.kind, item.id, ...item.paths].some(value => value.toLowerCase().includes(query))));
  for (const item of shown) {
    const card = document.createElement('section'); card.className = 'resource';
    const title = document.createElement('h2'); title.textContent = `${item.kind}:${item.id}`; card.append(title);
    const paths = document.createElement('p'); paths.textContent = 'Source: ' + (item.paths.join(' · ') || 'No indexed file'); card.append(paths);
    const uses = document.createElement('p'); uses.textContent = 'Used by managed data: ' + (item.usedBy.join(', ') || 'No known data references'); card.append(uses);
    if (item.assetInfo) {
      const info = document.createElement('p'); info.textContent = `${item.assetInfo.format} · ${item.assetInfo.facts} · ${item.assetInfo.bytes} bytes`; card.append(info);
      const source = document.createElement('p'); source.textContent = `Original file: ${item.provenance?.originalName ?? 'Unknown'} · License/source: ${item.provenance?.licenseNote || 'Not recorded'}`; card.append(source);
      const move = document.createElement('button'); move.type = 'button'; move.textContent = 'Move / rename file';
      move.onclick = async () => {
        const root = { spritesheet: 'spritesheets', sound: 'audio', font: 'fonts' }[item.kind];
        const current = item.paths.find(path => path.startsWith(`src/content/${root}/`) && /\.(png|wav|ttf)$/.test(path));
        const destination = prompt(`New path inside src/content/${root}/`, current?.slice(`src/content/${root}/`.length));
        if (destination === null) return;
        try { await save(await createAssetPathMoveBundle(project, item.kind, item.id, destination), `${item.kind}-${item.id}-move`); }
        catch (error) { errorStatus(error); }
      };
      card.append(move);
    }
    const warning = document.createElement('p'); warning.textContent = 'Code references: unknown'; card.append(warning);
    list.append(card);
  }
  if (!shown.length && resources.length) {
    const empty = document.createElement('p'); empty.textContent = 'No resources match this filter.'; list.append(empty);
  }
}

assetKind.addEventListener('change', () => { assetFile.accept = { spritesheet: '.png,image/png', sound: '.wav,audio/wav', font: '.ttf,font/ttf' }[assetKind.value]; assetFile.value = ''; });
form.addEventListener('submit', async event => {
  event.preventDefault();
  try { if (!project) throw new Error('Open a project first.'); await save(await createAssetImportBundle(project, assetKind.value, document.getElementById('asset-id').value, assetFile.files[0], document.getElementById('asset-license').value), `${assetKind.value}-${document.getElementById('asset-id').value}`); form.reset(); assetKind.dispatchEvent(new Event('change')); }
  catch (error) { errorStatus(error); }
});
document.getElementById('open-folder').addEventListener('click', async () => {
  try {
    if (!window.showDirectoryPicker) throw new Error('Folder access requires a supported browser on localhost or HTTPS.');
    const directory = await window.showDirectoryPicker({ mode: 'read' });
    project = await openManagedProject(directory);
    await refresh();
    search.value = new URL(location.href).searchParams.get('path') ?? ''; search.disabled = false; kind.disabled = false;
    form.hidden = project.index.schemaVersion < 3;
    status.classList.remove('error');
    status.textContent = `${project.index.projectId} · schema v${project.index.schemaVersion} · ${resources.length} resources.`;
    render();
  } catch (error) {
    if (error?.name === 'AbortError') return;
    status.classList.add('error'); status.textContent = error.message;
  }
});
search.addEventListener('input', render);
kind.addEventListener('change', render);
