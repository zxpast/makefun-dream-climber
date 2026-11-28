// One Emoji, One Dream Vacation — entry writer.
//
// Emits a single emoji to $MAKEFUN_OUTPUT_DIR/entry.txt: the person
// climbing (U+1F9D7). One glyph holds the whole trip: a climber on a
// rock face, a mountain dream, the effort and the view at the top.
// It reads as a postcard at a glance — a person, a mountain, a goal —
// and it is one particular dream (climbing the big mountain) rather
// than any generic holiday.
//
// Deterministic, stdlib only. No network, no clock, no randomness:
// the output is a constant, so every run writes identical bytes.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry: person climbing (U+1F9D7). The gate below pins the exact
// code point, so a look-alike emoji cannot slip in if this line is
// ever edited by hand.
const DREAM_EMOJI = "🧗";

// U+1F9D7, the exact code point this entry must be. Pinning it stops
// a look-alike emoji (or a stray variation selector) from slipping in
// if the constant is ever edited by hand.
const DREAM_CODE_POINT = 0x1f9d7;

// Gate, enforced before anything is written: the sealed scorer wants
// UTF-8 text of 1 to 8 characters that is not only whitespace, and
// the brief wants exactly one emoji. Count code points, not UTF-16
// code units — String.length would count this emoji as 2.
function gateCheck(text: string): void {
  const points = [...text];
  if (points.length !== 1) {
    throw new Error(`entry must be exactly one emoji, found ${points.length} code points`);
  }
  if (points.length < 1 || points.length > 8) {
    throw new Error(`entry must be 1-8 characters, found ${points.length}`);
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  const bytes = Buffer.byteLength(text, "utf8");
  if (bytes !== 4) {
    throw new Error(`entry must be 4 UTF-8 bytes, found ${bytes}`);
  }
  if (text.codePointAt(0) !== DREAM_CODE_POINT) {
    throw new Error(`entry must be U+1F9D7, found U+${(text.codePointAt(0) ?? 0).toString(16).toUpperCase()}`);
  }
}

function main(): void {
  gateCheck(DREAM_EMOJI);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const target = join(outDir, "entry.txt");
  // No trailing newline: the file is the emoji and nothing else.
  writeFileSync(target, DREAM_EMOJI, "utf8");
  // Read-back: prove the bytes on disk are exactly the gated entry,
  // so a partial write or stray newline fails loudly instead of
  // shipping a bad file to the grader.
  const written = readFileSync(target);
  const expected = Buffer.from(DREAM_EMOJI, "utf8");
  if (!written.equals(expected)) {
    throw new Error(`entry.txt bytes mismatch: wrote ${written.toString("hex")}, expected ${expected.toString("hex")}`);
  }
}

main();
