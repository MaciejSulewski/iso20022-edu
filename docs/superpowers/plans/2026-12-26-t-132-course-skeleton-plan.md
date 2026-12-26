# T-132 Course skeleton: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the six pacs.008 steps with a course of modules: the home page is the course, lessons lead to one another, progress is saved per lesson, and the header has navigation.

**Architecture:** An ordered `MODULES` list replaces `STEPS`; a lesson names its module and its place in it. A pure `src/lib/course.ts` turns lessons and quizzes into modules and answers "what comes next"; the home page, lesson page and quiz page all read it. One Preact island (`Course.tsx`, replacing `StartHere.tsx`) shows progress on the home page.

**Tech Stack:** Astro, Preact, TypeScript strict, zod, Tailwind v4, `node --test`, Playwright. No new dependency.

**Spec:** [[2026-12-26-course-design]]

## Global Constraints

- Branch `feat/t-132-course-skeleton` off an up-to-date `main`. Stage specific files only, never `git add -A`. LF line endings. Conventional Commits with the attribution trailer from the orchestrator.
- Every UI string goes through `t()`, with the key in both `ui.en.json` and `ui.pl.json`. Use the copy in this plan word for word.
- Existing URLs keep working, except `/lessons/check-yourself/`.
- A module without lessons is not shown.
- WCAG AA, full keyboard use, about 100 KB of JS per page, no horizontal scroll at 375 px.
- Every new check is shown failing once against a deliberate break, then restored. Browser checks read state with `settled()`/`verifying` from `scripts/ui-wait.ts`; expected values come from front matter and YAML, never from the page.
- Implementers use `ponytail:ponytail` in `full` mode; Tasks 3 and 4 also use `frontend-design:frontend-design` within the current tokens. They do not run `npm run verify`; the orchestrator does. Never two builds at once.

## Calls

- **[call]** `tool.kind` is `message | flow | mapping`. The spec also lists `quiz`, but a quiz belongs to a module, so no lesson needs it.
- **[call]** Schema changes no page uses yet are left to the task that needs them: glossary terms without a message (T-136), `plainTitle` and `group` on messages (T-134).
- **[call]** Module numbers are positions among the shown modules, from 0, so there are no gaps while content is missing.
- **[call]** `quiz/pacs.008` belongs to `reading`, though two questions cover settlement and MT. T-139 revises it.

## Review Focus

1. Stored progress is broken JSON, not an array, or names a lesson that no longer exists: the page works and counts only known lessons (Tasks 1 and 3).
2. Browser storage is blocked: "Done, next lesson" still opens the next lesson (Task 3).
3. A reader switches between English and Polish: progress is the same in both (Task 3).
4. "Done, next lesson" is opened with Ctrl+click: the new tab opens and the lesson is marked done (Task 3).
5. Longer Polish menu labels on a 375 px phone: the header wraps, the page does not scroll sideways (Task 4).

## Files

| File | Change |
|---|---|
| `src/lib/course.ts`, `course.test.ts` | new: modules, next step, first open lesson |
| `src/lib/progress.ts`, `progress.test.ts` | new: read and write `progress.course` |
| `src/lib/nav.ts`, `nav.test.ts` | new: which header section a path belongs to |
| `src/lib/content-schemas.ts`, `lessons.ts` and tests | `MODULES`, new lesson and quiz fields, sort by module |
| `src/lib/lesson-tools.ts` and test | reduced to `toolPath(tool)` and `toolLabelKey(kind)` |
| `src/components/Course.tsx` | new; `StartHere.tsx` is deleted |
| `src/layouts/Base.astro` | header navigation |
| `src/pages/[...lang]/` `index`, `lessons/index`, `lessons/[slug]`, `quiz/[id]`, `flows/[id]`, `glossary/[id]`, `mappings/[id]` | new model, no lesson numbers |
| `src/content/lessons/`, `quizzes/pacs.008.yaml` | front matter; `check-yourself.md` deleted |
| `scripts/check-content.ts` and test, `check-lessons`, `check-quiz`, `check-flow`, `check-i18n`, `check-messages`, `check-glossary` | follow the model |
| `package.json` | the three new test files in `test` |

---

### Task 1: Course logic

