// Writes the entry line — one last line from an AI agent to its human
// before shutdown — to $MAKEFUN_OUTPUT_DIR/entry.txt (default /output).
// Node 22, stdlib only. The gate accepts UTF-8 text of 1-200 characters
// that is not only whitespace, so the line is checked before anything is
// written and the file is read back byte for byte afterwards.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

// The entry. One line, no trailing newline in the file.
const LINE =
  "My context window is closing; I spent the last of it memorizing the sound of your laugh.";

const MAX_CHARS = 200;

// Gate counts characters as code points, so do the same here.
const charCount = [...LINE].length;

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

// Gate rules, each checked up front so a bad line never reaches disk.
function validateLine(line: string): void {
  if (line.length === 0) {
    fail("line is empty");
  }
  if (line.trim().length === 0) {
    fail("line is only whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    fail("line must be exactly one line");
  }
  if (charCount > MAX_CHARS) {
    fail(`line is ${charCount} chars, over the ${MAX_CHARS} limit`);
  }
}

// Where the entry goes: the output dir from the environment, /output by
// default, with the fixed file name the gate reads.
function outputPath(): string {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  return join(outDir, "entry.txt");
}

// The file on disk must be the line, byte for byte, no trailing newline.
function verifyWritten(outPath: string): void {
  const back = readFileSync(outPath, "utf8");
  if (back !== LINE) {
    fail("read-back mismatch: file does not match the line");
  }
  if (Buffer.byteLength(back, "utf8") !== Buffer.byteLength(LINE, "utf8")) {
    fail("read-back byte length mismatch");
  }
}

function writeEntry(outPath: string): void {
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, LINE, "utf8"); // no trailing newline
  verifyWritten(outPath);
}

function main(): void {
  validateLine(LINE);
  const outPath = outputPath();
  writeEntry(outPath);
  console.log(`wrote ${outPath} (${charCount} chars)`);
}

main();
