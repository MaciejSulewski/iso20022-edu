# Multi-message foundations (T-112)

## Intent

Stage 2 adds one message per task (pacs.002, pacs.004, camt.056/029, pain.001, camt.053/054) with the `add-message` skill. Today the site builds pages for every message in `src/content/messages/`, but the checks and two links assume pacs.008.001.14 is the only one. This task removes that assumption, so an `add-message` task only adds data and content.

Done when: a second generated schema (pacs.002.001.16) builds a workspace page with one synthetic sample, and `npm run verify` passes.

## What exists (recon)

- **Already multi-message:** the workspace route `messages/[id]/[...sample].astro` (one page per message with a sample), the `tree/[id]` JSON routes, the palette's message list in `Base.astro`, glossary pages (each term names its `message`). `check-a11y` crawls `dist/`, so new pages are scanned automatically.
- **Resolver root type:** `rootTypeName(schema)` takes the one complex type no element points to, cached per schema. pacs.002.001.16 generated with the existing scripts has exactly one candidate, `FIToFIPaymentStatusReportV16` (pacs.008: `FIToFICustomerCreditTransferV14`). No importer change needed.
- **Single-message spots:**
  - `scripts/check-content.ts` loads only `pacs.008.001.14.json`; every content kind errors with "no schema for message" when it names another message (the "single-schema rule").
  - `check:xml` validates every sample against `schemas/pacs.008.001.14.xsd`.
  - `src/lib/lesson-tools.ts` hard-codes `WORKSPACE_ID` and the Start-here tool URLs (`flows/pacs.008-agent-chain/`, `mappings/mt103-pacs.008/`, `quiz/pacs.008/`); the lesson page links related elements to `WORKSPACE_ID`.
  - There is no `/messages/` page.

## Goals

1. `check-content` takes every generated schema and checks each content item against the schema of the message it names.
2. `check:xml` validates each sample against the XSD of its own message.
3. No message id in code for the landing page, Start here or lesson pages.
4. A `/messages/` index page (and `/pl/messages/`).
5. pacs.002.001.16: generated schema, defs JSON, message metadata and one synthetic sample, with a workspace page.

## Non-goals

- pacs.002 overlay, glossary terms, changelog entry, lessons (T-114).
- Multi-message flows (T-124). Messages outside Stage 2.
- Changes to the generated JSON format or `import-xsd.ts`.
- Polish versions of message metadata (content stays English, [[ADR-022 Polish locale]]).

## Design

### check-content

- `Input.schema: Schema` becomes `Input.schemas: Schema[]`. A map by `schema.id` replaces every `schema` use.
- **[call]** Each content item resolves in the schema of its `message` field: annotations, samples, flows, mappings, glossary terms, quizzes. A known message with no schema keeps the existing error "no schema for message X"; an unknown id keeps "not a known message id".
- Lessons: a new required `message` field in the lesson front matter (see below); `relatedElements` resolve in that schema.
- Settlement codes for flows come from the flow's message schema.
- **[call]** Coverage becomes per message: `coverage: { message, annotated, total }[]`, printed as one line per message with samples. A message without an overlay shows `0 of N`; it is a report, not an error (as today).
- `sharedTypes` is printed per schema.
- The main block loads every `src/data/schema/*.json`.

### check:xml

- **[call]** A new `scripts/check-xml.ts` replaces the inline xmllint command. It reads `src/content/samples/*.yaml`, groups the sample `file`s by `message`, and runs `xmllint --noout --schema schemas/<message>.xsd <files>` once per message. A message with no XSD, or a sample whose XML file is missing, is an error. It exits non-zero if any run fails. The "per-file schema map" is derived from the sample YAML, so `add-message` adds no map entry.
- `verify.ts` and CI keep calling `npm run check:xml`.

### Lessons and Start here

- **[call]** `LessonSchema` gets a required `message` (a message id). All seven lesson files (six English, one Polish) get `message: pacs.008.001.14`. The Polish-twin check also compares `message`.
- `lesson-tools.ts` loses `WORKSPACE_ID` and the `TOOLS` map. The Start-here tool for a step comes from content:
  - `xml`, `tree`: `messages/<lesson.message>/`;
  - `flow`, `mapping`, `quiz`: the one flow / mapping / quiz whose `lesson` is this lesson's slug and whose `message` is the lesson's message.
  - **[call]** Zero or more than one match fails the build with a message naming the step and lesson (the home page already fails on a missing tool). T-124 must keep that unique, for example by linking new flows to a different lesson or by changing this rule then.
- The lesson page links related elements to `messages/<lesson.message>/#<path>`.

### /messages/ index

- `src/pages/[...lang]/messages/index.astro`: h1, a lead line, then one entry per message that has a sample (same rule as the palette), sorted by id: name as the link to its workspace page, the id in mono, the purpose, and the MT equivalent when present.
- Linked from the landing page under Start here ("All messages"), next to "All lessons".
- New UI keys in `ui.en.json` and `ui.pl.json`.
- **[call]** No header nav link (the header has none today besides the title and the language switch).
- Polish page: message metadata is English content, so the list gets `lang="en"` and one `FallbackNotice`, like the other Polish pages with English content.

### pacs.002.001.16

- `src/data/erepository/pacs.002.001.16.defs.json` and `src/data/schema/pacs.002.001.16.json` from the existing scripts (never hand-edited).
- `src/content/messages/pacs.002.001.16.yaml`: name `FIToFIPaymentStatusReport`, own-wording purpose, no `mtEquivalent` **[call]** (T-114 adds one if a public source states it); sources as for pacs.008; `lastReviewed` unreviewed, pending T-115.
- `src/content/samples/pacs.002-basic.xml` + `.yaml`: a synthetic status report from the creditor agent (TESTDEFFXXX) back to the debtor agent (TESTGB2LXXX) accepting the transaction of `pacs.008-basic` (original message id `MSG-2026-0001`, `E2E-0001`, the same UETR), group status `ACCP` **[call]**. Valid under `xmllint --schema schemas/pacs.002.001.16.xsd`.
- No overlay: the workspace page must build without one (T-114 adds it).

### Checks

- `check-content.test.ts`: existing tests move to `schemas: [schema]`; new tests for a second schema (content naming it resolves there, not in the first; per-message coverage; a lesson with an unknown message).
- `resolver.test.ts`: `rootTypeName` on the generated pacs.002 schema returns `FIToFIPaymentStatusReportV16`.
- Browser check `scripts/check-messages.ts` in `check:ui`: `/messages/` and `/pl/messages/` list exactly the messages that have a sample (expected list from the YAML), each link opens its workspace page, and the pacs.002 workspace page shows its root element. Each new check is shown failing once.

## Left to the builder

File layout inside each script, helper names, test names, exact UI wording (English and Polish), and the index page styling (follow the lessons index).
