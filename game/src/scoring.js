// WORDWEAVE scoring: word validation, letter values, length bonus and the
// Chain Weave multiplier. One job: turn a picked path of letters into points
// and a chain verdict, nothing about the board or the screen.
import {
  CHAIN_BONUS_PER_LINK,
  GOLD_MULTIPLIER,
  LENGTH_BONUS,
  LETTER_VALUES,
  MIN_WORD_LEN,
} from './config.js';

/** Is the word long enough and in the dictionary? Returns a verdict object. */
export function checkWord(word, dictionary, requiredStart) {
  const upper = word.toUpperCase();
  if (upper.length < MIN_WORD_LEN) {
    return { ok: false, reason: 'TOO SHORT' };
  }
  if (requiredStart && upper[0] !== requiredStart) {
    return { ok: false, reason: 'MUST START WITH ' + requiredStart };
  }
  if (!dictionary.has(upper)) {
    return { ok: false, reason: 'NOT A WORD' };
  }
  return { ok: true, reason: '' };
}

/** Base points of a word: letter values (gold letters pay triple) + length bonus. */
export function basePoints(word, goldFlags) {
  const upper = word.toUpperCase();
  let total = 0;
  for (let i = 0; i < upper.length; i++) {
    const value = LETTER_VALUES[upper[i]] ?? 1;
    total += goldFlags && goldFlags[i] ? value * GOLD_MULTIPLIER : value;
  }
  total += LENGTH_BONUS[upper.length] ?? LENGTH_BONUS[8];
  return total;
}

/**
 * Full score for a woven word. A chained word (starting with the required
 * letter) grows the chain: multiplier equals the chain length, plus a small
 * per-link bonus. A broken chain still scores, at multiplier x1.
 */
export function scoreWord(word, goldFlags, chainBefore, requiredStart) {
  const base = basePoints(word, goldFlags);
  // The first word of a round seeds the chain (multiplier x1): there is no
  // required letter yet, so it cannot count as chained. Every later word
  // chains only when it starts with the required letter.
  const chained = requiredStart ? word.toUpperCase()[0] === requiredStart : false;
  const chainAfter = chained ? chainBefore + 1 : 1;
  const multiplier = chainAfter;
  const chainBonus = chained && chainAfter > 1 ? (chainAfter - 1) * CHAIN_BONUS_PER_LINK : 0;
  return {
    base,
    chained,
    chainAfter,
    multiplier,
    chainBonus,
    total: base * multiplier + chainBonus,
  };
}

/** Best word so far: the highest-scoring single word of the round. */
export function betterBestWord(current, candidate) {
  if (!current) return candidate;
  return candidate.points > current.points ? candidate : current;
}
