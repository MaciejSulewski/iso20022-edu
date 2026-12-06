# Coverage gate (T-129) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `npm run check:content` fails when a message that has an overlay leaves a sample element unannotated. Today the `Coverage <id>:` line only drops and the gate exits 0.

**Architecture:** One rule in `checkContent()` (`scripts/check-content.ts`), next to the existing per-message coverage computation, so the unit tests cover it. Every message today is at full coverage (pacs.002 18/18, pacs.004 27/27, pacs.008 51/51), so main stays green.

**Spec:** none (simple task, [[ADR-011 Process per task]]).

## Global Constraints

- Branch `feat/t-129-coverage-gate` (checked out). Conventional Commits, specific files only, LF.
- Every commit ends with:
  ```
  Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_01Tm6fHVyuud3sR1vug2EkjH
  ```
- Smallest change: keep the `coverage` return shape `{ message, annotated, total }`; no new options or flags.
- The new check is shown failing once against a deliberate break (remove one `byPath` entry from a real overlay, run `npm run check:content`, quote the ERROR line and exit code), then restored. Never commit the break.

---

### Task 1: Fail on unannotated sample paths

**Files:**
- Modify: `scripts/check-content.ts`
- Modify: `scripts/check-content.test.ts`
- Modify: `.claude/skills/add-message/SKILL.md` (line about the `Coverage <id>:` line), `docs/plan/Project Plan.md` (the "reports annotation coverage" line): say a gap now fails the check.

- [ ] **Step 1: Test first.** In `check-content.test.ts`, add a test: in `base()`, the sample has `GrpHdr`, `GrpHdr/MsgId`, `GrpHdr/NbOfTxs` and only `GrpHdr/MsgId` is annotated, so `checkContent(base()).errors` must name the two unannotated paths with the message id, for example `pacs.008.001.14: sample element "GrpHdr/NbOfTxs" has no overlay entry`. Also a test that a message with **no** annotation file and unannotated sample paths gives no such error (a message without an overlay is allowed). Run `npm test`, see the new test fail.
- [ ] **Step 2: Implement.** In `checkContent()`: record the message ids that have a valid annotation file (after the "known message id" check). In the coverage computation, collect the paths that are not annotated (by resolved `byPath` or by `byType`); for a message that has an overlay, push one error per such path, sorted, in the format above. A path that does not resolve is already an error elsewhere; do not report it twice.
- [ ] **Step 3: Fix the fixtures.** Existing tests that expect no errors from a partly annotated sample (`base()`, `withSecond()`, "repeated siblings count once", and any other) now fail. Make their overlays complete (add `byPath` entries for the missing paths) and update the expected coverage numbers (for example `{ annotated: 3, total: 3 }`). Do not weaken assertions.
- [ ] **Step 4: Run** `npm test` and `npm run check:content`; both pass.
- [ ] **Step 5: Deliberate break.** Remove one `byPath` entry from `src/content/annotations/pacs.002.001.16.yaml` that the sample uses, run `npm run check:content`, quote the ERROR line and the non-zero exit code in the report, restore the file and confirm `git diff` on it is empty.
- [ ] **Step 6: Docs.** Update the add-message skill line and the Project Plan line.
- [ ] **Step 7: Commit** `feat: fail check:content on unannotated sample elements (T-129)` with the trailer, staging only the four files.
