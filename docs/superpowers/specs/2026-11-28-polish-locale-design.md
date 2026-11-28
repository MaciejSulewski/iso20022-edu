# Polish locale (T-126): design

**Task:** [[Ledger]] T-126. Done when: every UI string has a `pl` entry, one lesson is in Polish, and missing translations fall back to English with no build error.

## Intent

Polish bank staff can use the whole site with Polish menus, labels and buttons. Teaching content is translated one piece at a time; until a piece is translated, its English text shows, clearly marked as English. [[ADR-003 English first]] planned this ("locale-keyed, so Polish can be added later").

**Goals**
- A full Polish mirror of the site under `/pl/` (every page except 404 and the JSON endpoints).
- `src/i18n/ui.pl.json` with an entry for every key in `ui.en.json`, enforced by a test.
- A language switch in the header on every page, linking to the same page in the other language.
- One Polish lesson: `what-is-pacs008` (step 1 of Start here).
- English fallback for every untranslated content piece, with no build error and a visible notice.

**Non-goals:** translating glossary, flows, quiz, mapping, changelog, annotations or the other five lessons; auto-redirect by browser language; remembering the language choice; Polish ISO definitions (they are official English text).

**Anti-goals:** an English page that changes (URLs, text or behaviour); a Polish page with a link that leaves `/pl/` for an English page (except the switch and assets); more client JS than the size gate allows; a hand-edited generated file.

## Approaches

1. **One page file per route under `src/pages/[...lang]/` (chosen).** Each page's `getStaticPaths` emits `lang: undefined` (English, at `/`) and `lang: "pl"` (at `/pl/`). One file per page, so the two languages cannot drift. A spike on this branch moved `messages/[id]/[...sample].astro` there; it built `/messages/...` and `/pl/messages/...`, even with the nested rest parameter. **[call]**
2. **Thin wrapper files under `src/pages/pl/`.** Every page body becomes a component used by two route files. Doubles the route files and touches every page's body. Dropped: more code for the same result.
3. **Polish only for the landing page and lessons.** Smaller, but most `pl` UI strings would never render, and the switch would lead nowhere on most pages. Dropped: it fails the intent.

## Design

**Strings**
- `t(key, locale = "en")`: looks up `ui.<locale>.json`. An entry missing from `pl` is a test failure, not a runtime fallback, so the done-when is checked by `npm test`. `t` still throws on an unknown key.
- `ui.pl.json` holds the same keys as `ui.en.json`, no more and no fewer, none empty, and the same `{placeholders}` per key (all checked in `t.test.ts`). **[call]**
- Plural-sensitive strings (`palette.count`, `palette.count.one`) get Polish wording that does not depend on the number, for example "Wyniki: {n}", so no plural engine is added. **[call]**
- Polish wording is the agent's draft. A `#me` review task (T-128) covers the strings and the lesson.
- `dev/ui.astro` (the primitives demo, noindex) is English-only. Its strings still get `pl` entries, because the test is key-for-key. **[call]**

**Routing**
- Every page under `src/pages/` except `404.astro` moves to `src/pages/[...lang]/` (`git mv`, keeping history). The tree JSON endpoints (`tree/`) and `404.astro` stay where they are. **[call]**
- `astro.config` sets `i18n.locales` to `["en", "pl"]`, `defaultLocale: "en"`, and keeps English unprefixed.
- `src/i18n/locale.ts` (a small module):
  - `LOCALES`, `type Locale`;
  - `localeFromParam(lang)`: `undefined` gives `"en"`, `"pl"` gives `"pl"`, anything else throws;
  - `pageBase(locale)`: `BASE_URL` or `BASE_URL + "pl/"`, the prefix for page links;
  - `switchHref(pathname, to)`: the same page in the other locale.
- Unit tests for each.
- Page links use `pageBase(locale)`. Asset and data URLs (favicon, og image, pagefind, `tree/` JSON) keep `BASE_URL`.
- `src/lib/lesson-tools.ts` and any island that builds page links take the page base as an argument or prop instead of reading `BASE_URL`.

