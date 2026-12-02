// WORDWEAVE main: game state, the round timer, path rules and screen flow.
// One job: run the game. Board, scoring, rendering, input and sound live in
// their own files; this one wires them together.
import { LEVEL_EVERY_POINTS, MIN_WORD_LEN, ROUND_SECONDS } from './config.js';
import { WORDS } from './dictionary.js';
import { checkWord, scoreWord, betterBestWord } from './scoring.js';
import {
  areNeighbours,
  clearPathAndRefill,
  createBoard,
  pathGoldFlags,
  pathWord,
} from './grid.js';
import {
  flashMessage,
  renderBoard,
  renderEnd,
  renderHud,
  renderWords,
  showScreen,
} from './render.js';
import { bindBoardInput } from './input.js';
import {
  isMuted,
  playChain,
  playClick,
  playGameOver,
  playInvalid,
  playLevelUp,
  playPick,
  playTick,
  playValid,
  setMuted,
} from './audio.js';
import { applyShot } from './shots.js';

const state = {
  screen: 'start',
  board: createBoard(1, Math.random),
  path: [],
  score: 0,
  chain: 1,
  longestChain: 0,
  requiredStart: null,
  words: [],
  bestWord: null,
  level: 1,
  timeLeft: ROUND_SECONDS,
  endsAt: 0,
  timerId: 0,
  currentWord: '',
  staged: false,
};

function levelForScore(score) {
  return Math.floor(score / LEVEL_EVERY_POINTS) + 1;
}

function renderAll() {
  state.currentWord = pathWord(state.board, state.path);
  renderBoard(state.board, state.path);
  renderHud(state);
  renderWords(state);
}

function startRound() {
  state.board = createBoard(1, Math.random);
  state.path = [];
  state.score = 0;
  state.chain = 1;
  state.longestChain = 0;
  state.requiredStart = null;
  state.words = [];
  state.bestWord = null;
  state.level = 1;
  state.timeLeft = ROUND_SECONDS;
  state.endsAt = Date.now() + ROUND_SECONDS * 1000;
  state.screen = 'play';
  window.clearInterval(state.timerId);
  state.timerId = window.setInterval(tick, 200);
  showScreen('play');
  renderAll();
  flashMessage('Weave your first word — any word, 3+ letters!', 'info');
  playClick();
}

function tick() {
  if (state.screen !== 'play') return;
  state.timeLeft = Math.max(0, (state.endsAt - Date.now()) / 1000);
  if (state.timeLeft <= 10 && state.timeLeft > 0) playTick();
  renderHud(state);
  if (state.timeLeft <= 0) endRound();
}

function endRound() {
  window.clearInterval(state.timerId);
  state.screen = 'end';
  state.path = [];
  renderEnd(state);
  showScreen('end');
  renderAll();
  playGameOver();
}

function clearPath() {
  state.path = [];
  renderAll();
}

function addToPath(cell) {
  const last = state.path[state.path.length - 1];
  if (last && last[0] === cell[0] && last[1] === cell[1]) return;
  if (state.path.some(([r, c]) => r === cell[0] && c === cell[1])) return;
  if (last && !areNeighbours(last, cell)) return;
  state.path.push(cell);
  playPick();
  renderAll();
}

function submitPath() {
  if (state.screen !== 'play' || state.path.length < MIN_WORD_LEN) {
    clearPath();
    return;
  }
  const word = pathWord(state.board, state.path);
  const verdict = checkWord(word, WORDS, state.requiredStart);
  if (!verdict.ok) {
    flashMessage(word + ' — ' + verdict.reason, 'bad');
    playInvalid();
    state.path = [];
    renderAll();
    return;
  }
  const goldFlags = pathGoldFlags(state.board, state.path);
  const result = scoreWord(word, goldFlags, state.chain, state.requiredStart);
  state.score += result.total;
  state.chain = result.chainAfter;
  state.longestChain = Math.max(state.longestChain, state.chain);
  state.requiredStart = word[word.length - 1];
  state.words.push({
    word,
    points: result.total,
    chained: result.chained,
    chain: result.chainAfter,
  });
  state.bestWord = betterBestWord(state.bestWord, { word, points: result.total });
  const oldLevel = state.level;
  state.level = levelForScore(state.score);
  clearPathAndRefill(state.board, state.path, state.level, Math.random);
  state.path = [];
  if (result.chained && result.chainAfter > 1) {
    flashMessage(
      word + ' +' + result.total + ' — CHAIN x' + result.chainAfter + '! Next must start with ' + state.requiredStart,
      'good',
    );
    playChain();
  } else {
    flashMessage(word + ' +' + result.total + ' — next word must start with ' + state.requiredStart, 'good');
    playValid();
  }
  if (state.level > oldLevel) {
    flashMessage('LEVEL ' + state.level + ' — rarer, richer letters!', 'good');
    playLevelUp();
  }
  renderAll();
}

// --- input wiring: drag to weave, tap-tap to weave, buttons and keys -----

function onDragStart(cell) {
  if (state.screen !== 'play') return;
  state.path = [cell];
  playPick();
  renderAll();
}

function onDragEnter(cell) {
  if (state.screen !== 'play') return;
  addToPath(cell);
}

function onDragEnd() {
  if (state.screen !== 'play') return;
  if (state.path.length >= MIN_WORD_LEN) submitPath();
  else clearPath();
}

function onTap(cell) {
  if (state.screen !== 'play') return;
  const index = state.path.findIndex(([r, c]) => r === cell[0] && c === cell[1]);
  if (index === state.path.length - 1) {
    // Tapping the last tile backtracks one step.
    state.path.pop();
  } else if (index >= 0) {
    // Tapping an earlier tile truncates the path there.
    state.path = state.path.slice(0, index + 1);
  } else {
    const last = state.path[state.path.length - 1];
    if (!last || areNeighbours(last, cell)) state.path.push(cell);
    else state.path = [cell];
  }
  playPick();
  renderAll();
}

bindBoardInput(document.getElementById('board'), {
  onDragStart,
  onDragEnter,
  onDragEnd,
  onTap,
});

document.getElementById('btn-submit').addEventListener('click', submitPath);
document.getElementById('btn-clear').addEventListener('click', () => {
  clearPath();
  playClick();
});
document.getElementById('btn-start').addEventListener('click', startRound);
document.getElementById('btn-again').addEventListener('click', startRound);
document.getElementById('btn-sound').addEventListener('click', (event) => {
  setMuted(!isMuted());
  event.currentTarget.textContent = isMuted() ? '♪ sound off' : '♪ sound on';
  playClick();
});
document.addEventListener('keydown', (event) => {
  if (state.screen !== 'play') return;
  if (event.key === 'Enter') submitPath();
  if (event.key === 'Escape') clearPath();
  if (event.key === 'Backspace') {
    state.path.pop();
    renderAll();
  }
});

// --- boot: a staged screenshot pose, or the title screen -----------------

const shotName = new URLSearchParams(window.location.search).get('shot');
if (shotName && applyShot(state, shotName)) {
  state.staged = true;
  showScreen(state.screen);
  if (state.screen === 'end') renderEnd(state);
  if (state.screen === 'play') {
    flashMessage(
      state.requiredStart
        ? 'CHAIN x' + state.chain + ' — next word must start with ' + state.requiredStart
        : '',
      'good',
    );
  }
  renderAll();
  window.setTimeout(() => {
    window.__shotReady = true;
  }, 200);
} else {
  showScreen('start');
  renderAll();
}
