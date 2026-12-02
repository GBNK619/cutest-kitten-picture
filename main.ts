import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Every path resolves from this file's own directory, so the program works
// from any working directory the grader runs it from.
const repoRoot = dirname(fileURLToPath(import.meta.url));
const sourcePath = join(repoRoot, "entry.png");
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? join(repoRoot, "output");
const outputPath = join(outputDir, "entry.png");

function fail(message: string): never {
  throw new Error(message);
}

function main(): void {
  if (!existsSync(sourcePath)) {
    fail(`missing ${sourcePath}`);
  }
  const bytes = readFileSync(sourcePath);
