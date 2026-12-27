# T-139 Modules 5 and 6 revised: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Revise the three kept lessons of modules 5 and 6 and the pacs.008 quiz for a reader who arrives through the course.

**Architecture:** Content only: three lessons, one quiz, sources, changelog. No new lesson, no change to the tools.

**Tech Stack:** Markdown and YAML content checked by zod and `check-content`; Playwright checks. No new dependency.

**Spec:** [[2026-12-26-course-design]] (sections "The course", "Anti-goals").

## Global Constraints

- Branch `feat/t-139-reading-and-mt`. Stage specific files only, never `git add -A`. LF line endings. `content:` commits, with the attribution trailer from the orchestrator.
- English only (Polish is T-140). Public sources only, each in `docs/sources.md`; claim only what the source says. Own wording. Base ISO 20022, nothing CBPR+. A SEPA or CHAPS rule is named as such. Synthetic data only.
- The reader has read modules 0 to 4 and never seen XML. Module 5 is where XML starts, so it is explained from zero; what modules 0 to 4 taught (parties, references, settlement, message names) is used, not taught again.
- Each lesson opens with a question a beginner would ask, answers it in plain words, then goes into detail. 3 to 5 minutes of reading. "Check your understanding" at the end.
- Everything the lessons say about the site's own pages (buttons, markers, counts, link texts) is true of the built page.
- `lastReviewed` of what changes: date "2026-12-27", by "Claude (AI-drafted, AI review in T-139; human review pending, T-146)".
- No empty table heading, and no table wider than a phone: at 390 px `.lesson` must not scroll sideways (scrollWidth equals clientWidth, with about 30 px to spare for wider Linux fonts). Both fail `check:a11y`. Prefer three columns to four. Never two builds at once.

## Calls

- **[call]** `read-the-xml` reads the story's own payment, `pacs.008-basic`, line by line before it explains the page's markers; the section on the other samples becomes two sentences.
- **[call]** Module 6 stays optional and says so in its first lines: a reader who never met MT messages can stop after module 5.
- **[call]** Slugs, `order`, `tool` and the quiz id stay.

## Review Focus

1. A reader who has never seen a tag can follow `read-the-xml` from its first paragraph.
2. Counts and labels quoted from the workspace (17 elements, 48 and 10, 17 places, "Beginner view", "Required only", "Find an element") match the built page and the schema JSON.
3. The dates of the CHAPS rules in `from-mt103` still match their sources, and are marked as one scheme's.
4. Every quiz question still rests on the lesson it names, and `Ana` and `Ben` are gone where the lesson no longer has them.

---

### Task 1: Revise the three lessons and the quiz

**Files:** Modify `src/content/lessons/en/read-the-xml.md`, `explore-the-tree.md`, `from-mt103.md`, `src/content/quizzes/pacs.008.yaml`, `docs/sources.md`; create `src/content/changelog/2026-12-27-reading-and-mt.yaml`. Checks only where they hard-code what changes: `scripts/check-*.ts`.

- [ ] **Step 1: `read-the-xml`**, "What does a payment message really look like?" First why XML at all: so far the course described messages in words; a program needs them written in a fixed form. Then a short excerpt of `pacs.008-basic` in a code block, exactly as in the sample file, with the lines read out loud as facts the reader knows (EUR 1000.00, the reference, the two banks). Then element, tag, nesting and attribute, the two blocks, what the page leaves out (`Document` and the namespace, kept short), the markers, Beginner view, code values (the reader knows `INDA` and `COVE` from module 3: link, do not define again).
- [ ] **Step 2: `explore-the-tree`**, "How do I know what else a message may contain?" Sample against schema, the numbers in brackets, choices, types, Required only, finding and linking. Shorten where the previous lesson already said it; one sentence says the same tree exists for every message on the site.
- [ ] **Step 3: `from-mt103`**, "I know MT 103. What is different?" First lines: optional module, who it is for. Say what MT is in one sentence with a link to `why-iso-20022` instead of defining it again. Keep the two examples and the CHAPS dates with their sources. Name the pairs the course has met: MT 103 with pacs.008 and MT 202 COV with pacs.009, only as far as the sources in `docs/sources.md` carry them. End with a short closing of the course: what the reader can now do and where to look things up (Messages, Flows, Glossary).
- [ ] **Step 4: Quiz `pacs.008`:** each question against its lesson as it now stands; reword what no longer fits, in the course's story. Keep eight questions and their ids.
- [ ] **Step 5a: Left over from T-138:** in `payment-status.md`, "So even ACSC is not proof that the money is there" is our inference; mark it as our own reading in the sentence itself.
- [ ] **Step 5: Sources and changelog** (title "Reading a message, and coming from MT", `messages: []`).
- [ ] **Step 6: Run** `npm run check:content`, `npm test`, `npm run lint`, `npm run format:check`, `npm run build`, `npm run check:ui`. All exit 0. A browser check that hard-codes what this changes is fixed and shown failing once. **Commit.**