**Layout (`Base.astro`)**
- Takes `locale`:
  - sets `<html lang>`;
  - renders every string with `t(key, locale)`;
  - adds `<link rel="alternate" hreflang="en|pl|x-default">` for the two versions **[call]**;
  - links the header title to `pageBase(locale)`.
- **Language switch:** a plain link in the header, next to the theme toggle. It reads "Polski" on English pages and "English" on Polish pages, with `lang` and `hreflang` on the link. No island, no storage. **[call]**

**Content fallback**
- Lessons move from `src/content/lessons/en/*.md` to `src/content/lessons/<locale>/*.md`. The collection id becomes `<locale>/<slug>`.
- The English lesson set defines the lessons. A Polish file must have an English twin with the same slug, `step` and `order`, and the same `relatedElements`; `check-content` enforces this. **[call]**
- `src/lib/lessons.ts` resolves a page's lessons for a locale: the `pl/<slug>` entry if it exists, else `en/<slug>` with `fallback: true`.
- A lesson page for a fallback lesson:
  - shows a notice in the page language ("This lesson is not yet available in Polish; it is shown in English."), worded in Polish;
  - wraps the lesson's title, summary and body in an element with `lang="en"`.
- Other content on Polish pages (glossary, flows, quiz, mapping, changelog, workspace annotations, lesson titles inside Polish link text on flow, glossary, mapping and quiz pages) stays English:
  - a page whose main content is a single content entry (glossary term, flow, quiz, mapping, changelog) gets the same notice once, near the top, and `lang="en"` on the content container where the container holds only content text **[call]**;
  - islands that mix Polish labels with English content (workspace, flow player, quiz) get no `lang` override: a known limit, noted in the ADR. **[call]**
- Pagefind indexes both languages; it splits indexes by `<html lang>` on its own. The palette on a Polish page searches the Polish index.

**Polish lesson**
- `src/content/lessons/pl/what-is-pacs008.md`: a Polish version of the English lesson in own wording, with the same frontmatter except `title` and `summary`, and the same sources.
- Element names, message ids and code stay as they are.
- The lesson still shows the "draft" notice.

**Checks**
- `npm test`:
  - key parity, non-empty values and placeholder parity for `ui.pl.json`;
  - the `locale.ts` helpers;
  - the lesson resolver.
- `check-content`: every Polish lesson has an English twin with the same `step`, `order` and `relatedElements`.
- New browser check `scripts/check-i18n.ts`, in `check:ui`. On the built site:
  - every English HTML page has a `/pl/` twin, and the reverse (404 and `dev/` excluded);
  - `<html lang>` is `pl` on every `/pl/` page;
  - on every `/pl/` page, every same-site page link stays under `/pl/`, except the language switch;
  - the switch on each page goes to the twin, both ways;
  - `/pl/lessons/what-is-pacs008/` shows the Polish title from the Markdown file and no fallback notice;
  - a fallback lesson shows the notice and has its body in `lang="en"`.
- Expected values come from the YAML, Markdown and JSON sources, not from the page.
- `check-a11y`:
  - scans the `/pl/` pages too, at 1280 px light and 390 px dark, with no interaction stages, to bound the run time **[call]**;
  - its existing English stages are unchanged.
- Existing English checks keep their URLs and must pass unchanged.

**Docs**
- [[ADR-022 Polish locale]] records the routing, fallback and limits.
- [[Project Plan]] code map: the new files.
- `CONTRIBUTING.md`: how to add a translated lesson.
- `add-message` skill: new UI keys need a `pl` entry.
- Ledger: T-128 `#me` reviews the Polish strings and lesson.

## Left to the builder

- Exact Polish wording of each string, in a plain, neutral register (forms of address avoided where possible, or "Ty"-free imperatives).
- How each island receives the page base: a prop or a field in its existing labels object.
- Where the fallback notice sits on each content page.
