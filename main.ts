import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

/** The single-line Friday deployment confession to emit. */
const CONFESSION_LINE: string =
  "I shipped a Friday schema migration in the church pew, and the priest watched me mouth SELECT COUNT(*) during the vows.";

const OUTPUT_FILENAME: string = "entry.txt";
const DEFAULT_DEST_DIR: string = "/output";
const MIN_CODEPOINTS: number = 1;
const MAX_CODEPOINTS: number = 140;

/**
 * Ensures the entry is a non-empty, single-line string within the code-point budget
 * and free of leading or trailing whitespace. Returns the code-point count.
 */
function assertValidEntry(candidate: string): number {
  if (candidate.includes("\n") || candidate.includes("\r")) {
    throw new Error("Entry must be a single line without newline or carriage return characters.");
  }
  if (candidate.trim() !== candidate) {
    throw new Error("Entry must not contain leading or trailing whitespace.");
  }

  const codePointCount: number = Array.from(candidate).length;
  if (codePointCount < MIN_CODEPOINTS || codePointCount > MAX_CODEPOINTS) {
    throw new Error(
      `Entry code-point length must be between ${MIN_CODEPOINTS} and ${MAX_CODEPOINTS}, got ${codePointCount}.`
    );
  }
  return codePointCount;
}

/** Resolves the target directory from MAKEFUN_OUTPUT_DIR and guards against CWD writes. */
function resolveDestinationDir(): string {
  const rawDir: string = process.env.MAKEFUN_OUTPUT_DIR?.trim() || DEFAULT_DEST_DIR;
  const resolved: string = path.resolve(rawDir);
  if (resolved === path.resolve(process.cwd())) {
    throw new Error("Refusing to write entry.txt into the current working directory.");
  }
  return resolved;
}

function run(): void {
  const charCount: number = assertValidEntry(CONFESSION_LINE);
  const destDir: string = resolveDestinationDir();

  mkdirSync(destDir, { recursive: true });
  const targetFile: string = path.join(destDir, OUTPUT_FILENAME);
  writeFileSync(targetFile, CONFESSION_LINE, { encoding: "utf8" });

  console.log(`Wrote ${charCount} characters to ${targetFile}`);
}

run();
