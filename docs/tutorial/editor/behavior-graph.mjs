// The v1 behavior format is an ordered rule pipeline. Graph edges follow array
// order, so a drop changes that order instead of introducing a second schema.
export function moveBehaviorNode(program, ruleIndex, kind, from, to) {
  const rule = program.rules[ruleIndex];
  const nodes = kind === 'condition' ? rule?.conditions : kind === 'action' ? rule?.actions : null;
  if (!nodes || !Number.isInteger(from) || !Number.isInteger(to)
    || from < 0 || to < 0 || from >= nodes.length || to >= nodes.length) {
    throw new Error('Choose two nodes of the same kind in one rule.');
  }
  if (from === to) return false;
  const [node] = nodes.splice(from, 1);
  nodes.splice(to, 0, node);
  return true;
}

export function behaviorNodeLabel(node) {
  if (node.kind === 'event') {
    const event = node.value;
    return event.kind === 'signal' || event.kind === 'timer' ? `${event.kind}: ${event.id}`
      : event.kind === 'input' ? `input: ${event.action} (${event.phase})`
        : event.kind === 'contact' ? `contact: ${event.left} ↔ ${event.right} (${event.phase})` : event.kind;
  }
  if (node.kind === 'condition') return `${node.value.variable} ${node.value.operator} ${node.value.value}`;
  const action = node.value;
  if (action.kind === 'extension') return `custom: ${action.id}`;
  if (action.kind === 'set' || action.kind === 'add') return `${action.kind} ${action.variable}: ${action.value}`;
  if (action.kind === 'emit') return `emit: ${action.signal}`;
  if (action.kind === 'switch-scene') return `scene: ${action.scene}`;
  if (action.kind === 'play-sound') return `sound: ${action.sound}`;
  if (action.kind === 'set-sprite') return `sprite: ${action.object} → ${action.frame}`;
  if (action.kind === 'play-animation') return `clip: ${action.object} → ${action.clip}`;
  if (action.kind === 'move-grid-object') return `grid step: ${action.object} (${action.dc}, ${action.dr})`;
  if (action.kind === 'interact-grid') return `interact: ${action.actor} → ${action.target}`;
  if (action.kind === 'start-timer' || action.kind === 'stop-timer') return `${action.kind}: ${action.timer}`;
  if (action.kind === 'play-timeline' || action.kind === 'stop-timeline') return `${action.kind}: ${action.timeline}`;
  if (action.kind === 'save-state' || action.kind === 'load-state') return `${action.kind}: ${action.slot}`;
  return action.kind;
}
