/** Scene hierarchy operations shared by the editor controls and focused checks. */
function copy(data) { return structuredClone(data); }

function elementsByName(data) {
  const entries = new Map(data.elements.map(element => [element.name, element]));
  if (entries.size !== data.elements.length) throw new Error('Scene has duplicate element names.');
  return entries;
}

function requireNames(byName, names) {
  const selected = new Set(names);
  if (!selected.size) throw new Error('Select at least one object.');
  for (const name of selected) if (!byName.has(name)) throw new Error(`Unknown scene object '${name}'.`);
  return selected;
}

function worldPosition(byName, name, visiting = new Set()) {
  if (visiting.has(name)) throw new Error(`Cyclic parent chain at '${name}'.`);
  const element = byName.get(name);
  if (!element) throw new Error(`Missing parent '${name}'.`);
  visiting.add(name);
  const parent = element.parent ? worldPosition(byName, element.parent, visiting) : { x: 0, y: 0 };
  visiting.delete(name);
  return { x: parent.x + element.pos.x, y: parent.y + element.pos.y };
}

function descendants(byName, name) {
  const result = new Set();
  const visit = parent => {
    for (const [childName, element] of byName) if (element.parent === parent && !result.has(childName)) {
      result.add(childName);
      visit(childName);
    }
  };
  visit(name);
  return result;
}

/** Hierarchy rows retain scene insertion order within each parent. */
export function hierarchyRows(data) {
  const byName = elementsByName(data);
  const rows = [];
  const visit = (parent, depth) => {
    for (const element of data.elements) if ((element.parent || null) === parent) {
      rows.push({ name: element.name, depth });
      visit(element.name, depth + 1);
    }
  };
  visit(null, 0);
  if (rows.length !== byName.size) throw new Error('Scene hierarchy has a missing parent or cycle.');
  return rows;
}

export function editorView(data) {
  const names = new Set(data.elements.map(element => element.name));
  const raw = data.metadata?.maverickEditor ?? {};
  const read = key => new Set(Array.isArray(raw[key]) ? raw[key].filter(name => typeof name === 'string' && names.has(name)) : []);
  return { locked: read('locked'), hidden: read('hidden') };
}

/** Lock and hide are editor-view flags; they do not change built-game visibility. */
export function setEditorFlag(data, names, flag, enabled) {
  if (!['locked', 'hidden'].includes(flag)) throw new Error(`Unknown editor flag '${flag}'.`);
  const next = copy(data), byName = elementsByName(next), selected = requireNames(byName, names);
  const view = editorView(next);
  for (const name of selected) enabled ? view[flag].add(name) : view[flag].delete(name);
  next.metadata = { ...(next.metadata ?? {}), maverickEditor: {
    ...(next.metadata?.maverickEditor ?? {}),
    locked: [...view.locked].sort(), hidden: [...view.hidden].sort(),
  } };
  return next;
}

/** Change parent without moving the selected objects in world coordinates. */
export function reparentElements(data, names, parentName = null) {
  const next = copy(data), byName = elementsByName(next), selected = requireNames(byName, names);
  if (parentName !== null && !byName.has(parentName)) throw new Error(`Unknown parent '${parentName}'.`);
  if (parentName !== null && selected.has(parentName)) throw new Error('An object cannot parent itself or another selected object.');
  const parent = parentName ? byName.get(parentName) : null;
  if (parent?.gridPlacement) throw new Error('A map-placed object cannot be a hierarchy parent.');
  const targetWorld = parentName ? worldPosition(byName, parentName) : { x: 0, y: 0 };
  const original = new Map([...selected].map(name => [name, worldPosition(byName, name)]));
  for (const name of selected) {
    const element = byName.get(name);
    if (element.gridPlacement) throw new Error('A map-placed object cannot be reparented.');
    if (parentName && descendants(byName, name).has(parentName)) throw new Error(`Parenting '${name}' under '${parentName}' would create a cycle.`);
  }
  for (const name of selected) {
    const element = byName.get(name), world = original.get(name);
    if (parentName) element.parent = parentName;
    else delete element.parent;
    element.pos = { x: world.x - targetWorld.x, y: world.y - targetWorld.y };
  }
  hierarchyRows(next);
  return next;
}

/** Move selection in world space once, even when selected parents have selected children. */
export function translateElements(data, names, dx, dy) {
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) throw new Error('Move distance must be finite.');
  const next = copy(data), byName = elementsByName(next), selected = requireNames(byName, names);
  for (const name of selected) {
    const element = byName.get(name);
    if (element.gridPlacement) throw new Error('Map-placed objects move by grid cell in Map Studio.');
    let parent = element.parent;
    let ancestorSelected = false;
    while (parent) { if (selected.has(parent)) { ancestorSelected = true; break; } parent = byName.get(parent)?.parent; }
    if (!ancestorSelected) element.pos = { x: element.pos.x + dx, y: element.pos.y + dy };
  }
  return next;
}

