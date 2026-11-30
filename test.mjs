// Tests for the Cat Hotel Review entry.
// SPDX-License-Identifier: MIT
//
// Run: node test.mjs
// Every test must pass. The tests run main.ts in a scratch output directory
// (via ENTRY_OUTPUT) and assert the exact bytes the grader will gate on,
// plus one run against the real default path /output/entry.txt.

import { execFileSync } from "node:child_process";
import {
  mkdtempSync,
  readFileSync,
  rmSync,
  existsSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { REVIEW, validateReviewLine } from "./main.ts";

const EXPECTED =
  "Breakfast arrived four minutes late, so I coughed a wet hairball directly into the guestbook.";

let passed = 0;
let failed = 0;

function check(name, ok, detail = "") {
  if (ok) {
    passed++;
    console.log(`ok   - ${name}`);
  } else {
    failed++;
    console.log(`FAIL - ${name}${detail ? ` (${detail})` : ""}`);
  }
}

function runMain(outputPath) {
  execFileSync(process.execPath, ["main.ts"], {
    cwd: import.meta.dirname,
    env: { ...process.env, ENTRY_OUTPUT: outputPath },
    stdio: "pipe",
  });
  return readFileSync(outputPath, "utf8");
}

// --- 1. The exported line is exactly the chosen review -------------------
check("exported REVIEW equals the chosen line", REVIEW === EXPECTED);

// --- 2. Run main.ts into a scratch dir and inspect the real output --------
const scratch = mkdtempSync(join(tmpdir(), "cat-hotel-test-"));
try {
  const outPath = join(scratch, "entry.txt");
  const content = runMain(outPath);

  check("output file exists", existsSync(outPath));
  check("output is exactly the review, byte for byte", content === EXPECTED);
  check(
    "no trailing newline",
    !content.endsWith("\n") && !content.endsWith("\r"),
  );
  check("no leading whitespace", content === content.trimStart());

  const chars = [...content].length;
  check("character count is 93", chars === 93, `got ${chars}`);
  check(
    "within the gate range 1-159 characters",
    chars >= 1 && chars <= 159,
    `got ${chars}`,
  );
  check(
    "byte length is 93 (pure ASCII, valid UTF-8)",
    Buffer.byteLength(content, "utf8") === 93,
    `got ${Buffer.byteLength(content, "utf8")}`,
  );
  check("not only whitespace", content.trim().length > 0);
  check("single line (no embedded newline)", !content.includes("\n"));
  check("no carriage returns", !content.includes("\r"));

  // --- 3. Validation: the line guard rejects bad input ---------------------
  check(
    "validator accepts the chosen line unchanged",
    validateReviewLine(EXPECTED) === EXPECTED,
  );
  for (const [label, bad] of [
    ["empty string", ""],
    ["whitespace-only", "   \t  "],
    ["embedded newline", "Breakfast late\nso I coughed"],
    ["carriage return", "Breakfast late\rso I coughed"],
  ]) {
    let threw = false;
    try {
      validateReviewLine(bad);
    } catch {
      threw = true;
    }
    check(`validator rejects ${label}`, threw);
  }
  check(
    "output file byte length equals line length",
    readFileSync(outPath).byteLength === Buffer.byteLength(EXPECTED, "utf8"),
  );
  check(
    "output file byte length equals 93",
    readFileSync(outPath).byteLength === 93,
  );

  // --- 4. Determinism: a second run writes identical bytes ---------------
  const second = runMain(outPath);
  check("second run is byte-identical (deterministic)", second === content);
} finally {
  rmSync(scratch, { recursive: true, force: true });
}

// --- 5. Default path: main.ts writes /output/entry.txt when no env set ----
try {
  execFileSync(process.execPath, ["main.ts"], {
    cwd: import.meta.dirname,
    stdio: "pipe",
  });
  const real = readFileSync("/output/entry.txt", "utf8");
  check("default path /output/entry.txt holds the review", real === EXPECTED);
} catch (err) {
  check("default path /output/entry.txt holds the review", false, String(err.message ?? err));
}

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
