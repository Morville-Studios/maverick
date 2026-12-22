import descriptor from './physics.schema.json' with {type:'json'}
import binding from './binding.schema.json' with {type:'json'}
import reference from './reference.schema.json' with {type:'json'}

export class PhysicsError extends Error {
  constructor(context, field, reason) {
    const {assetId, profile, shapeId} = context
    super([assetId, profile, shapeId, field].join(' / ') + ' — ' + reason)
    this.name = 'PhysicsError'
    Object.assign(this, {assetId, profile, shapeId, field})
  }
}

const object = value => value !== null && typeof value === 'object' && !Array.isArray(value)
const vector = a => Math.abs(Math.hypot(...a)-1) < 1e-5
const frozen = value => {
  if (value && typeof value === 'object') {
    for (const child of Object.values(value)) frozen(child)
    Object.freeze(value)
  }
  return value
}

/** Immutable JSON Schemas for asset authoring and inspection. */
export const physicsSchemas = frozen({descriptor, binding, reference})

// Closed subset used by the bundled schemas only. No external references.
// Return a fresh snapshot so a caller cannot mutate a validated binding.
function read(schema, value, field, context, root = schema) {
  const fail = message => { throw new PhysicsError(context, field, message) }
  if (schema.$ref) return read(root.$defs[schema.$ref.slice(8)], value, field, context, root)
  if (schema.oneOf) {
    // Every union has a disjoint tag or primitive type.
    const variant = schema.oneOf.find(option => {
      if (option.$ref) return typeof value === 'string'
      if (option.type === 'null') return value === null
      const tag = option.properties.dimension ? 'dimension' : 'kind'
      return object(value) && option.properties[tag].enum.includes(value[tag])
    })
    if (!variant) fail('Unsupported variant')
    return read(variant, value, field, context, root)
  }
  if (schema.enum) {
    if (!schema.enum.includes(value)) fail('Expected one of ' + schema.enum.join(', '))
    return value
  }
  switch (schema.type) {
    case 'object': {
      if (!object(value) || ![null,Object.prototype].includes(Object.getPrototypeOf(value))) fail('Expected a JSON object')
      const copy = {}
      for (const key of schema.required) {
        if (!Object.prototype.propertyIsEnumerable.call(value, key)) throw new PhysicsError(context, field+'.'+key, 'Missing field')
      }
      for (const key of Object.keys(value)) {
        const path = field+'.'+key
        if (!Object.hasOwn(schema.properties,key)) throw new PhysicsError(context,path,'Unknown field')
        copy[key] = read(schema.properties[key],value[key],path,context,root)
      }
      return copy
    }
    case 'array': {
      if (!Array.isArray(value) || value.length < schema.minItems || value.length > schema.maxItems) fail('Invalid array length')
      const copy = []
      for (let i=0; i<value.length; i++) {
        const item = value[i]
        let child = context
        if (object(item)) {
          if (field === 'physics.shapes') child = {...context,shapeId:identity(item.id)}
          if (field === 'physics.tracks') child = {...context,shapeId:identity(item.shapeId)}
          if (field === 'physics.profiles') child = {...context,profile:identity(item.id)}
        }
        copy.push(read(schema.items,item,field+'['+i+']',child,root))
      }
      if (schema.uniqueItems && new Set(copy).size !== copy.length) fail('Duplicate entry')
      return copy
    }
    case 'integer':
    case 'number':
      if (!Number.isFinite(value) || (schema.type === 'integer' && !Number.isInteger(value))
          || value < schema.minimum || value > schema.maximum || value <= schema.exclusiveMinimum) fail('Number outside range')
      break
    case 'string':
      if (typeof value !== 'string' || value.length > schema.maxLength || !new RegExp(schema.pattern).test(value)) fail('Invalid string')
      break
    case 'null':
      if (value !== null) fail('Expected null')
      break
    default: fail('Unknown schema rule')
  }
  return value
}

function identity(value) {
  return typeof value === 'string' ? value : '-'
}

/** Validate a descriptor against actual package metadata and the selected host. */
export function validatePhysics(input, host, requested) {
  return select(input, host, requested, false).snapshot
}

