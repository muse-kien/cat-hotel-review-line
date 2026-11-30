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

export const REVIEW =
  "Breakfast arrived four minutes late, so I coughed a wet hairball directly into the guestbook.";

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
