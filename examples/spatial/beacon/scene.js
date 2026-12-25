// Orthographic framing keeps all three rows equally readable on a small screen.
const box = (id, position, scale, color, rotation) => ({id, shape: 'box', position, scale, color, rotation})
const stone = (id, position, scale, color) => ({id, shape: 'sphere', position, scale, color})

const lagoons = [0x146686, 0x28796e, 0x33478c, 0x553c79]
function archipelago() {
  const nodes = []
  for (let i = 0; i < 70; i++) {
    const x = (i * 5.73 % 18) - 9, z = (i * 7.17 % 14) - 7
    nodes.push(box('wave' + i, [x, -.048, z], [.14 + (i % 4) * .1, .01, .04], i % 2 ? 0x47b4bd : 0x348ca3))
  }
  for (const [i,[x,z]] of [[-5,-2], [5.5,3], [6,-4], [-6,4]].entries()) {
    nodes.push(stone('beach' + i, [x, 0, z], [2.9, .55, 2.6], 0xe7ba86),
      stone('land' + i, [x, .23, z], [2.4, .32, 2.2], 0x6baa80))
    for (let j = 0; j < 3; j++) {
      const id = i + '-' + j, p = x + (j - 1) * .55, q = z + (j % 2 ? -.5 : .25)
      nodes.push(box('trunk' + id, [p,.6,q], [.12,.7,.12], 0x663e32),
        stone('pine' + id, [p,1+j*.12,q], [.64,1.1+j*.22,.64], j % 2 ? 0x268a73 : 0x1b6666))
    }
  }
  return nodes
}

const water = archipelago()
export function scene(stage, dark, aspect) {
  const nodes = [box('sea', [0, -.45, 0], [60, .8, 60], lagoons[stage]), ...water], screens = []
  for (let number = 1; number <= 9; number++) {
    const x = ((number - 1) % 3 - 1) * 2.25
    const z = (Math.floor((number - 1) / 3) - 1) * 2.65
    const on = !dark.has(number), id = 'signal-' + number
    const ink = on ? 0x182936 : 0xc2e3f1, face = on ? 0xffcc65 : 0x213755
    const tilt = [-Math.PI / 4, 0, 0]
    nodes.push(
      stone('foam' + number, [x, -.04, z], [2.13,.14,2.1], 0x57c1bf),
      stone('rock' + number, [x, .06, z], [1.94,.68,1.85], 0x485969),
      box('plinth' + number, [x,.35,z-.1], [1.04,.42,.53], 0xf6e6c0),
      box('rim' + number, [x,.78,z], [1.54,1.34,.21], on ? 0xff993e : 0x132838, tilt),
      box(id, [x,.87,z+.09], [1.37,1.18,.05], 0, tilt),
      {...stone('lamp' + number, [x,1.29,z-.59], [.31,.31,.31], on ? 0xffbd4f : 0xa8c6d1),
        emissive: on ? 0xffab38 : 0}
    )
    screens.push({node:id, width:140, height:120, items:[
      {x:0, y:0, width:140, height:120, color:face},
      {x:49, y:8, width:88, height:79, text:String(number), color:ink, font:'bold 72px sans-serif'},
      {x:on ? 22 : 58, y:95, width:on ? 96 : 24, height:7, color:ink}
    ]})
  }
  return {camera:{kind:'orthographic', height:Math.max(6.4, 6.65 / aspect), position:[0,10.8,10], target:[0,.8,0]},
    ambient:1.28, sun:{position:[-3,7,4], intensity:2.3}, nodes, screens, background:0x146686}
}
