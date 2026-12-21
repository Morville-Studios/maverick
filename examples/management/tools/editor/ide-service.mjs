const base = '/__maverick/ide';
function fail(message) { throw new Error(message); }
async function responseJson(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) { const error = new Error(data.error ?? `IDE service returned HTTP ${response.status}.`); error.diagnostics = data.diagnostics ?? []; throw error; }
  return data;
}
/** Renders service diagnostics as source/resource links without inserting HTML. */
export function showIdeError(output, error) {
  output.replaceChildren(document.createTextNode(error.message ?? String(error)));
  for (const entry of error.diagnostics ?? []) {
    if (typeof entry.path !== 'string' || !entry.path.startsWith('src/')) continue;
    const link = document.createElement('a');
    const code = /\.tsx?$/.test(entry.path);
    link.href = `${code ? './code-studio.html' : './project-browser.html'}?path=${encodeURIComponent(entry.path)}${code && Number.isSafeInteger(entry.line) && entry.line > 0 ? `&line=${entry.line}` : ''}`;
    link.textContent = `\nOpen ${entry.path}${entry.line ? `:${entry.line}` : ''} (${entry.resourceId})`;
    output.append(link);
  }
}

/** Returns false for older projects that still use operation-bundle export. */
export async function detectIdeService(project) {
  try {
    const response = await fetch(`${base}/status`, { cache: 'no-store' });
    if (!response.ok || !/^application\/json/i.test(response.headers.get('content-type') ?? '')) return false;
    const data = await response.json();
    if (!data.available) return false;
    if (data.projectId !== project.index.projectId) fail(`The development server is running ${data.projectId}, but the opened folder is ${project.index.projectId}.`);
    if (data.revision !== project.revision) fail('The opened project index differs from the local development server. Reopen the project folder before saving.');
    return true;
  } catch (error) {
    if (error.message?.startsWith('The development server') || error.message?.startsWith('The opened project index')) throw error;
    return false;
  }
}
async function post(kind, value) {
  const response = await fetch(`${base}/${kind}`, { method: 'POST', credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', 'X-Maverick-Ide': '1' }, body: JSON.stringify(value) });
  return responseJson(response);
}
export async function applyIdeBundle(project, bundle) {
  if (!await detectIdeService(project)) fail('This project has no local IDE save service. Export the checked bundle and apply it from the project terminal.');
  if (bundle.index?.projectId !== project.index.projectId) fail('The operation belongs to a different project.');
  return post('apply', bundle);
}
/** Save through the matching local project server, retaining bundle export for older projects. */
export async function saveIdeOrExport(project, bundle, exportBundle) {
  if (!await detectIdeService(project)) { exportBundle(); return false; }
  await applyIdeBundle(project, bundle);
  return true;
}
export async function runIdeCheck(project, kind) {
  if (!await detectIdeService(project)) fail('This project has no local IDE check service. Run the project commands from its terminal.');
  return post('check', { kind });
}
/** Resolves a cursor position through this project's TypeScript service without exposing file contents. */
export async function resolveIdeDefinition(project, path, source, position) {
  if (!await detectIdeService(project)) fail('Go to Definition requires this project\'s local development server.');
  return post('definition', { projectId: project.index.projectId, path, source, position });
}
/** Prepares a checked scene input-to-visual-signal hook in memory for Code Studio review. */
export async function wireIdeInputSignal(project, path, source, behaviorId, signalId, inputAction) {
  if (!await detectIdeService(project)) fail('Input wiring requires this project\'s local development server.');
  return post('wire-input', { projectId: project.index.projectId, path, source, behaviorId, signalId, inputAction });
}
/** Recovers an interrupted checked transaction in the matching local project. */
export async function runIdeRecover(project) {
  const status = await responseJson(await fetch(`${base}/status`, { cache: 'no-store' }));
  if (!status.available || status.projectId !== project.index.projectId) fail('The local IDE service is not running this project.');
  return post('recover', { kind: 'project' });
}
/** Builds the checked project and downloads only its web dist as a ZIP. */
export async function downloadIdeWebExport(project) {
  if (!await detectIdeService(project)) fail('This project has no local IDE export service. Build and copy dist from its terminal.');
  const response = await fetch(`${base}/export`, { method: 'POST', credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', 'X-Maverick-Ide': '1' }, body: JSON.stringify({ kind: 'web' }) });
  if (!response.ok) { const data = await response.json().catch(() => ({})); const error = new Error(data.error ?? `Web export failed (HTTP ${response.status}).`); error.diagnostics = data.diagnostics ?? []; throw error; }
  const url = URL.createObjectURL(await response.blob());
  const link = document.createElement('a'); link.href = url; link.download = `${project.index.projectId}-web.zip`;
  document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
/** Mounts the same project checks beside any studio's save control. */
export async function showIdeGates(project) {
  let host = document.getElementById('ide-gates');
  if (!host) { host = document.createElement('div'); host.id = 'ide-gates'; document.querySelector('header')?.append(host); }
  host.replaceChildren();
  if (!await detectIdeService(project)) return;
  host.style.display = 'inline-flex'; host.style.gap = '0.35rem'; host.style.flexWrap = 'wrap';
  const output = document.getElementById('ide-gate-output') ?? document.createElement('pre');
  output.id = 'ide-gate-output'; output.setAttribute('aria-live', 'polite');
  output.style.whiteSpace = 'pre-wrap'; output.style.maxHeight = '14rem'; output.style.overflow = 'auto';
  if (!output.isConnected) (document.querySelector('main') ?? document.body).append(output);
  for (const kind of ['check', 'typecheck', 'test', 'build', 'export', 'recover']) {
    const button = document.createElement('button');
    button.type = 'button'; button.textContent = kind === 'typecheck' ? 'Typecheck' : kind === 'export' ? 'Export web ZIP' : kind[0].toUpperCase() + kind.slice(1);
    button.onclick = async () => {
      for (const control of host.querySelectorAll('button')) control.disabled = true;
      output.textContent = `Running ${kind}…`;
      try {
        if (kind === 'export') { await downloadIdeWebExport(project); output.textContent = 'Checked web build exported as a ZIP.'; }
        else if (kind === 'recover') { const result = await runIdeRecover(project); output.textContent = `${result.output}\nReopen the project folder to refresh the editor.`; }
        else { const result = await runIdeCheck(project, kind); output.textContent = result.output || `${kind} passed.`; }
      }
      catch (error) { showIdeError(output, error); }
      finally { for (const control of host.querySelectorAll('button')) control.disabled = false; }
    };
    host.append(button);
  }
}

export async function setIdeBreakpoint(project, request) {
  if (!await detectIdeService(project)) fail('Run npm run dev in your game folder and open Code Studio on that server.');
  return post('breakpoint', { ...request, projectId: project.index.projectId });
}
