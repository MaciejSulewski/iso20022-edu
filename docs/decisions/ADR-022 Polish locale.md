# ADR-022 Polish locale

Status: accepted 2026-11-28.

**Decision.** The site has a full Polish mirror under `/pl/`, with English kept unprefixed at `/`.

- **Routing.** Every page except `404.astro` lives in `src/pages/[...lang]/` (dev/ui: English only); each `getStaticPaths` emits `lang: undefined` (English) and `lang: "pl"`. The tree JSON endpoints stay outside. `src/i18n/locale.ts` holds `Locale`, `localeFromParam`, `pageBase(locale)` (the prefix for page links) and `switchHref` (the same page in the other locale). Asset and data URLs keep `BASE_URL`.
- **Strings.** `t(key, locale)` reads `ui.<locale>.json`. `ui.pl.json` has exactly the keys of `ui.en.json`, none empty, with the same `{placeholders}`; `t.test.ts` enforces this, so a missing Polish string fails `npm test` instead of falling back at runtime. Plural-sensitive strings use wording that does not depend on the number, so there is no plural engine.
- **Language list.** A `<details>` in the header, built from `LOCALES`: a link per language under its own name (`LOCALE_NAMES`), with `hreflang` and `lang`, the current one marked with `aria-current="true"`; an sr-only hint names the control. No `aria-label`, because a label that differs from the visible text fails axe's label-content-name-mismatch. `Base.astro` adds a `<link rel="alternate" hreflang>` for every locale; its `twin` prop is false on 404 and the dev page, which have no twin. Design: [[2026-12-27-t-156-header-controls-design]].
- **Lessons.** Lessons live in `src/content/lessons/<locale>/<slug>.md` (collection id `<locale>/<slug>`). The English set defines the lessons. `src/lib/lessons.ts` gives the `pl/<slug>` entry when it exists, else the `en/<slug>` entry with `fallback: true`. `check-content` requires every Polish lesson to have an English twin with the same slug, `module`, `order`, `message`, `tool` and `relatedElements`.
- **Fallback marking.** A fallback lesson shows a notice in Polish and wraps its title, summary and body in `lang="en"`. Pages whose main content is one untranslated entry (glossary, flows, quiz, mapping, changelog) show the same notice once and mark the content container `lang="en"`. The notice carries `data-pagefind-ignore`.
- **Quizzes.** A translated quiz is `src/content/quizzes/pl/<id>.yaml` with text only (collection `quizTexts`). `localizeQuiz` in `src/lib/quiz.ts` puts it over the English quiz, which keeps the answer, the lesson and the elements, so a Polish quiz cannot have another right answer by a wrong copy of the index. Without a translation the English quiz shows with the notice. `check-content` requires an English twin, the same question ids in the same order and the same number of options, all different; that the options stand in the same order is for the review (T-140).
- **Search.** Pagefind builds one index per `<html lang>`, so the palette on a Polish page searches the Polish index.

**Why.** [[ADR-003 English first]] planned locale-keyed text so Polish could follow. One page file per route means the two languages cannot drift; the alternative (thin wrapper routes under `src/pages/pl/`) doubled the route files for the same result. Content is translated one piece at a time, so English fallback with a visible notice keeps every Polish page complete without blocking on translation. `check-i18n.ts` in `check:ui` proves every page has its twin, every Polish page link stays under `/pl/`, and the switch goes both ways.

**Consequences.**

- Known limit: islands and link texts that mix Polish labels with English content titles (workspace, flow player, the title of a lesson without a translation inside Polish link text) get no `lang` override, so a screen reader reads those English titles with Polish pronunciation.
- English only, with the notice: glossary, flows, mapping, changelog, sample scenarios and workspace annotations. All lessons and quizzes are in Polish (T-140); one added later in English only falls back with the notice. ISO definitions stay in English, because they are official text. The dev primitives page is English only.
- No redirect by browser language and no remembered choice.
- A third language needs no change in the header: `Locale` and `LOCALE_NAMES` give the list, `hreflang` and the URL prefixes. Elsewhere Polish is still named directly: `astro.config.mjs`, `i18n/t.ts` with a `ui.<locale>.json`, `getStaticPaths` of the pages in `src/pages/[...lang]/`, the quiz texts (`content.config.ts`, `quiz/[id].astro`), the localized fields in `content-schemas.ts`, the string `lang.fallback`, and the checks `check-content.ts` and `check-i18n.ts`.
- A new UI key needs both a `ui.en.json` and a `ui.pl.json` entry. A translated lesson keeps its English twin's slug, `module`, `order`, `message`, `tool` and `relatedElements`.
- The Polish wording is AI-drafted; T-128 is the owner's review.

Design: [[2026-11-28-polish-locale-design]].