/** Resize one free-positioned instance from an on-canvas corner, in logical pixels. */
export function resizeElement(data, name, corner, dx, dy) {
  if (!['nw', 'ne', 'sw', 'se'].includes(corner) || !Number.isFinite(dx) || !Number.isFinite(dy)) throw new Error('Invalid resize handle or distance.');
  const next = copy(data), element = elementsByName(next).get(name);
  if (!element) throw new Error(`Unknown scene object '${name}'.`);
  if (element.gridPlacement) throw new Error('Map-placed objects cannot be resized off-grid.');
  const scale = element.size?.scale;
  if (!Number.isFinite(scale) || scale <= 0) throw new Error('Object scale must be greater than zero.');
  const oldWidth = element.size.width * scale, oldHeight = element.size.height * scale;
  const left = corner.includes('w'), top = corner.includes('n');
  const nextWidth = Math.max(4 * scale, oldWidth + (left ? -dx : dx));
  const nextHeight = Math.max(4 * scale, oldHeight + (top ? -dy : dy));
  if (left) element.pos.x += oldWidth - nextWidth;
  if (top) element.pos.y += oldHeight - nextHeight;
  element.size.width = nextWidth / scale;
  element.size.height = nextHeight / scale;
  return next;
}

/** Replace one instance's JSON scalar state without changing its reusable factory. */
export function setInstanceState(data, name, state) {
  if (!state || typeof state !== 'object' || Array.isArray(state)) throw new Error('Instance state must be a JSON object.');
  for (const [key, value] of Object.entries(state)) {
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key) || ['__proto__', 'prototype', 'constructor'].includes(key)) throw new Error(`Invalid instance state key '${key}'.`);
    if (!(value === null || typeof value === 'string' || typeof value === 'boolean' || (typeof value === 'number' && Number.isFinite(value)))) throw new Error(`Instance state '${key}' must be a finite number, string, boolean or null.`);
  }
  const next = copy(data), element = elementsByName(next).get(name);
  if (!element) throw new Error(`Unknown scene object '${name}'.`);
  element.state = { ...state };
  return next;
}

/** Align world-space axis-aligned bounds of selected objects. */
export function alignElements(data, names, axis, edge) {
  if (!['x', 'y'].includes(axis) || !['start', 'center', 'end'].includes(edge)) throw new Error('Unknown alignment mode.');
  const next = copy(data), byName = elementsByName(next), selected = requireNames(byName, names);
  if (selected.size < 2) throw new Error('Select at least two objects to align.');
  const bounds = [...selected].map(name => {
    const element = byName.get(name);
    if (element.gridPlacement) throw new Error('Map-placed objects cannot be aligned off-grid.');
    const world = worldPosition(byName, name);
    const size = axis === 'x' ? element.size.width * element.size.scale : element.size.height * element.size.scale;
    return { name, start: world[axis], size };
  });
  const min = Math.min(...bounds.map(item => item.start));
  const max = Math.max(...bounds.map(item => item.start + item.size));
  const target = edge === 'start' ? min : edge === 'end' ? max : (min + max) / 2;
  const desired = new Map(bounds.map(item => [item.name, edge === 'start' ? target : edge === 'end' ? target - item.size : target - item.size / 2]));
  const originalByName = elementsByName(data);
  const originalWorld = new Map(data.elements.map(element => [element.name, worldPosition(originalByName, element.name)]));
  for (const name of selected) {
    const element = byName.get(name), parentWorld = element.parent ? originalWorld.get(element.parent) : { x: 0, y: 0 };
    const selectedParentTarget = element.parent && desired.has(element.parent) ? desired.get(element.parent) : null;
    element.pos[axis] = desired.get(name) - (selectedParentTarget ?? parentWorld[axis]);
  }
  return next;
}

/** Remove selected objects and descendants so the scene cannot retain dangling parents. */
export function removeElements(data, names) {
  const next = copy(data), byName = elementsByName(next), selected = requireNames(byName, names);
  for (const name of [...selected]) for (const child of descendants(byName, name)) selected.add(child);
  next.elements = next.elements.filter(element => !selected.has(element.name));
  const view = editorView(next);
  for (const name of selected) { view.locked.delete(name); view.hidden.delete(name); }
  if (next.metadata?.maverickEditor) next.metadata.maverickEditor = { ...next.metadata.maverickEditor, locked: [...view.locked].sort(), hidden: [...view.hidden].sort() };
  return next;
}
