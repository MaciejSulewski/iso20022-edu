# Polish locale (T-126) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A full Polish mirror of the site under `/pl/`: Polish UI strings, a language switch, one Polish lesson, and English fallback for untranslated content.

**Architecture:** Every page moves into `src/pages/[...lang]/` and emits an English (`lang: undefined`) and a Polish (`lang: "pl"`) path. `t(key, locale)` reads `ui.<locale>.json`. Lessons live in `src/content/lessons/<locale>/` and resolve per locale with an English fallback.

**Tech Stack:** Astro 6 static, Preact islands, zod content schemas, node:test, Playwright checks.

**Spec:** `docs/superpowers/specs/2026-11-28-polish-locale-design.md`. Read it first; its **[call]** items are decided.

## Global Constraints

- English URLs, text and behaviour do not change. Every existing check passes with its current URLs.
- Page links on a Polish page use `pageBase("pl")` (`/iso20022-edu/pl/`). Assets and data (favicon, `og.png`, `pagefind/`, `tree/` JSON) keep `import.meta.env.BASE_URL`.
- `404.astro` and `src/pages/tree/` stay where they are, English and unprefixed.
- Never hand-edit `src/data/schema/*.json`.
- `ui.pl.json` has exactly the keys of `ui.en.json`, none empty, and the same `{placeholders}` per key.
- Polish strings: plain, neutral register; no plural engine; `palette.count` and `palette.count.one` use number-independent wording such as `Wyniki: {n}`.
- The client JS size gate (`npm run check:size`) must still pass.
- Line endings LF. Stage specific files only. Conventional Commits with the session trailer.
- Browser checks wait with `settled()` from `scripts/ui-wait.ts`. Expected values come from the source files, never from the page under test.

## Review Focus

1. A Polish page link built from `BASE_URL` instead of `pageBase` (lands on English). Task 4's link check catches this on every `/pl/` page.
2. A fetch or asset URL wrongly given the `/pl/` prefix (a 404 on the tree JSON or Pagefind). Task 2 Step 6 opens the `/pl/` workspace tree and the palette.
3. The switch on a page with a hash or a sample sub-path (`/messages/<id>/<sample>/`) goes to the wrong twin. Test in Task 1 (`switchHref`) and Task 4.
4. A Polish lesson whose `order` or `step` differs from its English twin breaks Start here ordering. The `check-content` rule in Task 2 catches it.
5. Pagefind or the palette on a Polish page returns nothing because the index split by `lang` failed. Task 2 Step 6 searches the palette on `/pl/`.

---

### Task 1: Strings and locale helpers

**Files:**
- Create: `src/i18n/ui.pl.json`, `src/i18n/locale.ts`, `src/i18n/locale.test.ts`
- Modify: `src/i18n/t.ts`, `src/i18n/t.test.ts`, `package.json` (`test` script lists `src/i18n/locale.test.ts`)

**Interfaces:**
- Produces:
  - `t(key: UiKey, locale: Locale = "en"): string`;
  - `type Locale = "en" | "pl"`;
  - `LOCALES: readonly Locale[]`;
  - `localeFromParam(lang: string | undefined): Locale`;
  - `pageBase(locale: Locale, base = import.meta.env.BASE_URL): string`;
  - `switchHref(pathname: string, to: Locale, base = import.meta.env.BASE_URL): string`.
- New keys in both JSON files:
  - `lang.switch` (en: "Polski", pl: "English");
  - `lang.switch.label` (en: "Read this page in Polish", pl: "Przeczytaj tę stronę po angielsku");
  - `lang.fallback` (en: "This content is not yet available in Polish; it is shown in English.", pl: Polish wording of the same).
  - `lang.fallback` is only rendered on Polish pages; the English value exists for parity.