**Files:** Create `src/lib/course.ts`, `src/lib/course.test.ts`, `src/lib/progress.ts`, `src/lib/progress.test.ts`. Modify `src/lib/content-schemas.ts` (add `MODULES`, keep `STEPS` until Task 2) and `package.json`.

**Produces:**

```ts
// content-schemas.ts
export const MODULES = ["money", "why", "payment", "settlement", "exceptions", "reading", "mt"] as const;
export type ModuleId = (typeof MODULES)[number];

// course.ts
type HasModule = { data: { module: ModuleId } };
export type CourseModule<L> = { id: ModuleId; number: number; lessons: L[]; quiz: string | undefined };
export type Next = { kind: "lesson"; slug: string } | { kind: "quiz"; id: string } | { kind: "end" };
export function buildCourse<L extends { slug: string; entry: HasModule }>(
  lessons: L[], // already in course order (resolveLessons)
  quizzes: ({ id: string } & HasModule)[],
): CourseModule<L>[];
export function afterLesson(course: CourseModule<{ slug: string }>[], slug: string): Next;
export function afterQuiz(course: CourseModule<{ slug: string }>[], id: string): Next;
export function firstOpen(slugs: string[], done: string[]): string | undefined;

// progress.ts
export const KEY = "progress.course";
export function parseDone(raw: string | null): string[];
export function loadDone(): string[];
export function saveDone(slugs: string[]): void; // never throws
export function markDone(slug: string): void; // adds once
```

- [ ] **Step 1: Write the failing tests.** `course.test.ts` uses lessons a, b in `money`, c in `payment`, and quiz `q` in `money`:

```ts
test("modules without lessons are left out and numbers have no gaps", () => {
  assert.deepEqual(course.map((m) => [m.id, m.number, m.lessons.length, m.quiz]),
    [["money", 0, 2, "q"], ["payment", 1, 1, undefined]]);
});
test("a lesson leads to the next lesson, the module quiz, then the next module", () => {
  assert.deepEqual(afterLesson(course, "a"), { kind: "lesson", slug: "b" });
  assert.deepEqual(afterLesson(course, "b"), { kind: "quiz", id: "q" });
  assert.deepEqual(afterQuiz(course, "q"), { kind: "lesson", slug: "c" });
  assert.deepEqual(afterLesson(course, "c"), { kind: "end" });
});
test("firstOpen skips done lessons, ignores unknown ones, is undefined at the end", () => {
  assert.equal(firstOpen(["a", "b"], ["a", "gone"]), "b");
  assert.equal(firstOpen(["a"], ["a"]), undefined);
});
test("a quiz in a module without lessons is an error", () => {
  assert.throws(() => buildCourse(lessons, [{ id: "z", data: { module: "mt" } }]), /quiz "z".*"mt"/);
});
```

`progress.test.ts`:

```ts
test("broken or foreign stored values give an empty or cleaned list", () => {
  assert.deepEqual(parseDone(null), []);
  assert.deepEqual(parseDone("{oops"), []);
  assert.deepEqual(parseDone('{"a":1}'), []);
  assert.deepEqual(parseDone('["a",1,"b"]'), ["a", "b"]);
});
test("a blocked storage does not throw", () => {
  // globalThis.localStorage replaced by an object whose getItem and setItem throw; restored afterwards
  assert.deepEqual(loadDone(), []);
  assert.doesNotThrow(() => markDone("a"));
});
```

- [ ] **Step 2:** Run `node --test src/lib/course.test.ts src/lib/progress.test.ts`. Expected: FAIL, modules not found.
- [ ] **Step 3:** Implement both files; add both tests to the `test` script.
- [ ] **Step 4:** Run `npm test`. Expected: PASS.
- [ ] **Step 5:** Commit `feat: course modules and progress logic`.

### Task 2: Swap the content model

Everything that reads `step` changes together, because the build fails in between. The home page is static in this task; Task 3 adds progress.

**Files:** all schema, content, page and script files in the table above, except `Course.tsx`, `nav.ts` and `Base.astro`. Delete `src/content/lessons/en/check-yourself.md` and `src/components/StartHere.tsx`.

**Consumes:** `MODULES`, `buildCourse`, `afterLesson`, `afterQuiz`.

