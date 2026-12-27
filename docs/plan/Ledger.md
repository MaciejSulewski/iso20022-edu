# Ledger

Rules:
- One task per line: `- [ ] T-NNN description #me|#agent #phase/N`.
- IDs never change or get reused.
- Done means `[x]` + `✅ YYYY-MM-DD` + a link to the PR or session note.
- Blocked means `#blocked` + the reason.
- A task is ticked on its own branch before its PR merges. A task that needs more PRs names each merged PR on its open line.
- Every task that adds teaching text gets a matching `#me` review task.
- A cancelled task is ticked with `Cancelled YYYY-MM-DD` and a reason instead of `✅`.
- `npm run check:ledger` checks the format, ids and placement; `-- --prs` also flags a merged task branch whose open task does not name the PR. Agents read this note at the start of every session (`/next-phase`) and update it at the end (`/session-wrap`). Details: [[Project Plan]].

## Now
(max 3 open tasks)
- [ ] T-139 Modules 5 and 6: revise the kept lessons for a reader who arrives through the course #agent #stage/3

## Waiting on me

## Next
### Phase 5: pacs.008 depth
### Phase 6: flow
### Phase 7: mapping
### Phase 8: glossary and quiz
### Phase 9: hardening
### Stage 2: more messages
Order: T-112 first, then one message per task with the `add-message` skill (each with a `#me` review task), then the multi-message flows. pacs.002.001.16 and pacs.004.001.15 XSDs are already in `schemas/`.

### Stage 3: course for beginners
Order: one PR per task, top to bottom ([[2026-12-26-course-design]]). T-133 merges right after T-132.
- [ ] T-140 Polish lessons and quizzes for the whole course #agent #stage/3
- [ ] T-141 Review modules 0 and 1 and the new Polish UI strings (after T-133) #me #stage/3
- [ ] T-142 Review the pacs.009 content and the cover samples (after T-135) #me #stage/3
- [ ] T-143 Review module 3, settlement (after T-136); the one that matters most #me #stage/3
- [ ] T-144 Review module 2 (after T-137) #me #stage/3
- [ ] T-145 Review module 4 (after T-138) #me #stage/3
- [ ] T-146 Review modules 5 and 6 (after T-139) #me #stage/3
- [ ] T-147 Review the Polish lessons and quizzes (after T-140) #me #stage/3
- [ ] T-148 Review the plain message titles and the payment map (after T-134) #me #stage/3

