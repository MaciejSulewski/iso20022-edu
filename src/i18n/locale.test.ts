import { test } from "node:test";
import assert from "node:assert/strict";
import {
  LOCALE_NAMES,
  LOCALES,
  localeFromParam,
  pageBase,
  switchHref,
  type Locale,
} from "./locale.ts";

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

test("LOCALES lists every named language, English first", () => {
  assert.deepEqual(LOCALES, Object.keys(LOCALE_NAMES));
  assert.equal(LOCALES[0], "en");
  assert.deepEqual(LOCALE_NAMES, { en: "English", pl: "Polski" });
});

test("the prefixes come from LOCALES, so a new language needs no change", () => {
  (LOCALES as string[]).push("de");
  try {
    const de = "de" as Locale;
    assert.equal(localeFromParam("de"), "de");
    assert.equal(
      switchHref(`${base}de/glossary/`, "en", base),
      `${base}glossary/`,
    );
    assert.equal(switchHref(`${base}de/`, "pl", base), `${base}pl/`);
    assert.equal(switchHref(`${base}pl/x/`, de, base), `${base}de/x/`);
  } finally {
    (LOCALES as string[]).pop();
  }
});

test("English has no prefix", () => {
  assert.throws(() => localeFromParam("en"), /Unknown locale: en/);
  assert.equal(switchHref(`${base}en/`, "pl", base), `${base}pl/en/`);
});
