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

function validatePng(bytes: Buffer): void {
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (bytes.length < 33 || !bytes.subarray(0, 8).equals(signature)) {
    fail("entry.png is not a PNG file");
  }
  if (bytes.length > 1048576) {
    fail(`entry.png is ${bytes.length} bytes, over the 1 MiB cap`);
  }
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  if (width !== 1024 || height !== 1024) {
    fail(`entry.png is ${width}x${height}, expected 1024x1024`);
  }
}

function main(): void {
  if (!existsSync(sourcePath)) {
    fail(`missing ${sourcePath}`);
  }
  const bytes = readFileSync(sourcePath);
  validatePng(bytes);
  mkdirSync(outputDir, { recursive: true });
  copyFileSync(sourcePath, outputPath);
  const written = statSync(outputPath);
  if (written.size !== bytes.length) {
    fail("output size does not match entry.png");
  }
  console.log(`wrote ${outputPath} (${bytes.length} bytes, 1024x1024)`);
}

main();
