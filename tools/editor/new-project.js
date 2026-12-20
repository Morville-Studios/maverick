import { renderWizardProject, writeWizardProject } from './project-wizard-files.mjs';
import { openManagedProject } from './managed-project.mjs';

const $ = id => document.getElementById(id);
let idEdited = false;
$('renderer').addEventListener('change', () => {
  $('kit').hidden = $('renderer').value !== 'three';
  $('kit').style.display = $('kit').hidden ? 'none' : 'block';
});
function status(message, error = false) { $('status').textContent = message; $('status').classList.toggle('error', error); }
function slug(value) { return value.toLowerCase().trim().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '').replace(/^[^a-z]+/, 'game-'); }
$('project-id').addEventListener('input', () => { idEdited = true; });
$('project-name').addEventListener('input', () => { if (!idEdited) $('project-id').value = slug($('project-name').value); });
$('create').addEventListener('click', async () => {
  $('create').disabled = true;
  try {
    const options = { projectName: $('project-name').value.trim(), projectId: $('project-id').value.trim(), width: Number($('width').value), height: Number($('height').value), template: $('template').value, renderer: $('renderer').value, inputPreset: $('input-preset').value, startupScene: $('startup-scene').value, basePath: $('base-path').value.trim() };
    const response = await fetch('./new-project-template.json', { cache: 'no-store' });
    if (!response.ok) throw new Error(`Project template could not load (${response.status}).`);
    const rendered = renderWizardProject(await response.json(), options);
    if (options.renderer === 'three') {
      for (const name of ['maverick-0.8.0.tgz', 'maverick-render3d-0.1.0-alpha.6.tgz']) {
        const archive = Array.from($('archives').files).find(file => file.name === name);
        if (!archive) throw new Error('Select the native kit archive ' + name);
        rendered.files.push({ path: 'vendor/' + name, bytes: new Uint8Array(await archive.arrayBuffer()) });
      }
    }
    if (!window.showDirectoryPicker) throw new Error('Local folder creation needs a supported browser on localhost or HTTPS. Use create-maverick from a terminal for the same project files.');
    const directory = await window.showDirectoryPicker({ mode: 'readwrite' });
    if (directory.name !== options.projectName) throw new Error(`Choose or create an empty folder named “${options.projectName}” so its path matches the project name.`);
    status(`Creating ${options.projectId} in the empty folder “${directory.name}”…`);
    await writeWizardProject(directory, rendered);
    const reopened = await openManagedProject(directory);
    if (reopened.index.projectId !== options.projectId) throw new Error('Created project did not reopen with the requested ID.');
    $('next').hidden = false;
    $('folder-name').textContent = directory.name;
    status(`Created and reopened ${options.projectId}. Open a terminal in “${directory.name}” and run the commands below.`);
  } catch (error) {
    if (error?.name !== 'AbortError') status(error.message.includes('create-maverick') ? error.message : `${error.message} If folder access is unavailable, run create-maverick from a terminal.`, true);
  } finally { $('create').disabled = false; }
});
