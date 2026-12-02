// WORDWEAVE rendering: every pixel the player sees, as DOM. One job: turn
// the game state into HTML — board tiles, HUD numbers, word list, screens —
// and animate tiles falling home so gravity is visible, never faked.
import { GRID_SIZE } from './config.js';

export const TILE = 80;
export const GAP = 8;

function cellLeft(col) {
  return col * (TILE + GAP);
}

function cellTop(row) {
  return row * (TILE + GAP);
}

function tileTransform(row, col) {
  return `translate(${cellLeft(col)}px, ${cellTop(row)}px)`;
}

// The tile elements, keyed by tile id, so a tile keeps its identity (and its
// CSS transition) while it falls to a new row.
const tileElements = new Map();

function tileElement(tile) {
  let el = tileElements.get(tile.id);
  if (el) return { el, isNew: false };
  el = document.createElement('div');
  el.className = 'tile';
  el.dataset.tileId = String(tile.id);
  el.dataset.row = String(tile.row);
  el.dataset.col = String(tile.col);
  el.innerHTML = '<span class="tile-letter"></span><span class="tile-order"></span><span class="tile-star">★</span>';
  el.querySelector('.tile-letter').textContent = tile.letter;
  el.style.width = TILE + 'px';
  el.style.height = TILE + 'px';
  tileElements.set(tile.id, el);
  // A fresh tile starts above the board with no transition, so the drop-in
  // below can animate it home. A tile born at home needs no staging.
  if (tile.spawnRow !== null && tile.spawnRow !== undefined) {
    el.style.transition = 'none';
    el.style.transform = tileTransform(tile.spawnRow, tile.col);
  } else {
    el.style.transform = tileTransform(tile.row, tile.col);
  }
  return { el, isNew: true };
}

/** Sync the board DOM with the board state, animating falls and drops. */
export function renderBoard(board, path) {
  const boardEl = document.getElementById('board');
  const pathSet = new Set(path.map(([r, c]) => r + ',' + c));
  const pathIndex = new Map(path.map(([r, c], i) => [r + ',' + c, i + 1]));
  const seen = new Set();
  const fresh = [];

  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      const tile = board[row][col];
      seen.add(tile.id);
      const { el, isNew } = tileElement(tile);
      if (!el.parentNode) {
        boardEl.appendChild(el);
        if (isNew && tile.spawnRow !== null && tile.spawnRow !== undefined) fresh.push([el, tile]);
      }
      el.dataset.row = String(row);
      el.dataset.col = String(col);
      el.classList.toggle('gold', tile.gold);
      const selected = pathSet.has(row + ',' + col);
      el.classList.toggle('sel', selected);
      el.querySelector('.tile-order').textContent = selected ? String(pathIndex.get(row + ',' + col)) : '';
      // A fresh tile keeps its spawn transform until the drop-in frame below;
      // every other tile animates to its cell through the CSS transition.
      if (tile.spawnRow === null || tile.spawnRow === undefined) {
        el.style.transform = tileTransform(row, col);
      }
    }
  }
  // Drop fresh tiles in: one frame at the spawn height, then home. The
  // forced reflow commits the spawn position as the rendered value, so the
  // transform change after it animates instead of appearing instantly.
  if (fresh.length > 0) {
    requestAnimationFrame(() => {
      for (const [el, tile] of fresh) {
        void el.offsetHeight;
        el.style.transition = '';
        el.style.transform = tileTransform(tile.row, tile.col);
        tile.spawnRow = null;
        window.setTimeout(() => {
          el.classList.add('landed');
          window.setTimeout(() => el.classList.remove('landed'), 260);
        }, 360);
      }
    });
  }
  // Remove tiles that left the board.
  for (const [id, el] of [...tileElements]) {
    if (!seen.has(id)) {
      el.remove();
      tileElements.delete(id);
    }
  }
}

export function renderHud(state) {
  setText('hud-score', String(state.score));
  setText('hud-time', formatTime(state.timeLeft));
  setText('hud-level', String(state.level));
  setText('hud-chain', 'x' + state.chain);
  setText('hud-words', String(state.words.length));
  const req = document.getElementById('req-letter');
  req.textContent = state.requiredStart || '—';
  req.classList.toggle('any', !state.requiredStart);
  document.getElementById('hud-time').classList.toggle('urgent', state.timeLeft <= 10 && state.screen === 'play');
  const chip = document.getElementById('word-chip');
  const word = state.currentWord;
  chip.textContent = word || 'pick letters…';
  chip.classList.toggle('empty', !word);
  document.getElementById('btn-submit').disabled = word.length < 3;
}

export function renderWords(state) {
  const list = document.getElementById('words-list');
  list.innerHTML = '';
  if (state.words.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'words-empty';
    empty.textContent = 'No words woven yet — weave your first word!';
    list.appendChild(empty);
    return;
  }
  for (const entry of [...state.words].reverse()) {
    const li = document.createElement('li');
    li.className = 'word-row' + (entry.chained ? ' chained' : '');
    const name = document.createElement('span');
    name.className = 'word-name';
    name.textContent = entry.word;
    const pts = document.createElement('span');
    pts.className = 'word-pts';
    pts.textContent = '+' + entry.points + (entry.chained && entry.chain > 1 ? ' · chain x' + entry.chain : '');
    li.append(name, pts);
    list.appendChild(li);
  }
}

export function flashMessage(text, kind) {
  const el = document.getElementById('message');
  el.textContent = text;
  el.className = 'message show ' + (kind || '');
}

export function showScreen(name) {
  document.getElementById('screen-start').classList.toggle('hidden', name !== 'start');
  document.getElementById('screen-end').classList.toggle('hidden', name !== 'end');
  document.getElementById('play').classList.toggle('dimmed', name !== 'play');
}

export function renderEnd(state) {
  setText('end-score', String(state.score));
  setText('end-best-word', state.bestWord ? state.bestWord.word : '—');
  setText('end-best-pts', state.bestWord ? '+' + state.bestWord.points + ' pts' : '');
  setText('end-words', String(state.words.length));
  setText('end-chain', String(state.longestChain));
}

function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

export function formatTime(seconds) {
  const left = Math.max(0, Math.ceil(seconds));
  const minutes = Math.floor(left / 60);
  const secs = left % 60;
  return minutes + ':' + String(secs).padStart(2, '0');
}