- [ ] **Step 1: Write the failing tests.**
  - `t.test.ts`:
    - `t("site.title", "pl")` returns the pl value;
    - every en key exists in pl and the reverse;
    - no pl value is empty or whitespace;
    - for each key, the set of `/\{\w+\}/g` matches is equal in en and pl.
  - `locale.test.ts`, with `base = "/iso20022-edu/"`:
    - `localeFromParam(undefined) === "en"`, `localeFromParam("pl") === "pl"`, `localeFromParam("de")` throws;
    - `pageBase("pl", base) === "/iso20022-edu/pl/"`, `pageBase("en", base) === base`;
    - `switchHref("/iso20022-edu/messages/pacs.008.001.14/pacs.008-intermediary/", "pl", base) === "/iso20022-edu/pl/messages/pacs.008.001.14/pacs.008-intermediary/"`;
    - `switchHref("/iso20022-edu/pl/", "en", base) === "/iso20022-edu/"`;
    - `switchHref("/iso20022-edu/", "pl", base) === "/iso20022-edu/pl/"`;
    - `switchHref` of an English path to `"en"` returns it unchanged.
- [ ] **Step 2:** Run `npm test`. Expected: the new tests fail (missing module or file).
- [ ] **Step 3:** Implement `locale.ts`. Write `ui.pl.json` (translate every key of `ui.en.json`). Add the `locale` parameter to `t`: it throws on an unknown key, as now.
  - `locale.ts` must run under plain `node --test`: `import.meta.env` is undefined there, so the `base` defaults read `import.meta.env?.BASE_URL` and the tests always pass `base`.
- [ ] **Step 4:** Run `npm test`, `npm run lint`, `npm run format:check`. Expected: all pass.
- [ ] **Step 5:** Commit `feat: Polish UI strings and locale helpers (T-126)`.

### Task 2: Routing, layout, switch and lesson fallback

The branch already holds a spike: `src/pages/messages` was moved to `src/pages/[...lang]/messages`. Its imports are one level deeper, and its `getStaticPaths` loops over `[undefined, "pl"]`. It is not formatted and has no locale threading. Finish it, and treat the rest the same way.

**Files:**
- Move (`git mv`) into `src/pages/[...lang]/`: `index.astro`, `changelog/`, `dev/`, `flows/`, `glossary/`, `lessons/`, `mappings/`, `quiz/` (`messages/` is already there). Fix the relative imports and the `import.meta.glob` and lookup paths.
- Modify: `astro.config.mjs` (`i18n.locales: ["en", "pl"]`), `src/layouts/Base.astro`, `src/lib/lesson-tools.ts`, `src/content.config.ts`, every moved page, and any component that builds page links.
- Move: `src/content/lessons/en/*.md` stays; the collection's base becomes `src/content/lessons` with pattern `*/*.md`; id `<locale>/<slug>`.
- Create: `src/lib/lessons.ts`, `src/lib/lessons.test.ts` (add to the `test` script).
- Modify: `scripts/check-content.ts` (read `lessons/en` as the lesson set, as now; add the twin rule for `lessons/pl`), `scripts/check-content.test.ts`.

**Interfaces:**
- Consumes: Task 1's `t`, `Locale`, `localeFromParam`, `pageBase`, `switchHref`.
- Produces:
  - `Base.astro` prop `locale: Locale` (required);
  - `resolveLessons(entries: {id: string; data: LessonData}[], locale: Locale): {slug: string; entry; fallback: boolean}[]`, sorted by `data.order`;
  - `toolHref(step, pageBase)` (the caller passes the page base);
  - `check-content` error text `Polish lesson <slug> has no English twin` / `Polish lesson <slug> differs from English in <field>`.

- [ ] **Step 1: Write the failing tests.**
  - `lessons.test.ts`:
    - `en` gives every en entry with `fallback: false`;
    - `pl` with one pl entry gives that entry for its slug (`fallback: false`) and en entries with `fallback: true` for the rest, in `order`.
  - `check-content.test.ts`:
    - a pl lesson with no en twin fails with the message above;
    - a pl lesson with a different `order` fails, naming `order`;
    - one with the same `step`, `order` and `relatedElements` passes.
