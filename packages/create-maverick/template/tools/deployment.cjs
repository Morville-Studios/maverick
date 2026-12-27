// Stamp the final built shell without changing any hashed script or media URL.
const fs = require('node:fs')
const path = require('node:path')
const { digest } = require('./room-files.cjs')
const { projectId } = require('../maverick.project.json')
const root = path.resolve(__dirname, '../dist')
const file = name => path.join(root, name)
const files = fs.readdirSync(root, { recursive: true })
  .map(name => name.replaceAll('\\', '/'))
  .filter(name => name !== 'version.json' && fs.statSync(file(name)).isFile()).sort()
const hashes = new Map(files.map(name => [name, digest(fs.readFileSync(file(name)))]))
const version = digest(JSON.stringify([projectId, ...hashes]))
const shell = fs.readFileSync(file('index.html'), 'utf8')
  .replace('</head>', '<meta name="game-build" content="' + version + '"></head>')
fs.writeFileSync(file('index.html'), shell)
hashes.set('index.html', digest(shell))
const startup = []
for (const [url, sha256] of hashes) {
  if (url === 'index.html' || url === 'room.json' || shell.includes('/' + url + '"'))
    startup.push({ url, sha256 })
}
fs.writeFileSync(file('version.json'), JSON.stringify({ gameId: projectId, version, startup }))
