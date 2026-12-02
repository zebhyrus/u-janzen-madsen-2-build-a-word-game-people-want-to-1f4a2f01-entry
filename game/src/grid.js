// WORDWEAVE board state: the 6x6 grid, gravity refill and new-letter drops.
// One job: own the letters on the board. Rendering and input live elsewhere.
import { GOLD_CHANCE, GRID_SIZE, bagForLevel } from './config.js';

let nextTileId = 1;

function randomLetter(level, random) {
  const bag = bagForLevel(level);
  return bag[Math.floor(random() * bag.length)];
}

function makeTile(letter, row, col, random, gold) {
  return {
    id: nextTileId++,
    letter,
    row,
    col,
    gold: gold ?? random() < GOLD_CHANCE,
    // spawnRow is where the tile starts falling from; null means already home.
    spawnRow: null,
    justLanded: false,
  };
}

/** A fresh full board for a level, every tile home in its cell. */
export function createBoard(level, random) {
  const board = [];
  for (let row = 0; row < GRID_SIZE; row++) {
    const line = [];
    for (let col = 0; col < GRID_SIZE; col++) {
      line.push(makeTile(randomLetter(level, random), row, col, random));
    }
    board.push(line);
  }
  return board;
}

/** A board from exact letters (used by the deterministic screenshot staging). */
export function boardFromLetters(rows, goldCells) {
  const goldSet = new Set((goldCells || []).map(([r, c]) => r + ',' + c));
  const board = [];
  for (let row = 0; row < GRID_SIZE; row++) {
    const line = [];
    for (let col = 0; col < GRID_SIZE; col++) {
      line.push({
        id: nextTileId++,
        letter: rows[row][col],
        row,
        col,
        gold: goldSet.has(row + ',' + col),
        spawnRow: null,
        justLanded: false,
      });
    }
    board.push(line);
  }
  return board;
}

/** Letters of the tiles at the given path, in path order. */
export function pathWord(board, path) {
  return path.map(([r, c]) => board[r][c].letter).join('');
}

/** Gold flags for the tiles at the given path, in path order. */
export function pathGoldFlags(board, path) {
  return path.map(([r, c]) => board[r][c].gold);
}

/** Two cells are neighbours when they touch, including diagonally. */
export function areNeighbours(a, b) {
  const dr = Math.abs(a[0] - b[0]);
  const dc = Math.abs(a[1] - b[1]);
  return dr <= 1 && dc <= 1 && !(dr === 0 && dc === 0);
}

/**
 * Remove the picked tiles, let the tiles above fall straight down into their
 * cells, and drop fresh letters in from above the board. Falling tiles keep
 * their identity so the renderer can animate them home; new tiles record a
 * spawnRow above the board so they visibly drop in and land in their cell.
 */
export function clearPathAndRefill(board, path, level, random) {
  const used = new Set(path.map(([r, c]) => r + ',' + c));
  for (let col = 0; col < GRID_SIZE; col++) {
    // Survivors in this column, bottom to top, keep their order.
    const survivorsBottomUp = [];
    for (let row = GRID_SIZE - 1; row >= 0; row--) {
      const tile = board[row][col];
      if (!used.has(row + ',' + col)) survivorsBottomUp.push(tile);
    }
    // Fresh letters fill the freed cells at the top, staggered above the
    // board so the drop reads as a cascade: the topmost fresh tile spawns
    // highest, the lowest fresh tile spawns nearest the board.
    const freshCount = GRID_SIZE - survivorsBottomUp.length;
    const freshTopDown = [];
    for (let i = 0; i < freshCount; i++) {
      const tile = makeTile(randomLetter(level, random), 0, col, random);
      tile.spawnRow = -(freshCount - i);
      freshTopDown.push(tile);
    }
    // New column, top to bottom: fresh letters on top, survivors below them.
    const column = [...freshTopDown, ...survivorsBottomUp.reverse()];
    for (let row = 0; row < GRID_SIZE; row++) {
      const tile = column[row];
      board[row][col] = tile;
      tile.row = row;
      tile.col = col;
    }
  }
  return board;
}