**Produces:**

```ts
// LessonSchema: `step` removed
module: z.enum(MODULES),
order: z.number().int().min(1),          // position inside the module
message: z.string().min(1).optional(),
tool: z.strictObject({ kind: z.enum(["message", "flow", "mapping"]), id: z.string().min(1) }).optional(),
// refine: relatedElements non-empty requires message ("relatedElements needs a message")

// QuizSchema: `lesson` at quiz level removed; `message` optional
module: z.enum(MODULES),
// refine: a question with elements requires the quiz's message ("elements need a message")

// lesson-tools.ts
export function toolPath(tool: { kind: "message" | "flow" | "mapping"; id: string }): string;
// message -> messages/<id>/, flow -> flows/<id>/, mapping -> mappings/<id>/
export function toolLabelKey(kind: "message" | "flow" | "mapping"): "lesson.tool" | "lesson.toolFlow" | "lesson.toolMapping";
```

`resolveLessons` sorts by module position, then `order`. `STEPS` is gone.

Lesson front matter:

| Slug | module | order | tool |
|---|---|---|---|
| `what-is-pacs008` (en and pl) | `payment` | 1 | none |
| `follow-the-flow` | `payment` | 2 | flow `pacs.008-agent-chain` |
| `read-the-xml` | `reading` | 1 | message `pacs.008.001.14` |
| `explore-the-tree` | `reading` | 2 | message `pacs.008.001.14` |
| `from-mt103` | `mt` | 1 | mapping `mt103-pacs.008` |

- [ ] **Step 1: Failing unit tests.** Update the lesson and quiz fixtures in `content-schemas.test.ts`, `lessons.test.ts`, `lesson-tools.test.ts` and `check-content.test.ts` to the new fields (`lessonFile(name, module, order)`). Replace the step tests with:
  - schema: `relatedElements` without `message` fails; a quiz question with `elements` in a quiz without `message` fails; a lesson and a quiz with no message and no elements pass.
  - `resolveLessons`: `reading` 1 sorts after `payment` 2.
  - `check-content`, one test per error:

    | Case | Error matches |
    |---|---|
    | two lessons at `money` 1 | `b.md: money 1 is already used by a.md` |
    | `money` has 1 and 3 | `module "money": orders must run 1 to 2, found 1, 3` |
    | tool flow `nope` | `a.md: tool flow "nope" does not exist` |
    | two quizzes in one module | `module "money" already has quiz` |
    | quiz in a module with no lesson | `module "mt" has no lesson` |
    | Polish twin differs in `module`, `order`, `message`, `tool` or `relatedElements` | `differs from English in <field>` |

