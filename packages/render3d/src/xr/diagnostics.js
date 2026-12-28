// Observe the advertised interfaces without enabling extensions, requesting
// permissions or changing the headset's resolution, rate or foveation.
export function inspectSession(session,gl,layer){
  const extensions=gl.getSupportedExtensions?.()
  return {
    multiviewAdvertised:extensions?.includes('OVR_multiview2')??null,
    projectionLayerAPI:typeof globalThis.XRWebGLBinding?.prototype?.createProjectionLayer==='function',
    layersGranted:session.enabledFeatures?Array.from(session.enabledFeatures).includes('layers'):null,
    frameRatesHz:session.supportedFrameRates?Array.from(session.supportedFrameRates):null,
    canRequestRate:typeof session.updateTargetFrameRate==='function',
    fixedFoveation:Number.isFinite(layer.fixedFoveation)?layer.fixedFoveation:null,
    layerAntialias:layer.antialias??null
  }
}

export function hasStereoPair(eyes){
  return eyes.length===2&&((eyes[0].eye==='left'&&eyes[1].eye==='right')||
    (eyes[0].eye==='right'&&eyes[1].eye==='left'))
}
