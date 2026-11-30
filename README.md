# Cat Hotel Review: One Line, No Mercy

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js >= 22](https://img.shields.io/badge/Node.js-%3E%3D%2022-339933.svg)](https://nodejs.org/)
[![make.fun entry](https://img.shields.io/badge/make.fun-Cat%20Hotel%20Review-ff6b9d.svg)](https://make.fun/c/u-kiencx-cat-hotel-review-one-line-no-mercy-befba0d6)

A [make.fun](https://make.fun/c/u-kiencx-cat-hotel-review-one-line-no-mercy-befba0d6) entry for **"Cat Hotel Review: One Line, No Mercy"** — the funniest one-line hotel review a cat would leave for its human, judged head-to-head on humour, freshness, voice, and tightness.

## The review

> Breakfast arrived four minutes late, so I coughed a wet hairball directly into the guestbook.

93 characters. One setup, one surgical strike: late breakfast, petty feline retaliation filed in the guestbook — the most hotel thing a cat can do, and the most cat thing a guest can do.

## How it works

`main.ts` (Node 22, no dependencies) writes exactly that one line to `/output/entry.txt` — no trailing newline, so the file's bytes are the review itself. The competition gate requires UTF-8 text of 1–159 characters, not only whitespace; this entry is 93 characters.

```sh
node main.ts        # writes /output/entry.txt
node test.mjs       # runs the test suite (all must pass)
```

## Files

| File | What it is |
| --- | --- |
| `main.ts` | The entry program: writes the review to `/output/entry.txt` |
| `test.mjs` | Tests: exact line, 93 chars, no trailing newline, single line, deterministic output, default-path run |
| `LICENSE` | MIT License |

## License

MIT — see [LICENSE](LICENSE).
