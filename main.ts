// Cat Hotel Review: One Line, No Mercy
// SPDX-License-Identifier: MIT
//
// Entry program (program/v1, Node 22). Writes exactly one line — the funniest
// one-line hotel review a cat would leave for its human — to /output/entry.txt.
//
// Gate: /output/entry.txt must be UTF-8 text of 1 to 159 characters, not only
// whitespace. The line below is 93 characters, written with NO trailing
// newline so the file's bytes are exactly the review itself.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// Why THIS line was chosen:
//   * A cat's one-line hotel review has to be petty, specific and gross in
//     equal measure. "Breakfast arrived four minutes late" is the petty
//     grievance — precise enough to sound like a real complaint, trivial
//     enough to expose the cat as the drama queen it is.
//   * The payoff lands in the guestbook, the hotel-review device itself:
//     instead of writing a review, the cat coughs a wet hairball directly
//     into it. The review IS the revenge, delivered in the medium the hotel
//     asked for.
//   * No mercy, no apology, no stars — just cause, effect and fur.
const CAT_HOTEL_REVIEW =
  "Breakfast arrived four minutes late, so I coughed a wet hairball directly into the guestbook.";

// The gate counts characters and rejects whitespace-only content, so the
// entry must be non-empty and a single line before it is ever written.
export function validateReviewLine(line: string): string {
  if (line.trim().length === 0) {
    throw new Error("review line must not be empty or whitespace-only");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("review line must be a single line");
  }
  return line;
}

export const REVIEW = validateReviewLine(CAT_HOTEL_REVIEW);

const OUTPUT_PATH =
  process.env.ENTRY_OUTPUT ?? "/output/entry.txt";

function main(): void {
  mkdirSync(dirname(OUTPUT_PATH), { recursive: true });
  // No trailing newline: the gate counts characters, and the entry is the
  // line itself — nothing before it, nothing after it.
  writeFileSync(OUTPUT_PATH, REVIEW, "utf8");
  console.log(REVIEW);
}

main();
