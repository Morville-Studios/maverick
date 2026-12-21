const manifestPath = 'tools/editor/new-project-template.json';
const markerPath = '.maverick-init-in-progress.json';
const idPattern = /^[a-z][a-z0-9-]*$/;
const encoder = new TextEncoder();

function fail(message) { throw new Error(message); }
function json(value) { return JSON.stringify(value, null, 2) + '\n'; }
function requireReplacement(source, from, to, label) {
  if (!source.includes(from)) fail(`Project template is stale: ${label} is missing.`);
  return source.replaceAll(from, to);
}
function decodeBase64(value) {
  const binary = atob(value);
  return Uint8Array.from(binary, character => character.charCodeAt(0));
}
function safeRelative(relative) {
  return typeof relative === 'string' && relative && !relative.includes('\\') &&
    relative.split('/').every(part => part && part !== '.' && part !== '..' && !/[:\0]/.test(part));
}

/** Render the generated CLI scaffold for browser folder creation. */
export function renderWizardProject(manifest, options) {
  const { projectName, projectId, width, height, template = 'starter', renderer = 'canvas2d', inputPreset = 'keyboard', startupScene = 'starter', basePath = './' } = options ?? {};
  if (!idPattern.test(projectName) || !idPattern.test(projectId)) fail('Project name and ID must start with a lowercase letter and contain only lowercase letters, digits or hyphens.');
  if (![width, height].every(value => Number.isSafeInteger(value) && value >= 64 && value <= 4096)) fail('Logical width and height must be whole pixels from 64 to 4096.');
  if (manifest?.schemaVersion !== 1 || manifest.baseName !== 'wizard-template' || manifest.baseId !== 'wizard-template' || !Array.isArray(manifest.files) || !Array.isArray(manifest.directories)) fail('Unsupported project wizard template.');
  if (!['starter', 'blank', 'platformer', 'top-down', 'isometric', 'visual-game'].includes(template)) fail('Unsupported project starter template.');
  if (!['starter', 'title'].includes(startupScene)) fail('Unsupported startup scene.');
  if (!['canvas2d', 'webgl2', 'three'].includes(renderer)) fail('Unsupported renderer.');
  if (!['keyboard', 'keyboard-gamepad'].includes(inputPreset)) fail('Unsupported input preset.');
  if (!/^(?:\.\/|\/(?:[a-zA-Z0-9._~-]+\/)*)$/.test(basePath) ||
      basePath.startsWith('/') && basePath.split('/').some(part => part === '.' || part === '..')) fail('Build base path must be ./, /, or an absolute URL path ending in /.');
  const entries = new Map(manifest.files.map(entry => [entry.path, entry]));
  if (entries.size !== manifest.files.length) fail('Duplicate wizard template path.');
  if (template !== 'starter' || startupScene !== 'starter') {
    const variant = manifest.variants?.[`${template}:${startupScene}`];
    if (!variant || !Array.isArray(variant.writes) || !Array.isArray(variant.deletes)) fail(`Missing wizard variant ${template}:${startupScene}.`);
    for (const relative of variant.deletes) {
      if (!safeRelative(relative) || !entries.delete(relative)) fail(`Invalid wizard preset deletion: ${String(relative)}`);
    }
    for (const entry of variant.writes) {
      if (!safeRelative(entry?.path) || entries.has(entry.path) && variant.deletes.includes(entry.path)) fail(`Invalid wizard preset write: ${String(entry?.path)}`);
      entries.set(entry.path, entry);
    }
  }
  const paths = new Set();
  const files = Array.from(entries.values()).map(entry => {
    const relative = entry?.path;
    if (!safeRelative(relative) || paths.has(relative.toLowerCase())) fail(`Invalid or duplicate wizard file path: ${String(relative)}`);
    paths.add(relative.toLowerCase());
    if (typeof entry.base64 === 'string') return { path: relative, bytes: decodeBase64(entry.base64) };
    if (typeof entry.text !== 'string') fail(`Missing wizard file contents: ${relative}`);
    let content = entry.text;
    if (relative === 'maverick.project.json') {
      const data = JSON.parse(content); data.projectId = projectId; content = json(data);
    } else if (relative === 'package.json') {
      const data = JSON.parse(content); data.name = projectName;
      if (renderer === 'three') data.devDependencies['@morvillestudios/maverick-render3d'] = '0.1.0-alpha.10';
      data.scripts.build = requireReplacement(data.scripts.build, 'vite build --base=./', `vite build --base=${basePath}`, relative);
      content = json(data);
    } else if (relative === 'src/generated/registerProject.ts' && template === 'visual-game') {
      content = requireReplacement(content, JSON.stringify(manifest.baseId), JSON.stringify(projectId), relative);
    } else if (relative === 'src/game/MyGame.ts') {
      if (renderer === 'three') content = "import { createNative2D } from '@morvillestudios/maverick-render3d';\n" + content;
      content = requireReplacement(content, 'width: 640, height: 360', `width: ${width}, height: ${height}${renderer === 'three' ? ", renderer: 'external', native2D: createNative2D" : renderer === 'webgl2' ? ", renderer: 'webgl2'" : ''}`, relative);
    } else if (relative === 'src/game/InputPreset.ts' && inputPreset !== 'keyboard') {
      content = requireReplacement(content, "= 'keyboard';", `= '${inputPreset}';`, relative);
    } else if (relative === 'src/content/maps/ground.map.json') {
      const data = JSON.parse(content);
      data.origin = { x: Math.floor(width / 2), y: Math.max(44, Math.floor(height / 2) - 80) };
      content = json(data);
    } else if (relative === 'tools/editor/index.html') {
      content = requireReplacement(content, JSON.stringify(manifest.baseId), JSON.stringify(projectId), relative);
      if (renderer === 'three') content = requireReplacement(content, '<!-- room-studio -->', '<a href="./room-studio.html">Room Studio</a>', relative);
    } else if (relative === 'index.html') {
      content = requireReplacement(content, `<title>${manifest.baseName} — Maverick</title>`, `<title>${projectName} — Maverick</title>`, relative);
    } else if (relative === 'README.md') {
      content = requireReplacement(content, `# ${manifest.baseName}\n`, `# ${projectName}\n`, relative);
    }
    return { path: relative, bytes: encoder.encode(content) };
  });
  if (paths.has(manifestPath) || paths.has(markerPath)) fail('Wizard manifest contains a reserved file path.');
  files.push({ path: manifestPath, bytes: encoder.encode(json(manifest)) });
  for (const directory of manifest.directories) {
    if (!safeRelative(directory)) fail(`Invalid wizard directory: ${String(directory)}`);
  }
  return { files, directories: manifest.directories, projectId, projectName, template, renderer, inputPreset, startupScene, basePath };
}

