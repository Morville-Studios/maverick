// Narrow adapter for Three 0.180.0 WebGLRenderer's non-immersive path.
// The bundler substitutes this module only for builds that exclude XR.
export class WebXRManager {
  enabled = false
  isPresenting = false
  addEventListener() {}
  removeEventListener() {}
  setAnimationLoop() {}
  getEnvironmentBlendMode() { return 'opaque' }
  dispose() {}
}
