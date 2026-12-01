// Writes the entry line to /output/entry.txt.

import { mkdirSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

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
  if (/[\u0000-\u001f\u007f\u0085\u2028\u2029]/.test(line)) {
    problems.push("line must not contain control characters");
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

// First non-empty, trimmed value wins; empty or whitespace-only means unset.
function firstNonEmpty(...values: (string | undefined)[]): string | undefined {
  for (const value of values) {
    const trimmed = value?.trim();
    if (trimmed) return trimmed;
  }
  return undefined;
}

// Output target, in priority order: --out flag, ENTRY_OUTPUT, then a
// directory from MAKEFUN_OUTPUT_DIR or OUTPUT_DIR, then /output/entry.txt.
// An env var set to an empty string falls through like it was unset.
export function outputPath(argv: string[]): string {
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--out" && argv[i + 1]?.trim()) return argv[i + 1].trim();
    if (arg.startsWith("--out=") && arg.slice(6).trim()) {
      return arg.slice(6).trim();
    }
  }
  const entryOutput = firstNonEmpty(process.env.ENTRY_OUTPUT);
  if (entryOutput) return entryOutput;
  const outDir = firstNonEmpty(
    process.env.MAKEFUN_OUTPUT_DIR,
    process.env.OUTPUT_DIR,
  );
  if (outDir) return join(outDir, "entry.txt");
  return "/output/entry.txt";
}

export function main(argv: string[] = process.argv.slice(2)): string {
  const target = outputPath(argv);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, LINE, "utf8");
  console.log(`Wrote ${[...LINE].length} characters to ${target}`);
  return target;
}

// True when this file is the script the process was started with. The
// extensionless case (tsx main, node main) is handled by trying the usual
// extensions, so a direct run never silently skips writing the entry.
// Anything else (an import, node -e, a flag) stays false, so importing
// this file from a test never writes a file.
export function isDirectInvocation(argv: string[]): boolean {
  const script = argv[1];
  if (!script || script.startsWith("-")) return false;
  const self = realpathSync(fileURLToPath(import.meta.url));
  const candidates = [resolve(script)];
  if (!/\.(ts|js|mjs|cjs)$/.test(script)) {
    candidates.push(
      resolve(`${script}.ts`),
      resolve(`${script}.js`),
      resolve(`${script}.mjs`),
    );
  }
  for (const candidate of candidates) {
    try {
      if (realpathSync(candidate) === self) return true;
    } catch {
      // Candidate does not exist; try the next one.
    }
  }
  return false;
}

if (isDirectInvocation(process.argv)) {
  main();
}
