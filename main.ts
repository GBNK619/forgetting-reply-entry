import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const line =
  "I typed the reply in my head, felt the relief of sending it, and my brain filed it under done; the draft has been sitting there since Tuesday.";

function validate(text: string): void {
  if (text.length < 100 || text.length > 200) {
    throw new Error(
      `Line must be 100-200 characters, got ${text.length}.`,
    );
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("Line must be a single line.");
  }
  if (text !== text.trim()) {
    throw new Error("Line must be trimmed.");
  }
  if (text.includes("\u2014")) {
    throw new Error("Line must not contain an em dash.");
  }

  // Extra validation: keep the entry clean, plain, and copy-safe.
  if (text.length === 0) {
    throw new Error("Line must not be empty.");
  }
  if (/[\t\f\v]/.test(text)) {
    throw new Error("Line must not contain tabs or other whitespace controls.");
  }
  if (/ {2,}/.test(text)) {
    throw new Error("Line must not contain double spaces.");
  }
  if (!/^[\x20-\x7E]+$/.test(text)) {
    throw new Error("Line must contain printable ASCII only.");
  }
  if (/[\u2018\u2019\u201C\u201D]/.test(text)) {
    throw new Error("Line must not contain smart quotes.");
  }
  if (!/^[A-Z]/.test(text)) {
    throw new Error("Line must start with a capital letter.");
  }
  if (!text.endsWith(".")) {
    throw new Error("Line must end with a period.");
  }
  if (/[.!?]{2,}/.test(text)) {
    throw new Error("Line must not contain repeated terminal punctuation.");
  }

  const words = text.split(" ");
  if (words.length < 15 || words.length > 35) {
    throw new Error(
      `Line must be 15-35 words, got ${words.length}.`,
    );
  }
  if (words.some((word) => word.length === 0)) {
    throw new Error("Line must not contain empty words.");
  }
  if (/\b([A-Za-z]+)\s+\1\b/i.test(text)) {
    throw new Error("Line must not repeat a word consecutively.");
  }
}

validate(line);

const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
if (outputDir.trim().length === 0) {
  throw new Error("Output directory must not be empty.");
}

mkdirSync(outputDir, { recursive: true });

const outputPath = join(outputDir, "entry.txt");
const expected = `${line}\n`;
writeFileSync(outputPath, expected, "utf8");

// Verify the write landed exactly as intended: one line plus one newline.
const written = readFileSync(outputPath, "utf8");
if (written !== expected) {
  throw new Error("Written entry.txt does not match the validated line.");
}
if (!written.endsWith("\n") || written.endsWith("\n\n")) {
  throw new Error("entry.txt must end with exactly one newline.");
}
