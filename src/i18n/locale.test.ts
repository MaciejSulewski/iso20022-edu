import { test } from "node:test";
import assert from "node:assert/strict";
import { localeFromParam, pageBase, switchHref } from "./locale.ts";

const base = "/iso20022-edu/";

test("localeFromParam maps the route param to a locale", () => {
  assert.equal(localeFromParam(undefined), "en");
  assert.equal(localeFromParam("pl"), "pl");
  assert.throws(() => localeFromParam("de"), /Unknown locale: de/);
});

test("pageBase prefixes Polish pages only", () => {
  assert.equal(pageBase("pl", base), "/iso20022-edu/pl/");
  assert.equal(pageBase("en", base), base);
});

test("switchHref moves a path between locales", () => {
  assert.equal(
    switchHref(
      "/iso20022-edu/messages/pacs.008.001.14/pacs.008-intermediary/",
      "pl",
      base,
    ),
    "/iso20022-edu/pl/messages/pacs.008.001.14/pacs.008-intermediary/",
  );
  assert.equal(switchHref("/iso20022-edu/pl/", "en", base), "/iso20022-edu/");
  assert.equal(switchHref("/iso20022-edu/", "pl", base), "/iso20022-edu/pl/");
  assert.equal(
    switchHref("/iso20022-edu/glossary/", "en", base),
    "/iso20022-edu/glossary/",
  );
  assert.throws(() => switchHref("/other/", "pl", base), /outside base/);
});
