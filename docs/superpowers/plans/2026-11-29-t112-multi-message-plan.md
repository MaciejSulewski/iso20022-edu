# Multi-message foundations (T-112) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Checks, Start here and lesson links work for any number of messages; pacs.002.001.16 gets a workspace page and a `/messages/` index lists the messages.

**Architecture:** Every check resolves a content item in the schema of the message it names (map by schema id). The Start-here tool URLs come from content (lesson `message`, flow/mapping/quiz `lesson` back-links) instead of constants. `check:xml` derives the sample → XSD map from the sample YAML.

**Tech Stack:** Astro 7, Preact, TypeScript run by `node` directly, zod 4, `node:test`, Playwright (browser checks), xmllint.

**Spec:** `docs/superpowers/specs/2026-11-29-multi-message-foundations-design.md`

## Global Constraints

- Branch `feat/t-112-multi-message` (already checked out). Conventional Commits, stage specific files only, never `git add -A`. LF line endings.
- Every commit ends with:
  ```
  Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_01Tm6fHVyuud3sR1vug2EkjH
  ```
- Never hand-edit `src/data/schema/*.json` or `src/data/erepository/*.defs.json`; generate them with the scripts.
- Synthetic data only: fictional BICs (`TEST…`), the test IBANs already used in `pacs.008-basic.xml`.
- Content in own wording; every UI key in `src/i18n/ui.en.json` needs a `src/i18n/ui.pl.json` entry with the same `{placeholders}`.
- Every new check is shown failing once against a deliberate break, then restored (say which break in the report).
- Browser checks: `settled()` from `scripts/ui-wait.ts` before reading after an action; expected values from YAML/JSON, never from the page under test.
- Never run two builds at once. Implementers invoke `ponytail:ponytail` in `full` mode.
- `npm test` and `npm run check:content` must pass at the end of every task; `npm run build` at the end of Tasks 3 and 4.

## Review Focus

- A lesson whose `message` has no schema: check-content must report it, not crash (Task 1 test).
- A sample naming a message with no XSD in `schemas/`: check-xml must fail with that message named (Task 2 break).
- Two flows linking the same lesson and message: the build fails naming step and lesson, not silently picking one (Task 3 test).
- The pacs.002 workspace page with no overlay file: builds and opens elements without errors (Task 4 browser check).
- `/pl/messages/`: English metadata marked `lang="en"` with one fallback notice (Task 4 browser check).

---

### Task 1: check-content takes every schema; lessons name their message

**Files:**
- Modify: `scripts/check-content.ts`, `scripts/check-content.test.ts`
- Modify: `src/lib/content-schemas.ts` (`LessonSchema`), `src/lib/content-schemas.test.ts` if it builds lessons
- Modify: all of `src/content/lessons/en/*.md` and `src/content/lessons/pl/*.md` (add `message: pacs.008.001.14` after `order`)

**Interfaces:**
- Produces: `Input.schemas: Schema[]` (replaces `schema`); return `coverage: { message: string; annotated: number; total: number }[]` (one entry per message that has at least one sample, sorted by id); `LessonSchema.message: string` (required, `z.string().min(1)`).

- [ ] **Step 1: Move the existing tests to `schemas: [schema]`** and change the coverage assertion to `[{ message: id, annotated: 1, total: 3 }]` (and `r.coverage[0]!.total` where `r.coverage.total` is read). Add `message: id` to every lesson fixture.
- [ ] **Step 2: Write the new failing tests** in `check-content.test.ts`, with a second schema `second` built as a small synthetic `Schema` (id `pacs.002.001.16`, root `FIToFIPmtStsRpt`, a root type with one element `GrpHdr` → type with `MsgId`):
  - `test("each item resolves in its own message's schema")`: an annotation for `pacs.002.001.16` with `byPath: { "GrpHdr/MsgId": … }` and a sample of it pass; the same annotation with `byPath` `CdtTrfTxInf` errors with `does not resolve in pacs.002.001.16`.
  - `test("coverage is reported per message")`: with one sample per message, `r.coverage` has two entries sorted by message id.
  - `test("a known message without a schema is an error")`: message yaml `pacs.004.001.15`, a sample of it, `schemas: [schema]` → error contains `no schema for message "pacs.004.001.15"`.
  - `test("lesson relatedElements resolve in the lesson's message")`: a lesson with `message: "pacs.002.001.16"` and `relatedElements: ["GrpHdr/MsgId"]` passes; with `message: "pacs.999.001.01"` it errors with `not a known message id`.
  - `test("a Polish lesson must name the same message as its twin")`: error contains `differs from English in message`.
