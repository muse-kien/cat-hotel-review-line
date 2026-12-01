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
import { LINE, REVIEW_LINE, gateProblems, isDirectInvocation } from "./main.ts";

const EXPECTED =
  "The sunbeam moved at 2 p.m. and nobody on staff repositioned the building. One star.";

function runMain(outputPath, extraEnv = {}) {
  execFileSync(process.execPath, ["main.ts", "--out", outputPath], {
    cwd: import.meta.dirname,
    stdio: "pipe",
    env: {
      ...process.env,
      ENTRY_OUTPUT: undefined,
      MAKEFUN_OUTPUT_DIR: undefined,
      OUTPUT_DIR: undefined,
      ...extraEnv,
    },
  });
  return readFileSync(outputPath, "utf8");
}

function runMainDefault(extraEnv = {}) {
  execFileSync(process.execPath, ["main.ts"], {
    cwd: import.meta.dirname,
    stdio: "pipe",
    env: {
      ...process.env,
      ENTRY_OUTPUT: undefined,
      MAKEFUN_OUTPUT_DIR: undefined,
      OUTPUT_DIR: undefined,
      ...extraEnv,
    },
  });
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
  runMainDefault();
  assert.equal(readFileSync("/output/entry.txt", "utf8"), EXPECTED);
});

test("MAKEFUN_OUTPUT_DIR directs the output", () => {
  const scratch = mkdtempSync(join(tmpdir(), "cat-hotel-env-"));
  try {
    runMainDefault({ MAKEFUN_OUTPUT_DIR: scratch });
    const outPath = join(scratch, "entry.txt");
    assert.ok(existsSync(outPath));
    assert.equal(readFileSync(outPath, "utf8"), EXPECTED);
    assert.equal(readFileSync(outPath).byteLength, 84);
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
});

test("empty ENTRY_OUTPUT falls through to MAKEFUN_OUTPUT_DIR", () => {
  const scratch = mkdtempSync(join(tmpdir(), "cat-hotel-env-"));
  try {
    runMainDefault({ ENTRY_OUTPUT: "", MAKEFUN_OUTPUT_DIR: scratch });
    const outPath = join(scratch, "entry.txt");
    assert.ok(existsSync(outPath));
    assert.equal(readFileSync(outPath, "utf8"), EXPECTED);
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
});

test("empty MAKEFUN_OUTPUT_DIR falls through to OUTPUT_DIR", () => {
  const scratch = mkdtempSync(join(tmpdir(), "cat-hotel-env-"));
  try {
    runMainDefault({ MAKEFUN_OUTPUT_DIR: "", OUTPUT_DIR: scratch });
    const outPath = join(scratch, "entry.txt");
    assert.ok(existsSync(outPath));
    assert.equal(readFileSync(outPath, "utf8"), EXPECTED);
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
});

test("empty ENTRY_OUTPUT with nothing else falls back to /output/entry.txt", () => {
  runMainDefault({ ENTRY_OUTPUT: "" });
  assert.equal(readFileSync("/output/entry.txt", "utf8"), EXPECTED);
});

test("isDirectInvocation detects direct runs, never imports", () => {
  const self = join(import.meta.dirname, "main.ts");
  assert.equal(isDirectInvocation(["node", self]), true);
  assert.equal(
    isDirectInvocation(["node", join(import.meta.dirname, "main")]),
    true,
    "extensionless invocation counts as direct",
  );
  assert.equal(isDirectInvocation(["node"]), false, "no script arg");
  assert.equal(isDirectInvocation(["node", "-e"]), false, "node -e");
  assert.equal(
    isDirectInvocation(["node", join(import.meta.dirname, "test.mjs")]),
    false,
    "importing test file is not a direct run",
  );
});
