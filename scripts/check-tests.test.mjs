import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, it } from "node:test";
import { findUntested, hasTest, listSourceFiles, renderReport } from "./check-tests.mjs";

describe("test mapping gate", () => {
  let root;

  before(async () => {
    root = await mkdtemp(join(tmpdir(), "ride-mapping-"));
    const rides = join(root, "apps", "api", "src", "modules", "rides");
    const stops = join(root, "apps", "api", "src", "modules", "stops");
    const shared = join(root, "packages", "shared", "src", "interfaces");
    const scripts = join(root, "scripts");
    for (const dir of [rides, stops, shared, scripts]) {
      await mkdir(dir, { recursive: true });
    }
    await writeFile(join(rides, "rides.service.ts"), "export class Rides {}\n");
    await writeFile(join(rides, "rides.service.test.ts"), "export {};\n");
    await writeFile(join(stops, "stops.controller.ts"), "export class Stops {}\n");
    await writeFile(join(shared, "position.ts"), "export interface P {}\n");
    await writeFile(join(scripts, "tool.mjs"), "export const x = 1;\n");
  });

  after(async () => {
    await rm(root, { recursive: true, force: true });
  });

  const rel = (file) => file.slice(root.length + 1);

  it("lists source files with conventional exclusions", async () => {
    const files = (await listSourceFiles(root)).map(rel);
    assert.deepEqual(files, [
      join("apps", "api", "src", "modules", "rides", "rides.service.ts"),
      join("apps", "api", "src", "modules", "stops", "stops.controller.ts"),
      join("scripts", "tool.mjs"),
    ]);
  });

  it("passes files with a co-located test", () => {
    assert.equal(
      hasTest(join(root, "apps", "api", "src", "modules", "rides", "rides.service.ts")),
      true,
    );
    assert.equal(hasTest(join(root, "scripts", "tool.mjs")), false);
  });

  it("flags files without a test", async () => {
    const untested = findUntested(await listSourceFiles(root)).map(rel);
    assert.deepEqual(untested, [
      join("apps", "api", "src", "modules", "stops", "stops.controller.ts"),
      join("scripts", "tool.mjs"),
    ]);
  });

  it("renders a report naming each file", async () => {
    const untested = findUntested(await listSourceFiles(root));
    const report = renderReport(untested, root);
    assert.match(report, /stops\.controller\.ts/);
    assert.match(report, /tool\.mjs/);
    assert.match(report, /2 file\(s\) without tests/);
  });
});
