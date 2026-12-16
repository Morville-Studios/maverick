// Build the Node-friendly generated module consumed by the checked-in Circus JS pilot.
// Vite handles JSON and ?url imports for the browser; Node's test runner needs literals.
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const circus = path.join(repo, 'examples/circus');
const generatedDir = path.join(circus, 'src/generated');
const source = path.join(generatedDir, 'registerProject.ts');
let code = fs.readFileSync(source, 'utf8');
code = code.replace(/^import (\w+) from "([^"\n]+\.json)";$/gm, (_line, name, relative) => {
  const data = JSON.parse(fs.readFileSync(path.resolve(generatedDir, relative), 'utf8'));
  return `const ${name} = ${JSON.stringify(data)};`;
});
code = code.replace(/^import (\w+) from "([^"\n]+\?url)";$/gm, (_line, name, relative) =>
  `const ${name} = ${JSON.stringify(relative)};`);
code = code.replace(/from 'maverick'/g, "from '../../maverick.esm.js'");
code = code.replace(/from "\.\.\/content\/objects\/ManagedStageHazard"/g,
  'from "../content/objects/ManagedStageHazard.js"');
const transpile = value => ts.transpileModule(value, { compilerOptions: { target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ESNext } }).outputText;
fs.writeFileSync(path.join(generatedDir, 'registerProject.js'), transpile(code));
const objectSource = path.join(circus, 'src/content/objects/ManagedStageHazard.ts');
const objectCode = fs.readFileSync(objectSource, 'utf8').replace(/from 'maverick'/g, "from '../../../maverick.esm.js'");
fs.writeFileSync(objectSource.replace(/\.ts$/, '.js'), transpile(objectCode));
