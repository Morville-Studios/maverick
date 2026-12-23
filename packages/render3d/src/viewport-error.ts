export class ViewportError extends Error {
  constructor(readonly code: 'surface-busy' | 'webgl2-unavailable' | 'disposed', options?: ErrorOptions) {
    super('Maverick 3D: ' + code, options)
    this.name = 'ViewportError'
  }
}
