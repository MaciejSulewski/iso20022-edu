import { test } from "node:test";
import assert from "node:assert/strict";
import { resolveLessons } from "./lessons.ts";
import type { ModuleId } from "./content-schemas.ts";

const e = (id: string, order: number, module: ModuleId = "payment") => ({
  id,
  data: { module, order },
});
// en entries out of order on purpose: the result follows data.order
const entries = [e("en/b", 2), e("en/a", 1), e("en/c", 3), e("pl/b", 2)];

test("en gives every English entry, none a fallback", () => {
  assert.deepEqual(resolveLessons(entries, "en"), [
    { slug: "a", entry: entries[1], fallback: false },
    { slug: "b", entry: entries[0], fallback: false },
    { slug: "c", entry: entries[2], fallback: false },
  ]);
});

test("pl uses the Polish entry where it exists, else English as a fallback", () => {
  assert.deepEqual(resolveLessons(entries, "pl"), [
    { slug: "a", entry: entries[1], fallback: true },
    { slug: "b", entry: entries[3], fallback: false },
    { slug: "c", entry: entries[2], fallback: true },
  ]);
});

test("modules sort by course position before order", () => {
  const mixed = [e("en/r", 1, "reading"), e("en/p", 2, "payment")];
  assert.deepEqual(
    resolveLessons(mixed, "en").map((l) => l.slug),
    ["p", "r"],
  );
});
