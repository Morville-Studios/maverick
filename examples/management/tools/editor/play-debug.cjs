'use strict';

const path = require('node:path');
const fs = require('node:fs');
const { authoredPaths } = require('./ide-definition.cjs');

// Only a saved, authored module may be instrumented. No user expressions are evaluated.
function prepareProbe(root, index, input, ts) {
  if (input?.projectId !== index.projectId) throw new Error('Breakpoint belongs to another project.');
  if (input.clear === true) return null;
  if (!authoredPaths(root, index).has(input.path)) throw new Error('Select an authored script.');
  if (!Number.isSafeInteger(input.line) || input.line < 1) throw new Error('Invalid source line.');
  const file = path.join(root, input.path);
  if (fs.statSync(file).size > 1024 * 1024) throw new Error('Script exceeds 1 MiB.');
  const source = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
  if (source.replace(/\r\n?/g, '\n') !== input.source) throw new Error('Source changed. Save or reopen before setting a breakpoint.');
  ts ??= require(path.join(root, 'node_modules/typescript'));
  const options = { noLib: true, noResolve: true, allowJs: true, target: ts.ScriptTarget.Latest };
  const ast = ts.createSourceFile(file, source, options.target, true);
  if (ast.parseDiagnostics.length) throw new Error('Fix script syntax errors before debugging.');
  let statement;
  function find(node, inFunction) {
    if (statement || !node) return;
    const parent = node.parent;
    if (inFunction && ts.isStatement(node) && !ts.isBlock(node) && !ts.isEmptyStatement(node)
      && !ts.isTypeAliasDeclaration(node) && !ts.isInterfaceDeclaration(node) && !ts.isFunctionDeclaration(node)
      && (ts.isBlock(parent) || ts.isCaseClause(parent) || ts.isDefaultClause(parent) ||
        ts.isIfStatement(parent) || ts.isIterationStatement(parent, false))
      && ast.getLineAndCharacterOfPosition(node.getStart(ast)).line + 1 === input.line) {
      statement = node;
      return;
    }
    ts.forEachChild(node, child => find(child, inFunction || ts.isFunctionLike(node)));
  }
  find(ast, false);
  if (!statement) throw new Error('Choose a line beginning an executable statement inside a function or method.');
  const host = ts.createCompilerHost(options);
  host.getSourceFile = name => path.resolve(name) === file ? ast : undefined;
  const checker = ts.createProgram([file], options, host).getTypeChecker();
  const start = statement.getStart(ast);
  const names = checker.getSymbolsInScope(statement, ts.SymbolFlags.Variable).filter(symbol => {
    const declaration = symbol.valueDeclaration;
    if (!declaration || declaration.getSourceFile() !== ast || declaration.end > start) return false;
    for (let node = declaration.parent; node; node = node.parent) if (ts.isFunctionLike(node)) return true;
    return false;
  }).map(symbol => symbol.getName()).filter(name => /^[A-Za-z_$][\w$]*$/.test(name)).slice(0, 32);
  const readers = names.map(name => '[' + JSON.stringify(name) + ',()=> ' + name + ']');
  const location = { path: input.path, line: input.line, column: ast.getLineAndCharacterOfPosition(start).character + 1 };
  const call = 'globalThis.__maverickPlayLine?.(' + JSON.stringify(location) + ',[' + readers.join(',') + '])';
  const probe = input.devtools === true ? 'if (' + call + ') { debugger; }' : call + ';';
  const wrap = ts.isIfStatement(statement.parent) || ts.isIterationStatement(statement.parent, false);
  const code = source.slice(0, start) + (wrap ? '{' : ';') + probe + source.slice(start, statement.end)
    + (wrap ? '}' : '') + source.slice(statement.end);
  return { file, source, code, location };
}

module.exports = { prepareProbe };