## Done
- [x] T-150 Run the independent gates of `npm run verify` side by side (one build, then the `check:ui` scripts a few at a time, then `check:a11y`), same coverage. Done when: `verify` still runs every gate, prints each exit code, fails when one fails, and is clearly faster; `check:a11y` can scan named pages only, for use while building #agent #phase/9 ✅ 2026-12-27 [PR #111](https://github.com/MaciejSulewski/iso20022-edu/pull/111): `verify` runs independent gates side by side and takes about 8.5 minutes instead of 14; `check:a11y` can scan named pages.
- [x] T-138 Module 4 (when something goes wrong): pacs.002, pacs.004, camt.056 with camt.029, quiz #agent #stage/3 ✅ 2026-12-27 [PR #110](https://github.com/MaciejSulewski/iso20022-edu/pull/110): module 4, When something goes wrong: lessons on payment status, returns and cancellation, and a quiz.
- [x] T-137 Module 2 (a payment that works): pain.001 and account reporting lessons, the two kept lessons revised, quiz #agent #stage/3 ✅ 2026-12-27 [PR #109](https://github.com/MaciejSulewski/iso20022-edu/pull/109): module 2, A payment that works: lessons on pain.001 and account reporting, the two kept lessons revised, and a quiz.
- [x] T-136 Module 3 (how banks settle): nostro, vostro and loro, `INDA`/`INGA`/`CLRG`/`COVE`, pacs.009, cover payments; quiz and glossary terms. Needs T-135 and a public source for the account terms #agent #stage/3 ✅ 2026-12-27 [PR #107](https://github.com/MaciejSulewski/iso20022-edu/pull/107): module 3, How banks settle: five lessons, a quiz and seven glossary terms; a glossary term can rest on public sources instead of a message.
- [x] T-135 Add pacs.009.001.13 with the `add-message` skill, the samples `pacs.009-basic`, `pacs.008-cover` and `pacs.009-cover`, and link the cover flow to them #agent #stage/3 ✅ 2026-12-26 [PR #106](https://github.com/MaciejSulewski/iso20022-edu/pull/106): pacs.009.001.13 with three samples; the cover flow links a matching pacs.008 and pacs.009, and flow links open the step's own sample.
- [x] T-134 Messages page: payment map, groups by role, plain titles; message pages show the purpose and link their lessons and flows. Done when: every message with a page is on the map and the map fits 375 px #agent #stage/3 ✅ 2026-12-26 [PR #105](https://github.com/MaciejSulewski/iso20022-edu/pull/105): the Messages page opens with a map of one payment and lists messages by role; message pages show the purpose and link lessons and flows.
- [x] T-149 Shorten CI: run `check:a11y` pages in parallel, same coverage. Done when: the CI `build` job runs clearly faster and still scans every view #agent #phase/9 ✅ 2026-12-26 [PR #103](https://github.com/MaciejSulewski/iso20022-edu/pull/103): a local check:a11y run went from about 20 minutes to about 5.
- [x] T-133 Modules 0 and 1 (how money moves, why ISO 20022): four lessons and a quiz for each module. Done when: a reader starting at the home page meets no message id before `message-families` #agent #stage/3 ✅ 2026-12-26 [PR #102](https://github.com/MaciejSulewski/iso20022-edu/pull/102): four lessons and two quizzes; the course starts from zero.
- [x] T-132 Course skeleton: modules instead of the six steps, home page as the course, header navigation, lesson progress, checks, ADR-023. Done when: the five kept lessons sit in their modules, "Done, next lesson" saves progress and `verify` passes. Plan ready and approved: [[2026-12-26-t-132-course-skeleton-plan]] #agent #stage/3 ✅ 2026-12-26 [PR #101](https://github.com/MaciejSulewski/iso20022-edu/pull/101): the site is a course in modules with saved progress and header navigation.
- [x] T-128 Review the Polish UI strings and the Polish lesson what-is-pacs008 (AI review by Claude, delegated by the owner; not a human expert review) #me #stage/2 ✅ 2026-12-26 [PR #98](https://github.com/MaciejSulewski/iso20022-edu/pull/98)
- [x] T-081 Review the mapping (AI review by Claude, delegated by the owner; not a human expert review) #me #phase/7 ✅ 2026-12-26 [PR #98](https://github.com/MaciejSulewski/iso20022-edu/pull/98)
- [x] T-093 Review the lessons for accuracy (AI review by Claude, delegated by the owner; not a human expert review) #me #phase/5 ✅ 2026-12-26 [PR #98](https://github.com/MaciejSulewski/iso20022-edu/pull/98)
- [x] T-115 Review the pacs.002 content for accuracy (AI review by Claude, delegated by the owner; not a human expert review) #me #stage/2 ✅ 2026-12-26 [PR #98](https://github.com/MaciejSulewski/iso20022-edu/pull/98)
- [x] T-117 Review the pacs.004 content for accuracy (AI review by Claude, delegated by the owner; not a human expert review) #me #stage/2 ✅ 2026-12-26 [PR #98](https://github.com/MaciejSulewski/iso20022-edu/pull/98)
- [x] T-119 Review the camt.056 and camt.029 content for accuracy (AI review by Claude, delegated by the owner; not a human expert review) #me #stage/2 ✅ 2026-12-26 [PR #98](https://github.com/MaciejSulewski/iso20022-edu/pull/98)
- [x] T-121 Review the pain.001 content for accuracy (AI review by Claude, delegated by the owner; not a human expert review) #me #stage/2 ✅ 2026-12-26 [PR #98](https://github.com/MaciejSulewski/iso20022-edu/pull/98)
- [x] T-123 Review the camt.053 and camt.054 content for accuracy (AI review by Claude, delegated by the owner; not a human expert review) #me #stage/2 ✅ 2026-12-26 [PR #98](https://github.com/MaciejSulewski/iso20022-edu/pull/98)
- [x] T-125 Review the multi-message flows for accuracy (AI review by Claude, delegated by the owner; not a human expert review) #me #stage/2 ✅ 2026-12-26 [PR #98](https://github.com/MaciejSulewski/iso20022-edu/pull/98)
- [x] T-131 Review the Polish strings of the flows index (`flows.title`, `flows.lead`, `footer.flows`) (AI review by Claude, delegated by the owner; not a human expert review) #me #stage/2 ✅ 2026-12-26 [PR #98](https://github.com/MaciejSulewski/iso20022-edu/pull/98)
- [x] T-130 A `/flows/` index page (and `/pl/flows/`) listing every flow with its title and summary, linked from the footer or the header. Done when: each of the five flow pages is reachable by clicking from the home page, `check:a11y` and `check:ui` cover the page #agent #stage/2 ✅ 2026-12-08 [PR #92](https://github.com/MaciejSulewski/iso20022-edu/pull/92) (`/flows/` and `/pl/flows/` list the five flows from the YAML; footer link "Flows" on every page; `check-flows-index.ts` in `check:ui`; Polish strings AI-drafted, unreviewed until T-131)
- [x] T-124 Multi-message flows as flow YAML: reject (pacs.002), return (pacs.004), cancellation (camt.056 and camt.029), initiation to statement (pain.001 to camt.053/054). Done when: each flow page steps through every message, links its workspace sample, and check-content resolves every message and path #agent #stage/2 ✅ 2026-12-07 [PR #90](https://github.com/MaciejSulewski/iso20022-edu/pull/90) (a flow step can name its own message and sample, `check-content` resolves each step in its own schema; four flows `pacs.002-status`, `pacs.004-return`, `camt.056-cancellation`, `pain.001-to-camt.053`; the reject flow shows the ACCP sample because no rejection sample exists; not linked from a lesson or an index; AI-drafted, unreviewed until T-125)
- [x] T-122 Add camt.053 (statement) and camt.054 (debit/credit notification) with the `add-message` skill, entries for the basic pacs.008 sample. Done when: as T-114, for both messages #agent #stage/2 ✅ 2026-12-07 [PR #88](https://github.com/MaciejSulewski/iso20022-edu/pull/88) (camt.053.001.14 and camt.054.001.14: generated schemas, one synthetic statement and one credit notification with the booked entry of pacs.008-basic, overlays 46 of 46 and 36 of 36, glossary terms `booking-status` and `booking-notification`, changelog entries; codes OPBD, CLBD, BOOK, PMNT, RCDT, ESCT used but not explained (external lists not read); AI-drafted, unreviewed until T-123)
- [x] T-120 Add pain.001 (customer credit transfer initiation) with the `add-message` skill: the debtor's instruction that leads to the basic pacs.008 sample. Done when: as T-114 #agent #stage/2 ✅ 2026-12-07 [PR #86](https://github.com/MaciejSulewski/iso20022-edu/pull/86) (pain.001.001.13: generated schema, one synthetic customer instruction that is the prequel of pacs.008-basic, overlay 35 of 35, glossary term `initiating-party`, changelog entry; AI-drafted, unreviewed until T-121)
- [x] T-118 Add camt.056 (FI to FI payment cancellation request) and camt.029 (resolution of investigation) with the `add-message` skill, one synthetic pair. Done when: as T-114, for both messages #agent #stage/2 ✅ 2026-12-06 [PR #84](https://github.com/MaciejSulewski/iso20022-edu/pull/84) (camt.056.001.12 and camt.029.001.14: generated schemas, one synthetic request and its answer about pacs.008-basic, overlays 31 of 31 each, glossary terms `cancellation-reason` and `investigation-case`, changelog entries; DUPL and CNCL named but not defined (external lists not read); `check:a11y` no longer needs GrpHdr/MsgId; AI-drafted, unreviewed until T-119)
- [x] T-129 Make `check:content` fail when a message that has an overlay leaves a sample element unannotated (today the coverage line only drops and the gate exits 0). Done when: removing one `byPath` entry from a message overlay fails `npm run check:content`, shown once and restored #agent #stage/2 ✅ 2026-12-06 [PR #83](https://github.com/MaciejSulewski/iso20022-edu/pull/83) (a message with an overlay now fails `check:content` for each sample element with no overlay entry; a message without an overlay is exempt; minor: no test for a byType-only entry)
- [x] T-116 Add pacs.004 (payment return) with the `add-message` skill: a synthetic return of the basic pacs.008 sample. Done when: as T-114 #agent #stage/2 ✅ 2026-11-29 [PR #79](https://github.com/MaciejSulewski/iso20022-edu/pull/79) (generated schema, synthetic return of pacs.008-basic with reason AC04, overlay 27 of 27, `return-reason` glossary term, changelog entry; AC04 meaning attributed to the EPC SEPA guidelines only; palette check independent of the number of messages; AI-drafted, unreviewed until T-117)
- [x] T-114 Add pacs.002 (FI to FI payment status report) with the `add-message` skill: a synthetic status report for the basic pacs.008 sample. Done when: its workspace page builds, check-content shows every sample element annotated and `npm run verify` passes #agent #stage/2 ✅ 2026-11-29 [PR #78](https://github.com/MaciejSulewski/iso20022-edu/pull/78) (overlay 18 of 18, `payment-status` glossary term, message-neutral glossary strings and check, changelog entry; status codes only as far as the schema constraint text goes; AI-drafted, unreviewed until T-115)
- [x] T-112 Multi-message foundations: a per-file schema map for `check:xml`, `check-content` without the single-schema rule, the resolver's root type per schema, no hard-coded message id on the landing page or in Start here, a `/messages/` index page. Complex: spec first ([[ADR-011 Process per task]]). Done when: a second generated schema (pacs.002.001.16) builds a workspace page with one synthetic sample and `npm run verify` passes Needs the eRepository check in T-113 first. #agent #stage/2 ✅ 2026-11-29 [PR #77](https://github.com/MaciejSulewski/iso20022-edu/pull/77) (check-content per message schema, `check-xml.ts` takes each sample's XSD from its message, lessons name their `message` and Start-here links come from content, pacs.002.001.16 with a synthetic ACCP status report, `/messages/` index, palette lists the page's own message first)
- [x] T-113 Find the eRepository copy (git-ignored, about 113 MB) and confirm it has pacs.002.001.16 and pacs.004.001.15; download the camt and pain message sets (camt.056, camt.029, camt.053, camt.054, pain.001) in a browser, copy the XSDs unmodified into `schemas/` and record versions, URLs and dates in [[sources]] #me #stage/2 ✅ 2026-11-29 [PR #76](https://github.com/MaciejSulewski/iso20022-edu/pull/76) (eRepository edition 2026-09-04 in `ISO20022_eRepository/`, has pacs.002.001.16 and pacs.004.001.15; camt.056.001.12, camt.029.001.14, camt.053.001.14, camt.054.001.14 and pain.001.001.13 in `schemas/`)
- [x] T-126 Polish locale: `pl` UI strings, a language switch, English fallback for untranslated content. Complex: spec first. Done when: every UI string has a `pl` entry, one lesson is in Polish, and missing translations fall back to English with no build error #agent #stage/2 ✅ 2026-11-28 [PR #74](https://github.com/MaciejSulewski/iso20022-edu/pull/74) (every page at / and /pl/ from `src/pages/[...lang]/`, `ui.pl.json` with key parity in `npm test`, header language switch, lessons per locale with English fallback and notice, Polish what-is-pacs008, `check-i18n`; AI-drafted Polish, unreviewed until T-128; [[ADR-022 Polish locale]])
- [x] T-127 Changelog page (maintenance step 8) from a checked content file. Done when: `/changelog/` lists dated entries and [[maintenance]] step 8 points to it #agent #stage/2 ✅ 2026-11-25 [PR #69](https://github.com/MaciejSulewski/iso20022-edu/pull/69) (one YAML file per entry in `src/content/changelog/`, four seed entries from the ledger, footer link on every page, `check-changelog.ts`; [[ADR-021 Changelog as YAML content]])
- [x] T-100 Final accessibility pass, mobile QA, Lighthouse check across all pages. Done when: scores are recorded in the session note #agent #phase/9 ✅ 2026-11-25 [PR #68](https://github.com/MaciejSulewski/iso20022-edu/pull/68) (Lighthouse on 11 pages, mobile and desktop: Performance 98 to 100, Accessibility and Best Practices 100, SEO 92 from the root robots.txt a project site cannot own; no overflow at 320, 390 or 768 px; fixed the doubled dot in the Start here numbers; scores in [[2026-11-25]])
- [x] T-111 Stage 2 tasks in the ledger (T-112 to T-127), reviewed by the owner in the PR. Done when: `/next-phase` has Stage 2 tasks to pick after Phase 9 #agent #phase/9 ✅ 2026-11-24 [PR #66](https://github.com/MaciejSulewski/iso20022-edu/pull/66)
- [x] T-109 Workflow rules: `CLAUDE.md` holds the session loop, merge rule, gates and check-writing rules; [[ADR-020 Delegated merging and session loop]]; ADR-011, Home, Ledger rules, CONTRIBUTING; `next-session-prompt.md` becomes a pointer; T-100 constraints kept in [[2026-11-24]]. Done when: no rule lives only in a pasted prompt #agent #phase/9 ✅ 2026-11-24 [PR #65](https://github.com/MaciejSulewski/iso20022-edu/pull/65)
- [x] T-110 Project Plan and maintenance refresh: .14 ids, code map, no signals or typography plugin, answered questions closed, maintenance steps current. Done when: the Plan matches the repo #agent #phase/9 ✅ 2026-11-24 [PR #65](https://github.com/MaciejSulewski/iso20022-edu/pull/65)
- [x] T-108 Project `.claude/` setup: settings with deny rules (its allow list was removed in PR #65), `guard.ts` PreToolUse hook (no push to main, force-push, branch deletion, discarding changes, sleep polling), agents `implementer`, `task-reviewer`, `content-reviewer`, skills `next-phase`, `session-wrap`, `add-message`. Done when: the guard tests pass and the skills and agents load in a session #agent #phase/9 ✅ 2026-11-24 [PR #64](https://github.com/MaciejSulewski/iso20022-edu/pull/64) (hook proven by tests; live check after an app restart)
- [x] T-107 `npm run verify` (every gate in sequence) and `npm run check:ledger` (format, ids, placement; `-- --prs` flags merged task branches left open), CI ledger step, job timeout, Playwright cache. Done when: verify prints each gate's exit code and a missed tick fails `--prs` #agent #phase/9 ✅ 2026-11-24 [PR #63](https://github.com/MaciejSulewski/iso20022-edu/pull/63)
- [x] T-102 Schema diff script (old vs new generated JSON). Done when: it prints added, removed and changed elements #agent #phase/9 ✅ 2026-11-24 [PR #60](https://github.com/MaciejSulewski/iso20022-edu/pull/60) (`npm run schema-diff -- <old.json> <new.json>`; maintenance.md step 4 uses it; minors in [[2026-11-24]])
- [x] T-091 pacs.008 quiz. Done when: scoring works in the browser and each answer has an explanation #agent #phase/8 ✅ 2026-11-24 [PR #58](https://github.com/MaciejSulewski/iso20022-edu/pull/58) (page /quiz/pacs.008/: the eight questions of lesson 6 as multiple choice with an explanation each; AI-drafted, unreviewed until T-093; [[ADR-019 Quiz as YAML content]])
- [x] T-090 Glossary for pacs.008 terms, linked from ElementPanel. Done when: related terms and messages resolve #agent #phase/8 ✅ 2026-11-23 [PR #57](https://github.com/MaciejSulewski/iso20022-edu/pull/57) (18 terms at /glossary/, official definition read from the schema beside own wording, Glossary link in the Details pane, found by Ctrl+K through Pagefind; AI-drafted, unreviewed until T-093; [[ADR-018 Glossary as YAML content]])
- [x] T-080 MT103 → pacs.008 mapping table from public sources, own wording. Done when: every row path resolves in the schema #agent #phase/7 ✅ 2026-11-23 [PR #55](https://github.com/MaciejSulewski/iso20022-edu/pull/55) (page /mappings/mt103-pacs.008/: 14 MT-field rows and 11 elements with no MT field named, from a bank explainer and a vendor table, neither official; AI-drafted, unreviewed until T-081)
- [x] T-070 FlowPlayer + pacs.008 agent-chain flow (serial and cover described). Done when: Next/Prev steps through every participant, and mobile shows a step list #agent #phase/6 ✅ 2026-11-22 [PR #52](https://github.com/MaciejSulewski/iso20022-edu/pull/52) (page /flows/pacs.008-agent-chain/, AI-drafted, cover is an outline from weak sources, unreviewed until T-093)
- [x] T-071 Animate the flow diagram, respecting `prefers-reduced-motion`. Done when: motion stops with the setting on #agent #phase/6 ✅ 2026-11-23 [PR #53](https://github.com/MaciejSulewski/iso20022-edu/pull/53)
- [x] T-060 Overlay by type for shared components, plus code explanations. Done when: shared types have one overlay entry used everywhere #agent #phase/5 ✅ 2026-11-22 [PR #47](https://github.com/MaciejSulewski/iso20022-edu/pull/47)
- [x] T-061 Second sample (intermediary agent, structured remittance). Done when: it passes xmllint and check-content #agent #phase/5 ✅ 2026-11-22 [PR #48](https://github.com/MaciejSulewski/iso20022-edu/pull/48)
- [x] T-092 Draft lessons from public sources in own wording, recorded in `sources.md`. Done when: the "Start here" path links a lesson at each step #agent #phase/5 ✅ 2026-11-22 [PR #49](https://github.com/MaciejSulewski/iso20022-edu/pull/49) (six lessons, AI-drafted, unreviewed until T-093)
- [x] T-052 Ctrl+K command palette with build-time element index; Pagefind for lessons and glossary (moved from T-101). Done when: Ctrl+K jumps to an element, term and lesson #agent #phase/4 ✅ 2026-11-22 [PR #45](https://github.com/MaciejSulewski/iso20022-edu/pull/45) (elements and Pagefind pages done; lessons and glossary have no pages yet, T-090 and T-092 wire them in)
- [x] T-051 Split-pane workspace (XML | tree | details; tabs on mobile). Done when: panes resize on desktop and become tabs on mobile #agent #phase/4 ✅ 2026-11-22 [PR #43](https://github.com/MaciejSulewski/iso20022-edu/pull/43)
- [x] T-050 SchemaTree page with lazy expansion, mandatory-only filter, search, deep links. Done when: the full tree loads lazily and filters work #agent #phase/4 ✅ 2026-11-22 [PR #42](https://github.com/MaciejSulewski/iso20022-edu/pull/42)
- [x] T-045 Review the prototype for accuracy and usability (pacs.008.001.14 page: sample, hover info, side panel, desktop and iPhone all OK) #me #phase/3 ✅ 2026-11-22 [[2026-11-22]]
- [x] T-104 Version (.14) and zip URL confirmed; iso20022.org terms of use, IP policy and Swift licence read and recorded in [[sources]]: redistribution allowed, [[ADR-013 Commit the XSDs]] stands #me #phase/2 ✅ 2026-11-21 [[2026-11-21]]
- [x] T-105 Fetch script for the pacs.008 XSD (URL from T-104) + gitignore + run fetch and import-xsd in npm run build and CI, per [[ADR-012 XSD not committed]]. Done when: a clean clone builds with no committed XSD or schema JSON #agent #phase/2 Cancelled 2026-11-21: superseded by [[ADR-013 Commit the XSDs]] (no fetch needed)
- [x] T-040 Synthetic pacs.008 sample, valid under xmllint; xmllint step in CI. Done when: CI fails on an invalid sample #agent #phase/3 ✅ 2026-11-21 [PR #33](https://github.com/MaciejSulewski/iso20022-edu/pull/33)
- [x] T-041 Zod schemas in `content.config.ts` (message, annotations, sample). Done when: a malformed content file fails the build #agent #phase/3 ✅ 2026-11-21 [PR #34](https://github.com/MaciejSulewski/iso20022-edu/pull/34)
- [x] T-038 Unit tests for the schema resolver in `lib/`. Done when: they cover path lookup, type fallback and choice elements #agent #phase/3 ✅ 2026-11-21 [PR #35](https://github.com/MaciejSulewski/iso20022-edu/pull/35)
- [x] T-042 AnnotatedXml (Preact island) + ElementPanel (side panel on desktop, bottom sheet on mobile, keyboard, deep links). Complex: spec first ([[ADR-011 Process per task]]). Done when: clicking an element opens the panel, `#GrpHdr/MsgId` deep-links, and it works by keyboard #agent #phase/3 ✅ 2026-11-21 [PR #37](https://github.com/MaciejSulewski/iso20022-edu/pull/37)
- [x] T-043 `check-content.ts` (unresolved elements, dead overlay paths, coverage report). Done when: breaking a path fails the build #agent #phase/3 ✅ 2026-11-21 [PR #36](https://github.com/MaciejSulewski/iso20022-edu/pull/36)
- [x] T-044 Overlay for about 30 key elements. Done when: coverage report shows them annotated #agent #phase/3 ✅ 2026-11-22 [PR #38](https://github.com/MaciejSulewski/iso20022-edu/pull/38)
- [x] T-046 XML colour legend, hover previews, beginner/full mode. Done when: no state relies on colour alone #agent #phase/3 ✅ 2026-11-22 [PR #39](https://github.com/MaciejSulewski/iso20022-edu/pull/39)
- [x] T-032 Generate `src/data/schema/pacs.008.001.NN.json`. Done when: the file validates against its zod schema and is not hand-edited #agent #phase/2 ✅ 2026-11-21 [PR #30](https://github.com/MaciejSulewski/iso20022-edu/pull/30) (pacs.008.001.14, definitions from the eRepository)
- [x] T-106 `extract-erepository.ts`: pull the definitions the pacs.008.001.14 message reaches out of the local eRepository into a small committed defs JSON #agent #phase/2 ✅ 2026-11-21 [PR #30](https://github.com/MaciejSulewski/iso20022-edu/pull/30)
- [x] T-030 Confirm the latest pacs.008 version on iso20022.org and check XSD and definition redistribution terms. Done when: `docs/sources.md` records the terms and the decision "commit" or "fetch in CI", with an ADR if it changes [[ADR-006 Licences]]. Runs first: the answer decides whether definitions go in the repo #agent #phase/2 ✅ 2026-11-21 [PR #24](https://github.com/MaciejSulewski/iso20022-edu/pull/24) (decision: fetch in CI, terms unread: 403, see T-104)
- [x] T-031 `import-xsd.ts` + test on an XSD snippet (sequence, choice, multiplicity, codes, documentation); the snippet fixture is synthetic and hand-written, not an ISO excerpt, because the XSD is not committed ([[ADR-012 XSD not committed]]). Done when: the test covers each construct and unknown constructs fail loudly #agent #phase/2 ✅ 2026-11-21 [PR #25](https://github.com/MaciejSulewski/iso20022-edu/pull/25)
- [x] T-035 Write `docs/maintenance.md` (yearly update routine). Done when: it follows section 8 of [[Project Plan]] #agent #phase/2 ✅ 2026-11-21 [PR #26](https://github.com/MaciejSulewski/iso20022-edu/pull/26)
- [x] T-025 Review the look and landing page (light and dark, mobile) #me #phase/1 ✅ 2026-11-21 [[2026-11-21]]
- [x] T-026 Add the build check as a required status check in the `protect-main` ruleset, once T-022 and T-029 have run once #me #phase/1 ✅ 2026-11-21 [[2026-11-21]]
- [x] T-029 PR CI workflow: `npm run build`, `astro check`, check-content on every PR. Done when: a PR shows the check and a broken build turns it red. #agent #phase/1 ✅ 2026-11-21 [PR #17](https://github.com/MaciejSulewski/iso20022-edu/pull/17)
- [x] T-022 Deploy workflow (`withastro/action`). Done when: the landing page is live on Pages #agent #phase/1 ✅ 2026-11-21 [PR #18](https://github.com/MaciejSulewski/iso20022-edu/pull/18)
- [x] T-037 Accessibility (axe) and JS-size checks in CI. Done when: CI fails on an axe error or a page over about 100 KB JS #agent #phase/1 ✅ 2026-11-21 [PR #19](https://github.com/MaciejSulewski/iso20022-edu/pull/19)
- [x] T-103 Grant the GitHub CLI the workflow scope: run `gh auth refresh -h github.com -s workflow` and approve in the browser (pushes of .github/workflows/* are rejected without it) #me #phase/1 ✅ 2026-11-21 [[2026-11-21]]
- [x] T-033 Create `docs/sources.md` (required by `CLAUDE.md`). Done when: it lists every source used so far, with URL and retrieval date #agent #phase/1 ✅ 2026-11-21 [PR #6](https://github.com/MaciejSulewski/iso20022-edu/pull/6)
- [x] T-020 Scaffold Astro: static output, base path, strict TS, `astro check`. Done when: `npm run build` passes and the site is served under `/iso20022-edu/` in `npm run preview` #agent #phase/1 ✅ 2026-11-21 [PR #7](https://github.com/MaciejSulewski/iso20022-edu/pull/7)
- [x] T-028 Pin Node (`.nvmrc` + `engines`), commit lockfile, add lint and format, add Dependabot. Done when: `npm ci` works on a clean clone and CI uses the pinned Node #agent #phase/1 ✅ 2026-11-21 [PR #8](https://github.com/MaciejSulewski/iso20022-edu/pull/8)
- [x] T-016 Add Tailwind v4 and Preact integration ([[ADR-009 TypeScript and Tailwind]]). Done when: a test island hydrates and a `dark:` class works #agent #phase/1 ✅ 2026-11-21 [PR #10](https://github.com/MaciejSulewski/iso20022-edu/pull/10)
- [x] T-027 i18n `en`, Base layout, `t()` helper, `ui.en.json`. Done when: the layout renders text only through `t()` #agent #phase/1 ✅ 2026-11-21 [PR #11](https://github.com/MaciejSulewski/iso20022-edu/pull/11)
- [x] T-021 Disclaimer and licence footer. Done when: it shows on every page, linking both licences #agent #phase/1 ✅ 2026-11-21 [PR #12](https://github.com/MaciejSulewski/iso20022-edu/pull/12)
- [x] T-036 404 page, favicon, page meta and social card, robots and sitemap. Done when: Lighthouse SEO has no failures on the landing page #agent #phase/1 ✅ 2026-11-21 [PR #13](https://github.com/MaciejSulewski/iso20022-edu/pull/13)
- [x] T-023 Design tokens, dark mode toggle, UI primitives (Button, Badge, Tabs, Sheet). Done when: each primitive renders in light and dark and is keyboard operable #agent #phase/1 ✅ 2026-11-21 [PR #14](https://github.com/MaciejSulewski/iso20022-edu/pull/14)
- [x] T-024 Landing page with "Start here" guided path and `localStorage` progress. Done when: progress survives a reload and the path works on mobile width #agent #phase/1 ✅ 2026-11-21 [PR #15](https://github.com/MaciejSulewski/iso20022-edu/pull/15)
- [x] T-000 Project plan, ledger and ADRs created ✅ 2026-11-21 [[2026-11-21]]
- [x] T-001 Install GitHub CLI and log in with `gh auth login` (keyring, no token pasted) ✅ 2026-11-21 [[2026-11-21]]
- [x] T-002 Repo `iso20022-edu`, URL `maciejsulewski.github.io/iso20022-edu` (no custom domain) ✅ 2026-11-21 [[2026-11-21]]
- [x] T-003 Install Obsidian and open `iso20022-edu/docs` as a vault #me #phase/0 ✅ 2026-11-21 [[2026-11-21]]
- [x] T-010 `git init`, default branch `main`, `.gitignore` (node_modules, dist, `docs/.obsidian/workspace*.json`) #agent #phase/0 ✅ 2026-11-21 [[2026-11-21]]
- [x] T-011 Write `CLAUDE.md` (working rules for agents) and a short `CONTRIBUTING.md` #agent #phase/0 ✅ 2026-11-21 [[2026-11-21]]
- [x] T-012 Add `LICENSE` (MIT) and `CONTENT-LICENSE` (CC BY 4.0) #agent #phase/0 ✅ 2026-11-21 [[2026-11-21]]
- [x] T-013 Create the GitHub repo (`gh repo create --public --source . --push`) after T-001 and T-002 #agent #phase/0 ✅ 2026-11-21 [[2026-11-21]]
- [x] T-101 Pagefind search: moved to T-052 ✅ 2026-11-21 [[2026-11-21]]
- [x] T-014 Turn on Pages (Source: GitHub Actions) and branch protection on `main` (PR required, no status check yet, see T-026) #me #phase/0 ✅ 2026-11-21 [[2026-11-21]]
- [x] T-015 Create the "report a content error" issue template #agent #phase/0 ✅ 2026-11-21 [[2026-11-21]]

## Decisions
- [[ADR-001 Astro]]
- [[ADR-002 Base ISO]]
- [[ADR-003 English first]]
- [[ADR-004 Scope pacs.008]]
- [[ADR-005 Full tree from XSD]]
- [[ADR-006 Licences]]
- [[ADR-007 Hosting and review]]
- [[ADR-008 Obsidian vault]]
- [[ADR-009 TypeScript and Tailwind]]
- [[ADR-010 UX direction]]
- [[ADR-011 Process per task]]
- [[ADR-012 XSD not committed]] (superseded)
- [[ADR-013 Commit the XSDs]]
- [[ADR-014 One workspace island]]
- [[ADR-015 Palette on every page]]
- [[ADR-016 Lessons as Markdown content]]
- [[ADR-017 Flows as YAML content]]
- [[ADR-018 Glossary as YAML content]]
- [[ADR-019 Quiz as YAML content]]
- [[ADR-020 Delegated merging and session loop]]
- [[ADR-021 Changelog as YAML content]]
- [[ADR-022 Polish locale]]
- [[ADR-023 Course in modules]]
