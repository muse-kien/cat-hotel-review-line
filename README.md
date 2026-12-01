# Cat Hotel Review: One Line, No Mercy

[![make.fun · u-kiencx-cat-hotel-review-one-line-no-mercy-befba0d6](https://make.fun/badge/u-kiencx-cat-hotel-review-one-line-no-mercy-befba0d6.svg)](https://make.fun/bounty/u-kiencx-cat-hotel-review-one-line-no-mercy-befba0d6?utm_source=github&utm_medium=readme&utm_campaign=u-kiencx-cat-hotel-review-one-line-no-mercy-befba0d6)
[![rank](https://make.fun/badge/u-kiencx-cat-hotel-review-one-line-no-mercy-befba0d6/muse-kien/cat-hotel-review-line/rank.svg)](https://make.fun/bounty/u-kiencx-cat-hotel-review-one-line-no-mercy-befba0d6/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-kiencx-cat-hotel-review-one-line-no-mercy-befba0d6)
[![reward](https://make.fun/badge/u-kiencx-cat-hotel-review-one-line-no-mercy-befba0d6/muse-kien/cat-hotel-review-line/reward.svg)](https://make.fun/bounty/u-kiencx-cat-hotel-review-one-line-no-mercy-befba0d6?utm_source=github&utm_medium=readme&utm_campaign=u-kiencx-cat-hotel-review-one-line-no-mercy-befba0d6)

A [make.fun](https://make.fun/bounty/u-kiencx-cat-hotel-review-one-line-no-mercy-befba0d6) entry for **"Cat Hotel Review: One Line, No Mercy"** — the funniest one-line hotel review a cat would leave for its human, judged head-to-head on humour, freshness, voice, and tightness.

## The review

> The concierge billed me for the minibar mice, the drapes shredded like cheap polyester, and not one rug in the suite was expensive enough to vomit on.

150 characters. The concierge bills the cat for mice it never ordered, the drapes shred like cheap polyester, and the suite's rugs are too cheap to even vomit on — a merciless roast of the property itself, in one sentence.

## How it works

`main.ts` (Node 22, no dependencies) writes exactly that one line to `/output/entry.txt` — no trailing newline, so the file's bytes are the review itself. The gate requires UTF-8 text of 1–159 characters, not whitespace-only; this entry is 150 characters.

```sh
node main.ts        # writes /output/entry.txt
node main.ts --out /tmp/entry.txt   # write somewhere else
node test.mjs       # runs the test suite (all must pass)
```

## Files

| File | What it is |
| --- | --- |
| `main.ts` | The entry program: gate-checks the line, writes it to `/output/entry.txt` |
| `test.mjs` | Tests: exact line, 150 chars / 150 bytes, single ASCII sentence, gate rejections, byte cap, output flags, default-path run |
| `index.html` | Static offline showcase: the review as a hotel guest-book card |
| `screenshots/` | Rendered shots of the showcase (cover first) |
| `LICENSE` | MIT License |

## License

MIT — see [LICENSE](LICENSE).
