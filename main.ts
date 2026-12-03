// Wallet Horoscopes for Next Week — make.fun one-line entry.
//
// The horoscope itself is a fixed string: the competition scores the
// wording, so the program's job is not to invent text but to assemble
// the line from its parts, prove it fits the competition gate, and
// deliver it byte-for-byte to /output/entry.txt.

import { mkdirSync, readFileSync, writeFileSync, chmodSync } from "node:fs";

// --- Gate limits (from the competition spec) -----------------------------
const MAX_CHARS = 140;
const MAX_WORDS = 20;
const OUTPUT_PATH = "/output/entry.txt";

// --- The horoscope, built from its beats ----------------------------------
// One sentence, three beats: the planet moves in, the bags pump just
// long enough to brag about, then the rug is pulled before the sale.
const PLANET_BEAT = "Next week, Saturn enters your portfolio:";
const PUMP_BEAT = "your bags pump long enough for you to brag,";
const DUMP_BEAT = "then dump before you sell.";

function buildHoroscope(): string {
  return [PLANET_BEAT, PUMP_BEAT, DUMP_BEAT].join(" ");
}

// --- Validation ------------------------------------------------------------
// A line that reaches the judge must be exactly one line of plain text:
// no control characters, no hidden newlines, and inside both gates.
function validateLine(line: string): void {
  if (/[\u0000-\u001f\u007f]/.test(line)) {
    throw new Error("entry contains a control character");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  if (line.length === 0 || line.length > MAX_CHARS) {
    throw new Error(`entry is ${line.length} chars, gate allows 1-${MAX_CHARS}`);
  }
  const words = line.trim().split(/\s+/);
  if (words.length > MAX_WORDS) {
    throw new Error(`entry is ${words.length} words, gate allows at most ${MAX_WORDS}`);
  }
}

// --- Delivery --------------------------------------------------------------
function writeEntry(line: string): void {
  mkdirSync("/output", { recursive: true });
  writeFileSync(OUTPUT_PATH, line, "utf8");
  chmodSync(OUTPUT_PATH, 0o644);
  // Round-trip: read the file back and confirm nothing was altered.
  const roundTripped = readFileSync(OUTPUT_PATH, "utf8");
  if (roundTripped !== line) {
    throw new Error("round-trip mismatch: file content differs from entry");
  }
}

const entry = buildHoroscope();
// Determinism guard: the same three beats must always assemble the
// same line, run after run, or something in the assembly is unstable.
if (buildHoroscope() !== entry) {
  throw new Error("horoscope assembly is not deterministic");
}
// Byte check: the gate counts characters, but the file must also be
// exactly this many UTF-8 bytes, so a stray multi-byte character
// cannot hide inside the line.
if (Buffer.byteLength(entry, "utf8") !== entry.length) {
  throw new Error("entry contains non-ASCII characters");
}
validateLine(entry);
writeEntry(entry);
console.log(entry);
