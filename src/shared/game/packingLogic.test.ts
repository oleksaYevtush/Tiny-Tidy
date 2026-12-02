import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { PlacedItem } from './index.ts';
import {
  ALL_LEVELS,
  applyHint,
  buildBoardGrid,
  calculateStars,
  countFilledCells,
  createInitialGameState,
  formatDuration,
  formatUtcDateString,
  getDailyChallengeForDate,
  getDailyChallengeNumber,
  getOccupiedCells,
  getShapeBounds,
  isPuzzleComplete,
  LEVEL_1,
  nextRotation,
  normalizeShape,
  placeOrMoveItem,
  removeItemFromBoard,
  resetLevelState,
  rotateItemInState,
  rotateShape,
  undoLastMove,
  validateCompletionPayload,
  validatePlacement,
} from './index.ts';

void describe('Shape normalization and rotation', () => {
  void it('normalizes shifted and negative coordinates so minX and minY become 0', () => {
    const normalized = normalizeShape([
      { x: -2, y: 3 },
      { x: -1, y: 3 },
      { x: -1, y: 4 },
    ]);

    assert.deepEqual(normalized, [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 1, y: 1 },
    ]);
  });

  void it('rotates an L-shaped piece clockwise through 90, 180, 270, and back to 0', () => {
    const socks = LEVEL_1.items.find((item) => item.id === 'socks');
    assert.ok(socks);

    const rot0 = rotateShape(socks.baseCells, 0);
    const rot90 = rotateShape(socks.baseCells, 90);
    const rot180 = rotateShape(socks.baseCells, 180);
    const rot270 = rotateShape(socks.baseCells, 270);

    assert.deepEqual(rot0, [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 1, y: 1 },
    ]);
    assert.deepEqual(rot90, [
      { x: 1, y: 0 },
      { x: 1, y: 1 },
      { x: 0, y: 1 },
    ]);
    assert.deepEqual(rot180, [
      { x: 1, y: 1 },
      { x: 0, y: 1 },
      { x: 0, y: 0 },
    ]);
    assert.deepEqual(rot270, [
      { x: 0, y: 1 },
      { x: 0, y: 0 },
      { x: 1, y: 0 },
    ]);
    assert.equal(nextRotation(270), 0);
  });

  void it('swaps bounding dimensions for rectangular shapes rotated by 90 degrees', () => {
    const book = LEVEL_1.items.find((item) => item.id === 'book');
    assert.ok(book);

    assert.deepEqual(getShapeBounds(rotateShape(book.baseCells, 0)), {
      width: 3,
      height: 2,
    });
    assert.deepEqual(getShapeBounds(rotateShape(book.baseCells, 90)), {
      width: 2,
      height: 3,
    });
  });
});

void describe('Placement validation and collisions', () => {
  void it('accepts a valid placement inside the 5x4 board', () => {
    const result = validatePlacement(
      LEVEL_1,
      'hoodie',
      { x: 0, y: 0 },
      0,
      []
    );

    assert.equal(result.valid, true);
    assert.equal(result.reason, 'valid');
    assert.equal(result.occupiedCells.length, 4);
    assert.equal(result.conflictingCells.length, 0);
  });

  void it('rejects out-of-bounds placements on all edges', () => {
    const rightOverflow = validatePlacement(
      LEVEL_1,
      'book',
      { x: 3, y: 0 },
      0,
      []
    );
    assert.equal(rightOverflow.valid, false);
    assert.equal(rightOverflow.reason, 'out-of-bounds');

    const negativeOverflow = validatePlacement(
      LEVEL_1,
      'charger',
      { x: -1, y: 0 },
      0,
      []
    );
    assert.equal(negativeOverflow.valid, false);
    assert.equal(negativeOverflow.reason, 'out-of-bounds');

    const bottomOverflow = validatePlacement(
      LEVEL_1,
      'hoodie',
      { x: 0, y: 3 },
      0,
      []
    );
    assert.equal(bottomOverflow.valid, false);
    assert.equal(bottomOverflow.reason, 'out-of-bounds');
  });

  void it('detects collisions with existing placed items', () => {
    const placed: PlacedItem[] = [
      { itemId: 'hoodie', position: { x: 0, y: 0 }, rotation: 0 },
    ];
    const result = validatePlacement(
      LEVEL_1,
      'book',
      { x: 1, y: 0 },
      0,
      placed
    );

    assert.equal(result.valid, false);
    assert.equal(result.reason, 'collision');
    assert.deepEqual(result.conflictingCells, [
      { x: 1, y: 0 },
      { x: 1, y: 1 },
    ]);
  });

  void it('excludes an already-placed item own previous cells when moving it', () => {
    const placed: PlacedItem[] = [
      { itemId: 'hoodie', position: { x: 0, y: 0 }, rotation: 0 },
      { itemId: 'book', position: { x: 2, y: 0 }, rotation: 0 },
    ];

    // Moving hoodie down by 1 overlaps its old (0,1),(1,1) cells, which must be allowed
    const moveDown = validatePlacement(
      LEVEL_1,
      'hoodie',
      { x: 0, y: 1 },
      0,
      placed
    );
    assert.equal(moveDown.valid, true);

    // Moving hoodie right into book must still collide
    const moveIntoBook = validatePlacement(
      LEVEL_1,
      'hoodie',
      { x: 1, y: 0 },
      0,
      placed
    );
    assert.equal(moveIntoBook.valid, false);
    assert.equal(moveIntoBook.reason, 'collision');
  });
});

