import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

// Match product dependencies, local Studio paths and service routes. "studio"
// lighting and the public standalone particle inspector remain runtime APIs.
const forbidden = /(?:^|[/'"\s(])(?:@morvillestudios\/)?(?:maverick-ide|tools\/editor|editor(?=\/)|ide-service|__maverick\/ide|project-wizard-files|new-project-template|(?:code|map|audio|font|ui|behavior|sprite|room|scene)-studio\.(?:html|js|mjs)|__maverick_ide)(?=$|[/'"\s.?#)])/i

export function assertEngineOnly(value, location) {
  const normalized=String(value).replaceAll('\\','/')
  assert.doesNotMatch(normalized,/(@modelcontextprotocol\/|__maverick[\/_-](?:scenario|debug|remote|mcp)|(?:^|\/)tools\/qa\/|render-scenario12\.mjs|stage12\.mjs|scenario-runner\.mjs)/i,
    'Test or remote control dependency in '+location)
  const match=normalized.match(forbidden)
  assert.ok(!match,'IDE dependency in '+location+': '+match?.[0])
}

// Resolve installed guides against the archive inventory, even in a full checkout.
export function inspectGuideLinks(file, markdown, files) {
  for (const [,url] of markdown.matchAll(/\]\(([^\s)]+)\)/g)) {
    const target=url.split(/[?#]/)[0]
    if (!target || /^(?:[a-z]+:|\/\/)/i.test(target)) continue
    const resolved=path.posix.join(path.posix.dirname(file),decodeURIComponent(target))
    assert.ok(files.includes(resolved),file+' links outside the package: '+url)
  }
}

export function inspectFiles(root, files) {
  for (const file of files) {
    assertEngineOnly(file,file)
    if (/\.(?:[cm]?[jt]s|html|css)$/.test(file)) {
      assertEngineOnly(fs.readFileSync(path.join(root,file),'utf8'),file)
    }
  }
}

export function inspectGraph(bundle) {
  let runtime=false
  for (const result of [bundle].flat()) for (const item of result.output) {
    if (item.type!=='chunk') continue
    for(const id of Object.keys(item.modules)){
      assertEngineOnly(id.replaceAll('\\','/').split('/node_modules/').at(-1),'production graph')
      if(id.replaceAll('\\','/').includes('/node_modules/@morvillestudios/maverick/'))runtime=true
    }
    assertEngineOnly(item.code,item.fileName)
  }
  assert.ok(runtime,'Game must import the installed engine')
}
