const fail = message => { throw new Error(message); };
const positive = value => Number.isSafeInteger(value) && value > 0;
const id = value => String(value || 'layer').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '') || 'layer';
function geometry(columns, rows, width, height) {
  if (![columns, rows, width, height].every(positive) || columns * rows > 1_000_000) fail('Import requires positive integer geometry with at most one million cells.');
}
function layerId(name, used) {
  const base = /^[a-z]/.test(id(name)) ? id(name) : `layer-${id(name)}`;
  let next = base, serial = 2;
  while (used.has(next)) next = `${base}-${serial++}`;
  used.add(next); return next;
}
function translate(value, mapping, palette, source) {
  if (value === 0 || value === null) return null;
  if (!Number.isSafeInteger(value) || value < 0) fail(`${source}: tile IDs must be nonnegative integers.`);
  if (value >= 0x20000000) fail(`${source}: flipped or rotated Tiled GIDs are not supported; flatten them in the source editor.`);
  const mapped = mapping[String(value)];
  if (!mapped || !palette.has(mapped)) fail(`${source}: source tile ${value} needs a mapping to an existing Maverick palette tile.`);
  return mapped;
}

/** Import the documented finite TMJ tile-layer subset into an existing managed map palette. */
export function importTiledMap(current, source, mapping) {
  if (!source || source.type !== 'map') fail('Tiled import needs a .tmj map object.');
  if (source.infinite || source.renderorder && source.renderorder !== 'right-down') fail('Infinite or nonstandard Tiled render orders are not supported.');
  const columns = source.width, rows = source.height, tileWidth = source.tilewidth, tileHeight = source.tileheight;
  geometry(columns, rows, tileWidth, tileHeight);
  const orientation = source.orientation;
  if (!['orthogonal', 'isometric'].includes(orientation)) fail(`Tiled orientation ${String(orientation)} is not supported.`);
  if (orientation === 'isometric' && tileWidth !== tileHeight * 2) fail('Isometric Tiled tiles must have a 2:1 width-to-height ratio.');
  if (!Array.isArray(source.layers)) fail('Tiled map has no layers.');
  const palette = new Set(current.palette.map(tile => tile.id));
  const warnings = [], used = new Set(), layers = [];
  for (const layer of source.layers) {
    if (layer?.type !== 'tilelayer') { warnings.push(`Skipped ${String(layer?.name ?? 'unnamed')} (${String(layer?.type ?? 'unknown')}); only tile layers import.`); continue; }
    if (layer.encoding || layer.compression || layer.chunks || !Array.isArray(layer.data) || layer.data.length !== columns * rows) fail(`Tiled layer ${String(layer.name)} must be a finite uncompressed JSON tile array matching map geometry.`);
    if (layer.offsetx || layer.offsety || layer.x || layer.y) fail(`Tiled layer ${String(layer.name)} has an offset; flatten it before import.`);
    const values = layer.data.map(value => translate(value, mapping, palette, `Tiled layer ${String(layer.name)}`));
    layers.push({ id: layerId(layer.name, used), visible: layer.visible !== false, alpha: typeof layer.opacity === 'number' ? layer.opacity : 1,
      collisionEnabled: false, ...(current.schemaVersion === 2 ? { pass: 'ground' } : {}), data: values });
  }
  if (!layers.length) fail('Tiled map has no supported tile layers.');
  const map = { ...structuredClone(current), orientation, columns, rows, tileWidth, tileHeight, layers };
  if (map.schemaVersion === 2) { map.elevationSteps = Array(columns * rows).fill(0); delete map.cliffFaceFrames; warnings.push('Raised elevations and cliff faces were reset; TMJ has no Maverick elevation data.'); }
  return { map, warnings };
}