void describe('Level 1 known solution and game state transitions', () => {
  void it('fills all 20 cells of Level 1 exactly once with the known solution', () => {
    let state = createInitialGameState(LEVEL_1);

    for (const [index, entry] of LEVEL_1.solution.entries()) {
      const outcome = placeOrMoveItem(
        LEVEL_1,
        state,
        entry.itemId,
        { x: entry.x, y: entry.y },
        entry.rotation,
        1000 + index * 1000
      );
      assert.equal(
        outcome.validation.valid,
        true,
        `Expected ${entry.itemId} to be valid`
      );
      state = outcome.state;
    }

    assert.equal(state.placedItems.length, 6);
    assert.equal(countFilledCells(LEVEL_1, state.placedItems), 20);
    assert.equal(isPuzzleComplete(LEVEL_1, state.placedItems), true);
    assert.ok(state.completedAtMs !== null);

    const grid = buildBoardGrid(LEVEL_1, state.placedItems);
    for (let y = 0; y < LEVEL_1.rows; y += 1) {
      for (let x = 0; x < LEVEL_1.cols; x += 1) {
        assert.ok(grid[y]?.[x]?.occupiedBy !== null, `Cell (${x},${y}) empty`);
      }
    }

    const totalPieceCells = LEVEL_1.items.reduce((sum, item) => {
      const placed = state.placedItems.find((p) => p.itemId === item.id);
      assert.ok(placed);
      return sum + getOccupiedCells(item, placed.position, placed.rotation).length;
    }, 0);
    assert.equal(totalPieceCells, 20);
  });

  void it('does not count invalid moves and supports undo, remove, rotate, and reset', () => {
    let state = createInitialGameState(LEVEL_1);

    // Place hoodie at (0,0)
    state = placeOrMoveItem(
      LEVEL_1,
      state,
      'hoodie',
      { x: 0, y: 0 },
      0,
      1000
    ).state;
    assert.equal(state.moves, 1);

    // Invalid placement overlapping hoodie must not increment moves
    const invalidOutcome = placeOrMoveItem(
      LEVEL_1,
      state,
      'charger',
      { x: 0, y: 0 },
      0,
      2000
    );
    assert.equal(invalidOutcome.validation.valid, false);
    assert.equal(invalidOutcome.state.moves, 1);

    // Rotate charger in inventory
    const rotInv = rotateItemInState(LEVEL_1, state, 'charger', 2500);
    assert.equal(rotInv.rotated, true);
    assert.equal(rotInv.state.pendingRotations['charger'], 90);
    state = rotInv.state;

    // Place rotated charger vertically at (0, 2)
    state = placeOrMoveItem(
      LEVEL_1,
      state,
      'charger',
      { x: 0, y: 2 },
      90,
      3000
    ).state;
    assert.equal(state.placedItems.length, 2);

    // Undo restores to 1 placed item
    state = undoLastMove(state);
    assert.equal(state.placedItems.length, 1);

    // Remove hoodie returns to 0 placed items
    state = removeItemFromBoard(state, 'hoodie');
    assert.equal(state.placedItems.length, 0);

    // Reset clears everything cleanly
    const reset = resetLevelState(LEVEL_1);
    assert.equal(reset.placedItems.length, 0);
    assert.equal(reset.moves, 0);
    assert.equal(reset.history.length, 0);
  });

  void it('solves Level 1 cleanly via the hint system even if misplaced items exist', () => {
    let state = createInitialGameState(LEVEL_1);
    // Deliberately misplace charger where book belongs
    state = placeOrMoveItem(
      LEVEL_1,
      state,
      'charger',
      { x: 2, y: 0 },
      0,
      1000
    ).state;

    let steps = 0;
    while (!isPuzzleComplete(LEVEL_1, state.placedItems) && steps < 12) {
      const res = applyHint(LEVEL_1, state, 2000 + steps * 500);
      assert.ok(res.hintedEntry !== null);
      state = res.state;
      steps += 1;
    }

    assert.equal(isPuzzleComplete(LEVEL_1, state.placedItems), true);
  });

  void it('computes stars and formatted duration accurately', () => {
    assert.equal(calculateStars(6, 6, 0), 3);
    assert.equal(calculateStars(8, 6, 0), 3);
    assert.equal(calculateStars(9, 6, 0), 2);
    assert.equal(calculateStars(7, 6, 1), 2);
    assert.equal(calculateStars(20, 6, 2), 1);
    assert.equal(formatDuration(65), '1:05');
  });
});

