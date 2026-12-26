import test from 'node:test';
import assert from 'node:assert/strict';
import { findConnectionPath, createInitialBoard, countRemainingTiles, findAllValidPairs, type PaddedGrid } from '../src/utils/onetAlgorithm';

test('initial boards have the requested number of tiles and a move', () => {
  for (const [rows, cols] of [[6, 10], [8, 12], [8, 14]]) {
    const grid = createInitialBoard(rows, cols, 16);
    assert.equal(countRemainingTiles(grid), rows * cols);
    assert.ok(findAllValidPairs(grid).length > 0);
  }
});

test('matching adjacent tiles connect and different species do not', () => {
  const grid: PaddedGrid = [
    [null, null, null, null],
    [null, { pokemonId: 1, instanceId: 'a' }, { pokemonId: 1, instanceId: 'b' }, null],
    [null, { pokemonId: 2, instanceId: 'c' }, null, null],
    [null, null, null, null],
  ];
  assert.ok(findConnectionPath(grid, { r: 1, c: 1 }, { r: 1, c: 2 }));
  assert.equal(findConnectionPath(grid, { r: 1, c: 1 }, { r: 2, c: 1 }), null);
});