async function parentHandle(root, relative, create, createdDirectories) {
  const parts = relative.split('/');
  let current = root, prefix = '';
  for (const part of parts.slice(0, -1)) {
    prefix = prefix ? `${prefix}/${part}` : part;
    current = await current.getDirectoryHandle(part, { create });
    if (create && !createdDirectories.includes(prefix)) createdDirectories.push(prefix);
  }
  return { parent: current, name: parts.at(-1) };
}

/** Initializes only an empty user-granted folder and removes created files on ordinary failures. */
export async function writeWizardProject(directory, rendered) {
  if (!directory || typeof directory.entries !== 'function') fail('Choose a writable local folder in a supported browser.');
  for await (const [name] of directory.entries()) fail(`Folder is not empty (${name}); choose an empty folder. An interrupted Maverick creation is marked by ${markerPath}.`);
  const createdDirectories = [], createdFiles = [];
  const write = async (relative, bytes) => {
    const { parent, name } = await parentHandle(directory, relative, true, createdDirectories);
    const file = await parent.getFileHandle(name, { create: true });
    createdFiles.push(relative);
    const writable = await file.createWritable();
    try { await writable.write(bytes); await writable.close(); }
    catch (error) { try { await writable.abort?.(); } catch { /* Rollback reports removal failure if the file stays locked. */ } throw error; }
  };
  try {
    await write(markerPath, encoder.encode(json({ schemaVersion: 1, projectId: rendered.projectId, files: rendered.files.map(item => item.path) })));
    for (const file of rendered.files) await write(file.path, file.bytes);
    for (const relative of rendered.directories) await parentHandle(directory, `${relative}/.empty`, true, createdDirectories);
    await directory.removeEntry(markerPath);
  } catch (error) {
    const failures = [];
    for (const relative of createdFiles.reverse()) {
      try { const { parent, name } = await parentHandle(directory, relative, false, []); await parent.removeEntry(name); }
      catch (cleanupError) { failures.push(`${relative}: ${cleanupError.message}`); }
    }
    for (const relative of createdDirectories.reverse()) {
      try { const { parent, name } = await parentHandle(directory, relative, false, []); await parent.removeEntry(name); }
      catch { /* A nonempty directory remains visible after a failed rollback. */ }
    }
    fail(`Project creation failed: ${error.message}${failures.length ? `; rollback incomplete: ${failures.join(', ')}` : ''}`);
  }
}
