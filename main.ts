// Cat Hotel Review: One Line, No Mercy — make.fun entry.
// SPDX-License-Identifier: MIT
//
// The program writes one line — a cat's one-line hotel review of its human —
// to /output/entry.txt. The sealed gate wants UTF-8 text of 1 to 159
// characters, not whitespace-only, and the file must hold the line alone:
// no trailing newline, nothing before or after it.

import { mkdirSync, realpathSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

// Diva-cat angle: the sunbeam is the room's best amenity, it moved on
// schedule, and the staff did nothing. The complaint is the review.
export const REVIEW_LINE =
  "The sunbeam moved at 2 p.m. and nobody on staff repositioned the building. One star.";

export const GATE_MIN_CHARS = 1;
export const GATE_MAX_CHARS = 159;

// Returns every gate violation for a candidate line; empty means it passes.
export function gateProblems(line: string): string[] {
  const problems: string[] = [];
  if (line.trim().length === 0) {
    problems.push("line must not be empty or whitespace-only");
  }
  if (line.includes("\n") || line.includes("\r")) {
    problems.push("line must be a single line");
  }
  const chars = [...line].length;
  if (chars < GATE_MIN_CHARS || chars > GATE_MAX_CHARS) {
    problems.push(
      `line is ${chars} characters, outside the ${GATE_MIN_CHARS}-${GATE_MAX_CHARS} gate`,
    );
  }
  return problems;
}

export const LINE: string = (() => {
  const problems = gateProblems(REVIEW_LINE);
  if (problems.length > 0) {
    throw new Error(`review line fails the gate: ${problems.join("; ")}`);
  }
  return REVIEW_LINE;
})();

function outputPath(argv: string[]): string {
  const flag = argv.indexOf("--out");
  if (flag >= 0 && argv[flag + 1]) return argv[flag + 1];
  return process.env.ENTRY_OUTPUT ?? "/output/entry.txt";
}

export function main(argv: string[] = process.argv.slice(2)): string {
  const target = outputPath(argv);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, LINE, "utf8");
  console.log(`Wrote ${[...LINE].length} characters to ${target}`);
  return target;
}

// Run only when invoked directly (node main.ts), not when imported by tests.
// realpathSync on both sides so a symlinked invocation still counts.
let invokedDirectly = false;
try {
  const invoked = process.argv[1] ? realpathSync(process.argv[1]) : "";
  invokedDirectly =
    invoked !== "" && invoked === realpathSync(fileURLToPath(import.meta.url));
} catch {
  invokedDirectly = false;
}
if (invokedDirectly) {
  main();
}
