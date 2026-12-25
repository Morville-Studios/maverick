/** Internal negotiation shared by graphics and compute. No Three.js or DOM side effects. */
export async function acquireDevice(required: readonly GPUFeatureName[], signal?: AbortSignal,
  secure = globalThis.isSecureContext, gpu = globalThis.navigator?.gpu) {
  signal?.throwIfAborted()
  if (!secure) throw Error('WebGPU requires a secure context')
  if (!gpu) throw Error('WebGPU unavailable')
  const adapter = await gpu.requestAdapter()
  signal?.throwIfAborted()
  if (!adapter) throw Error('No WebGPU adapter')
  const missing = required.filter(name => !adapter.features.has(name))
  if (missing.length) throw Error('Missing WebGPU features: ' + missing.join(', '))
  const device = await adapter.requestDevice({ requiredFeatures: [...new Set(required)] })
  if (signal?.aborted) {
    device.destroy()
    signal.throwIfAborted()
  }
  return { device, adapter }
}
