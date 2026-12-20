import { openBehaviorProject, readManagedBehavior, createBehaviorBundle } from './behavior-project.mjs';
import { VisualBehaviorRunner } from '@morvillestudios/maverick';
import { applyIdeBundle, runIdeCheck, runIdeRecover, detectIdeService, downloadIdeWebExport, showIdeError } from './ide-service.mjs';
import { behaviorNodeLabel, moveBehaviorNode } from './behavior-graph.mjs';

const $ = id => document.getElementById(id);
const ID = /^[a-z][a-z0-9-]*$/;
let project = null, program = null, selected = -1, dirty = false, runner = null;
let previewInput = null;
let previewEffects = [];
let previewSaves = new Map();
let history = [], future = [];
let activeRuleId = '';
let playTraceChannel = null;
function status(message, error = false) { $('status').textContent = message; $('status').classList.toggle('error', error); }
function element(tag, text, className) { const node = document.createElement(tag); if (text !== undefined) node.textContent = text; if (className) node.className = className; return node; }
function button(text, handler) { const node = element('button', text); node.type = 'button'; node.onclick = handler; return node; }
function field(label, value, handler, options = null) {
  const wrap = element('label', label);
  const control = options ? element('select') : element('input');
  if (options) for (const option of options) control.add(new Option(option.label ?? option, option.value ?? option));
  control.value = String(value ?? '');
  control.onchange = () => { try { handler(control.value); } catch (error) { status(error.message, true); render(); } };
  wrap.append(control); return wrap;
}
function newId(prefix, used) { let n = 1; while (used.has(`${prefix}-${n}`)) n++; return `${prefix}-${n}`; }
function parse(raw, type) {
  if (type === 'number') { const value = Number(raw); if (!Number.isFinite(value)) throw new Error('Enter a finite number.'); return value; }
  if (type === 'boolean') { if (!['true', 'false'].includes(raw)) throw new Error('Enter true or false.'); return raw === 'true'; }
  return raw;
}
function stopTrace() { runner?.dispose(); runner = null; activeRuleId = ''; $('trace').textContent = 'No simulation.'; document.querySelectorAll('.graph-rule.matched').forEach(node => node.classList.remove('matched')); }
function connectPlayTrace() {
  playTraceChannel?.close(); playTraceChannel = null;
  if (!project || typeof BroadcastChannel !== 'function') return;
  playTraceChannel = new BroadcastChannel(`maverick-play-trace:${project.index.projectId}`);
  playTraceChannel.onmessage = ({ data }) => {
    if (!program || data?.projectId !== project.index.projectId || data.behaviorId !== program.id || typeof data.ruleId !== 'string') return;
    activeRuleId = data.ruleId;
    document.querySelectorAll('.graph-rule').forEach(node => node.classList.toggle('matched', node.dataset.ruleId === data.ruleId));
    $('trace').textContent = `Hosted Play matched ${data.ruleId} (${data.eventKind}).`;
  };
}
window.addEventListener('beforeunload', () => playTraceChannel?.close());
function mutate(change) {
  if (!program) throw new Error('Open or create a behavior first.');
  const before = JSON.stringify(program);
  try { change(); } catch (error) { program = JSON.parse(before); throw error; }
  history.push(before); if (history.length > 100) history.shift(); future = []; dirty = true;
  stopTrace(); render(); status('Edited in memory. Export a checked save bundle to persist it.');
}
function current() { return program?.rules[selected]; }
function variables() {
  $('variables').replaceChildren();
  for (const [index, variable] of (program?.variables ?? []).entries()) {
    const card = element('div', undefined, 'card');
    card.append(field('ID', variable.id, value => mutate(() => {
      if (!ID.test(value) || program.variables.some((item, i) => i !== index && item.id === value)) throw new Error('Variable ID must be unique lowercase text.');
      const old = variable.id; variable.id = value;
      for (const rule of program.rules) {
        for (const condition of rule.conditions) if (condition.variable === old) condition.variable = value;
        for (const action of rule.actions) if ((action.kind === 'set' || action.kind === 'add') && action.variable === old) action.variable = value;
      }
    })));
    card.append(field('Type', variable.type, value => mutate(() => { variable.type = value; variable.initial = value === 'number' ? 0 : value === 'boolean' ? false : ''; }), ['number', 'string', 'boolean']));
    card.append(field('Initial value', variable.initial, value => mutate(() => { variable.initial = parse(value, variable.type); })));
    card.append(field('Scope', variable.scope, value => mutate(() => { variable.scope = value; }), ['scene', 'save']));
    card.append(button('Remove variable', () => mutate(() => {
      if (program.rules.some(rule => rule.conditions.some(item => item.variable === variable.id) || rule.actions.some(item => item.variable === variable.id))) throw new Error('Remove rules referencing this variable first.');
      program.variables.splice(index, 1);
    })));
    $('variables').append(card);
  }
}
function extensions() {
  $('extensions').replaceChildren();
  for (const [index, extension] of (program?.requiredExtensions ?? []).entries()) {
    const card = element('div', undefined, 'card');
    card.append(field('Action ID', extension.id, value => mutate(() => {
      if (!ID.test(value) || program.requiredExtensions.some((item, i) => i !== index && item.id === value)) throw new Error('Custom action ID must be unique lowercase text.');
      const old = extension.id; extension.id = value;
      for (const rule of program.rules) for (const action of rule.actions) if (action.kind === 'extension' && action.id === old) action.id = value;
    })));
    for (const [name, type] of Object.entries(extension.parameters)) {
      const row = element('div', undefined, 'row');
      row.append(field('Parameter', name, value => mutate(() => {
        if (!ID.test(value) || value !== name && Object.hasOwn(extension.parameters, value)) throw new Error('Parameter ID must be unique lowercase text.');
        delete extension.parameters[name]; extension.parameters[value] = type;
        for (const rule of program.rules) for (const action of rule.actions) if (action.kind === 'extension' && action.id === extension.id) { action.args[value] = action.args[name]; delete action.args[name]; }
      })));
      row.append(field('Type', type, value => mutate(() => { extension.parameters[name] = value; }), ['string', 'number', 'boolean']));
      row.append(button('×', () => mutate(() => {
        delete extension.parameters[name];
        for (const rule of program.rules) for (const action of rule.actions) if (action.kind === 'extension' && action.id === extension.id) delete action.args[name];
      })));
      card.append(row);
    }
    card.append(button('Add parameter', () => mutate(() => {
      const id = newId('parameter', new Set(Object.keys(extension.parameters)));
      extension.parameters[id] = 'string';
      for (const rule of program.rules) for (const action of rule.actions) if (action.kind === 'extension' && action.id === extension.id) action.args[id] = '';
    })));
    card.append(button('Remove action', () => mutate(() => {
      if (program.rules.some(rule => rule.actions.some(action => action.kind === 'extension' && action.id === extension.id))) throw new Error('Remove rule actions using this custom action first.');
      program.requiredExtensions.splice(index, 1);
    })));
    $('extensions').append(card);
  }
}
function parseKeyframes(value) {
  const frames = value.split(',').map(part => {
    const [time, number, extra] = part.trim().split(':');
    if (extra !== undefined || time === undefined || number === undefined || !time.trim() || !number.trim() || !Number.isFinite(Number(time)) || !Number.isFinite(Number(number))) throw new Error('Use time:value pairs separated by commas.');
    return { time: Number(time), value: Number(number) };
  });
  if (!frames.length) throw new Error('Add at least one keyframe.');
  return frames;
}
function timelines() {
  const host = $('timelines'); host.replaceChildren();
  for (const [index, timeline] of (program?.timelines ?? []).entries()) {
    const card = element('section', undefined, 'card');
    card.append(field('Timeline ID', timeline.id, value => mutate(() => {
      if (!ID.test(value) || program.timelines.some((item, i) => i !== index && item.id === value)) throw new Error('Timeline ID must be unique lowercase text.');
      const old = timeline.id; timeline.id = value;
      for (const rule of program.rules) for (const action of rule.actions) if ((action.kind === 'play-timeline' || action.kind === 'stop-timeline') && action.timeline === old) action.timeline = value;
    })));
    card.append(field('Duration (seconds)', timeline.duration, value => mutate(() => { timeline.duration = Number(value); })));
    card.append(field('Loop', String(timeline.loop), value => mutate(() => { timeline.loop = value === 'true'; }), ['false', 'true']));
    const ruler = element('div', undefined, 'timeline-ruler');
    for (const track of timeline.tracks) for (const frame of track.keyframes) {
      const marker = element('span', `${track.object}.${track.property} ${frame.value}`, 'timeline-marker');
      marker.style.left = `${Math.max(2, Math.min(98, frame.time / timeline.duration * 100))}%`; marker.title = `${frame.time}s`;
      ruler.append(marker);
    }
    for (const cue of timeline.cues) {
      const marker = element('span', cue.signal, 'timeline-marker cue');
      marker.style.left = `${Math.max(2, Math.min(98, cue.time / timeline.duration * 100))}%`; marker.title = `${cue.time}s cue`;
      ruler.append(marker);
    }
    card.append(ruler);
    for (const [trackIndex, track] of timeline.tracks.entries()) {
      const trackCard = element('div', undefined, 'timeline-track-card');
      trackCard.append(field('Object name or self', track.object, value => mutate(() => { track.object = value; })));
      trackCard.append(field('Property', track.property, value => mutate(() => { track.property = value; }), ['x', 'y', 'alpha', 'rotation', 'scale']));
      trackCard.append(field('Keyframes (time:value, ...)', track.keyframes.map(frame => `${frame.time}:${frame.value}`).join(', '), value => mutate(() => { track.keyframes = parseKeyframes(value); })));
      trackCard.append(button('Remove track', () => mutate(() => { timeline.tracks.splice(trackIndex, 1); })));
      card.append(trackCard);
    }
    card.append(button('Add track', () => mutate(() => {
      const object = $('objects').value || project.sceneData.get($('scenes').value)?.elements[0]?.name || 'hero';
      timeline.tracks.push({ object, property: 'x', keyframes: [{ time: 0, value: 0 }, { time: timeline.duration, value: 100 }] });
    })));
    for (const [cueIndex, cue] of timeline.cues.entries()) {
      const cueCard = element('div', undefined, 'timeline-track-card');
      cueCard.append(field('Cue time (seconds)', cue.time, value => mutate(() => { cue.time = Number(value); })));
      cueCard.append(field('Cue signal', cue.signal, value => mutate(() => { cue.signal = value; })));
      cueCard.append(button('Remove cue', () => mutate(() => { timeline.cues.splice(cueIndex, 1); })));
      card.append(cueCard);
    }
    card.append(button('Add cue', () => mutate(() => { timeline.cues.push({ time: timeline.duration / 2, signal: 'new-signal' }); })));
    card.append(button('Duplicate timeline', () => mutate(() => { const copy = structuredClone(timeline); copy.id = newId('timeline', new Set(program.timelines.map(item => item.id))); program.timelines.splice(index + 1, 0, copy); })));
    card.append(button('Remove timeline', () => mutate(() => {
      if (program.rules.some(rule => rule.actions.some(action => (action.kind === 'play-timeline' || action.kind === 'stop-timeline') && action.timeline === timeline.id))) throw new Error('Remove rule actions using this timeline first.');
      program.timelines.splice(index, 1);
    })));
    host.append(card);
  }
}
function rules() {
  $('rules').replaceChildren();
  for (const [index, rule] of (program?.rules ?? []).entries()) {
    const card = element('div', undefined, 'card' + (index === selected ? ' active' : ''));
    const summary = rule.event.kind === 'signal' ? `signal: ${rule.event.id}` : rule.event.kind;
    card.append(button(`${rule.id} · ${summary} · ${rule.actions.length} actions`, () => { selected = index; render(); }));
    card.append(button('Duplicate', () => mutate(() => {
      const copy = structuredClone(rule); copy.id = newId('rule', new Set(program.rules.map(item => item.id)));
      program.rules.splice(index + 1, 0, copy); selected = index + 1;
    })));
    card.append(button('Delete', () => mutate(() => { program.rules.splice(index, 1); selected = Math.min(selected, program.rules.length - 1); })));
    $('rules').append(card);
  }
}
function graph() {
  const host = $('graph'); host.replaceChildren();
  if (!program) { host.textContent = 'Open or create a behavior to view its graph.'; return; }
  for (const [ruleIndex, rule] of program.rules.entries()) {
    const card = element('section', undefined, 'graph-rule' + (ruleIndex === selected ? ' active' : '') + (rule.id === activeRuleId ? ' matched' : ''));
    card.dataset.ruleId = rule.id;
    const heading = element('h3', rule.id); card.append(heading);
    const flow = element('div', undefined, 'graph-flow');
    const nodes = [{ kind: 'event', value: rule.event, index: -1 },
      ...rule.conditions.map((value, index) => ({ kind: 'condition', value, index })),
      ...rule.actions.map((value, index) => ({ kind: 'action', value, index }))];
    for (const [position, item] of nodes.entries()) {
      if (position) flow.append(element('span', '→', 'graph-edge'));
      const node = element('button', undefined, `graph-node ${item.kind}`);
      node.type = 'button'; node.setAttribute('aria-label', `${rule.id}: ${item.kind} ${behaviorNodeLabel(item)}`);
      node.append(element('small', item.kind === 'action' ? `Action ${item.index + 1}` : item.kind === 'condition' ? `Condition ${item.index + 1}` : 'Event'));
      node.append(element('span', behaviorNodeLabel(item)));
      node.onclick = () => { selected = ruleIndex; render();
        const editor = item.kind === 'event' ? $('inspector')
          : $('inspector').querySelector(`[data-node-kind="${item.kind}"][data-node-index="${item.index}"]`);
        editor?.scrollIntoView({ block: 'nearest' });
        editor?.querySelector('input,select')?.focus();
      };
      if (item.kind !== 'event') {
        node.draggable = true;
        node.ondragstart = event => { event.dataTransfer.setData('text/plain', JSON.stringify({ ruleIndex, kind: item.kind, index: item.index })); event.dataTransfer.effectAllowed = 'move'; };
        node.ondragover = event => { event.preventDefault(); node.classList.add('drop-target'); };
        node.ondragleave = () => node.classList.remove('drop-target');
        node.ondrop = event => { event.preventDefault(); node.classList.remove('drop-target'); try {
          const source = JSON.parse(event.dataTransfer.getData('text/plain'));
          if (source.ruleIndex !== ruleIndex || source.kind !== item.kind) throw new Error('Connect nodes within the same rule and type.');
          if (source.index !== item.index) mutate(() => moveBehaviorNode(program, ruleIndex, item.kind, source.index, item.index));
        } catch (error) { status(error.message, true); } };
      }
      flow.append(node);
    }
    card.append(flow);
    const palette = element('div', undefined, 'graph-palette');
    palette.append(button('Add condition', () => { try { mutate(() => {
      const variable = program.variables[0]; if (!variable) throw new Error('Add a variable first.');
      rule.conditions.push({ variable: variable.id, operator: 'eq', value: variable.initial }); selected = ruleIndex;
    }); } catch (error) { status(error.message, true); } }));
    palette.append(button('Add action', () => { try { mutate(() => { rule.actions.push(actionDefault('set')); selected = ruleIndex; }); } catch (error) { status(error.message, true); } }));
    palette.append(button('Duplicate rule', () => { try { mutate(() => { const copy = structuredClone(rule); copy.id = newId('rule', new Set(program.rules.map(item => item.id))); program.rules.splice(ruleIndex + 1, 0, copy); selected = ruleIndex + 1; }); } catch (error) { status(error.message, true); } }));
    palette.append(button('Delete rule', () => { try { mutate(() => { program.rules.splice(ruleIndex, 1); selected = Math.min(ruleIndex, program.rules.length - 1); }); } catch (error) { status(error.message, true); } }));
    card.append(palette); host.append(card);
  }
}
function actionDefault(kind) {
  const first = program.variables[0];
  if (kind === 'set') return { kind, variable: first?.id ?? '', value: first?.initial ?? 0 };
  if (kind === 'add') return { kind, variable: program.variables.find(item => item.type === 'number')?.id ?? '', value: 1 };
  if (kind === 'emit') return { kind, signal: 'new-signal' };
  if (kind === 'move-object') return { kind, object: 'hero', vx: 100, vy: 0 };
  if (kind === 'move-grid-object') return { kind, object: $('objects').value || project.sceneData.get($('scenes').value)?.elements[0]?.name || 'hero', dc: 1, dr: 0 };
  if (kind === 'interact-grid') return { kind, actor: project.sceneData.get($('scenes').value)?.elements[0]?.name || 'hero',
    target: project.sceneData.get($('scenes').value)?.elements[1]?.name || '', signal: 'interacted' };
  if (kind === 'switch-scene') return { kind, scene: project.index.resources.find(item => item.kind === 'scene')?.id ?? '' };
  if (kind === 'play-sound') return { kind, sound: project.index.resources.find(item => item.kind === 'sound' && item.format === 'maverick-sound-v1')?.id ?? '' };
  if (kind === 'set-sprite') return { kind, object: 'hero', frame: 'sheet/frame' };
  if (kind === 'play-animation') return { kind, object: 'hero', clip: project.index.resources.find(item => item.kind === 'animation' && item.format === 'maverick-clip-v1')?.id ?? '', restart: false };
  if (kind === 'set-velocity') return { kind, object: $('objects').value || 'hero', axis: 'x', value: 120 };
  if (kind === 'jump-object') return { kind, object: $('objects').value || 'hero', speed: 300 };
  if (kind === 'start-timer') return { kind, timer: program.rules.find(rule => rule.event.kind === 'timer')?.event.id ?? 'timer-1', restart: false };
  if (kind === 'stop-timer') return { kind, timer: program.rules.find(rule => rule.event.kind === 'timer')?.event.id ?? 'timer-1' };
  if (kind === 'play-timeline') return { kind, timeline: program.timelines?.[0]?.id ?? '', restart: true };
  if (kind === 'stop-timeline') return { kind, timeline: program.timelines?.[0]?.id ?? '' };
  if (kind === 'save-state' || kind === 'load-state') return { kind, slot: 'slot-1' };
  const extension = program.requiredExtensions[0];
  return { kind: 'extension', id: extension?.id ?? '', args: Object.fromEntries(Object.entries(extension?.parameters ?? {}).map(([name, type]) => [name, type === 'number' ? 0 : type === 'boolean' ? false : ''])) };
}
function inspector() {
  const host = $('inspector'); host.replaceChildren(); const rule = current();
  if (!rule) { host.textContent = 'Select a rule.'; return; }
  host.append(field('Rule ID', rule.id, value => mutate(() => {
    if (!ID.test(value) || program.rules.some((item, i) => i !== selected && item.id === value)) throw new Error('Rule ID must be unique lowercase text.');
    rule.id = value;
  })));
  host.append(field('Event', rule.event.kind, value => mutate(() => { rule.event = value === 'signal' ? { kind: value, id: 'new-signal' } : value === 'input' ? { kind: value, action: 'confirm', phase: 'just-pressed' } : value === 'contact' ? { kind: value, left: 'hero', right: 'target', leftRole: 'hit', rightRole: 'hurt', phase: 'enter' } : value === 'timer' ? { kind: value, id: newId('timer', new Set(program.rules.filter(item => item.event.kind === 'timer').map(item => item.event.id))), seconds: 1, repeat: false, autostart: true } : { kind: value }; }), ['enter', 'exit', 'tick', 'input', 'signal', 'contact', 'timer']));
  if (rule.event.kind === 'signal') host.append(field('Signal ID', rule.event.id, value => mutate(() => { rule.event.id = value; })));
  if (rule.event.kind === 'input') {
    host.append(field('Input action (from InputPreset or code)', rule.event.action, value => mutate(() => { rule.event.action = value; })));
    host.append(field('Input phase', rule.event.phase, value => mutate(() => { rule.event.phase = value; }), ['pressed', 'just-pressed', 'just-released']));
  }
  if (rule.event.kind === 'contact') {
    host.append(field('Left scene object', rule.event.left, value => mutate(() => { rule.event.left = value; })));
    host.append(field('Right scene object', rule.event.right, value => mutate(() => { rule.event.right = value; })));
    host.append(field('Left frame region role', rule.event.leftRole, value => mutate(() => { rule.event.leftRole = value; }), ['body', 'hurt', 'hit', 'trigger', 'interaction']));
    host.append(field('Right frame region role', rule.event.rightRole, value => mutate(() => { rule.event.rightRole = value; }), ['body', 'hurt', 'hit', 'trigger', 'interaction']));
    host.append(field('Contact phase', rule.event.phase, value => mutate(() => { rule.event.phase = value; }), ['enter', 'stay', 'exit']));
  }
  if (rule.event.kind === 'timer') {
    host.append(field('Timer ID', rule.event.id, value => mutate(() => {
      if (!ID.test(value) || program.rules.some(item => item !== rule && item.event.kind === 'timer' && item.event.id === value)) throw new Error('Timer ID must be unique lowercase text.');
      const old = rule.event.id; rule.event.id = value;
      for (const item of program.rules) for (const action of item.actions) if ((action.kind === 'start-timer' || action.kind === 'stop-timer') && action.timer === old) action.timer = value;
    })));
    host.append(field('Seconds', rule.event.seconds, value => mutate(() => { rule.event.seconds = Number(value); })));
    host.append(field('Repeat', String(rule.event.repeat), value => mutate(() => { rule.event.repeat = value === 'true'; }), ['false', 'true']));
    host.append(field('Start on scene entry', String(rule.event.autostart !== false), value => mutate(() => { rule.event.autostart = value === 'true'; }), ['true', 'false']));
  }
  host.append(element('h2', 'Conditions'));
  for (const [index, condition] of rule.conditions.entries()) {
    const card = element('div', undefined, 'card');
    card.dataset.nodeKind = 'condition'; card.dataset.nodeIndex = String(index);
    card.append(field('Variable', condition.variable, value => mutate(() => { condition.variable = value; condition.value = program.variables.find(item => item.id === value)?.initial ?? 0; }), program.variables.map(item => item.id)));
    card.append(field('Compare', condition.operator, value => mutate(() => { condition.operator = value; }), ['eq', 'ne', 'lt', 'lte', 'gt', 'gte']));
    card.append(field('Value', condition.value, value => mutate(() => { condition.value = parse(value, program.variables.find(item => item.id === condition.variable)?.type); })));
    card.append(button('↑', () => mutate(() => { if (index > 0) moveBehaviorNode(program, selected, 'condition', index, index - 1); })));
    card.append(button('↓', () => mutate(() => { if (index + 1 < rule.conditions.length) moveBehaviorNode(program, selected, 'condition', index, index + 1); })));
    card.append(button('Duplicate', () => mutate(() => { rule.conditions.splice(index + 1, 0, structuredClone(condition)); })));
    card.append(button('Remove', () => mutate(() => { rule.conditions.splice(index, 1); })));
    host.append(card);
  }
  host.append(button('Add condition', () => mutate(() => {
    const variable = program.variables[0]; if (!variable) throw new Error('Add a variable first.');
    rule.conditions.push({ variable: variable.id, operator: 'eq', value: variable.initial });
  })));
  host.append(element('h2', 'Ordered actions'));
  for (const [index, action] of rule.actions.entries()) {
    const card = element('div', undefined, 'card');
    card.dataset.nodeKind = 'action'; card.dataset.nodeIndex = String(index);
    card.append(field('Action', action.kind, value => mutate(() => { rule.actions[index] = actionDefault(value); }), ['set', 'add', 'emit', 'move-object', 'move-grid-object', 'interact-grid', 'set-velocity', 'jump-object', 'start-timer', 'stop-timer', 'play-timeline', 'stop-timeline', 'switch-scene', 'play-sound', 'set-sprite', 'play-animation', 'save-state', 'load-state', 'extension']));
    if (action.kind === 'set' || action.kind === 'add') {
      const choices = program.variables.filter(item => action.kind !== 'add' || item.type === 'number').map(item => item.id);
      card.append(field('Variable', action.variable, value => mutate(() => { action.variable = value; action.value = action.kind === 'add' ? 1 : program.variables.find(item => item.id === value)?.initial ?? 0; }), choices));
      card.append(field('Value', action.value, value => mutate(() => { action.value = parse(value, action.kind === 'add' ? 'number' : program.variables.find(item => item.id === action.variable)?.type); })));
    } else if (action.kind === 'emit') card.append(field('Signal ID', action.signal, value => mutate(() => { action.signal = value; })));
    else if (action.kind === 'move-object') {
      card.append(field('Scene object name', action.object, value => mutate(() => { action.object = value; })));
      card.append(field('Speed X, pixels/second', action.vx, value => mutate(() => { action.vx = Number(value); })));
      card.append(field('Speed Y, pixels/second', action.vy, value => mutate(() => { action.vy = Number(value); })));
    } else if (action.kind === 'switch-scene') card.append(field('Destination scene', action.scene, value => mutate(() => { action.scene = value; }), project.index.resources.filter(item => item.kind === 'scene').map(item => item.id)));
    else if (action.kind === 'move-grid-object') {
      card.append(field('Placed object', action.object, value => mutate(() => { action.object = value; }), project.sceneData.get($('scenes').value)?.elements.map(item => item.name) ?? []));
      card.append(field('Column step (-1, 0, 1)', action.dc, value => mutate(() => { action.dc = Number(value); }), ['-1', '0', '1']));
      card.append(field('Row step (-1, 0, 1)', action.dr, value => mutate(() => { action.dr = Number(value); }), ['-1', '0', '1']));
    }
    else if (action.kind === 'interact-grid') {
      const objects = project.sceneData.get($('scenes').value)?.elements.map(item => item.name) ?? [];
      card.append(field('Actor', action.actor, value => mutate(() => { action.actor = value; }), objects));
      card.append(field('Interaction target', action.target, value => mutate(() => { action.target = value; }), objects));
      card.append(field('Success signal', action.signal, value => mutate(() => { action.signal = value; })));
    }
    else if (action.kind === 'play-sound') card.append(field('Managed sound', action.sound, value => mutate(() => { action.sound = value; }), project.index.resources.filter(item => item.kind === 'sound' && item.format === 'maverick-sound-v1').map(item => item.id)));
    else if (action.kind === 'set-sprite') {
      card.append(field('Scene object name', action.object, value => mutate(() => { action.object = value; })));
      card.append(field('Managed frame sheet/frame', action.frame, value => mutate(() => { action.frame = value; })));
    }
    else if (action.kind === 'play-animation') {
      card.append(field('Visual object name or self', action.object, value => mutate(() => { action.object = value; })));
      card.append(field('Managed clip', action.clip, value => mutate(() => { action.clip = value; }), project.index.resources.filter(item => item.kind === 'animation' && item.format === 'maverick-clip-v1').map(item => item.id)));
      card.append(field('Restart from first frame', String(action.restart ?? false), value => mutate(() => { action.restart = value === 'true'; }), ['false', 'true']));
    }
    else if (action.kind === 'set-velocity') {
      card.append(field('Visual body name or self', action.object, value => mutate(() => { action.object = value; })));
      card.append(field('Axis', action.axis, value => mutate(() => { action.axis = value; }), ['x', 'y']));
      card.append(field('Pixels per second', action.value, value => mutate(() => { action.value = Number(value); })));
    }
    else if (action.kind === 'jump-object') {
      card.append(field('Visual body name or self', action.object, value => mutate(() => { action.object = value; })));
      card.append(field('Upward speed, pixels per second', action.speed, value => mutate(() => { action.speed = Number(value); })));
    }
    else if (action.kind === 'start-timer' || action.kind === 'stop-timer') {
      card.append(field('Timer', action.timer, value => mutate(() => { action.timer = value; }), program.rules.filter(item => item.event.kind === 'timer').map(item => item.event.id)));
      if (action.kind === 'start-timer') card.append(field('Restart countdown', String(action.restart ?? false), value => mutate(() => { action.restart = value === 'true'; }), ['false', 'true']));
    }
    else if (action.kind === 'play-timeline' || action.kind === 'stop-timeline') {
      card.append(field('Object timeline', action.timeline, value => mutate(() => { action.timeline = value; }), (program.timelines ?? []).map(item => item.id)));
      if (action.kind === 'play-timeline') card.append(field('Restart from beginning', String(action.restart ?? true), value => mutate(() => { action.restart = value === 'true'; }), ['true', 'false']));
    }
    else if (action.kind === 'save-state' || action.kind === 'load-state') card.append(field('Save slot', action.slot, value => mutate(() => { action.slot = value; })));
    else {
      card.append(field('Custom action', action.id, value => mutate(() => { rule.actions[index] = actionDefault('extension'); rule.actions[index].id = value;
        const definition = program.requiredExtensions.find(item => item.id === value);
        rule.actions[index].args = Object.fromEntries(Object.entries(definition?.parameters ?? {}).map(([name, type]) => [name, type === 'number' ? 0 : type === 'boolean' ? false : '']));
      }), program.requiredExtensions.map(item => item.id)));
      for (const [name, type] of Object.entries(program.requiredExtensions.find(item => item.id === action.id)?.parameters ?? {})) {
        card.append(field(name, action.args[name], value => mutate(() => { action.args[name] = parse(value, type); })));
      }
    }
    card.append(button('↑', () => mutate(() => { if (index > 0) [rule.actions[index - 1], rule.actions[index]] = [rule.actions[index], rule.actions[index - 1]]; })));
    card.append(button('↓', () => mutate(() => { if (index + 1 < rule.actions.length) [rule.actions[index], rule.actions[index + 1]] = [rule.actions[index + 1], rule.actions[index]]; })));
    card.append(button('Duplicate', () => mutate(() => { rule.actions.splice(index + 1, 0, structuredClone(action)); })));
    card.append(button('Remove', () => mutate(() => { rule.actions.splice(index, 1); })));
    host.append(card);
  }
  host.append(button('Add action', () => mutate(() => { rule.actions.push(actionDefault('set')); })));
}
function render() {
  const chosenScene = $('scenes').value, chosenObject = $('objects').value;
  $('behaviors').replaceChildren(new Option('New behavior', ''));
  for (const item of project?.index.resources.filter(resource => resource.kind === 'behavior') ?? []) $('behaviors').add(new Option(item.id, item.id));
  $('scenes').replaceChildren();
  for (const item of project?.index.resources.filter(resource => resource.kind === 'scene') ?? []) $('scenes').add(new Option(item.id, item.id));
  if (chosenScene && [...$('scenes').options].some(option => option.value === chosenScene)) $('scenes').value = chosenScene;
  renderObjects(chosenObject);
  const existing = project?.index.resources.find(item => item.kind === 'behavior' && item.id === program?.id);
  $('behaviors').value = existing?.id ?? '';
  $('behavior-id').value = program?.id ?? '';
  $('behavior-id').disabled = Boolean(existing);
  $('source').textContent = program ? `Source: src/content/behaviors/${program.id}.behavior.json` : 'Source: —';
  $('undo').disabled = history.length === 0; $('redo').disabled = future.length === 0;
  variables(); extensions(); timelines(); rules(); inspector(); graph();
}
function renderObjects(preferred = '') {
  $('objects').replaceChildren(new Option('Scene rules', ''));
  for (const item of project?.sceneData?.get($('scenes').value)?.elements ?? []) $('objects').add(new Option(item.name, item.name));
  if (preferred && [...$('objects').options].some(option => option.value === preferred)) $('objects').value = preferred;
}
function discard() { return !dirty || window.confirm('Discard unsaved behavior edits?'); }
function stubs() { return Object.fromEntries(program.requiredExtensions.map(item => [item.id, { parameters: item.parameters, run() {} }])); }
function previewHost() { return {
  input: {
    hasAction: () => true,
    isActionPressed: action => previewInput?.action === action && previewInput.phase === 'pressed',
    isActionJustPressed: action => previewInput?.action === action && previewInput.phase === 'just-pressed',
    isActionJustReleased: action => previewInput?.action === action && previewInput.phase === 'just-released',
  },
  moveObject: (name, dx, dy) => previewEffects.push(`Move ${name} by (${dx.toFixed(2)}, ${dy.toFixed(2)}) pixels`),
  moveGridObject: (name, dc, dr) => { previewEffects.push(`Grid step ${name} by (${dc}, ${dr}) cells`); return true; },
  interactGrid: (actor, target) => { previewEffects.push(`Interact ${actor} with ${target} if adjacent`); return $('trace-contact').checked; },
  switchScene: id => previewEffects.push(`Switch to scene ${id}`),
  playSound: id => previewEffects.push(`Play sound ${id}`),
  setSprite: (name, frame) => previewEffects.push(`Set ${name} sprite to ${frame}`),
  playAnimation: (name, clip, restart) => previewEffects.push(`Play ${clip} on ${name}${restart ? ' from start' : ''}`),
  setVelocity: (name, axis, value) => previewEffects.push(`Set ${name} velocity ${axis} to ${value} px/s`),
  setTimelineProperty: (name, property, value) => previewEffects.push(`Timeline ${name}.${property} = ${value.toFixed(2)}`),
  jumpObject: (name, speed) => { previewEffects.push(`Jump ${name} at ${speed} px/s if grounded`); return true; },
  contact: () => $('trace-contact').checked,
  saveState: (slot, snapshot) => { previewSaves.set(`${snapshot.programId}/${slot}`, structuredClone(snapshot)); previewEffects.push(`Saved ${slot}`); },
  loadState: (slot, programId) => { previewEffects.push(`Loaded ${slot}`); return structuredClone(previewSaves.get(`${programId}/${slot}`) ?? null); },
}; }
function showTrace(line) { $('trace').textContent = `${line}\nVariables: ${JSON.stringify(Object.fromEntries(program.variables.map(item => [item.id, runner.get(item.id)])))}${previewEffects.length ? `\nRequests: ${previewEffects.join('; ')}` : ''}`; previewEffects = []; }