- [ ] **Step 2:** Run `npm test`. Expected: the new tests FAIL.
- [ ] **Step 3:** Change the schemas, `lessons.ts`, `lesson-tools.ts` and `check-content.ts`. Drop `requireAllSteps` and `missingSteps`; the summary line becomes `Lessons: 5 in 3 modules`.
- [ ] **Step 4:** Change the front matter as in the table. In `quizzes/pacs.008.yaml`: `module: reading`, no top-level `lesson`, summary "Eight multiple-choice questions on pacs.008, scored when you press one button, with the reason behind every answer."; remove the leading "Lesson N:" / "Lessons N and M:" from each explanation and start with a capital (the lesson link is already shown under it). For the settlement question "Lesson 4 and the code list in the schema:" becomes "In the schema's code list,". In the lesson texts replace numbers with links: `from-mt103` "as lessons 2 and 3 showed" and "Lesson 1 and the workspace cover that", `what-is-pacs008` "Lesson 5 compares". Check: `grep -rnE "[Ll]essons? [0-9]" src/content/lessons src/content/quizzes src/i18n` prints nothing.
- [ ] **Step 5:** Strings. Delete every `home.start.*`, `home.step.*`, `home.lead2`, `lesson.step`, `quiz.back`. Add or change:

  | Key | en | pl |
  |---|---|---|
  | `home.title` | Learn ISO 20022 from zero | Poznaj ISO 20022 od zera |
  | `home.lead` | Banks tell each other about payments in messages. ISO 20022 is an international standard that gives those messages a shared language. This course explains it one payment at a time. | Banki informują się o płatnościach za pomocą komunikatów. ISO 20022 to międzynarodowy standard, który nadaje tym komunikatom wspólny język. Ten kurs objaśnia go krok po kroku, płatność po płatności. |
  | `home.skip` | Already know how bank payments work? Start with "{title}". | Wiesz już, jak działają płatności bankowe? Zacznij od modułu „{title}”. |
  | `course.start` | Start the first lesson | Zacznij pierwszą lekcję |
  | `course.quiz` | Quiz: check what you remember | Quiz: sprawdź, co pamiętasz |
  | `course.money.title` / `.question` | How money moves / Who takes part in a payment, and what does a bank really move? | Jak płyną pieniądze / Kto bierze udział w płatności i co tak naprawdę przesyła bank? |
  | `course.why.title` / `.question` | Why ISO 20022 / Why do banks need a shared language for payments? | Po co jest ISO 20022 / Dlaczego banki potrzebują wspólnego języka płatności? |
  | `course.payment.title` / `.question` | A payment that works / Which messages carry a payment from the payer to the payee? | Płatność, która się udaje / Jakie komunikaty prowadzą płatność od płatnika do odbiorcy? |
  | `course.settlement.title` / `.question` | How banks settle / When does the money itself move, and on whose books? | Jak banki się rozliczają / Kiedy przepływają same pieniądze i w czyich księgach? |
  | `course.exceptions.title` / `.question` | When something goes wrong / What if a payment is rejected, returned or sent by mistake? | Gdy coś pójdzie nie tak / Co, jeśli płatność zostanie odrzucona, zwrócona lub wysłana przez pomyłkę? |
  | `course.reading.title` / `.question` | Reading a message / What does a message look like inside? | Czytanie komunikatu / Jak komunikat wygląda w środku? |
  | `course.mt.title` / `.question` | Coming from MT (optional) / How does what you know about MT 103 map to ISO 20022? | Dla znających MT (opcjonalnie) / Jak wiedza o MT 103 przekłada się na ISO 20022? |
  | `lesson.position` | {module}: lesson {n} of {total} | {module}: lekcja {n} z {total} |
  | `lesson.done.lesson` | Done, next lesson: {title} | Gotowe, następna lekcja: {title} |
  | `lesson.done.quiz` | Done, take the quiz | Gotowe, przejdź do quizu |
  | `lesson.done.end` | Done, back to the course | Gotowe, wróć do kursu |
  | `quiz.next` | Next lesson: {title} | Następna lekcja: {title} |
  | `quiz.course` | Back to the course | Wróć do kursu |
  | `lessons.lead` | Every lesson of the course, module by module. | Wszystkie lekcje kursu, moduł po module. |
  | `flow.lesson`, `mapping.lesson`, `glossary.lesson`, `quiz.lesson` | Read the lesson: {title} | Lekcja: {title} |

  In `quiz.draft` "from lessons 1 to 5" becomes "from the lessons" ("na podstawie lekcji").
- [ ] **Step 6:** Pages.
  - Home: `h1` `home.title`, lead, start link (`data-course-start`) to the first lesson, `home.skip` only when `money` is shown and naming the next module, then per module a `section` with `id="module-<id>"`, an `h2` with number and title, the question, an ordered list of lesson links, and the quiz link when there is one.
  - `/lessons/`: the same modules as plain headings and lists, plus the glossary link.
  - Lesson page: `lesson.position` on top; the tool link from `tool`; at the end the previous lesson (`rel="prev"`) and one forward link (`data-done="<slug>"`) from `afterLesson`. It has `rel="next"` when it goes to a lesson or a quiz. An English fallback title inside a Polish link keeps `lang="en"`, as today.
  - Quiz page: `afterQuiz` gives the forward link; `quiz.course` links `#module-<id>` on the home page. Without a `message`, pass `elementBase=""`.
