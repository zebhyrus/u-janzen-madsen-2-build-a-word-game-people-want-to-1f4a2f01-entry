// WORDWEAVE input: drag to weave with the mouse, tap-tap to weave on a
// phone. One job: turn pointer events on the board into path actions.
// Dragging across tiles extends the path; a tap adds (or backtracks) one
// tile; releasing a drag of 3+ letters submits it.
import { areNeighbours } from './grid.js';

const DRAG_THRESHOLD_PX = 10;

function tileCellFromPoint(clientX, clientY) {
  const el = document.elementFromPoint(clientX, clientY);
  const tile = el ? el.closest('.tile') : null;
  if (!tile) return null;
  return [Number(tile.dataset.row), Number(tile.dataset.col)];
}

/**
 * Wire the board. Callbacks: onDragStart(cell), onDragEnter(cell),
 * onDragEnd(), onTap(cell). The caller owns the path; this file only reads
 * pointers.
 */
export function bindBoardInput(boardEl, callbacks) {
  let dragging = false;
  let moved = false;
  let startX = 0;
  let startY = 0;
  let lastCell = null;

  boardEl.addEventListener('pointerdown', (event) => {
    const cell = tileCellFromPoint(event.clientX, event.clientY);
    if (!cell) return;
    event.preventDefault();
    boardEl.setPointerCapture(event.pointerId);
    dragging = true;
    moved = false;
    startX = event.clientX;
    startY = event.clientY;
    lastCell = cell;
    callbacks.onDragStart(cell);
  });

  boardEl.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    if (Math.abs(event.clientX - startX) > DRAG_THRESHOLD_PX ||
        Math.abs(event.clientY - startY) > DRAG_THRESHOLD_PX) {
      moved = true;
    }
    if (!moved) return;
    const cell = tileCellFromPoint(event.clientX, event.clientY);
    if (!cell) return;
    if (lastCell && cell[0] === lastCell[0] && cell[1] === lastCell[1]) return;
    // A drag may only step to a neighbouring cell, like a finger sliding.
    if (lastCell && !areNeighbours(lastCell, cell)) return;
    lastCell = cell;
    callbacks.onDragEnter(cell);
  });

  boardEl.addEventListener('pointerup', (event) => {
    if (!dragging) return;
    dragging = false;
    const cell = tileCellFromPoint(event.clientX, event.clientY);
    if (!moved && cell) {
      callbacks.onTap(cell);
    } else {
      callbacks.onDragEnd();
    }
    lastCell = null;
  });

  boardEl.addEventListener('pointercancel', () => {
    dragging = false;
    lastCell = null;
    callbacks.onDragEnd();
  });
}
