import {createGraphicsSession3D} from '@morvillestudios/maverick/production'
import {board, stages} from './puzzle.js'
import {scene} from './scene.js'

const get = id => document.getElementById(id)
const host = get('sea'), choice = get('choice')
const label = {webgl2:'WebGL2', webgpu:'WebGPU', auto:'Auto'}
let stage = 0, session, busy = false, hint = false
const moves = []
const lifetime = new AbortController()

function draw() {
  if (!session || busy) return
  const {dark, par, hint:number} = board(stage, moves)
  const {clientWidth:w, clientHeight:h} = host
  if (!w || !h) return
  session.resize(w, h, Math.min(devicePixelRatio, 2))
  session.render(scene(stage, dark, w / h))
  get('stage').textContent = (stage+1) + ' / ' + stages.length + ' · ' + stages[stage]
  const unit = moves.length === 1 ? 'move' : 'moves'
  get('score').textContent = (9-dark.size) + '/9 lit · ' + moves.length + ' ' + unit + ' · par ' + par
  get('message').textContent = !dark.size ? (stage === stages.length-1 ? 'All islands safe!' : 'Channel clear!') :
    hint ? 'Try signal ' + number : 'Dark signals · ' + [...dark].sort().join(' ')
  get('undo').disabled = !moves.length
  get('restart').disabled = !moves.length
  get('hint').disabled = !dark.size
  get('next').hidden = !!dark.size
  get('next').textContent = stage === stages.length-1 ? 'Play again' : 'Next island'
  get('save').disabled = false
}

function describe(reason) {
  if (session) {
    const {requested, actual} = session.info
    choice.value = requested
    get('backend').textContent = label[requested] + ' → ' + label[actual]
  } else get('backend').textContent = 'Graphics unavailable'
  get('reason').textContent = reason || ''
}

async function open(backend) {
  if (busy) return
  busy = true
  choice.disabled = get('retry').disabled = true
  get('backend').textContent = 'Preparing view…'
  try {
    if (!session) session = await createGraphicsSession3D(host, {backend}, lifetime.signal)
    else if (backend) await session.switchBackend(backend, lifetime.signal)
    else await session.recover(lifetime.signal)
    if (backend) host.focus({preventScroll:true})
    describe(session.info.reason)
  } catch (error) {
    describe(error.message + ' Choose WebGL2 or Auto.')
    if (!session) get('message').textContent = 'Waiting for graphics'
  } finally {
    busy = false
    choice.disabled = get('retry').disabled = false
    draw()
  }
}

function press(number) {
  if (!session || busy || !board(stage, moves).dark.size) return
  moves.push(number)
  hint = false
  draw()
}

choice.onchange = () => open(choice.value)
get('retry').onclick = () => open(session ? undefined : choice.value)
host.onclick = event => {
  if (!session || busy) return
  const rect = session.canvas.getBoundingClientRect()
  const hit = session.view.pickScreen((event.clientX-rect.left)/rect.width, (event.clientY-rect.top)/rect.height)
  if (hit) press(Number(hit.node.slice('signal-'.length)))
}
window.addEventListener('keydown', event => {
  if (!event.repeat && !event.altKey && !event.metaKey && !event.ctrlKey &&
    event.target !== choice && /^[1-9]$/.test(event.key)) press(Number(event.key))
})
get('undo').onclick = () => { moves.pop(); hint = false; draw() }
get('hint').onclick = () => { hint = true; draw() }
function reset() { moves.length = 0; hint = false; draw() }
get('restart').onclick = reset
get('next').onclick = () => { stage = (stage+1) % stages.length; reset() }
get('save').onclick = () => {
  if (busy) return
  draw()
  const image = session.capture()
  const link = document.createElement('a')
  link.download = 'beacon-' + (stage+1) + '.png'
  const snapshot = document.createElement('canvas')
  snapshot.width = image.width
  snapshot.height = image.height
  snapshot.getContext('2d').putImageData(image,0,0)
  snapshot.toBlob(blob => {
    if (!blob) return
    link.href = URL.createObjectURL(blob)
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 10000)
  })
}
const observer = new ResizeObserver(draw)
observer.observe(host)
window.addEventListener('pagehide', event => {
  if (event.persisted) return
  lifetime.abort()
  observer.disconnect()
  session?.dispose()
})
open()