- [ ] **Step 3: Run** `node --test scripts/check-content.test.ts`. Expected: the new tests FAIL.
- [ ] **Step 4: Implement.** In `checkContent`: `const byId = new Map(schemas.map((s) => [s.id, s]))`; each kind looks up `byId.get(item.message)` where today it compares with `schema.id` (keep both existing error wordings). Lessons: unknown message → `${f.name}: message "X" is not a known message id`; known without schema → `no schema for message`; otherwise resolve `relatedElements` in it. Flow settlement codes from the flow's schema. Coverage counts paths per message (key by message id). Polish-twin compare list gets `"message"`. `sharedTypes` unchanged; the main block prints it per schema. Main block loads every `src/data/schema/*.json` and prints one `Coverage <id>: a of b …` line per entry. Remove the `// shortcut: one schema loaded` comment.
- [ ] **Step 5: Add `message` to `LessonSchema`** and `message: pacs.008.001.14` to all seven lesson files.
- [ ] **Step 6: Run** `npm test` and `npm run check:content`. Expected: PASS; `Coverage pacs.008.001.14: …` matches today's numbers.
- [ ] **Step 7: Show a break:** set one lesson's `message` to `pacs.002.001.16` → `check:content` errors on its relatedElements (no schema yet); restore.
- [ ] **Step 8: Commit** `feat: check content against each message's own schema (T-112)`.

### Task 2: check:xml validates each sample against its own XSD

**Files:**
- Create: `scripts/check-xml.ts`
- Modify: `package.json` (`"check:xml": "node scripts/check-xml.ts"`)

**Interfaces:**
- Produces: `npm run check:xml` (same name; `verify.ts` and CI unchanged).

- [ ] **Step 1: Implement `scripts/check-xml.ts`:** read `src/content/samples/*.yaml` (`yaml` package), group `file` by `message`; for each message: error if `schemas/<message>.xsd` or a sample file is missing; else `spawnSync("xmllint", ["--noout", "--schema", xsd, ...files], { stdio: "inherit" })`. Print `check:xml: <message>: <n> sample(s) ok` per message; exit 1 on any error or non-zero xmllint status. No shell string (paths may contain spaces on Windows).
- [ ] **Step 2: Run** `npm run check:xml`. Expected: `pacs.008.001.14: 2 sample(s) ok`, exit 0.
- [ ] **Step 3: Show both breaks:** (a) change a sample YAML's `message` to `pacs.009.001.13` (XSD exists, wrong root) → xmllint fails, exit 1; (b) change it to `pacs.999.001.01` → "no XSD" error, exit 1. Restore.
- [ ] **Step 4: Commit** `feat: check:xml picks each sample's XSD from its message (T-112)`.

### Task 3: Start here and lesson links from content

**Files:**
- Modify: `src/lib/lesson-tools.ts`
- Create: `src/lib/lesson-tools.test.ts` (add it to the `npm test` list in `package.json`)
- Modify: `src/pages/[...lang]/index.astro`, `src/pages/[...lang]/lessons/[slug].astro`

**Interfaces:**
- Consumes: `LessonSchema.message` (Task 1).
- Produces:
  ```ts
  type ToolRef = { id: string; message: string; lesson: string };
  type Tools = { flows: ToolRef[]; mappings: ToolRef[]; quizzes: ToolRef[] };
  // path relative to the page base, e.g. "messages/pacs.008.001.14/"; undefined for step "lesson"; throws when a flow/mapping/quiz step has zero or several matches
  export function toolPath(lesson: { slug: string; step: string; message: string }, tools: Tools): string | undefined;
  ```
  `WORKSPACE_ID`, `TOOLS` and `toolHref` are removed; `toolLabelKey` stays.

- [ ] **Step 1: Write failing tests** in `lesson-tools.test.ts`:
  - steps `xml` and `tree` with `message: "m"` → `"messages/m/"`;
  - step `lesson` → `undefined`;
  - step `flow` with flows `[{ id: "f", message: "m", lesson: "l" }]` → `"flows/f/"`; `mapping` → `"mappings/<id>/"`; `quiz` → `"quiz/<id>/"`;
  - a flow with the right lesson but another message does not match → throws;
  - two matching flows → throws with a message containing the step `flow` and lesson slug `l`.
- [ ] **Step 2: Run** `node --test src/lib/lesson-tools.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement `toolPath`.**
- [ ] **Step 4: Use it in both pages:** load `flows`, `mappings`, `quizzes` collections into `Tools` (`id`, `data.message`, `data.lesson`); home page `href = id === "lesson" ? lessonHref : pages + toolPath(...)`; lesson page `tool = toolPath(...)` prefixed with `pages`, related-element links go to `${pages}messages/${message}/#${path}`.
- [ ] **Step 5: Run** `npm test`, then `npm run build`, then `node scripts/check-lessons.ts` (it pins the old URLs, so it is the regression check). Expected: PASS, same URLs as before.
- [ ] **Step 6: Commit** `refactor: derive Start-here tool links from content (T-112)`.

### Task 4: pacs.002.001.16 data, /messages/ index, browser check

