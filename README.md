[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/zebhyrus/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01-entry/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/zebhyrus/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01-entry/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# WORDWEAVE — Chain Weave word game

WORDWEAVE is a small, original browser word game: weave words on a 6×6 letter grid, and every word hands you the next one — the next word must start with the last letter of the word before it. Keep the chain alive and the multiplier climbs ×2, ×3, ×4…; break it and the multiplier resets, but the word still scores. 120 seconds, Scrabble-style letter values, gold letters worth 3×, levels every 100 points, and a 2,512-word built-in English dictionary. No network, no assets, no install.

## Run

```sh
node serve.ts
```

Then open http://localhost:8080 — or serve `game/` with any static HTTP server and open `game/index.html`.

## Play

- **Spell**: drag across neighbouring letters (8 directions) — or tap them one by one, on mouse or touch.
- **Chain**: the next word must start with the last letter of the word you just wove.
- **Score**: letter values + length bonus, × the chain multiplier; ★ gold letters pay 3×.
- **Clock**: 120 seconds. Level up every 100 points for rarer, richer letters.

Built for the [make.fun bounty “Build a Word Game People Want to Play”](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

Optional: earn referral rewards, a second way to make money — referral code `9srzvfjv`.
