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
import { pathToFileURL } from "node:url";
import { LINE, REVIEW_LINE, gateProblems, isDirectInvocation } from "./main.ts";

const EXPECTED =
  "The concierge billed me for the minibar mice, the drapes shredded like cheap polyester, and not one rug in the suite was expensive enough to vomit on.";

function runMainArgs(args, extraEnv = {}) {
  execFileSync(process.execPath, ["main.ts", ...args], {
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

function runMain(outputPath, extraEnv = {}) {
  runMainArgs(["--out", outputPath], extraEnv);
  return readFileSync(outputPath, "utf8");
}

function runMainDefault(extraEnv = {}) {
  runMainArgs([], extraEnv);
}

test("the exported line is exactly the chosen review", () => {
  assert.equal(LINE, EXPECTED);
  assert.equal(REVIEW_LINE, EXPECTED);
});

test("the line is 150 characters and 150 bytes", () => {
  assert.equal([...EXPECTED].length, 150);
  assert.equal(Buffer.byteLength(EXPECTED, "utf8"), 150);
});

test("the line is a single ASCII sentence", () => {
  assert.equal(EXPECTED.includes("\n"), false);
  assert.equal([...EXPECTED].every((c) => c.codePointAt(0) < 128), true);
  assert.equal(EXPECTED.split(".").filter(Boolean).length, 1);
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

test("the gate checker enforces the byte cap, not just char count", () => {
  // U+2014 is 3 bytes: 54 of them are 54 chars but 162 bytes — over the cap.
  assert.ok(gateProblems("\u2014".repeat(54)).length > 0, "162 bytes");
  // 53 of them are exactly 159 bytes — inside the cap.
  assert.deepEqual(gateProblems("\u2014".repeat(53)), [], "159 bytes is ok");
  assert.ok(gateProblems("\ud800").length > 0, "lone surrogate");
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
    assert.equal(Buffer.byteLength(content, "utf8"), 150);
    assert.equal(readFileSync(outPath).byteLength, 150);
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
    assert.equal(readFileSync(outPath).byteLength, 150);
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

test("--output-dir and --out-dir flags direct the output", () => {
  const scratch = mkdtempSync(join(tmpdir(), "cat-hotel-flag-"));
  try {
    runMainArgs(["--output-dir", scratch]);
    assert.equal(readFileSync(join(scratch, "entry.txt"), "utf8"), EXPECTED);
    const scratch2 = mkdtempSync(join(tmpdir(), "cat-hotel-flag-"));
    try {
      runMainArgs([`--out-dir=${scratch2}`]);
      assert.equal(readFileSync(join(scratch2, "entry.txt"), "utf8"), EXPECTED);
    } finally {
      rmSync(scratch2, { recursive: true, force: true });
    }
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
});

test("--out followed by a flag never eats the flag as a path", () => {
  const scratch = mkdtempSync(join(tmpdir(), "cat-hotel-flag-"));
  try {
    runMainArgs(["--out", "--verbose"], { MAKEFUN_OUTPUT_DIR: scratch });
    assert.equal(readFileSync(join(scratch, "entry.txt"), "utf8"), EXPECTED);
    assert.equal(existsSync(join(import.meta.dirname, "--verbose")), false);
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
});

test("ENTRY_OUTPUT pointing at a directory appends entry.txt", () => {
  const scratch = mkdtempSync(join(tmpdir(), "cat-hotel-dir-"));
  try {
    runMainDefault({ ENTRY_OUTPUT: scratch });
    assert.equal(readFileSync(join(scratch, "entry.txt"), "utf8"), EXPECTED);
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
});

test("--out with a trailing slash appends entry.txt", () => {
  const scratch = mkdtempSync(join(tmpdir(), "cat-hotel-slash-"));
  try {
    runMainArgs(["--out", `${scratch}/`]);
    assert.equal(readFileSync(join(scratch, "entry.txt"), "utf8"), EXPECTED);
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
});

test("isDirectInvocation detects direct runs, never imports", () => {
  const self = join(import.meta.dirname, "main.ts");
  assert.equal(isDirectInvocation(["node", self]), true);
  assert.equal(
    isDirectInvocation(["node", join(import.meta.dirname, "main")]),
    true,
    "extensionless invocation counts as direct",
  );
  assert.equal(
    isDirectInvocation(["node", pathToFileURL(self).href]),
    true,
    "file:// URL counts as direct",
  );
  assert.equal(
    isDirectInvocation(["node", import.meta.dirname]),
    true,
    "directory invocation (node .) counts as direct",
  );
  assert.equal(isDirectInvocation(["node"]), false, "no script arg");
  assert.equal(isDirectInvocation(["node", "-e"]), false, "node -e");
  assert.equal(
    isDirectInvocation(["node", join(import.meta.dirname, "test.mjs")]),
    false,
    "importing test file is not a direct run",
  );
});
