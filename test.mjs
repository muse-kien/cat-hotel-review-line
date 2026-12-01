// Tests for the Cat Hotel Review entry.
// SPDX-License-Identifier: MIT
//
// Run: node test.mjs
// The suite imports the line and its gate checker from main.ts, runs the
// program into a scratch directory, and checks the exact bytes the grader
// will gate on — plus a run against the real default path /output/entry.txt.

import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { LINE, REVIEW_LINE, gateProblems } from "./main.ts";

const EXPECTED =
  "The sunbeam moved at 2 p.m. and nobody on staff repositioned the building. One star.";

function runMain(outputPath) {
  execFileSync(process.execPath, ["main.ts", "--out", outputPath], {
    cwd: import.meta.dirname,
    stdio: "pipe",
  });
  return readFileSync(outputPath, "utf8");
}

test("the exported line is exactly the chosen review", () => {
  assert.equal(LINE, EXPECTED);
  assert.equal(REVIEW_LINE, EXPECTED);
});

test("the line is 84 characters and 84 bytes", () => {
  assert.equal([...EXPECTED].length, 84);
  assert.equal(Buffer.byteLength(EXPECTED, "utf8"), 84);
});

test("the line passes the gate checker", () => {
  assert.deepEqual(gateProblems(EXPECTED), []);
});

test("the gate checker rejects bad lines", () => {
  assert.ok(gateProblems("").length > 0, "empty");
  assert.ok(gateProblems("   \t  ").length > 0, "whitespace-only");
  assert.ok(gateProblems("two\nlines").length > 0, "embedded newline");
  assert.ok(gateProblems("two\rlines").length > 0, "carriage return");
  assert.ok(gateProblems("x".repeat(160)).length > 0, "160 chars");
  assert.deepEqual(gateProblems("x".repeat(159)), [], "159 chars is the max");
  assert.deepEqual(gateProblems("x"), [], "1 char is the min");
});

test("running main writes the exact bytes, no trailing newline", () => {
  const scratch = mkdtempSync(join(tmpdir(), "cat-hotel-"));
  try {
    const outPath = join(scratch, "entry.txt");
    const content = runMain(outPath);
    assert.ok(existsSync(outPath));
    assert.equal(content, EXPECTED);
    assert.equal(content.endsWith("\n"), false);
    assert.equal(content.endsWith("\r"), false);
    assert.equal(content, content.trimStart());
    assert.equal(Buffer.byteLength(content, "utf8"), 84);
    assert.equal(readFileSync(outPath).byteLength, 84);
    assert.equal(content.includes("\n"), false);
    // Determinism: a second run writes identical bytes.
    assert.equal(runMain(outPath), content);
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
});

test("default run writes /output/entry.txt", () => {
  execFileSync(process.execPath, ["main.ts"], {
    cwd: import.meta.dirname,
    stdio: "pipe",
  });
  assert.equal(readFileSync("/output/entry.txt", "utf8"), EXPECTED);
});
