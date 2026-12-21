import { assetFile as readLoadingFile, defaults, dependencies, loadingAssets, resolveBundles, loadingOperation } from './loading-project.mjs';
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
    if (indexed?.asset) {
      item.assetInfo = await inspectAssetFile(project, indexed);
      if (!item.assetInfo && ['spritesheet','font','sound'].includes(item.kind)) {
        item.fileSize = (await readLoadingFile(project, item.kind + ':' + item.id)).size;
      }
    }
  }
  kind.replaceChildren(new Option('All kinds', ''));
  for (const value of [...new Set(resources.map(item => item.kind))].sort()) kind.add(new Option(value, value));
  render(); renderLoading(); await showIdeGates(project);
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

const byId = id => document.getElementById(id);
const launchScene = byId('launch-scene'), bundleScene = byId('loading-scene'), logo = byId('loading-logo');
let draft, logoURL, logoRequest = 0;

function paintLoadingCard() {
  const card = byId('loading-card');
  for (const key of Object.keys(defaults)) draft[key] = byId('loading-' + key).value;
  card.style.backgroundColor = draft.background;
  card.style.color = draft.accent;
  byId('loading-text').textContent = draft.label;
}

async function updateLogo() {
  const request = ++logoRequest;
  if (logoURL) URL.revokeObjectURL(logoURL);
  const image = byId('loading-image'), brand = byId('loading-brand');
  image.hidden = true;
  brand.hidden = false;
  delete draft.logo;
  const upload = byId('loading-file').files[0];
  if (!logo.value && !upload) return;
  if (!upload) draft.logo = logo.value;
  try {
    const file = upload ?? await readLoadingFile(project, 'spritesheet:' + logo.value);
    if (request !== logoRequest) return;
    image.src = logoURL = URL.createObjectURL(file);
    await image.decode();
    if (request === logoRequest) { image.hidden = false; brand.hidden = true; }
  } catch (error) { if (request === logoRequest) errorStatus(error); }
}

function renderBundles() {
  const list = byId('loading-items');
  list.replaceChildren();
  const id = bundleScene.value;
  const scene = draft.scenes[id] ??= { required:[], optional:[] };
  const auto = dependencies(resources, id);
  const {fallback} = resolveBundles(project.index, resources, draft);
  let total = 0, missingSize = 0;
  for (const key of loadingAssets(project.index)) {
    const asset = resources.find(r => r.kind + ':' + r.id === key);
    const shared = draft.shared.includes(key);
    const select = document.createElement('select');
    select.setAttribute('aria-label', key);
    const choices = auto.has(key) ? { auto:'Required by scene', shared:'Shared' } :
      { auto:fallback.includes(key) ? 'Auto (shared)' : 'Unassigned', shared:'Shared', required:'Required', optional:'Optional' };
    for (const [value,label] of Object.entries(choices)) select.add(new Option(label,value));
    select.value = shared ? 'shared' : auto.has(key) ? 'auto' :
      scene.required.includes(key) ? 'required' : scene.optional.includes(key) ? 'optional' : 'auto';
    const bytes = asset?.assetInfo?.bytes ?? asset?.fileSize;
    if (auto.has(key) || fallback.includes(key) || select.value !== 'auto') {
      if (bytes == null) missingSize++;
      else total += bytes;
    }
    const row = document.createElement('div');
    row.className = 'browser-actions';
    row.append(select, key + ' / ' + (bytes == null ? 'Unknown size' : bytes.toLocaleString() + ' bytes'));
    list.append(row);
    select.onchange = () => {
      draft.shared = draft.shared.filter(k => k !== key);
      for (const entry of select.value === 'shared' ? Object.values(draft.scenes) : [scene]) {
        for (const slot of ['required','optional']) entry[slot] = entry[slot].filter(k => k !== key);
      }
      if (select.value === 'shared') draft.shared.push(key);
      else if (select.value !== 'auto') scene[select.value].push(key);
      renderBundles();
    };
  }
  byId('loading-total').textContent = total.toLocaleString() + ' bytes' + (missingSize ? ' plus ' + missingSize + ' unknown sizes' : '');
}

function renderLoading() {
  const details = byId('loading-settings');
  details.hidden = project.index.schemaVersion < 2;
  if (details.hidden) return;
  draft = structuredClone({ ...defaults, shared:[], scenes:{}, ...project.index.loading });
  Object.setPrototypeOf(draft.scenes,null);
  byId('loading-import').hidden = project.index.schemaVersion < 3;
  byId('loading-alt').value = draft.logoAlt ?? '';
  byId('loading-file').value = byId('loading-id').value = byId('loading-credit').value = '';
  for (const entry of Object.values(draft.scenes)) {
    entry.required ??= [];
    entry.optional ??= [];
  }
  const ids = project.index.resources.filter(item => item.kind === 'scene').map(item => item.id);
  for (const select of [launchScene,bundleScene]) {
    select.replaceChildren(...ids.map(id => new Option(id,id)));
    select.value = project.index.startupSceneId;
  }
  logo.replaceChildren(new Option('Maverick',''));
  for (const key of loadingAssets(project.index)) if (key.startsWith('spritesheet:')) logo.add(new Option(key.slice(12),key.slice(12)));
  logo.value = draft.logo ?? '';
  for (const key of Object.keys(defaults)) byId('loading-' + key).value = draft[key];
  paintLoadingCard();
  updateLogo();
  renderBundles();
  if (location.hash === '#loading-settings') details.open = true;
}

bundleScene.onchange = renderBundles;
logo.onchange = () => { byId('loading-file').value = ''; updateLogo(); };
byId('loading-file').onchange = () => {
  const file = byId('loading-file').files[0];
  if (file) {
    logo.value = '';
    if (!byId('loading-id').value) byId('loading-id').value = 'studio-logo';
  }
  updateLogo();
};
for (const key of Object.keys(defaults)) byId('loading-' + key).oninput = paintLoadingCard;
byId('loading-form').onsubmit = async event => {
  event.preventDefault();
  try {
    const file = byId('loading-file').files[0];
    const id = byId('loading-id').value;
    const upload = file && await createAssetImportBundle(project,'spritesheet',id,file,byId('loading-credit').value);
    const target = upload ? {...project,index:upload.index} : project;
    const {plan} = resolveBundles(target.index, resources, draft);
    if (upload) plan.logo = id;
    plan.logoAlt = byId('loading-alt').value.trim();
    const operation = loadingOperation(target,launchScene.value,plan);
    await save(upload ? {...upload,index:operation.index} : operation,'loading-settings');
  }
  catch (error) { errorStatus(error); }
};
