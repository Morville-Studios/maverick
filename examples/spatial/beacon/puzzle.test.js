import test from 'node:test'
import assert from 'node:assert/strict'
import {board, signals, stages} from './puzzle.js'

test('a signal changes its neighbors without wrapping across rows', () => {
  assert.deepEqual(signals(3), [3, 6, 2])
  assert.deepEqual(signals(4), [4, 1, 7, 5])
  assert.deepEqual(board(0, []).dark, new Set([2, 4, 5, 6, 8]))
  assert.equal(board(0, [5]).dark.size, 0)
})

test('every challenge is solvable at par and hints work after arbitrary moves', () => {
  for (const stage of stages.keys()) for (let mask = 0; mask < 512; mask++) {
    const moves = []
    for (let n = 1; n <= 9; n++) if (mask & (1 << (n-1))) moves.push(n)
    const start = moves.length
    while (board(stage, moves).dark.size) {
      const {hint} = board(stage, moves)
      assert.ok(hint >= 1 && hint <= 9 && moves.length - start < 9)
      moves.push(hint)
    }
    if (!mask) assert.equal(moves.length, board(stage, []).par)
    assert.equal(board(stage, moves).hint, undefined)
  }
})
