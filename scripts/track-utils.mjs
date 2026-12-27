// Utility tracker: scans every utils/ folder in the monorepo and regenerates
// UTILS.md so duplicate helpers are caught before they are written.
// CI runs `--check` and fails while UTILS.md is stale.
// Usage: node scripts/track-utils.mjs [--check]
import { readFile, readdir, writeFile } from "node:fs/promises";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUTPUT = join(ROOT, "UTILS.md");

const FN_RE =
  /export\s+(?:async\s+)?function\s+(\w+)\s*\(([\s\S]*?)\)\s*(?::\s*([^\n{;]+?))?\s*(?:\{|=>)/g;
const CONST_RE = /export\s+const\s+(\w+)(?:\s*:\s*([^=\n]+?))?\s*=/g;
const DOC_RE =
  /\/\*\*([\s\S]*?)\*\/\s*export\s+(?:async\s+)?(?:function\s+(\w+)|const\s+(\w+))/g;

/** Parse exported functions and consts with their leading JSDoc purpose line. */
export function extractExports(source) {
  const docs = new Map();
  for (const match of source.matchAll(DOC_RE)) {
    const name = match[2] ?? match[3];
    const purpose = match[1]
      .split("\n")
      .map((line) => line.trim().replace(/^\*+\s?/, ""))
      .find((line) => line && !line.startsWith("@"));
    docs.set(name, purpose ?? "");
  }
  const entries = [];
  for (const match of source.matchAll(FN_RE)) {
    const params = match[2].replace(/\s+/g, " ").trim();
    const signature = match[3]
      ? `${match[1]}(${params}): ${match[3].trim()}`
      : `${match[1]}(${params})`;
    entries.push({ name: match[1], signature, purpose: docs.get(match[1]) ?? "" });
  }
  for (const match of source.matchAll(CONST_RE)) {
    entries.push({
      name: match[1],
      signature: match[2] ? `${match[1]}: ${match[2].trim()}` : match[1],
      purpose: docs.get(match[1]) ?? "",
    });
  }
  return entries;
}

async function walkTsFiles(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...(await walkTsFiles(path)));
    } else if (
      entry.name.endsWith(".ts") &&
      !entry.name.endsWith(".test.ts") &&
      !entry.name.endsWith(".d.ts")
    ) {
      out.push(path);
    }
  }
  return out;
}

// Collect exports from every workspace's src/utils folder (apps and packages).
export async function collectUtils(root = ROOT) {
  const files = [];
  for (const base of ["apps", "packages"]) {
    const baseDir = join(root, base);
    let members;
    try {
      members = await readdir(baseDir);
    } catch {
      continue; // base folder not present yet
    }
    for (const member of members) {
      const utilsDir = join(baseDir, member, "src", "utils");
      try {
        await readdir(utilsDir);
      } catch {
        continue; // no utils folder in this workspace
      }
      for (const file of await walkTsFiles(utilsDir)) {
        const entries = extractExports(await readFile(file, "utf8"));
        if (entries.length) files.push({ file: relative(root, file), entries });
      }
    }
  }
  files.sort((a, b) => a.file.localeCompare(b.file));
  return files;
}

/** Render the collected utils as the UTILS.md markdown. */
export function renderTracker(files) {
  const lines = [
    "# UTILS.md — utility tracker",
    "",
    "<!-- GENERATED FILE — do not edit by hand. -->",
    "<!-- Regenerate: npm run utils:tracker (CI fails while this file is stale). -->",
    "<!-- Before writing a helper: search here and reuse what exists. -->",
    "<!-- New helpers go under a utils/ folder with a co-located test and a",
    "<!-- one-line JSDoc purpose comment. -->",
    "",
  ];
  if (!files.length) {
    lines.push("_No utils yet._", "");
    return lines.join("\n");
  }
  for (const { file, entries } of files) {
    lines.push(`## ${file.replace(/\/[^/]+\.ts$/, "")}`, "");
    lines.push(`### ${file.slice(file.lastIndexOf("/") + 1)}`, "");
    for (const entry of entries) {
      lines.push(`- \`${entry.signature}\`${entry.purpose ? ` — ${entry.purpose}` : ""}`);
    }
    lines.push("");
  }
  return lines.join("\n");
}

async function main() {
  const rendered = renderTracker(await collectUtils());
  if (process.argv.includes("--check")) {
    let current = "";
    try {
      current = await readFile(OUTPUT, "utf8");
    } catch {
      // missing file counts as stale
    }
    if (current !== rendered) {
      console.error("UTILS.md is stale. Run: npm run utils:tracker");
      process.exitCode = 1;
    }
    return;
  }
  await writeFile(OUTPUT, rendered);
  console.log("UTILS.md updated.");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
