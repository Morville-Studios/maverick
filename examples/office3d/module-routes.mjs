import path from 'node:path'

// Local development and browser tests share the same public JS paths.
// Only allow module names in the built package and the Three.js add-ons.
export function officeModule(pathname,renderer,repo){
  const match=/^\/(dist|addons)\/((?:[\w-]+\/)*[\w-]+\.js)$/.exec(pathname)
  if(!match)return
  const root=match[1]==='dist'?renderer:path.join(repo,'node_modules/three/examples/jsm')
  return path.join(root,match[2])
}
