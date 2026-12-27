# T-140 Polish course: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** All lessons and quizzes of the course in Polish.

**Architecture:** Text-only quiz translations in `src/content/quizzes/pl/`, joined with the English quiz by a small helper; Polish lessons as files beside the one that exists.

**Tech Stack:** Astro content collections, zod, `node --test`, Playwright. No new dependency.

**Spec:** [[2026-12-27-t-140-polish-course-design]]

## Global Constraints

- Branch `feat/t-140-polish-course`. Stage specific files only. LF line endings. Conventional Commits with the attribution trailer from the orchestrator.
- The vocabulary table of the spec is binding, one word for each term.
- A translation says what the English lesson says, no more and no less: the same facts, limits, hedges and "our reading" marks, in natural Polish, not word by word. If the English looks wrong, report it and do not fix it only in Polish.
- Front matter of a Polish lesson equals its twin in `module`, `order`, `message`, `tool`, `relatedElements` and `sources`; `title` and `summary` are Polish. `lastReviewed`: date "2026-12-27", by "Claude (AI-drafted translation, AI review in T-140; human review pending, T-147)".
- ISO quotations stay in English in `<span lang="en">` with the Polish meaning beside them. Amounts as `1000,00 EUR`; codes, references, names and XML unchanged.
- No table wider than a phone (390 px) and no empty table heading. Polish words are longer: check this for every lesson.
- Every new check is shown failing once. Never two builds at once.

## Review Focus

1. The option order in a Polish quiz matches the English one, so that the answer index stays right.
2. No English sentence remains outside `lang="en"`, and no `lang="en"` around Polish text.
3. "Accepted", "settled", "rejected" and "returned" never blur in Polish (`rozliczenie` for clearing, `rozrachunek` for settlement).
4. Search on a Polish page finds the Polish lessons.
5. A quiz or lesson added later in English only still falls back with the notice.

---

### Task 1: Polish quizzes, the format

**Files:** `src/lib/content-schemas.ts`, `src/lib/quiz.ts` and test, `src/content.config.ts`, `scripts/check-content.ts` and test, `src/pages/[...lang]/quiz/[id].astro`, every other page or script that shows a quiz title, `scripts/check-i18n.ts`, `scripts/check-quiz.ts`, `src/content/quizzes/pl/money.yaml` (first translation), `docs/decisions/ADR-022 Polish locale.md`, `CONTRIBUTING.md`

**Interfaces, produced:** `QuizTextSchema` (strict: `id`, `title`, `summary`, `lastReviewed`, `questions: { id, prompt, options, explanation }[]`); collection `quizTexts` from `src/content/quizzes/pl`; `localizeQuiz(quiz, text | undefined)` in `src/lib/quiz.ts`, which returns the quiz data with the translated text put over it and `fallback: boolean`.

- [ ] **Step 1: Failing tests:** `localizeQuiz` with a translation keeps `answer`, `lesson` and `elements` and replaces the text; without one it returns the English data and `fallback: true`. `check-content`: no English twin, a missing question, a different order of ids, a different number of options each give one clear error; `answer` in a Polish file is rejected.
- [ ] **Step 2: Schema, collection, helper, check.** `npm test` passes.
- [ ] **Step 3: Quiz page:** Polish text without notice and `lang` when translated, as now otherwise.
- [ ] **Step 4: Translate `money`** by the vocabulary table.
- [ ] **Step 5: `check-i18n.ts`** as in the spec's Testing section, with expected values from the YAML. Shown failing once.
- [ ] **Step 6: ADR-022 and `CONTRIBUTING.md`:** how to add a translated quiz.
- [ ] **Step 7: Run** `npm test`, lint, format:check, build, all `check:ui` scripts, `node scripts/check-a11y.ts pl/quiz quiz/money`. **Commit.**

### Task 2: Lessons of modules 0 to 3 and their quizzes

**Files:** `src/content/lessons/pl/`: `who-is-who`, `how-money-moves`, `why-iso-20022`, `message-families`, `customer-instruction`, `follow-the-flow`, `account-reporting`, `message-is-not-money`, `nostro-vostro-loro`, `settlement-methods`, `bank-to-bank-payments`, `cover-payments`; `what-is-pacs008` brought to the vocabulary table; `src/content/quizzes/pl/`: `why`, `payment`, `settlement`

- [ ] **Step 1: Translate.** Step 2: links between lessons use the Polish titles. Step 3: run `npm run check:content`, `npm test`, format:check, build, `check-lessons`, `check-i18n`, `check-quiz`, `node scripts/check-a11y.ts pl/lessons pl/quiz`. **Commit.**

### Task 3: Lessons of modules 4 to 6, their quizzes, and the rest

**Files:** `src/content/lessons/pl/`: `payment-status`, `payment-return`, `cancel-a-payment`, `read-the-xml`, `explore-the-tree`, `from-mt103`; `src/content/quizzes/pl/`: `exceptions`, `pacs.008`; `src/i18n/ui.pl.json` where a string goes against the vocabulary table; `scripts/check-i18n.ts` (fallback check on content that is still English); `docs/sources.md` (one line: translations rest on the English text); `src/content/changelog/2026-12-27-polish-course.yaml` ("The course in Polish")

- [ ] **Step 1: Translate**, with button and label names exactly as `ui.pl.json` shows them on the Polish pages. **Step 2:** the other files. **Step 3:** run all of `check:ui` and the commands of Task 2. **Commit.**