void describe('All curated daily puzzle levels and deterministic selection', () => {
  void it('verifies every configured level solution fills its board area with zero overlaps', () => {
    assert.ok(ALL_LEVELS.length >= 3);

    for (const level of ALL_LEVELS) {
      const expectedArea = level.cols * level.rows;
      const itemCellSum = level.items.reduce(
        (sum, item) => sum + item.baseCells.length,
        0
      );
      assert.equal(
        itemCellSum,
        expectedArea,
        `${level.id} items sum (${itemCellSum}) must equal board area (${expectedArea})`
      );

      let state = createInitialGameState(level);
      for (const [idx, entry] of level.solution.entries()) {
        const outcome = placeOrMoveItem(
          level,
          state,
          entry.itemId,
          { x: entry.x, y: entry.y },
          entry.rotation,
          1000 + idx * 500
        );
        assert.equal(
          outcome.validation.valid,
          true,
          `${level.id}: expected ${entry.itemId} placement to be valid (got ${outcome.validation.reason})`
        );
        state = outcome.state;
      }

      assert.equal(
        isPuzzleComplete(level, state.placedItems),
        true,
        `${level.id} must be complete after applying its solution`
      );
      assert.equal(
        countFilledCells(level, state.placedItems),
        expectedArea,
        `${level.id} must fill all ${expectedArea} cells`
      );
    }
  });

  void it('selects the same daily puzzle deterministically for a given UTC date', () => {
    const day1A = getDailyChallengeForDate('2026-12-01');
    const day1B = getDailyChallengeForDate('2026-12-01');
    const day2 = getDailyChallengeForDate('2026-12-02');
    const day3 = getDailyChallengeForDate('2026-12-03');

    assert.equal(day1A.challengeId, 'daily-2026-12-01');
    assert.equal(day1A.level.id, day1B.level.id);
    assert.equal(getDailyChallengeNumber('2026-12-01'), 1);
    assert.equal(getDailyChallengeNumber('2026-12-02'), 2);
    assert.equal(day1A.level.id, 'weekend-getaway');
    assert.equal(day2.level.id, 'cozy-cabin-trip');
    assert.equal(day3.level.id, 'sunny-city-break');
    assert.equal(
      formatUtcDateString(new Date('2026-12-05T23:59:59Z')),
      '2026-12-05'
    );
  });
});

void describe('Completion payload validation and anti-spam guards', () => {
  void it('accepts valid daily completion payloads and rejects invalid or spoofed inputs', () => {
    const valid = validateCompletionPayload(
      {
        challengeId: 'daily-2026-12-01',
        levelId: 'weekend-getaway',
        moves: 6,
        elapsedSeconds: 42,
        hintsUsed: 0,
        stars: 3,
      },
      'daily-2026-12-01'
    );
    assert.equal(valid.ok, true);

    const wrongChallenge = validateCompletionPayload(
      {
        challengeId: 'daily-2099-01-01',
        levelId: 'weekend-getaway',
        moves: 6,
        elapsedSeconds: 42,
        hintsUsed: 0,
        stars: 3,
      },
      'daily-2026-12-01'
    );
    assert.equal(wrongChallenge.ok, false);

    const impossibleMoves = validateCompletionPayload(
      {
        challengeId: 'daily-2026-12-01',
        levelId: 'weekend-getaway',
        moves: 2,
        elapsedSeconds: 10,
        hintsUsed: 0,
        stars: 3,
      },
      'daily-2026-12-01'
    );
    assert.equal(impossibleMoves.ok, false);

    const invalidStars = validateCompletionPayload(
      {
        challengeId: 'daily-2026-12-01',
        levelId: 'weekend-getaway',
        moves: 6,
        elapsedSeconds: 10,
        hintsUsed: 0,
        stars: 5,
      },
      'daily-2026-12-01'
    );
    assert.equal(invalidStars.ok, false);
  });
});