**Files:**
- Create (generated): `src/data/erepository/pacs.002.001.16.defs.json`, `src/data/schema/pacs.002.001.16.json`
- Create: `src/content/messages/pacs.002.001.16.yaml`, `src/content/samples/pacs.002-basic.xml`, `src/content/samples/pacs.002-basic.yaml`
- Create: `src/pages/[...lang]/messages/index.astro`, `scripts/check-messages.ts`
- Modify: `src/pages/[...lang]/index.astro` (link), `src/i18n/ui.en.json`, `src/i18n/ui.pl.json`, `package.json` (`check:ui` gets `node scripts/check-messages.ts`), `src/lib/resolver.test.ts`, `docs/sources.md` only if a new source is used

**Interfaces:**
- Consumes: Tasks 1 and 2 (check-content and check:xml accept the second message).
- Produces: route `/messages/` and `/pl/messages/`; UI keys `messages.title`, `messages.lead`, `messages.mt` (e.g. "MT equivalent: {mt}"), `home.start.allmessages`.

- [ ] **Step 1: Generate data:**
  ```sh
  npm run extract-erepository -- ISO20022_eRepository/20260904_ISO20022_2013_eRepository.iso20022 pacs.002.001.16
  npm run import-xsd -- schemas/pacs.002.001.16.xsd src/data/schema src/data/erepository/pacs.002.001.16.defs.json
  ```
  (check the extract script's default output path is `src/data/erepository/`; pass it explicitly if not.)
- [ ] **Step 2: Resolver test:** in `resolver.test.ts`, `rootTypeName(<generated pacs.002 JSON>) === "FIToFIPaymentStatusReportV16"`, and `resolvePath(it, "GrpHdr/MsgId")` resolves. Run `npm test`: PASS.
- [ ] **Step 3: Content:**
  - `messages/pacs.002.001.16.yaml`: `family: pacs`, `name: FIToFIPaymentStatusReport`, own-wording `purpose` (the instructed agent tells the previous party whether a payment instruction was accepted, rejected or is pending), no `mtEquivalent`, source = the iso20022.org message definitions page retrieved `"2026-11-29"`, `lastReviewed: { date: "2026-11-29", by: "unreviewed (AI-drafted, pending T-115)" }`.
  - `pacs.002-basic.xml`: same comment header as `pacs.008-basic.xml`; `GrpHdr` (`MsgId` `STS-2026-0001`, `CreDtTm` 2026-11-23T08:00:00Z), `OrgnlGrpInfAndSts` (`OrgnlMsgId` `MSG-2026-0001`, `OrgnlMsgNmId` `pacs.008.001.14`, `GrpSts` `ACCP`), `TxInfAndSts` (`OrgnlInstrId` `INSTR-0001`, `OrgnlEndToEndId` `E2E-0001`, `OrgnlUETR` `8a562c67-ca16-48ba-b074-65581be6f011`, `TxSts` `ACCP`, `InstgAgt` TESTDEFFXXX, `InstdAgt` TESTGB2LXXX). Element names and order must follow the XSD; adjust to what xmllint accepts, keeping these values.
  - `pacs.002-basic.yaml`: `id: pacs.002-basic`, `order: 1`, title "Acceptance of the basic credit transfer", scenario naming the `pacs.008-basic` sample and that all parties are fictional.
- [ ] **Step 4: Run** `npm run check:xml` (both messages ok) and `npm run check:content` (no errors; a `Coverage pacs.002.001.16: 0 of N` line is expected).
- [ ] **Step 5: `/messages/` page:** follow `lessons/index.astro`: h1 `messages.title`, lead `messages.lead`, a list of messages that have a sample (the `Base.astro` rule), sorted by id: name as link to `${pages}messages/<id>/`, the id in `font-mono`, purpose, `messages.mt` line when `mtEquivalent` is set. On non-English locales the list has `lang="en"` and the page shows one `FallbackNotice`. Landing page: an "All messages" link (`home.start.allmessages`) beside "All lessons". English and Polish strings.
- [ ] **Step 6: `scripts/check-messages.ts`** (pattern of `check-changelog.ts`: serve `dist`, Playwright, numbered cases, non-zero exit on any failure). Expected list = message YAMLs that have a sample YAML (read from `src/content/`), sorted by id.
  1. `/messages/` lists exactly those ids, each link `href` is `/iso20022-edu/messages/<id>/`.
  2. `/pl/messages/` lists the same ids with `/iso20022-edu/pl/messages/<id>/`, the list has `lang="en"`, and exactly one fallback notice.
  3. Clicking the pacs.002 link opens a page whose h1 is its YAML `name`, and the XML pane shows the `FIToFIPmtStsRpt` element; clicking the `GrpHdr/MsgId` element opens the details panel with the path, with no console errors.
  4. The landing page has a link to `/iso20022-edu/messages/`.
- [ ] **Step 7: Build and run:** `npm run build`, then `node scripts/check-messages.ts`. Expected: all cases pass. Show each case failing once (e.g. drop the sample filter, drop `lang`, remove the landing link), then restore and rebuild.
- [ ] **Step 8: Commit** in two commits: `feat: add pacs.002.001.16 schema and a synthetic status report (T-112)` and `feat: add the /messages/ index page (T-112)`.