/** Explicitly follow authored fallback links for a missing tier or capability.
 * Structural errors, unknown profiles and absent alternatives still fail closed. */
export function resolvePhysicsProfile(input, host, requested) {
  return select(input, host, requested, true)
}

function select(input, host, requested, fallback) {
  const context = {assetId:identity(host?.assetId),profile:identity(requested ?? input?.defaultProfile),shapeId:'-'}
  const h = read(binding,host,'binding',context)
  const d = read(descriptor,input,'physics',context)
  const check = (ok,field,reason) => { if (!ok) throw new PhysicsError(context,field,reason) }
  function index(entries,field) {
    const map = new Map()
    for (const entry of entries) {
      check(!map.has(entry.id),field,'Duplicate ID '+entry.id)
      map.set(entry.id,entry)
    }
    return map
  }
  for (const key of ['assetId','bindingId','dimension']) check(h[key]===d[key],key,'Binding mismatch')
  const planar = d.dimension==='2d'
  const anchors = index(h.anchors,'anchors')
  const clips = index(h.clips,'clips')
  const groups = index(h.groups,'groups')
  const shapes = index(d.shapes,'shapes')
  const joints = index(d.constraints,'constraints')
  const channels = index(d.channels,'channels')
  const profiles = index(d.profiles,'profiles')
  check(new Set(h.groups.map(g=>g.bit)).size===groups.size,'groups','Collision bits must be distinct')
  for (const anchor of h.anchors) {
    const kinds = planar ? ['pivot','bone','element'] : ['root','bone','socket']
    check(kinds.includes(anchor.kind),'anchors.'+anchor.id,'Invalid anchor for dimension')
  }
  function pose(item,field) {
    if (!planar) check(vector(item.rotation),field+'.rotation','Expected unit quaternion')
    const g = item.geometry
    if (g.kind==='capsule') {
      check(vector(g.axis),field+'.geometry.axis','Expected unit vector')
      check(g.height>=2*g.radius,field+'.geometry.height','Capsule height includes both caps')
    }
  }
  const masks = []
  for (const shape of d.shapes) {
    context.shapeId = shape.id
    const path = 'shapes.'+shape.id
    pose(shape,path)
    check(anchors.has(shape.anchor),path+'.anchor','Unknown anchor')
    if (shape.role==='hurtbox') check(shape.region,path+'.region','Region required')
    if (planar && (shape.material.massKg || shape.role==='physical' || shape.role==='ragdoll')) {
      check(d.pixelsPerMetre,'pixelsPerMetre','Physical units require a conversion')
    }
    for (const id of shape.excludes??[]) check(shapes.has(id) && id!==shape.id,path+'.excludes','Invalid exclusion')
    const bit = id => {
      check(groups.has(id),path+'.group','Unknown group '+id)
      return 2**groups.get(id).bit
    }
    masks.push({id:shape.id,group:bit(shape.group),accepts:shape.accepts.reduce((mask,id)=>mask+bit(id),0)})
  }
  context.shapeId = '-'
  if (planar && joints.size) check(d.pixelsPerMetre,'pixelsPerMetre','Physical joints require a conversion')
  for (const joint of d.constraints) {
    const path = 'constraints.'+joint.id
    check(joint.a!==joint.b && shapes.has(joint.a) && shapes.has(joint.b),path,'Expected two different existing bodies')
    check(joint.limitsRad[0]<=joint.limitsRad[1],path+'.limitsRad','Inverted limits')
    if (!planar) check(vector(joint.axisA) && vector(joint.axisB),path,'Expected unit axes')
  }
  for (const channel of d.channels) {
    for (const id of channel.shapes) check(shapes.has(id),'channels.'+channel.id,'Unknown shape '+id)
  }
  const tracks = new Set()
  for (const track of d.tracks) {
    context.shapeId = track.shapeId
    const clip = clips.get(track.clipId)
    const path = 'tracks.'+track.clipId+'.'+track.shapeId
    const key = JSON.stringify([track.clipId,track.shapeId])
    check(!tracks.has(key),path,'Duplicate clip and shape track')
    tracks.add(key)
    check(clip && shapes.has(track.shapeId),path,'Missing clip or shape')
    for (const field of ['numerator','denominator']) {
      check(track.timebase[field]===clip.timebase[field],path+'.timebase','Clip sample rate mismatch')
    }
    let next = 0
    for (const {start,end} of track.enabled) {
      check(start>=next && start<end && end<=clip.frames,path+'.enabled','Invalid half-open frame range')
      next=end
    }
    next=0
    for (const sample of track.keys) {
      check(sample.frame>=next && sample.frame<clip.frames,path+'.keys','Invalid frame order or range')
      pose(sample,path+'.keys.'+sample.frame)
      next=sample.frame+1
    }
    index(track.markers,path+'.markers')
    for (const marker of track.markers) check(marker.frame<clip.frames,path+'.markers','Marker outside clip')
  }
  context.shapeId = '-'
  check(profiles.has(d.defaultProfile),'defaultProfile','Unknown default profile')
  for (const profile of d.profiles) {
    context.profile = profile.id
    const active = new Set(profile.shapes)
    for (const id of active) {
      context.shapeId=id
      check(shapes.has(id),'profiles.shapes','Unknown shape')
    }
    context.shapeId='-'
    for (const id of profile.constraints) {
      const joint = joints.get(id)
      check(joint && active.has(joint.a) && active.has(joint.b),'profiles.constraints','Missing joint or inactive body')
    }
    const modes = index(profile.channels,'profiles.channels')
    check(modes.size===channels.size,'profiles.channels','Specify authority for each channel')
    const owners = new Set()
    for (const [id,channel] of channels) {
      const mode = modes.get(id)
      check(mode,'profiles.channels','Missing channel '+id)
      if (mode.authority==='inactive') continue
      for (const shape of channel.shapes) {
        context.shapeId=shape
        check(active.has(shape) && !owners.has(shape),'profiles.channels','Inactive shape or conflicting authority')
        owners.add(shape)
      }
      context.shapeId='-'
    }
    const seen = new Set([profile.id])
    let target = profile.fallback
    while (target!==null) {
      check(profiles.has(target) && !seen.has(target),'profiles.fallback','Invalid or circular fallback')
      seen.add(target)
      target=profiles.get(target).fallback
    }
  }
  context.profile=identity(requested??d.defaultProfile)
  const initial = context.profile
  const fallbacks = []
  for (;;) {
    const selected = profiles.get(context.profile)
    check(selected,'profile','Unknown requested profile')
    const missing = selected.requires.find(id=>!h.features.includes(id))
    const incompatible = !selected.tiers.includes(h.tier)
    if (!incompatible && missing===undefined)
      return frozen({requested:initial,fallbacks,snapshot:{descriptor:d,profile:selected,masks}})
    const field = incompatible ? 'tiers' : 'requires'
    const reason = incompatible ? 'Unsupported detail tier' : 'Missing capability '+missing
    check(fallback && selected.fallback!==null,field,reason)
    fallbacks.push({id:selected.id,field,reason})
    context.profile = selected.fallback
  }
}

/** The caller resolves an already checked relative path from a trusted package.
 * No implicit fetches, path joins, activation or fallback selection. */
export async function openPhysics(manifest, host, readBytes, requested) {
  const context = {assetId:identity(host?.assetId),profile:identity(requested),shapeId:'-'}
  if (!object(manifest)) throw new PhysicsError(context,'manifest','Expected package metadata')
  if (!Object.hasOwn(manifest,'physics')) return null
  const ref = read(reference,manifest.physics,'manifest.physics',context)
  const pinned = read(binding,host,'binding',context)
  const raw = await readBytes(ref.path)
  if (!(raw instanceof Uint8Array)) throw new PhysicsError(context,'physics','Expected bytes')
  const bytes = new Uint8Array(raw)
  const digest = await crypto.subtle.digest('SHA-256',bytes)
  const hex = Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')
  if (hex!==ref.sha256) throw new PhysicsError(context,'physics.sha256','Content hash mismatch')
  let value
  try { value = JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)) }
  catch { throw new PhysicsError(context,'physics','Invalid UTF-8 JSON') }
  return validatePhysics(value,pinned,requested)
}