$('open').onclick = async () => { try {
  if (!discard()) return;
  if (!window.showDirectoryPicker) throw new Error('Folder access requires localhost or HTTPS in a supported browser.');
  project = await openBehaviorProject(await window.showDirectoryPicker({ mode: 'read' }));
  program = null; selected = -1; dirty = false; history = []; future = []; stopTrace(); connectPlayTrace(); render(); status(`Opened ${project.index.projectId}.`);
  $('save-local').disabled = !await detectIdeService(project);
  $('export-web').disabled = $('save-local').disabled;
  $('recover').disabled = $('save-local').disabled;
} catch (error) { if (error?.name !== 'AbortError') status(error.message, true); } };
$('behaviors').onchange = async () => { try {
  if (!discard()) { render(); return; }
  const id = $('behaviors').value;
  program = id ? (await readManagedBehavior(project, id)).program : null;
  selected = program?.rules.length ? 0 : -1; dirty = false; history = []; future = []; stopTrace(); render();
  if (id) {
    const scene = project.index.resources.find(item => item.kind === 'scene' && (item.behaviorIds ?? []).includes(id));
    const object = [...project.sceneData].flatMap(([sceneId, data]) => data.elements
      .filter(element => (element.behaviorIds ?? []).includes(id)).map(element => ({ sceneId, name: element.name })))[0];
    if (scene) { $('scenes').value = scene.id; renderObjects(); }
    else if (object) { $('scenes').value = object.sceneId; renderObjects(object.name); }
  }
  if (id) status(`Opened behavior ${id}.`);
} catch (error) { status(error.message, true); } };
$('scenes').onchange = () => renderObjects();
$('new').onclick = () => { try {
  if (!project) throw new Error('Open a schema v6 project first.');
  if (!discard()) return;
  const id = window.prompt('New behavior ID:'); if (id === null) return;
  if (!ID.test(id) || project.index.resources.some(item => item.kind === 'behavior' && item.id === id)) throw new Error('Choose a new lowercase behavior ID.');
  program = { schemaVersion: 1, id, variables: [], requiredExtensions: [], timelines: [], rules: [] };
  selected = -1; dirty = true; history = []; future = []; stopTrace(); render(); status(`New behavior ${id}. Add variables and rules, then export a checked save.`);
} catch (error) { status(error.message, true); } };
$('behavior-id').onchange = () => { try { mutate(() => { const id = $('behavior-id').value.trim(); if (!ID.test(id) || project.index.resources.some(item => item.kind === 'behavior' && item.id === id)) throw new Error('Choose a new lowercase behavior ID.'); program.id = id; }); } catch (error) { status(error.message, true); } };
$('add-variable').onclick = () => { try { mutate(() => { program.variables.push({ id: newId('variable', new Set(program.variables.map(item => item.id))), type: 'number', initial: 0, scope: 'scene' }); }); } catch (error) { status(error.message, true); } };
$('add-extension').onclick = () => { try { mutate(() => { program.requiredExtensions.push({ id: newId('custom-action', new Set(program.requiredExtensions.map(item => item.id))), parameters: {} }); }); } catch (error) { status(error.message, true); } };
$('add-timeline').onclick = () => { try { mutate(() => {
  const id = newId('timeline', new Set((program.timelines ?? []).map(item => item.id)));
  const object = $('objects').value || project.sceneData.get($('scenes').value)?.elements[0]?.name;
  if (!object) throw new Error('Choose a scene with an object before adding a timeline.');
  (program.timelines ??= []).push({ id, duration: 1, loop: false, tracks: [
    { object, property: 'x', keyframes: [{ time: 0, value: 0 }, { time: 1, value: 100 }] },
  ], cues: [] });
}); } catch (error) { status(error.message, true); } };
$('add-rule').onclick = () => { try { mutate(() => { program.rules.push({ id: newId('rule', new Set(program.rules.map(item => item.id))), event: { kind: 'tick' }, conditions: [], actions: [] }); selected = program.rules.length - 1; }); } catch (error) { status(error.message, true); } };
$('undo').onclick = () => { if (!history.length) return; future.push(JSON.stringify(program)); program = JSON.parse(history.pop()); selected = Math.min(selected, program.rules.length - 1); stopTrace(); render(); };
$('redo').onclick = () => { if (!future.length) return; history.push(JSON.stringify(program)); program = JSON.parse(future.pop()); selected = Math.min(selected, program.rules.length - 1); stopTrace(); render(); };
$('save').onclick = () => { try {
  if (!program || !project) throw new Error('Open or create a behavior first.');
  const bundle = createBehaviorBundle(project, program, $('scenes').value, $('objects').value);
  const url = URL.createObjectURL(new Blob([JSON.stringify(bundle, null, 2) + '\n'], { type: 'application/json' }));
  const link = element('a'); link.href = url; link.download = `${program.id}.behavior-bundle.json`; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  status(`Exported checked behavior ${program.id}. Apply with npm run apply:project, then reopen the folder.`);
} catch (error) { status(error.message, true); } };
$('save-local').onclick = async () => { try {
  if (!program || !project) throw new Error('Open or create a behavior first.');
  const id = program.id, sceneId = $('scenes').value, objectName = $('objects').value;
  const bundle = createBehaviorBundle(project, program, sceneId, objectName);
  await applyIdeBundle(project, bundle);
  project = await openBehaviorProject(project.directory);
  program = (await readManagedBehavior(project, id)).program;
  selected = Math.min(selected, program.rules.length - 1); dirty = false; history = []; future = []; render();
  $('scenes').value = sceneId; renderObjects(objectName);
  status(`Saved ${id} to ${project.index.projectId}, checked and reopened.`);
} catch (error) { status(error.message, true); } };
for (const control of document.querySelectorAll('[data-check]')) control.onclick = async () => { try {
  if (!project) throw new Error('Open a project first.');
  const kind = control.dataset.check;
  $('checks').textContent = `Running ${kind}…`;
  const result = await runIdeCheck(project, kind);
  $('checks').textContent = result.output || `${kind} passed.`;
  status(`${kind} completed for ${project.index.projectId}.`);
} catch (error) { showIdeError($('checks'), error); status(error.message, true); } };
$('export-web').onclick = async () => { try {
  if (!project) throw new Error('Open a project first.');
  $('checks').textContent = 'Checking, building and exporting web game…';
  await downloadIdeWebExport(project);
  $('checks').textContent = 'Checked web build exported as a ZIP.';
  status(`Exported ${project.index.projectId} for web hosting.`);
} catch (error) { showIdeError($('checks'), error); status(error.message, true); } };
$('recover').onclick = async () => { try {
  if (!project) throw new Error('Open a project first.');
  const result = await runIdeRecover(project);
  $('checks').textContent = `${result.output}\nReopen the project folder to refresh the editor.`;
  status(`Recovered ${project.index.projectId}. Reopen the project folder.`);
} catch (error) { showIdeError($('checks'), error); status(error.message, true); } };
$('simulate').onclick = () => { try {
  if (!program) throw new Error('Open or create a behavior first.');
  stopTrace(); runner = new VisualBehaviorRunner(program, stubs(), previewHost());
  runner.onTrace = (id, event) => { activeRuleId = id; document.querySelectorAll('.graph-rule').forEach(node => node.classList.toggle('matched', node.dataset.ruleId === id)); showTrace(`Rule ${id} matched ${event.kind}.`); };
  runner.enter(); runner.tick(0); runner.captureContacts(); showTrace('Started.');
} catch (error) { stopTrace(); status(error.message, true); } };
$('step').onclick = () => { try { if (!runner) throw new Error('Start the trace first.'); runner.tick(1 / 60); runner.captureContacts(); showTrace('Stepped one fixed tick.'); } catch (error) { status(error.message, true); } };
$('emit').onclick = () => { try { if (!runner) throw new Error('Start the trace first.'); runner.emit($('signal').value.trim()); runner.tick(1 / 60); runner.captureContacts(); showTrace(`Emitted ${$('signal').value.trim()}.`); } catch (error) { status(error.message, true); } };
$('trigger-input').onclick = () => { try { if (!runner) throw new Error('Start the trace first.'); previewInput = { action: $('trace-input').value.trim(), phase: $('trace-phase').value }; runner.tick(1 / 60); runner.captureContacts(); showTrace(`Triggered ${previewInput.action} (${previewInput.phase}).`); previewInput = null; } catch (error) { previewInput = null; status(error.message, true); } };
render();