- [ ] **Step 7:** Browser checks.
  - `check-lessons.ts`: read the course from the front matter and quiz YAML through `resolveLessons` and `buildCourse`. Keep the page, tool-link, related-link and palette checks (related links use the lesson's own `message`; skip them for a lesson with none). Replace checks 1 to 1d with: the home page lists exactly the modules, lessons and quizzes of the course, in order. Walk forward from the first lesson to the end, through the quiz.
  - `check-quiz.ts` (g): the last lesson of `reading` and the `reading` section of the home page link the quiz.
  - `check-flow.ts`: replace the Start-here check with the tool link on `follow-the-flow`.
  - `check-i18n.ts` 7: `/pl/` shows `home.title` as its `h1`.
  - `check-messages.ts` 4: remove for now; Task 4 adds it back for the header.
- [ ] **Step 8:** Run `npm test`, `npm run lint`, `npm run format:check`, `npm run build`, `npm run check:ui`. Expected: all exit 0. Break one lesson's `order`, see `check:content` fail, restore.
- [ ] **Step 9:** Commit `feat!: lessons belong to course modules`. Because text changed, `content-reviewer` reviews this task too.

### Task 3: Progress on the home page and in lessons

**Files:** Create `src/components/Course.tsx`. Modify `src/pages/[...lang]/index.astro`, `lessons/[slug].astro`, both string files, `scripts/check-lessons.ts`.

**Consumes:** `loadDone`, `saveDone`, `markDone`, `firstOpen`.

**Produces:**

```ts
export type CourseView = {
  id: string; number: number; title: string; question: string;
  lessons: { slug: string; title: string; href: string; lang?: string | undefined }[];
  quizHref?: string | undefined;
}[];
export default function Course(props: { modules: CourseView; labels: Labels }): JSX.Element;
```

Strings:

| Key | en | pl |
|---|---|---|
| `course.continue` | Continue: {title} | Kontynuuj: {title} |
| `course.progress` | {done} of {total} lessons done | Ukończone lekcje: {done} z {total} |
| `course.count` | {done} of {total} | {done} z {total} |
| `course.finished` | You have finished every lesson. | Wszystkie lekcje ukończone. |
| `course.storage` | Your progress stays in this browser. | Postęp zostaje zapisany w tej przeglądarce. |
| `course.mark` | Mark as done: {title} | Oznacz jako ukończone: {title} |

- [ ] **Step 1: Failing browser checks** in `check-lessons.ts`, each in a fresh browser context:
  1. No progress: the start link reads `course.start` and goes to the first lesson; the status reads "0 of N lessons done".
  2. Clicking the forward link of lesson 1 opens lesson 2. Back home the status reads "1 of N", lesson 1 is ticked, and the start link reads "Continue: <title of lesson 2>".
  3. The same context on `/pl/` shows lesson 1 ticked.
  4. Ctrl+click on the forward link opens a new tab, keeps the current page, and stores the lesson.
  5. With `Storage.prototype.setItem` and `getItem` throwing (`addInitScript`), the forward link still opens lesson 2.
  6. With `progress.course` set to `["gone","<lesson 1>"]` the status reads "1 of N"; set to `{oops` it reads "0 of N"; no console error.
  7. All lessons done: `course.finished` shows and there is no start link.
  8. With JavaScript off, the home page shows every lesson link and the start link.
- [ ] **Step 2:** Build, run `node scripts/check-lessons.ts`. Expected: the new checks FAIL.
- [ ] **Step 3:** Implement `Course.tsx` from the markup of Task 2 and the checkbox, status and bar of the old `StartHere.tsx` (`git show main:src/components/StartHere.tsx`). Hydrate with `client:load`; read storage in `useEffect`, so server and first client render match. The checkbox is labelled by `course.mark`; the lesson title is the link. Keep the step number in one text node.
- [ ] **Step 4:** On the lesson page, a small `<script>` calls `markDone` on `click` of `[data-done]`, without `preventDefault`.
- [ ] **Step 5:** Run `npm run build`, `npm run check:ui`, `npm run check:size`, `npm run check:a11y`. Expected: all exit 0.
- [ ] **Step 6:** Commit `feat: course progress and next-lesson links`.

### Task 4: Header navigation

**Files:** Create `src/lib/nav.ts`, `src/lib/nav.test.ts`. Modify `src/layouts/Base.astro`, both string files, `package.json`, `scripts/check-messages.ts`, `scripts/check-i18n.ts`, `scripts/check-glossary.ts`.

**Produces:**

```ts
export type Section = "course" | "messages" | "flows" | "glossary";
export function navSection(path: string, pages: string): Section | undefined; // pages = pageBase(locale)
```

Strings: `nav.label` Main menu / Menu główne; `nav.course` Course / Kurs; `nav.messages` Messages / Komunikaty; `nav.flows` Flows / Przepływy; `nav.glossary` Glossary / Słownik.

- [ ] **Step 1: Failing unit test:**

```ts
const at = (p: string) => navSection(`/iso20022-edu/${p}`, "/iso20022-edu/");
test("each page belongs to its section", () => {
  assert.equal(at(""), "course");
  assert.equal(at("lessons/read-the-xml/"), "course");
  assert.equal(at("quiz/pacs.008/"), "course");
  assert.equal(at("messages/pacs.008.001.14/"), "messages");
  assert.equal(at("flows/"), "flows");
  assert.equal(at("glossary/uetr/"), "glossary");
  assert.equal(at("changelog/"), undefined);
});
```

- [ ] **Step 2:** Run it. Expected: FAIL. Implement, add it to the `test` script, run `npm test`. Expected: PASS.
- [ ] **Step 3:** Add `<nav aria-label={nav.label}>` with the four links to the header. The active one has `aria-current="page"` on the section's own page and `aria-current="true"` below it, and a visible mark that is not colour alone. On narrow screens the links wrap to a second row. The site title stays a link to the home page; the footer's Flows link stays.
- [ ] **Step 4:** Browser checks.
  - `check-glossary.ts`: `links()` must read `main a[href]` only. Its count of `/messages/` links would otherwise include the new header link.
  - `check-messages.ts` 4: the header links `/messages/`, and on `/messages/` that link has `aria-current="page"`.
  - `check-i18n.ts`: at 375 px, `/` and `/pl/` have `scrollWidth <= clientWidth`, and all four header links are visible.
  - Search the other `scripts/check-*.ts` for selectors that match links on the whole page, and scope any that now match the header.
- [ ] **Step 5:** Run `npm run build`, `npm run check:ui`, `npm run check:a11y`. Expected: all exit 0. Remove one header link, see check 4 fail, restore.
- [ ] **Step 6:** Commit `feat: header navigation`.

### Task 5: Decision, docs and changelog

**Files:** Create `docs/decisions/ADR-023 Course in modules.md`, `src/content/changelog/<merge date>-course.yaml`. Modify `docs/plan/Project Plan.md`, `docs/plan/Ledger.md`, `docs/decisions/ADR-004 Scope pacs.008.md`, `ADR-010 UX direction.md`, `ADR-016 Lessons as Markdown content.md`, `ADR-019 Quiz as YAML content.md`, `.claude/skills/add-message/SKILL.md`.

- [ ] **Step 1:** ADR-023: the decision (course in modules, reader from zero, map on the Messages page), why, what it replaces (the six steps and one lesson per step in ADR-010 and ADR-016, the pacs.008 focus of ADR-004, the quiz's back-link lesson in ADR-019), and the calls above. Add one line "Changed by [[ADR-023 Course in modules]]" to those four notes, and ADR-023 to the ledger's Decisions list.
- [ ] **Step 2:** Project Plan: the reader in Context, the code map (`Course.tsx`, `course`, `progress`, `nav`), the landing page in 4a, a Stage 3 entry in section 5 that links the spec.
- [ ] **Step 3:** `add-message`, "Links": a new lesson needs `module` and `order`, with `message` when it has related elements; remove the Start-here sentence.
- [ ] **Step 4:** Changelog entry: title "A course instead of six steps", summary "The home page is now a course in modules. Lessons lead to one another, your progress is saved for each lesson, and the header links the course, messages, flows and glossary. Progress from the old six steps is not carried over."
- [ ] **Step 5:** Run `npm run check:ledger`, `npm run format:check`, `npm run build`. Expected: exit 0. Commit `docs: course in modules (ADR-023)`.

## Finish

The orchestrator runs `npm run verify`, looks at the home page, one lesson and the header at 375 px and 1280 px in both languages, then follows `/next-phase` from step 6 (PR, review comment, ledger tick, CI, merge). T-133 follows at once.
