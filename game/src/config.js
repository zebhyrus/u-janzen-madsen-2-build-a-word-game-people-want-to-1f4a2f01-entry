// WORDWEAVE tuning: board size, timer, scoring values, palette, level curve.
// One job: every number the game balances on lives here, so tuning is one edit.
export const GRID_SIZE = 6;
export const ROUND_SECONDS = 120;
export const MIN_WORD_LEN = 3;
export const MAX_WORD_LEN = 8;
export const LEVEL_EVERY_POINTS = 100;
export const GOLD_CHANCE = 0.09;
export const GOLD_MULTIPLIER = 3;
export const CHAIN_BONUS_PER_LINK = 10;

// Scrabble-style letter values: rare letters are worth more.
export const LETTER_VALUES = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5,
  L: 1, M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4,
  W: 4, X: 8, Y: 4, Z: 10,
};

// Extra points for longer words, on top of the letter values.
export const LENGTH_BONUS = { 3: 0, 4: 2, 5: 5, 6: 8, 7: 12, 8: 16 };

// Letter bag weights per level: higher levels draw rarer, higher-value
// letters more often, so the board gets spicier as the score climbs.
export const LEVEL_BAGS = [
  // Level 1: friendly, vowel-rich.
  'EEEEEEEEAAAAIIIIOOOOUUUUNNRRTLSSTTDDGGBBCCMMPPFFHHVVWWYYKJXQZ',
  // Level 2: a little sharper.
  'EEEEEEAAAAIIIIOOOOUUUNNRRTLSSTTDDGGBBCCMMPPFFHHVVWWYYKJXQZ',
  // Level 3: rare letters show up.
  'EEEEEAAAAIIIIOOOOUUUNNRRTLSSTTDDGGBBCCMMPPFFHHVVWWYYKJXQZ',
  // Level 4 and up: spicy.
  'EEEEAAAAIIIIOOOOUUUNNRRTLSSTTDDGGBBCCMMPPFFHHVVWWYYKJXQZ',
];

export function bagForLevel(level) {
  const index = Math.min(Math.max(level, 1), LEVEL_BAGS.length) - 1;
  return LEVEL_BAGS[index];
}

// Original palette: deep indigo night, warm cream tiles, honey gold.
export const PALETTE = {
  page: '#141a2e',
  panel: '#1e2745',
  panelEdge: '#2c3a68',
  ink: '#f2ead8',
  muted: '#9aa7cc',
  tile: '#f6ead2',
  tileInk: '#23233a',
  tileSelected: '#f5b942',
  tileGold: '#ffd94d',
  tileGoldInk: '#4a3200',
  good: '#58c98a',
  bad: '#e4574f',
  accent: '#f5b942',
};
