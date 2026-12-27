import assert from "node:assert/strict";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, it } from "node:test";
import { collectUtils, extractExports, renderTracker } from "./track-utils.mjs";

describe("extractExports", () => {
  it("reads documented functions with params and return types", () => {
    const source = `
/** Adds two numbers. */
export function add(a: number, b: number): number {
  return a + b;
}
`;
    const [entry] = extractExports(source);
    assert.equal(entry.name, "add");
    assert.equal(entry.signature, "add(a: number, b: number): number");
    assert.equal(entry.purpose, "Adds two numbers.");
  });

  it("reads consts and undocumentated exports", () => {
    const source = `export const LIMIT = 10;\nexport function bare() {}\n`;
    const entries = extractExports(source);
    assert.deepEqual(
      entries.map((entry) => entry.name).sort(),
      ["LIMIT", "bare"],
    );
    assert.equal(entries.find((entry) => entry.name === "LIMIT").purpose, "");
  });

  it("skips @param lines when picking the purpose", () => {
    const source = `
/**
 * Multi line doc.
 * @param x the thing
 */
export function f(x: number): void {}
`;
    assert.equal(extractExports(source)[0].purpose, "Multi line doc.");
  });
});

describe("collectUtils + renderTracker", () => {
  let root;

  before(async () => {
    root = await mkdtemp(join(tmpdir(), "ride-utils-"));
    const dir = join(root, "packages", "shared", "src", "utils");
    await mkdir(dir, { recursive: true });
    await writeFile(
      join(dir, "age.ts"),
      "/** Age in seconds. */\nexport function age(a: number): number { return a; }\n",
    );
    await writeFile(join(dir, "age.test.ts"), "export const nope = 1;\n");
  });

  after(async () => {
    await rm(root, { recursive: true, force: true });
  });

  it("scans utils folders and skips test files", async () => {
    const files = await collectUtils(root);
    assert.equal(files.length, 1);
    assert.equal(files[0].file, join("packages", "shared", "src", "utils", "age.ts"));
    assert.equal(files[0].entries[0].name, "age");
  });

  it("renders one section per util file", () => {
    const md = renderTracker([
      {
        file: "packages/shared/src/utils/age.ts",
        entries: [
          { name: "age", signature: "age(a: number): number", purpose: "Age in seconds." },
        ],
      },
    ]);
    assert.match(md, /## packages\/shared\/src\/utils/);
    assert.match(md, /### age\.ts/);
    assert.match(md, /`age\(a: number\): number` — Age in seconds\./);
  });

  it("renders a placeholder when there are no utils", () => {
    assert.match(renderTracker([]), /_No utils yet\._/);
  });
});
