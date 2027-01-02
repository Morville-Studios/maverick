import {validateViews, type Panel, type Settings} from '../cinematic/views.js'

const faces = ['right', 'left', 'up', 'down', 'front'] as const
export type StereoFace3D = typeof faces[number]
export type StereoPanel3D = Panel & {eye: 'L' | 'R', face: StereoFace3D}
export interface StereoRig3D {
  position: Panel['position']
  /** Radians from -Z toward +X, Y up. */
  yaw: number
  /** Distance between optical centers in world units. Zero is a monoscopic control. */
  separation: number
  /** Default vr180. Parallel gives a single rectilinear view per eye. */
  projection?: 'vr180' | 'parallel'
  /** Vertical radians for parallel only. */
  fov?: number
  /** Optional square edge length in pixels for half-pixel overscan.
   * The outermost pixel centers then lie on shared cube rays. */
  overlapSize?: number
  panel?: Pick<Panel, 'settings'|'look'|'lights'|'lightMode'|'flags'|'environment'|'lut'|'surfaces'|'seed'|'transparent'>
  /** Reject face-local lens/effect settings unless removal was requested explicitly. */
  fallback?: 'reject' | 'omit'
}

const faceLocal = [
  'grain','vignette','distortion','bloom','halation','contacts','outline','volume',
  'aperture','indirect','postShader','breathing','focalLength','shift','rise','roll',
  'atmosphere','cascades','focusGuide'
] as const satisfies readonly (keyof Settings)[]

/** Full-frame panels in eye-major order. Apply one panel at a time on the same camera bank. */
export function stereoViews3D(rig: StereoRig3D) {
  const {position, yaw, separation, projection = 'vr180', overlapSize, panel = {}} = rig
  if (!Array.isArray(position) || position.length !== 3 ||
      ![...position, yaw, separation].every(Number.isFinite) || separation < 0 ||
      !['parallel','vr180'].includes(projection) ||
      (rig.fallback !== undefined && !['reject','omit'].includes(rig.fallback))) {
    throw new RangeError('Invalid stereo rig')
  }
  const cube = projection === 'vr180'
  if ((cube && rig.fov !== undefined) ||
      (overlapSize !== undefined && (!cube || !Number.isSafeInteger(overlapSize) || overlapSize < 2))) {
    throw new RangeError('Invalid stereo projection')
  }
  const settings = {...panel.settings}
  const omitted: string[] = []
  let look = panel.look ?? settings.look
  if (cube) {
    for (const key of faceLocal) {
      if (settings[key] !== undefined && settings[key] !== false && settings[key] !== 0) {
        omitted.push(key)
        delete settings[key]
      }
    }
    if (look === 'cel' || look === 'anime') {
      omitted.push(look)
      look = 'realistic'
      delete settings.look
    }
    if (omitted.length && rig.fallback !== 'omit') {
      throw new Error('Incompatible VR180 effects: ' + omitted.join(', '))
    }
  }
  const fov = overlapSize ? 2 * Math.atan(overlapSize / (overlapSize - 1)) : rig.fov ?? Math.PI / 2
  const panels: StereoPanel3D[] = []
  const {lights, lightMode, flags, environment, lut, surfaces, seed, transparent} = panel
  const [cx, y, cz] = position
  for (const eye of ['L','R'] as const) {
    const offset = (eye === 'L' ? -0.5 : 0.5) * separation
    const x = cx + Math.cos(yaw) * offset, z = cz + Math.sin(yaw) * offset
    for (const face of faces) {
      if (!cube && face !== 'front') continue
      const angle = yaw + (face === 'right' ? Math.PI / 2 : face === 'left' ? -Math.PI / 2 : 0)
      const elevation = face === 'up' ? 1 : face === 'down' ? -1 : 0
      // A Y-up lookAt needs a nonzero horizontal component at each pole.
      const horizontal = elevation ? 1e-6 : 1
      panels.push({
        eye, face, id: eye + '/' + face, rect: [0,0,1,1], position: [x,y,z], fov,
        target: [x + Math.sin(angle)*horizontal, y + elevation, z - Math.cos(angle)*horizontal],
        settings: panel.settings && settings, look, lights, lightMode, flags, environment, lut, surfaces, seed, transparent
      })
    }
  }
  validateViews(panels)
  return {panels, omitted}
}
