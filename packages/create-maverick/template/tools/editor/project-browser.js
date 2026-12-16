import { openManagedProject } from './managed-project.mjs';
import { inspectProjectResources } from './project-browser.mjs';

const status = document.getElementById('status');
const list = document.getElementById('resources');
const search = document.getElementById('search');
const kind = document.getElementById('kind');
let resources = [];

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
    list.append(card);
  }
  if (!shown.length && resources.length) {
    const empty = document.createElement('p'); empty.textContent = 'No resources match this filter.'; list.append(empty);
  }
}

document.getElementById('open-folder').addEventListener('click', async () => {
  try {
    if (!window.showDirectoryPicker) throw new Error('Folder access requires a supported browser on localhost or HTTPS.');
    const directory = await window.showDirectoryPicker({ mode: 'read' });
    const project = await openManagedProject(directory);
    const next = await inspectProjectResources(project);
    resources = next;
    kind.replaceChildren(new Option('All kinds', ''));
    for (const value of [...new Set(resources.map(item => item.kind))].sort()) kind.add(new Option(value, value));
    search.value = new URL(location.href).searchParams.get('path') ?? ''; search.disabled = false; kind.disabled = false;
    status.classList.remove('error');
    status.textContent = `${project.index.projectId} · schema v${project.index.schemaVersion} · ${resources.length} resources. Read only; validate changes with check:project.`;
    render();
  } catch (error) {
    if (error?.name === 'AbortError') return;
    status.classList.add('error'); status.textContent = error.message;
  }
});
search.addEventListener('input', render);
kind.addEventListener('change', render);
