// Test-mapping gate: every committed source file must have a co-located test.
// A file passes when <base>.test.<ext> exists beside it or in a __tests__/ dir.
// Conventional exclusions (no runtime code to test): index.ts barrels,
// interfaces/ (type-only by convention), *.d.ts, *.config.ts, *.test.*.
// Usage: node scripts/check-tests.mjs
import { existsSync } from "node:fs";
import { readdir } from "node:fs/promises";
import { basename, dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const TEST_EXTS = [".test.ts", ".test.tsx", ".test.mjs", ".test.cjs", ".test.js"];
const SKIP_DIRS = new Set([
  "node_modules",
  "dist",
  "coverage",
  ".expo",
  "interfaces",
  "__tests__",
  "android",
  "ios",
]);
const CODE_RE = /\.(tsx|ts|mjs|cjs|js)$/;
const isTestFile = (name) => TEST_EXTS.some((ext) => name.endsWith(ext));
const isSkippedFile = (name) =>
  name === "index.ts" ||
  name.endsWith(".d.ts") ||
  name.endsWith(".config.ts") ||
  isTestFile(name);

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(path)));
    else if (CODE_RE.test(entry.name) && !isSkippedFile(entry.name)) out.push(path);
  }
  return out;
}

/** List every source file that must have a test, under the repo roots. */
export async function listSourceFiles(root = ROOT) {
  const files = [];
  for (const rel of ["apps", "packages", "scripts"]) {
    try {
      files.push(...(await walk(join(root, rel))));
    } catch {
      // root not present yet
    }
  }
  return files.sort();
}

/** True when a co-located test file exists for this source file. */
export function hasTest(file) {
  const base = basename(file).replace(/\.(tsx|ts|mjs|cjs|js)$/, "");
  const dir = dirname(file);
  return [dir, join(dir, "__tests__")].some((candidate) =>
    TEST_EXTS.some((ext) => existsSync(join(candidate, `${base}${ext}`))),
  );
}

/** Source files from the list that have no test. */
export function findUntested(files) {
  return files.filter((file) => !hasTest(file));
}

/** Human-readable failure report for the gate. */
export function renderReport(untested, root = ROOT) {
  const lines = ["Missing co-located tests:"];
  for (const file of untested) lines.push(`  - ${relative(root, file)}`);
  lines.push(
    `${untested.length} file(s) without tests. Add <name>.test.* beside each file.`,
  );
  return lines.join("\n");
}

async function main() {
  const untested = findUntested(await listSourceFiles());
  if (untested.length) {
    console.error(renderReport(untested));
    process.exitCode = 1;
    return;
  }
  const count = (await listSourceFiles()).length;
  console.log(`Test mapping OK (${count} source files, all tested).`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
