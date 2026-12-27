# T-150 Faster verify: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `npm run verify` runs the same gates in clearly less time, and `check:a11y` can scan named pages only.

**Architecture:** `scripts/verify.ts` runs independent gates side by side: the ones that need no `dist/` next to the one build, then the browser checks in lanes next to `check:a11y`. `scripts/check-a11y.ts` takes optional page paths.

**Tech Stack:** Node child processes, Playwright. No new dependency.

**Spec:** the T-150 line in [[Ledger]].

## Global Constraints

- Branch `fix/t-150-parallel-verify`. Stage specific files only. LF line endings. Conventional Commits with the attribution trailer from the orchestrator.
- Same coverage: every gate and every `check:ui` script of today still runs in a plain `npm run verify`; a plain `npm run check:a11y` still scans every page, view, stage and palette state.
- One build at a time. The load stays within the CPUs: `check:ui` lanes plus `A11Y_WORKERS` add up to `availableParallelism()`, at least one each.
- Results stay reliable: no timeout is raised, no wait removed, no check retried.
- `package.json` stays the one list of `check:ui` scripts; `verify` reads it from there. `npm run check:ui` keeps working as it does now, and CI is not changed.

## Review Focus

1. A gate that fails, or cannot be started, or is killed, makes `verify` exit 1 and has its own `FAIL` row.
2. A failed build: the gates that need `dist/` are reported as skipped, and `verify` exits 1.
3. A page name that matches nothing makes `check:a11y` exit 1 with a clear message, never "0 scans, 0 violations" and success.
4. A `check:ui` script added to `package.json` later is picked up without touching `verify`.
5. A page with a frame is not passed silently, because the scan would not look inside it.
6. On a machine with one or two CPUs nothing runs with zero workers.

---

### Task 1: Parallel verify and named pages

**Files:** `scripts/verify.ts`, `scripts/check-a11y.ts`, `CLAUDE.md` (the Gates section), `.claude/skills/next-phase/SKILL.md` (only the sentence on gates, if it becomes wrong)

- [ ] **Step 1: `check-a11y.ts` arguments.** `node scripts/check-a11y.ts lessons/payment-return pl/lessons` scans only the built pages whose path starts with one of the arguments; no argument scans all. An argument that matches no page: print `check:a11y: no built page matches "<arg>"` and exit 1. All views and stages of a named page are scanned.
- [ ] **Step 1b: Cheaper scans.** Use `setLegacyMode(true)` on every `AxeBuilder`. By default each scan opens an extra blank page to join the results of cross-origin frames; this site has no frames. Measured on 27 December: the same violations, incomplete and passes in 12 of 12 comparisons with planted violations, 230 instead of 333 ms a scan. Because legacy mode does not look into cross-origin frames, a scanned page that contains an `iframe` or `frame` is a failure with a message that says why. Then try, on a sample of at most a minute, whether two browsers with half the workers each beat one browser; keep it only if it is at least 15 percent faster.
- [ ] **Step 2: `verify.ts`.** Phase 1, side by side: `test`, `lint`, `format:check`, `check:ledger`, `check:xml` (skipped loudly without xmllint, as now) and the build. Phase 2, only after a good build: `check:size`, the `check:ui` scripts in lanes, and `check:a11y` with the remaining workers. Lanes: a third of the CPUs, at least one. One row per gate and per `check:ui` script as it finishes (status, name, exit code, FAIL lines, seconds, log path). At the end one line with how many ran, were skipped and failed, and the total time.
- [ ] **Step 3: Show it failing,** one break at a time, then restored: a failing unit test; a `check:ui` script that exits 1; a broken build; an unknown page name. For the slow part, use a named page or a temporary short list, not the full scan.
- [ ] **Step 4: Measure** one full `npm run verify` and compare with 14 minutes (one after another, 27 December). Compare the number of a11y scans with a plain run.
- [ ] **Step 5: Docs.** `CLAUDE.md`, Gates: say that independent gates run side by side, and that `npm run check:a11y -- <page path>` scans single pages while building. Correct "one after another".
- [ ] **Step 6: Run** `npm test`, `npm run lint`, `npm run format:check`. **Commit.**
