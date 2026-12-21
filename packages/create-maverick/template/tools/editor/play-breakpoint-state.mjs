/** Shares one scene hook breakpoint between Code Studio and hosted Play. */
export function openBreakpointState(projectId, onChange) {
  const key = `maverick:breakpoint:${projectId}`;
  const channel = typeof BroadcastChannel === 'function' ? new BroadcastChannel(key) : null;
  let value = '';
  try { value = localStorage.getItem(key) ?? ''; } catch { /* In-memory state remains usable. */ }
  const valid = id => typeof id === 'string' && (id === '' || /^[a-z][a-z0-9-]*(?::draw)?$/.test(id));
  if (!valid(value)) value = '';
  if (channel) channel.onmessage = event => { if (valid(event.data)) { value = event.data; onChange(value); } };
  return { get value() { return value; }, set(next) {
    if (!valid(next)) throw new Error('Invalid scene breakpoint ID.');
    value = next; try { localStorage.setItem(key, value); } catch { /* The channel still delivers live changes. */ }
    channel?.postMessage(value); onChange(value);
  }, close() { channel?.close(); } };
}
