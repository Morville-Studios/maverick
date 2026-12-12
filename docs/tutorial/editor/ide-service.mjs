const base = '/__maverick/ide';
function fail(message) { throw new Error(message); }
async function responseJson(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) fail(data.error ?? `IDE service returned HTTP ${response.status}.`);
  return data;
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
  for (const kind of ['check', 'typecheck', 'test', 'build']) {
    const button = document.createElement('button');
    button.type = 'button'; button.textContent = kind === 'typecheck' ? 'Typecheck' : kind[0].toUpperCase() + kind.slice(1);
    button.onclick = async () => {
      for (const control of host.querySelectorAll('button')) control.disabled = true;
      output.textContent = `Running ${kind}…`;
      try { const result = await runIdeCheck(project, kind); output.textContent = result.output || `${kind} passed.`; }
      catch (error) { output.textContent = error.message ?? String(error); }
      finally { for (const control of host.querySelectorAll('button')) control.disabled = false; }
    };
    host.append(button);
  }
}
