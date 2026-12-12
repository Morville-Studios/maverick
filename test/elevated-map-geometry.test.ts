import { test } from 'node:test';
import assert from 'node:assert/strict';
import { occupiedFootprintCells, pickRaisedSurface, pickRaisedTopCell, raisedGroundAnchor, raisedTopVertex, rotateFootprintOffset, validateElevatedGridGeometry, type ElevatedGridGeometry } from '../src/ElevatedMapGeometry';

function grid(orientation: 'orthogonal' | 'isometric', elevations: number[]): ElevatedGridGeometry {
  return { orientation, columns: 2, rows: 2, tileWidth: 64, tileHeight: orientation === 'isometric' ? 32 : 64,
    origin: { x: 160, y: 16 }, elevationStepPixels: 16, elevationSteps: elevations };
}

test('raised map geometry preserves flat projection and lifts tops independently of ground anchors', () => {
  const iso = grid('isometric', [0, 1, 0, 0]);
  validateElevatedGridGeometry(iso);
  assert.deepEqual(raisedTopVertex(iso, 0, 0), { x: 160, y: 16 });
  assert.deepEqual(raisedTopVertex(iso, 1, 0), { x: 192, y: 16 });
  assert.deepEqual(raisedGroundAnchor(iso, 1, 0), { x: 192, y: 32 });
  const orth = grid('orthogonal', [0, 2, 0, 0]);
  assert.deepEqual(raisedTopVertex(orth, 1, 0), { x: 224, y: -16 });
  assert.deepEqual(raisedGroundAnchor(orth, 1, 0), { x: 256, y: 16 });
});

test('raised top picking keeps inverse-floor ownership on flat shared edges and selects frontmost overlapping raised top', () => {
  const flat = grid('isometric', [0, 0, 0, 0]);
  assert.deepEqual(pickRaisedTopCell(flat, 192, 32), { col: 1, row: 0, elevationSteps: 0, surface: 'top' });
  const raised = grid('isometric', [0, 1, 0, 0]);
  assert.deepEqual(pickRaisedTopCell(raised, 192, 32), { col: 1, row: 0, elevationSteps: 1, surface: 'top' });
  assert.equal(pickRaisedTopCell(raised, -100, -100), null);
  const orth = grid('orthogonal', [0, 1, 0, 0]);
  assert.deepEqual(pickRaisedTopCell(orth, 240, 0), { col: 1, row: 0, elevationSteps: 1, surface: 'top' });
});

test('footprint quarter-turns preserve flags and explicit cutouts', () => {
  assert.deepEqual([0, 1, 2, 3].map(turn => rotateFootprintOffset(1, 0, turn as 0 | 1 | 2 | 3)), [
    { dx: 1, dy: 0 }, { dx: 0, dy: 1 }, { dx: -1, dy: 0 }, { dx: 0, dy: -1 },
  ]);
  const footprint = [
    { dx: 0, dy: 0, solid: true, interaction: false },
    { dx: 1, dy: 0, solid: false, interaction: true },
    { dx: 0, dy: 1, solid: true, interaction: false },
  ];
  assert.deepEqual(occupiedFootprintCells({ col: 4, row: 5 }, footprint, 1), [
    { col: 4, row: 5, solid: true, interaction: false },
    { col: 4, row: 6, solid: false, interaction: true },
    { col: 3, row: 5, solid: true, interaction: false },
  ]);
  assert.equal(occupiedFootprintCells({ col: 4, row: 5 }, footprint, 1).some(cell => cell.col === 3 && cell.row === 6), false);
});

test('raised surface picking distinguishes exposed west and east faces from tops', () => {
  const iso = grid('isometric', [0, 2, 0, 0]);
  assert.deepEqual(pickRaisedSurface(iso, 192, 8), { col: 1, row: 0, elevationSteps: 2, surface: 'top' });
  assert.deepEqual(pickRaisedSurface(iso, 176, 52), { col: 1, row: 0, elevationSteps: 2, surface: 'west' });
  assert.deepEqual(pickRaisedSurface(iso, 208, 52), { col: 1, row: 0, elevationSteps: 2, surface: 'east' });
  assert.equal(pickRaisedSurface(iso, -100, -100), null);
});

test('elevation and footprint geometry rejects malformed dimensions and duplicate cells', () => {
  assert.throws(() => validateElevatedGridGeometry(grid('isometric', [0, 1, -1, 0])), /Invalid elevated/);
  assert.throws(() => validateElevatedGridGeometry(grid('isometric', [0, 1])), /Invalid elevated/);
  assert.throws(() => raisedTopVertex(grid('isometric', [0, 0, 0, 0]), -1, 0), /out of bounds/);
  assert.throws(() => occupiedFootprintCells({ col: 0, row: 0 }, [
    { dx: 0, dy: 0, solid: true, interaction: false }, { dx: 0, dy: 0, solid: true, interaction: false },
  ], 0), /Duplicate/);
});
