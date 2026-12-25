import { Game, TileMap } from '../maverick.esm.js'
import { loadArt } from './art.js'

const chart = [
  1, 1, 4, 1, 1, 1, 1,
  1, 3, 1, 3, 1, 3, 1,
  1, 1, 1, 3, 4, 1, 6,
  1, 3, 1, 3, 1, 3, 1,
  1, 1, 1, 1, 4, 1, 1
]
const sea = TileMap.fromTiled({
  width: 7, height: 5, tilewidth: 100, tileheight: 112,
  orientation: 'hexagonal', staggeraxis: 'y', staggerindex: 'odd', hexsidelength: 56,
  layers: [{name: 'sea', type: 'tilelayer', data: chart.slice()}],
  tilesets: [{firstgid: 1, tilecount: 6, tiles: [
    {id: 0, animation: [{tileid: 0, duration: 720}, {tileid: 1, duration: 480}]}
  ]}]
}, {1:'still', 2:'swell', 3:'rock', 4:'unlit', 5:'lit', 6:'harbor'})

const el = id => document.getElementById(id)
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const center = cell => sea.tileToWorld(cell.x, cell.y)
const terrain = cell => sea.getTile('sea', cell.x, cell.y)
const start = {x: 0, y: 2}
const limit = 12

class Isles extends Game {
  onReady() {
    this.time = 0
    this.controls = new AbortController()
    const { signal } = this.controls
    const canvas = this.Viewport.Canvas
    canvas.tabIndex = 0
    canvas.setAttribute('aria-label', 'Sailing chart')
    canvas.setAttribute('aria-describedby', 'help message')
    this.reset()
    el('reset').addEventListener('click', () => this.reset(), {signal})
    el('undo').addEventListener('click', () => {
      const previous = this.route.pop()
      if (!previous) return
      if (previous.lit) {
        sea.setTile('sea', this.boat.x, this.boat.y, 4)
        this.lights--
      }
      this.boat = previous.boat
      this.refresh()
    }, {signal})
    canvas.addEventListener('pointerdown', event => {
      if (event.button !== 0 || this.IsPaused) return
      canvas.focus({preventScroll:true})
      const p = this.Viewport.clientToLogical(event.clientX, event.clientY)
      const tile = sea.worldToTile(p.x, p.y)
      this.move(this.options.find(c => c.x === tile.x && c.y === tile.y))
    }, {signal})
    canvas.addEventListener('keydown', event => {
      if (event.altKey || event.ctrlKey || event.metaKey || this.IsPaused) return
      const key = event.key.toLowerCase()
      if (!'qwadzx'.includes(key)) return
      event.preventDefault()
      if (!event.repeat) this.move(this.options.find(c => c.key === key))
    }, {signal})
  }

  reset() {
    this.route = []
    this.boat = start
    this.lights = 0
    chart.forEach((id, i) => { if (id === 4) sea.setTile('sea', i % 7, Math.floor(i / 7), 4) })
    this.refresh()
  }

  refresh() {
    const remaining = limit - this.route.length
    this.won = this.lights === 3 && terrain(this.boat) === 6
    this.options = []
    const here = center(this.boat)
    if (!this.won && remaining) {
      for (const cell of sea.layout.neighbors(this.boat.x, this.boat.y)) {
        if (!terrain(cell) || terrain(cell) === 3) continue
        const p = center(cell)
        const keys = p.y < here.y ? 'qw' : p.y > here.y ? 'zx' : 'ad'
        this.options.push({...cell, key: keys[Number(p.x > here.x)]})
      }
    }
    el('undo').disabled = !this.route.length
    el('lights').textContent = this.lights + ' / 3 lit'
    el('moves').textContent = remaining + (remaining === 1 ? ' move left' : ' moves left')
    el('message').textContent = this.won ? 'Safe harbor! All three beacons are shining.'
      : !remaining ? 'Out of moves. Undo a turn or reset the voyage.'
      : this.lights === 3 ? 'All beacons lit! Sail to the striped lighthouse.'
      : 'Sail to the golden stars. Available moves · ' + this.options.map(c => c.key.toUpperCase()).join(' ')
  }

  move(to) {
    if (!this.options.length) return
    if (!to) {
      el('message').textContent = 'Choose a highlighted hex next to the boat.'
      return
    }
    const lit = terrain(to) === 4
    this.route.push({boat: this.boat, lit})
    this.boat = to
    if (lit) {
      sea.setTile('sea', to.x, to.y, 5)
      this.lights++
    }
    this.refresh()
  }

  onDisengaged() { this.controls.abort() }

  onUpdate(dt) {
    if (!reduced.matches) {
      this.time += dt * 1000
      sea.setAnimationTime(this.time)
    }
  }

  onDraw() {
    const ctx = this.Viewport.Canvas2DContext
    ctx.fillStyle = '#0c364c'
    ctx.fillRect(0, 0, 750, 448)
    sea.draw(this.Viewport, this.Sprites)
    for (const cell of this.options) {
      const p = center(cell)
      ctx.drawImage(this.Sprites.getSource('choice'), p.x - 50, p.y - 56, 100, 112)
    }
    const boat = center(this.boat)
    ctx.drawImage(this.Sprites.getSource('boat'), boat.x - 50, boat.y - 56, 100, 112)
  }
}

const game = new Isles({
  name: 'Lantern Isles',
  viewport: {renderer: 'three', width: 750, height: 448, fps: 30, showPerfStats: false, showFocusIndicator: false}
})
try {
  await loadArt(game.Sprites)
  game.mount(el('game'), {shell: {title: 'Lantern Isles', storageKey: 'islands'}})
} catch (error) {
  el('message').textContent = 'Could not load the chart. Check WebGL2 and reload.'
  console.error(error)
}
