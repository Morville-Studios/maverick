export async function check() {
  const {acquireDevice} = await import('/dist/gpu-device.js')
  const {device,adapter} = await acquireDevice([])
  try {
    return {browser:navigator.userAgent, secure:isSecureContext, vendor:adapter.info.vendor,
      architecture:adapter.info.architecture, features:[...adapter.features],
      storageBytes:device.limits.maxStorageBufferBindingSize}
  } finally { device.destroy() }
}
