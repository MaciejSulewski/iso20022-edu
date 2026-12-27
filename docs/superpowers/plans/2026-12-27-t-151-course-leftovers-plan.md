# T-151 Course leftovers Plan

> **For agentic workers:** one task, built with superpowers:subagent-driven-development.

**Goal:** Fix four small leftovers of [[2026-12-27]].

## Global Constraints

- Branch `fix/t-151-course-leftovers` (already checked out). Stage specific files only. LF line endings. Small Conventional Commits.
- Commit messages end with `Co-Authored-By: Claude Sonnet 5.6 <noreply@anthropic.com>`.
- Every new or changed check is shown failing once against a deliberate break, then restored.
- Browser checks wait with `settled()` from `scripts/ui-wait.ts`; expected values come from the source data, never from the page under test.
- Gates: `npm test`, `npm run lint`, `npm run format:check`, `npm run build`, all of `npm run check:ui`, `npm run check:a11y -- messages pl/messages`. Never two builds at once. Do not run the full `verify`; the orchestrator does.

### Task 1: the four leftovers

**Files:** `scripts/check-i18n.ts`, `src/lib/content-schemas.ts`, `src/lib/messages.ts`, `scripts/check-content.ts`, `scripts/check-messages.ts`, their tests, `src/content/lessons/{en,pl}/{cancel-a-payment,account-reporting}.md`, `src/i18n/ui.{en,pl}.json`, `scripts/check-annotated-xml.ts`, `scripts/check-quiz.ts`.

- [ ] **Polish search check** (`check-i18n.ts`, step 9): the rows of the previous title's query can still be on screen when the next title is checked. Between titles, clear the search field and wait with `settled()` until the pages group has no options, then fill the next title.
- [ ] **A lesson can name more than one message.** Add optional `alsoMessages: string[]` (default `[]`) to `LessonSchema`; `message` stays the one `relatedElements` resolves in. `alsoMessages` needs `message`. `check-content` fails on an unknown id in it, and keeps the Polish twin's value equal to the English one the same way it does for `message` (if it does that). `usesOf` in `src/lib/messages.ts` counts `alsoMessages`; `lessonsOf` in `check-messages.ts` too. Set `alsoMessages: [camt.029.001.14]` on `cancel-a-payment` and `alsoMessages: [camt.054.001.14]` on `account-reporting`, both locales (check the exact ids in `src/content/messages/`). Grep for any other reader of a lesson's `message` and for docs that list the lesson front matter. Add tests first.
- [ ] **`tree.lead`** says how to open a branch, in `ui.en.json` and `ui.pl.json`. Read `src/components/SchemaTree.tsx` first and name only the controls it really has (pointer and keyboard). One short sentence or clause.
- [ ] **Faster axe mode** in `check-annotated-xml.ts` and `check-quiz.ts`: `.setLegacyMode(true)` as in `check-a11y.ts`. Legacy mode does not look into cross-origin frames: `check-a11y.ts` fails on a frame on every built page, so no extra guard is needed here.
