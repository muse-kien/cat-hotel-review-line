// Writes the entry line to /output/entry.txt.

import { mkdirSync, realpathSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const REVIEW_LINE =
  "The concierge billed me for the minibar mice, the drapes shredded like cheap polyester, and not one rug in the suite was expensive enough to vomit on.";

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
  if (!line.isWellFormed()) {
    problems.push("line must be well-formed (no lone surrogates)");
  }
  const chars = [...line].length;
  if (chars < GATE_MIN_CHARS || chars > GATE_MAX_CHARS) {
    problems.push(
      `line is ${chars} characters, outside the ${GATE_MIN_CHARS}-${GATE_MAX_CHARS} gate`,
    );
  }
  const bytes = Buffer.byteLength(line, "utf8");
  if (bytes > GATE_MAX_CHARS) {
    problems.push(`line is ${bytes} bytes, over the ${GATE_MAX_CHARS}-byte cap`);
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

// A bare value is a file path, but a directory (trailing separator or an
// existing directory) gets entry.txt appended, so writes never hit EISDIR.
function toEntryFile(target: string): string {
  const trimmed = target.trim();
  if (trimmed.endsWith("/") || trimmed.endsWith("\\")) {
    return join(trimmed, "entry.txt");
  }
  try {
    if (statSync(trimmed, { throwIfNoEntry: false })?.isDirectory()) {
      return join(trimmed, "entry.txt");
    }
  } catch {
    // Not a readable directory; treat it as a file path.
  }
  return trimmed;
}

// Read one directory flag: the space form needs a following token that is
// not itself a flag; the equals form takes the rest of the token.
function flagDirValue(
  argv: string[],
  i: number,
  flag: string,
): string | undefined {
  const arg = argv[i];
  if (arg === flag) {
    const next = argv[i + 1];
    if (next !== undefined && next.trim() !== "" && !next.startsWith("-")) {
      return next.trim();
    }
    return undefined;
  }
  if (arg.startsWith(`${flag}=`)) {
    const value = arg.slice(flag.length + 1).trim();
    if (value !== "") return value;
  }
  return undefined;
}

// Output target, in priority order: --out / --output-dir / --out-dir flag,
// ENTRY_OUTPUT, then a directory from MAKEFUN_OUTPUT_DIR or OUTPUT_DIR,
// then /output/entry.txt. An env var set to an empty string falls through
// like it was unset.
export function outputPath(argv: string[]): string {
  for (let i = 0; i < argv.length; i++) {
    for (const flag of ["--out", "--output-dir", "--out-dir"]) {
      const value = flagDirValue(argv, i, flag);
      if (value !== undefined) {
        return flag === "--out" ? toEntryFile(value) : join(value, "entry.txt");
      }
    }
  }
  const entryOutput = firstNonEmpty(process.env.ENTRY_OUTPUT);
  if (entryOutput) return toEntryFile(entryOutput);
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
  try {
    const raw = argv[1];
    if (!raw || raw.startsWith("-")) return false;
    const script = raw.startsWith("file://") ? fileURLToPath(raw) : raw;
    const self = realpathSync(fileURLToPath(import.meta.url));
    const candidates = [resolve(script)];
    if (!/\.(ts|js|mjs|cjs|mts|cts)$/.test(script)) {
      candidates.push(
        resolve(`${script}.ts`),
        resolve(`${script}.js`),
        resolve(`${script}.mjs`),
        resolve(`${script}.cjs`),
        resolve(`${script}.mts`),
        resolve(`${script}.cts`),
      );
    }
    // Invoked as a directory (node .) — probe for main.* inside it.
    try {
      if (statSync(resolve(script), { throwIfNoEntry: false })?.isDirectory()) {
        for (const ext of ["ts", "js", "mjs", "cjs", "mts", "cts"]) {
          candidates.push(resolve(script, `main.${ext}`));
        }
      }
    } catch {
      // Not a directory; the extension probes above already cover it.
    }
    for (const candidate of candidates) {
      try {
        if (realpathSync(candidate) === self) return true;
      } catch {
        // Candidate does not exist; try the next one.
      }
    }
    return false;
  } catch {
    return false;
  }
}

if (isDirectInvocation(process.argv)) {
  main();
}
