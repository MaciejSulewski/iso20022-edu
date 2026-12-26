# T-149 Parallel check:a11y: implementation plan

**Goal:** Cut the CI `build` job (17-18 min, limit 20) by scanning pages concurrently. `check:a11y` alone took 1131 s locally.

## Global Constraints

- Same coverage: every page, view, stage and palette scan as today; the number of `ok`/`FAIL` lines does not change.
- A violation or an error in any worker still fails the run (exit 1); no swallowed errors.
- Output stays readable: the lines of one view are not interleaved with another's.
- No new dependency. LF. Branch `fix/t-149-parallel-a11y`.

### Task 1: Worker pool in `scripts/check-a11y.ts`

- A pool over the pages (or page/view pairs), size `A11Y_WORKERS` env, default `os.availableParallelism()`; one browser.
- Print each job's lines together when the job ends; end with a line `N scans, M violation(s)`.
- Measure: full run before and after, wall time and count of `ok`/`FAIL` lines. Try 4 workers as well (CI has 4 vCPU). Run it 2 times to see it is not flaky.
- Show the check failing once: a deliberate violation on one built page gives exit 1.
- If `settled()` timeouts appear under load, report it; do not raise timeouts without saying so.
