const stableId = /^[a-z][a-z0-9-]*$/;
const fail = message => { throw new Error(message); };

export function validateTerrainRules(map) {
  const rules = map.terrainRules ?? [];
  if (!Array.isArray(rules)) fail('Terrain rules must be a list.');
  const palette = new Set((map.palette ?? []).map(tile => tile.id));
  const names = new Set(), owners = new Map();
  for (const rule of rules) {
    if (!stableId.test(rule?.id ?? '') || names.has(rule.id)) fail(`Invalid or duplicate terrain rule ${String(rule?.id)}.`);
    names.add(rule.id);
    if (!rule.variants || typeof rule.variants !== 'object' || Array.isArray(rule.variants) || Object.keys(rule.variants).length !== 16) fail(`Terrain ${rule.id} needs all 16 neighbor masks.`);
    for (let mask = 0; mask < 16; mask++) {
      const tile = rule.variants[String(mask)];
      if (!palette.has(tile)) fail(`Terrain ${rule.id} mask ${mask} needs a palette tile.`);
      const other = owners.get(tile);
      if (other && other !== rule.id) fail(`Palette tile ${tile} belongs to both ${other} and ${rule.id}.`);
      owners.set(tile, rule.id);
    }
  }
  return rules;
}

/** Resolve one painted cell and its four neighbors to ordinary palette IDs. */
export function paintTerrain(map, layerIndex, ruleId, col, row) {
  const rules = validateTerrainRules(map);
  const rule = rules.find(item => item.id === ruleId);
  if (!rule) fail(`Unknown terrain rule ${ruleId}.`);
  if (!Number.isSafeInteger(col) || !Number.isSafeInteger(row) || col < 0 || row < 0 || col >= map.columns || row >= map.rows) fail('Terrain cell is outside the map.');
  const layer = map.layers?.[layerIndex];
  if (!layer) fail(`Unknown terrain layer ${layerIndex}.`);
  const next = structuredClone(map);
  const cells = next.layers[layerIndex].data;
  const member = new Set(Object.values(rule.variants));
  const index = (x, y) => y * map.columns + x;
  cells[index(col, row)] = rule.variants['0'];
  for (const [x, y] of [[col, row], [col - 1, row], [col + 1, row], [col, row - 1], [col, row + 1]]) {
    if (x < 0 || y < 0 || x >= map.columns || y >= map.rows || !member.has(cells[index(x, y)])) continue;
    let mask = 0;
    if (y > 0 && member.has(cells[index(x, y - 1)])) mask |= 1;
    if (x < map.columns - 1 && member.has(cells[index(x + 1, y)])) mask |= 2;
    if (y < map.rows - 1 && member.has(cells[index(x, y + 1)])) mask |= 4;
    if (x > 0 && member.has(cells[index(x - 1, y)])) mask |= 8;
    cells[index(x, y)] = rule.variants[String(mask)];
  }
  return next;
}

export function eraseTerrain(map, layerIndex, col, row) {
  const rules = validateTerrainRules(map);
  if (!Number.isSafeInteger(col) || !Number.isSafeInteger(row) || col < 0 || row < 0 || col >= map.columns || row >= map.rows) fail('Terrain cell is outside the map.');
  if (!map.layers?.[layerIndex]) fail(`Unknown terrain layer ${layerIndex}.`);
  const next = structuredClone(map), cells = next.layers[layerIndex].data;
  const index = (x, y) => y * map.columns + x;
  const original = cells[index(col, row)];
  cells[index(col, row)] = null;
  const rule = rules.find(item => Object.values(item.variants).includes(original));
  if (!rule) return next;
  const member = new Set(Object.values(rule.variants));
  for (const [x, y] of [[col - 1, row], [col + 1, row], [col, row - 1], [col, row + 1]]) {
    if (x < 0 || y < 0 || x >= map.columns || y >= map.rows || !member.has(cells[index(x, y)])) continue;
    let mask = 0;
    if (y > 0 && member.has(cells[index(x, y - 1)])) mask |= 1;
    if (x < map.columns - 1 && member.has(cells[index(x + 1, y)])) mask |= 2;
    if (y < map.rows - 1 && member.has(cells[index(x, y + 1)])) mask |= 4;
    if (x > 0 && member.has(cells[index(x - 1, y)])) mask |= 8;
    cells[index(x, y)] = rule.variants[String(mask)];
  }
  return next;
}

export function normalizeTerrain(map, layerIndex) {
  const rules = validateTerrainRules(map);
  if (!map.layers?.[layerIndex]) fail(`Unknown terrain layer ${layerIndex}.`);
  const next = structuredClone(map), cells = next.layers[layerIndex].data;
  for (const rule of rules) {
    const member = new Set(Object.values(rule.variants));
    const original = [...cells];
    const at = (x, y) => x < 0 || y < 0 || x >= map.columns || y >= map.rows ? null : original[y * map.columns + x];
    for (let row = 0; row < map.rows; row++) for (let col = 0; col < map.columns; col++) {
      const offset = row * map.columns + col;
      if (!member.has(original[offset])) continue;
      const mask = (member.has(at(col, row - 1)) ? 1 : 0) | (member.has(at(col + 1, row)) ? 2 : 0) |
        (member.has(at(col, row + 1)) ? 4 : 0) | (member.has(at(col - 1, row)) ? 8 : 0);
      cells[offset] = rule.variants[String(mask)];
    }
  }
  return next;
}
