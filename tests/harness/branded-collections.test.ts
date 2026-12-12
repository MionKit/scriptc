/* A collection intersected with members keyed by a `declare`d unique symbol
 * compiles statically (frontend/type-mapper.ts,
 * mapBrandedCollectionIntersection): a strict build of the corpus program
 * finds no dynamic slot. A key that exists at run time keeps the refusal. */
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";
import { compile } from "@scriptc/compiler";

const repoRoot = join(import.meta.dirname, "../..");

async function strictFindings(entry: string): Promise<string[]> {
  const outDir = mkdtempSync(join(tmpdir(), "scriptc-branded-collections-"));
  const result = await compile(entry, {
    backend: "llvm",
    strict: true,
    outDir,
    outPath: join(outDir, "program"),
  });
  const diagnostics = result.ok ? (result.warnings ?? []) : result.diagnostics;
  return diagnostics.map((d) => `${d.code} ${d.message.split(":")[0]}`);
}

test("branded collections build strict with no dynamic slot", async () => {
  expect(await strictFindings(join(repoRoot, "tests/corpus/branded-collections.ts"))).toEqual([]);
});

test("a brand keyed by a runtime symbol or a string stays refused", async () => {
  const dir = mkdtempSync(join(tmpdir(), "scriptc-branded-collections-refused-"));
  const entry = join(dir, "main.ts");
  writeFileSync(
    entry,
    `const runtimeKey: unique symbol = Symbol("key");
type ByRuntimeKey = number[] & { readonly [runtimeKey]?: "x" };
type ByString = Set<number> & { readonly tag?: "x" };
function first(list: ByRuntimeKey): number { return list[0] ?? 0; }
function size(set: ByString): number { return set.size; }
console.log(first([1]), size(new Set([1])));
`,
  );
  const findings = await strictFindings(entry);
  expect(findings.filter((f) => f.startsWith("SC6104"))).toEqual([
    expect.stringContaining("parameter 'list' (declared 'ByRuntimeKey')"),
    expect.stringContaining("parameter 'set' (declared 'ByString')"),
  ]);
});
