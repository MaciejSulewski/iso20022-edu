import { test } from "node:test";
import assert from "node:assert/strict";
import { t, type UiKey } from "./t.ts";
import en from "./ui.en.json" with { type: "json" };
import pl from "./ui.pl.json" with { type: "json" };

test("t returns the English string", () => {
  assert.equal(t("site.title"), "ISO 20022 Edu");
});

test("t returns the Polish string", () => {
  assert.notEqual(pl["notfound.title"], en["notfound.title"]);
  assert.equal(t("notfound.title", "pl"), pl["notfound.title"]);
});

test("t throws on a missing key", () => {
  assert.throws(() => t("nope" as UiKey), /Missing i18n key: nope/);
  assert.throws(() => t("nope" as UiKey, "pl"), /Missing i18n key: nope/);
});

test("en and pl have the same keys", () => {
  assert.deepEqual(Object.keys(pl).sort(), Object.keys(en).sort());
});

test("no Polish value is empty", () => {
  for (const [key, value] of Object.entries(pl))
    assert.ok(value.trim(), `empty pl value: ${key}`);
});

test("en and pl use the same placeholders", () => {
  const holes = (s: string) => [...new Set(s.match(/\{\w+\}/g) ?? [])].sort();
  const plMap: Record<string, string> = pl;
  for (const [key, value] of Object.entries(en)) {
    assert.deepEqual(
      holes(plMap[key] ?? ""),
      holes(value),
      `placeholders differ: ${key}`,
    );
  }
});
