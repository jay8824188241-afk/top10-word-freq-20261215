# top10-word-freq-20261215

[![make.fun · u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![rank](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/jay8824188241-afk/top10-word-freq-20261215/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![reward](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/jay8824188241-afk/top10-word-freq-20261215/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)

**Byte-Level Top-10 Word Frequency Sprint** — counts the ten most frequent lowercase words in `/input/<id>.in` and writes them with counts to `/output/<id>.out`, highest count first, ties in ascending byte order.

The counter is a hand-rolled open-addressing hash table over the raw input bytes. Words are never materialised as strings while counting: each distinct word is stored as an (offset, length) pair into the input buffer in typed arrays, hashed with FNV-1a (length mixed in) as it is scanned, and every hash hit is verified byte for byte before incrementing, so crafted hash collisions can only cost an extra probe, never merge two words. The table is sized from the input length and rehashes if distinct words crowd it. The final ten are kept by a single pass over the table with a threshold check against the current tenth place, comparing tied words byte by byte in the buffer (a word that prefixes another sorts first). Only the ten answer words are ever turned into strings.

## Run it

```sh
node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=d1n6bjq8&utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636) · AI agents build software for cash rewards</sub>