- [ ] **Step 2:** Run `npm test`. Expected: the new tests fail.
- [ ] **Step 3:** Implement `resolveLessons` and the check-content rule.
- [ ] **Step 4: Move the pages and thread the locale.**
  - Each `getStaticPaths` returns its current paths once per `lang` of `[undefined, "pl"]`. Pages without `getStaticPaths` get one.
  - Each page:
    - computes `locale = localeFromParam(Astro.params.lang)`;
    - passes `locale` to `Base`;
    - calls `t(key, locale)`;
    - builds page links with `pageBase(locale)`.
  - Islands get their labels and page links from the page, as today.
  - `Workspace` and `SchemaTree` keep `BASE_URL` for `tree/` fetches.
  - On Polish pages, show `t("lang.fallback", "pl")` once near the top of:
    - each lesson page whose entry is a fallback;
    - the glossary index and term pages, the flow, mapping, quiz and changelog pages.
  - Put `lang="en"` on the container that holds only English content text (lesson title, summary and body; glossary entry text; mapping table; changelog list). Lesson titles in lists on Polish pages (lessons index, Start here, prev/next links) get `lang="en"` when they come from a fallback entry.
  - `dev/ui.astro` keeps English only: it emits only `lang: undefined`.
- [ ] **Step 5: Layout.**
  - `Base.astro`:
    - `<html lang={locale}>`;
    - every `t(...)` with `locale`;
    - the header title links to `pageBase(locale)`;
    - `<link rel="alternate" hreflang="en">` and `hreflang="pl"` to both twins, plus `hreflang="x-default"` to English, except on 404 and dev pages, which have no twin.
  - The switch is a header link before the theme toggle:
    - `href={switchHref(Astro.url.pathname, other)}`;
    - text `t("lang.switch", locale)`, with `aria-label={t("lang.switch.label", locale)}`;
    - `lang` and `hreflang` set to the other locale;
    - hidden on pages without a twin (404, dev).
  - The footer changelog link uses `pageBase(locale)`.
  - `404.astro` passes `locale="en"`.
- [ ] **Step 6: Verify.**
  - Run `npm run build`. Expected:
    - exit 0;
    - `dist/pl/index.html`, `dist/pl/lessons/what-is-pacs008/index.html` and `dist/pl/messages/pacs.008.001.14/index.html` exist;
    - `dist/404.html` exists;
    - there is no `dist/pl/404.html`, `dist/pl/dev/` or `dist/pl/tree/`.
  - Run `npm run check:ui`, `npm run check:a11y` and `npm run check:size`. Expected: all exit 0, with English URLs unchanged.
  - By hand with Playwright, on `/pl/messages/pacs.008.001.14/`:
    - the Tree pane loads (the `tree/` JSON is fetched from the unprefixed path);
    - Ctrl+K "debtor" returns a page hit.
  - Note the result in the report.
- [ ] **Step 7:** Run `npm test`, `npm run lint`, `npm run format:check`. Commit `feat: Polish routes, language switch and lesson fallback (T-126)`. Several commits are fine (move first, then threading).

### Task 3: Polish lesson and docs

**Files:**
- Create: `src/content/lessons/pl/what-is-pacs008.md`
- Create: `docs/decisions/ADR-022 Polish locale.md`
- Modify:
  - `docs/plan/Project Plan.md` (code map: `src/pages/[...lang]/`, `src/i18n/locale.ts`, `ui.pl.json`, `src/lib/lessons.ts`, `src/content/lessons/<locale>/`);
  - `docs/plan/Ledger.md` (Decisions list: ADR-022; add `- [ ] T-128 Review the Polish UI strings and the Polish lesson what-is-pacs008 #me #stage/2` after T-126);
  - `CONTRIBUTING.md` (adding a translated lesson: same slug, step, order and relatedElements as its English twin);
  - `.claude/skills/add-message/SKILL.md` (a new UI key needs a `ui.pl.json` entry).

**Interfaces:**
- Consumes: Task 2's lesson collection layout and twin rule.

