import ts from 'typescript'
import {cpSync,mkdirSync,readdirSync,readFileSync,writeFileSync} from 'node:fs'

// Ship compiler output only. Both package entries resolve the same ESM modules.
cpSync('packages/render3d/dist','dist/render3d',{recursive:true})
// Keep public documentation in declarations. Trim duplicated source comments
// from compiler-generated JS while retaining module identities and shader literals.
const printer=ts.createPrinter({removeComments:true,newLine:ts.NewLineKind.LineFeed})
for(const file of readdirSync('dist/render3d')){
  if(!file.endsWith('.js'))continue
  const path='dist/render3d/'+file
  const source=ts.createSourceFile(file,readFileSync(path,'utf8'),ts.ScriptTarget.ES2022)
  writeFileSync(path,printer.printFile(source))
}
for(const dir of ['dist/esm','dist/render3d']){
  mkdirSync(dir,{recursive:true})
  writeFileSync(dir+'/package.json','{"type":"module"}\n')
}