/** Import embedded LDtk level grid/int-grid data. External levels must be embedded first. */
export function importLDtkMap(current, source, mapping) {
  const level = Array.isArray(source?.levels) ? source.levels.length === 1 ? source.levels[0] : null : source;
  if (!level || !Array.isArray(level.layerInstances) || !level.layerInstances.length) fail('LDtk import needs one level with embedded layerInstances. Export or select a single embedded level.');
  const grids = level.layerInstances.filter(layer => positive(layer?.__gridSize));
  if (!grids.length) fail('LDtk level has no grid layers.');
  const width = grids[0].__gridSize, columns = grids[0].__cWid, rows = grids[0].__cHei;
  geometry(columns, rows, width, width);
  const palette = new Set(current.palette.map(tile => tile.id));
  const warnings = [], used = new Set(), layers = [];
  for (const layer of [...level.layerInstances].reverse()) {
    if (!layer || layer.__gridSize !== width || layer.__cWid !== columns || layer.__cHei !== rows) fail(`LDtk layer ${String(layer?.__identifier)} has mismatched grid geometry.`);
    const cells = Array(columns * rows).fill(0);
    const tiles = Array.isArray(layer.gridTiles) && layer.gridTiles.length ? layer.gridTiles : layer.autoLayerTiles;
    if (Array.isArray(tiles) && tiles.length) {
      for (const tile of tiles) {
        if (!Array.isArray(tile?.px) || !Number.isSafeInteger(tile.t) || tile.t < 0 || tile.px[0] % width || tile.px[1] % width) fail(`LDtk layer ${String(layer.__identifier)} has an unsupported tile position or ID.`);
        const col = tile.px[0] / width, row = tile.px[1] / width;
        if (col < 0 || row < 0 || col >= columns || row >= rows) fail(`LDtk layer ${String(layer.__identifier)} has a tile outside the grid.`);
        if (tile.f) fail(`LDtk layer ${String(layer.__identifier)} has flipped tiles; flatten them before import.`);
        cells[row * columns + col] = tile.t + 1;
      }
    } else if (Array.isArray(layer.intGridCsv) && layer.intGridCsv.length === cells.length) {
      for (let i = 0; i < cells.length; i++) cells[i] = layer.intGridCsv[i];
    } else { warnings.push(`Skipped ${String(layer.__identifier)}; it has no supported tiles or int grid.`); continue; }
    layers.push({ id: layerId(layer.__identifier, used), visible: layer.visible !== false, alpha: 1, collisionEnabled: false,
      ...(current.schemaVersion === 2 ? { pass: 'ground' } : {}), data: cells.map(value => translate(value, mapping, palette, `LDtk layer ${String(layer.__identifier)}`)) });
  }
  if (!layers.length) fail('LDtk level has no supported tile or int-grid layers.');
  const map = { ...structuredClone(current), orientation: 'orthogonal', columns, rows, tileWidth: width, tileHeight: width, layers, origin: { x: 0, y: 0 } };
  if (map.schemaVersion === 2) { map.elevationSteps = Array(columns * rows).fill(0); delete map.cliffFaceFrames; warnings.push('Raised elevations and cliff faces were reset; LDtk has no Maverick elevation data.'); }
  return { map, warnings };
}

function inverseMapping(mapping) {
  const inverse = new Map();
  for (const [sourceId, paletteId] of Object.entries(mapping)) {
    const number = Number(sourceId);
    if (!Number.isSafeInteger(number) || number <= 0 || !paletteId) fail('Round-trip mapping needs positive source IDs and palette tiles.');
    if (inverse.has(paletteId) && inverse.get(paletteId) !== number) fail(`Palette tile ${paletteId} maps to multiple source IDs; choose one before exporting.`);
    inverse.set(paletteId, number);
  }
  return tile => {
    if (tile === null) return 0;
    if (!inverse.has(tile)) fail(`Palette tile ${String(tile)} has no source ID mapping for round-trip export.`);
    return inverse.get(tile);
  };
}

function matchingSourceLayers(map, imported) {
  if (map.orientation !== imported.orientation || map.columns !== imported.columns || map.rows !== imported.rows ||
      map.tileWidth !== imported.tileWidth || map.tileHeight !== imported.tileHeight ||
      map.layers.length !== imported.layers.length || map.layers.some((layer, i) => layer.id !== imported.layers[i].id)) {
    fail('Map geometry, orientation or layer IDs differ from this source. Reimport the original or restore matching layers before round-trip export.');
  }
  if (map.schemaVersion === 2 && (map.elevationSteps.some(value => value !== 0) || map.cliffFaceFrames)) {
    fail('Raised Maverick elevation and cliff faces cannot round-trip to this source format.');
  }
}

/** Rewrites supported TMJ tile arrays in a copy of the supplied original; other source fields survive. */
export function roundTripTiledMap(map, original, mapping) {
  const source = structuredClone(original);
  const imported = importTiledMap(map, source, mapping).map;
  matchingSourceLayers(map, imported);
  const sourceId = inverseMapping(mapping);
  let layerIndex = 0;
  for (const layer of source.layers) if (layer?.type === 'tilelayer') {
    layer.data = map.layers[layerIndex++].data.map(sourceId);
  }
  return source;
}

/** Rewrites supported LDtk tile/int-grid cells in a copy of one embedded source level. */
export function roundTripLDtkMap(map, original, mapping) {
  const source = structuredClone(original);
  const imported = importLDtkMap(map, source, mapping).map;
  matchingSourceLayers(map, imported);
  const sourceId = inverseMapping(mapping);
  const level = Array.isArray(source.levels) ? source.levels[0] : source;
  let layerIndex = 0;
  for (const layer of [...level.layerInstances].reverse()) {
    const tiles = Array.isArray(layer.gridTiles) && layer.gridTiles.length ? layer.gridTiles : layer.autoLayerTiles;
    const intGrid = Array.isArray(layer.intGridCsv) && layer.intGridCsv.length === map.columns * map.rows;
    if (!Array.isArray(tiles) && !intGrid || Array.isArray(tiles) && !tiles.length && !intGrid) continue;
    const cells = map.layers[layerIndex++].data.map(sourceId);
    if (Array.isArray(tiles) && tiles.length) {
      const previous = new Map(tiles.map(tile => [`${tile.px[0]},${tile.px[1]}`, tile]));
      const next = [];
      for (let row = 0; row < map.rows; row++) for (let col = 0; col < map.columns; col++) {
        const gid = cells[row * map.columns + col]; if (!gid) continue;
        const px = [col * map.tileWidth, row * map.tileHeight];
        next.push({ ...(previous.get(`${px[0]},${px[1]}`) ?? {}), px, t: gid - 1 });
      }
      if (layer.gridTiles === tiles) layer.gridTiles = next;
      else layer.autoLayerTiles = next;
    } else layer.intGridCsv = cells;
  }
  return source;
}
