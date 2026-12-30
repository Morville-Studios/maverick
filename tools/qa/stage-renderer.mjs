import ts from 'typescript'
import {cpSync,mkdirSync,readdirSync,readFileSync,writeFileSync} from 'node:fs'

// Ship compiler output only. Both package entries resolve the same ESM modules.
cpSync('packages/render3d/dist','dist/render3d',{recursive:true})
// Keep public documentation in declarations. Trim duplicated source comments
// from compiler-generated JS while retaining module identities.
const printer=ts.createPrinter({removeComments:true,newLine:ts.NewLineKind.LineFeed})
// Keep every directive, newline and token boundary. Only omit indentation in
// marked GLSL templates, including their nested shader fragments.
function compactShaders(file,text){
  if(!text.includes('/* glsl */'))return text
  const source=ts.createSourceFile(file,text,ts.ScriptTarget.ES2022)
  const edits=[]
  function visit(node,shader=false){
    if(ts.isTemplateExpression(node)||ts.isNoSubstitutionTemplateLiteral(node))
      shader ||= node.getLeadingTriviaWidth(source)>0 &&
        text.slice(node.pos,node.getStart(source)).includes('/* glsl */')
    if(shader&&ts.isTemplateLiteralToken(node))edits.push(node)
    ts.forEachChild(node,child=>visit(child,shader))
  }
  visit(source)
  for(const node of edits.reverse()){
    const token=node.getText(source).replace(/^[ \t]+/gm,'')
    text=text.slice(0,node.getStart(source))+token+text.slice(node.end)
  }
  return text
}
for(const file of readdirSync('dist/render3d')){
  if(!file.endsWith('.js'))continue
  const path='dist/render3d/'+file
  const source=ts.createSourceFile(file,compactShaders(file,readFileSync(path,'utf8')),ts.ScriptTarget.ES2022)
  writeFileSync(path,printer.printFile(source))
}
for(const dir of ['dist/esm','dist/render3d']){
  mkdirSync(dir,{recursive:true})
  writeFileSync(dir+'/package.json','{"type":"module"}\n')
}
