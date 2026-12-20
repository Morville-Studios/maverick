'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ID = /^[a-z][a-z0-9-]*$/;
const MAX_SOURCE = 1024 * 1024;

/** Returns an authored scene script with one checked input-to-visual-signal hook. No files are written. */
function wireInputSignal(root, index, request, typescript) {
  const { projectId, path: relative, source, behaviorId, signalId, inputAction } = request ?? {};
  if (projectId !== index.projectId || index.schemaVersion < 6) throw new Error('Input wiring requires this schema v6 Maverick project.');
  if (typeof source !== 'string' || source.includes('\0') || Buffer.byteLength(source) > MAX_SOURCE) throw new Error('Input wiring source is invalid or exceeds 1 MiB.');
  if (![behaviorId, signalId, inputAction].every(value => typeof value === 'string' && ID.test(value))) throw new Error('Input wiring IDs must be lowercase project identifiers.');
  const scene = index.resources.find(item => item.kind === 'scene' && item.script === relative && (item.behaviorIds ?? []).includes(behaviorId));
  if (!scene || !/^src\/content\/scenes\/[A-Za-z0-9_-]+\.ts$/.test(relative)) throw new Error('Select an authored scene script with this visual behavior attached.');
  const behavior = index.resources.find(item => item.kind === 'behavior' && item.id === behaviorId && item.format === 'maverick-behavior-v1');
  if (!behavior || !/^src\/content\/behaviors\/[A-Za-z0-9_-]+\.behavior\.json$/.test(behavior.data)) throw new Error('Unknown managed visual behavior.');
  const safeRead = relativePath => {
    const absolute = fs.realpathSync(path.join(root, relativePath));
    if (!absolute.startsWith(fs.realpathSync(root) + path.sep)) throw new Error('Input wiring resource leaves the project folder.');
    return fs.readFileSync(absolute, 'utf8');
  };
  const program = JSON.parse(safeRead(behavior.data));
  if (!program.rules?.some(rule => rule.event?.kind === 'signal' && rule.event.id === signalId)) throw new Error('The behavior has no matching signal event.');
  const preset = safeRead('src/game/InputPreset.ts');
  if (!new RegExp(`\\.bindAction\\(\\s*['\"]${inputAction}['\"]`).test(preset)) throw new Error('The selected input action is not bound in InputPreset.ts.');
  const ts = typescript ?? require(path.join(root, 'node_modules/typescript'));
  const sourceFile = ts.createSourceFile(relative, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const target = sourceFile.statements.find(statement => ts.isClassDeclaration(statement) &&
    statement.heritageClauses?.some(clause => clause.types.some(type => type.expression.getText(sourceFile) === 'Scene')));
  if (!target) throw new Error('Scene script must declare a class extending Scene.');
  const method = target.members.find(member => ts.isMethodDeclaration(member) && member.name.getText(sourceFile) === 'onUpdate');
  const name = method?.parameters[0]?.name;
  if (method && (!method.body || !name || !ts.isIdentifier(name))) throw new Error('The scene onUpdate method needs a named Game parameter and body.');
  const gameName = name?.text ?? 'game';
  const call = `if (${gameName}.Input.isActionJustPressed(${JSON.stringify(inputAction)})) this.getVisualBehavior(${JSON.stringify(behaviorId)})?.emit(${JSON.stringify(signalId)});`;
  const existing = new RegExp(`isActionJustPressed\\(\\s*['\"]${inputAction}['\"]\\s*\\)[\\s\\S]{0,240}getVisualBehavior\\(\\s*['\"]${behaviorId}['\"]\\s*\\)\\?\\.emit\\(\\s*['\"]${signalId}['\"]`);
  if (method?.body && existing.test(method.body.getText(sourceFile))) return { source, inserted: false };
  if (method?.body) {
    const at = method.body.getStart(sourceFile) + 1;
    return { source: source.slice(0, at) + `\n    ${call}` + source.slice(at), inserted: true };
  }
  const at = target.getEnd() - 1;
  const block = `\n  onUpdate(game: import('@morvillestudios/maverick').Game, deltaSeconds: number): void {\n    super.onUpdate(game, deltaSeconds);\n    ${call}\n  }\n`;
  return { source: source.slice(0, at) + block + source.slice(at), inserted: true };
}

module.exports = { wireInputSignal };