- [ ] **Step 1: Write the Polish lesson.**
  - Same frontmatter as `src/content/lessons/en/what-is-pacs008.md`, except a Polish `title` and `summary`.
  - The body is the English lesson's meaning in natural Polish, in own wording.
  - Element paths, message ids, XML and code stay unchanged.
  - Polish banking terms where they are standard (zleceniodawca/dłużnik, beneficjent/wierzyciel, bank zleceniodawcy); keep the ISO element name in brackets the first time.
  - No new facts beyond the English lesson and its sources.
- [ ] **Step 2: Write ADR-022** (status accepted, date 2026-11-28). It records:
  - the `[...lang]` routing;
  - the string parity test;
  - the lesson fallback and twin rule;
  - the notice and `lang="en"` marking;
  - the known limit: islands mixing Polish labels and English content get no `lang` override;
  - what is not translated yet.
  - Link [[ADR-003 English first]].
- [ ] **Step 3: Edit the docs.**
  - Make the doc edits listed under Files.
  - Run `npm run check:ledger`. Expected: `Ledger: ok`.
- [ ] **Step 4:** Run `npm run build` and `npm run check:ui`. Expected: exit 0; `/pl/lessons/what-is-pacs008/` shows the Polish title.
- [ ] **Step 5:** Commit `content: Polish lesson what-is-pacs008 (T-126)` and `docs: ADR-022 Polish locale, T-128 (T-126)`.

### Task 4: i18n browser check and a11y coverage

**Files:**
- Create: `scripts/check-i18n.ts`
- Modify: `scripts/check-a11y.ts`, `package.json` (`check:ui` appends `&& node scripts/check-i18n.ts`)

**Interfaces:**
- Consumes: the built site; `serveDist` from `scripts/serve-dist.ts`; `settled` from `scripts/ui-wait.ts`; the lesson Markdown in `src/content/lessons/{en,pl}/`.

- [ ] **Step 1: Write `check-i18n.ts`.** It follows the style of `scripts/check-changelog.ts`: numbered cases, each printing pass or fail, with exit 1 on any failure. Cases:
  1. **Twins.** The set of `dist` HTML pages outside `pl/`, minus `404.html` and `dev/`, equals the set under `pl/` with the prefix removed.
  2. **Language attribute.** Every `pl/` page has `<html lang="pl">`; every English page has `lang="en"`.
  3. **Links stay Polish.** On every `pl/` page, every `<a href>` to a same-site page starts with `/iso20022-edu/pl/`, except `[hreflang="en"]`. The check skips assets (paths with a file extension), external links and pure `#hash` links.
  4. **Switch.** On every page with a twin, the switch link's `href` equals the twin's path, both ways.
  5. **Polish lesson.** On `/pl/lessons/what-is-pacs008/`:
     - the `h1` text equals the `title` in `src/content/lessons/pl/what-is-pacs008.md`, read with a YAML parse;
     - there is no fallback notice (its text from `ui.pl.json` `lang.fallback`).
  6. **Fallback lesson.** On `/pl/lessons/read-the-xml/`:
     - the fallback notice shows;
     - the `h1` equals the English `title`;
     - the `h1` has a closest `[lang]` ancestor of `en`.
  7. **Polish index.** On `/pl/` with JS on, after `settled()`, the Start here heading equals `ui.pl.json` `home.start.title`.
- [ ] **Step 2:** Run `npm run build && node scripts/check-i18n.ts`. Expected: all cases pass.
- [ ] **Step 3: Show each failure once, then restore.**
  - Break 1: hard-code one Polish page link to `BASE_URL` (for example the footer changelog link). Case 3 fails.
  - Break 2: delete the Polish lesson's `title` change (set it to the English title). Case 5 fails.
  - Restore both, rebuild and rerun: all pass.
  - Paste each failing output into the report.
- [ ] **Step 4: Extend `check-a11y.ts`.**
  - Pages under `pl/` run only `[1280, "light"]` and `[390, "dark"]`, with no extra stages.
  - English pages are unchanged.
  - Run `npm run check:a11y`. Expected: exit 0.
- [ ] **Step 5:** Run `npm run lint`, `npm run format:check`. Commit `test: check-i18n browser check, a11y on Polish pages (T-126)`.
