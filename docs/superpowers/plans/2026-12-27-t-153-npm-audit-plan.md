# T-153 npm audit findings Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task by task.

**Goal:** `npm audit` reports only findings that have a written reason.

**Architecture:** A lockfile-only update of the two packages that have a fix inside the declared ranges, and a short section in `docs/maintenance.md` for the rest.

**Tech Stack:** npm, Node 24.

**Spec:** ledger line T-153 in `docs/plan/Ledger.md`.

## Global Constraints

- "apply the non-breaking fixes and write down why each remaining one waits. Done when: `npm audit` reports only findings with a written reason and `verify` passes".
- No `npm audit fix --force`, no `overrides`, no change to `package.json`.
- **[call]** Run `npm update cross-spawn minimatch`, not `npm audit fix`: the latter also moves astro to 7.5.3 and about twenty other packages that close no finding.
- **[call]** The reasons go in `docs/maintenance.md` (no new ADR).
- LF line endings. Stage named files only.

## Review Focus

- The written reason names a package or advisory that `npm audit` does not report, or misses one that it does.
- A claim in the reason that was not checked (who requires which range, what the latest version is).
- The lockfile changes packages other than the two and what they need.

---

### Task 1: Fix what can be fixed, explain the rest

**Files:**
- Modify: `package-lock.json`
- Modify: `docs/maintenance.md` (new section `## Known npm audit findings`, after "Rules for every run")

- [ ] **Step 1: Record the start.** Run `npm audit`. Expected: 11 vulnerabilities (1 low, 7 moderate, 2 high, 1 critical).
- [ ] **Step 2: Update.** Run `npm update cross-spawn minimatch`. Check `git diff --stat`: only `package-lock.json`.
- [ ] **Step 3: Verify.** Run `npm audit`. Expected: 9 vulnerabilities, none for `cross-spawn` or `minimatch`, none critical. `npm ls cross-spawn minimatch` shows no invalid entry.
- [ ] **Step 4: Write the section.** It states: the date checked (2026-12-27); every package `npm audit` still lists, grouped by its root (`css-what`, `domutils`) and the chain that brings it in (`astro` > `svgo`; `@astrojs/preact` > `@preact/preset-vite` > `vite-prerender-plugin` > `node-html-parser`); why each waits (verify each range with `npm view` / `npm ls` before writing it); why the risk is small (these parse input at build time, the published site is static); when to look again (a Dependabot PR or the yearly run: `npm audit`, and drop the section entries that are gone).
- [ ] **Step 5: Check.** `npm run format:check` and `npm run check:ledger` exit 0.
- [ ] **Step 6: Commit** `fix: update cross-spawn and minimatch, explain the other audit findings` with the plan file, `package-lock.json` and `docs/maintenance.md`.
