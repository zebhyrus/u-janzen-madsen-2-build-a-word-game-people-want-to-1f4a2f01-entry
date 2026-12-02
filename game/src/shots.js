// WORDWEAVE screenshot staging: deterministic boards and states for
// `?shot=start|play|gold|end`, so the screenshots are real renders of the
// game code in fixed, readable poses. One job: stage a shot, nothing else.
// The staged boards are hand-set so every shown word is legal and the chain
// rule is visibly consistent: each woven word starts with the last letter
// of the word before it, and the selected word starts with the required
// letter shown in the HUD.
import { boardFromLetters } from './grid.js';

function playBoard() {
  return boardFromLetters([
    ['M', 'U', 'S', 'I', 'C', 'D'],
    ['A', 'R', 'T', 'E', 'S', 'O'],
    ['G', 'E', 'L', 'M', 'O', 'N'],
    ['E', 'A', 'R', 'T', 'H', 'Y'],
    ['S', 'T', 'O', 'N', 'E', 'L'],
    ['P', 'I', 'N', 'E', 'S', 'A'],
  ]);
}

function goldBoard() {
  return boardFromLetters(
    [
      ['S', 'T', 'O', 'N', 'E', 'Q'],
      ['R', 'G', 'O', 'L', 'D', 'A'],
      ['E', 'A', 'R', 'T', 'H', 'Z'],
      ['W', 'E', 'A', 'V', 'E', 'J'],
      ['M', 'U', 'S', 'I', 'C', 'K'],
      ['P', 'I', 'N', 'E', 'S', 'X'],
    ],
    // Gold tiles: the A in WEAVE, the O in GOLD's row, the C in MUSIC's row.
    [[3, 2], [1, 2], [4, 4]],
  );
}

/** Apply a staged shot to the game state object. Returns true when staged. */
export function applyShot(state, name) {
  if (name === 'start') {
    state.screen = 'start';
    state.board = playBoard();
    state.path = [];
    state.score = 0;
    state.chain = 1;
    state.requiredStart = null;
    state.words = [];
    state.timeLeft = 120;
    state.level = 1;
    state.bestWord = null;
    state.longestChain = 0;
    return true;
  }
  if (name === 'play') {
    state.screen = 'play';
    state.board = playBoard();
    // MUSIC across the top row, starting with the required letter M.
    state.path = [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]];
    // Points below follow scoring.js exactly: STONE 10, EAGLE 32, ELM 35.
    state.score = 77;
    state.chain = 3;
    // STONE -> EAGLE -> ELM: each starts with the last letter before it.
    state.requiredStart = 'M';
    state.words = [
      { word: 'STONE', points: 10, chained: false, chain: 1 },
      { word: 'EAGLE', points: 32, chained: true, chain: 2 },
      { word: 'ELM', points: 35, chained: true, chain: 3 },
    ];
    state.bestWord = { word: 'ELM', points: 35 };
    state.longestChain = 3;
    state.timeLeft = 87;
    state.level = 1;
    return true;
  }
  if (name === 'gold') {
    state.screen = 'play';
    state.board = goldBoard();
    // WEAVE across row 3, its A is a gold tile worth triple.
    state.path = [[3, 0], [3, 1], [3, 2], [3, 3], [3, 4]];
    // Points follow scoring.js: GOLD 8, DARK 32, KNEW 59.
    state.score = 99;
    state.chain = 3;
    // GOLD -> DARK -> KNEW: each starts with the last letter before it.
    state.requiredStart = 'W';
    state.words = [
      { word: 'GOLD', points: 8, chained: false, chain: 1 },
      { word: 'DARK', points: 32, chained: true, chain: 2 },
      { word: 'KNEW', points: 59, chained: true, chain: 3 },
    ];
    state.bestWord = { word: 'KNEW', points: 59 };
    state.longestChain = 3;
    state.timeLeft = 64;
    state.level = 1;
    return true;
  }
  if (name === 'end') {
    state.screen = 'end';
    state.board = playBoard();
    state.path = [];
    // Points follow scoring.js through the whole chain (x1..x9): total 864.
    state.score = 864;
    state.chain = 1;
    state.requiredStart = null;
    state.words = [
      { word: 'STONE', points: 10, chained: false, chain: 1 },
      { word: 'EAGLE', points: 32, chained: true, chain: 2 },
      { word: 'ELM', points: 35, chained: true, chain: 3 },
      { word: 'MUSIC', points: 86, chained: true, chain: 4 },
      { word: 'CLOUD', points: 105, chained: true, chain: 5 },
      { word: 'DANCE', points: 128, chained: true, chain: 6 },
      { word: 'EARTH', points: 151, chained: true, chain: 7 },
      { word: 'HEART', points: 174, chained: true, chain: 8 },
      { word: 'TIDE', points: 143, chained: true, chain: 9 },
    ];
    state.bestWord = { word: 'HEART', points: 174 };
    state.longestChain = 9;
    state.timeLeft = 0;
    state.level = 9;
    return true;
  }
  return false;
}
