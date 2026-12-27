# T-154 Dependency updates Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task by task.

**Goal:** Go through the open Dependabot PRs 95 and 97.

**Architecture:** Both updates in one branch, so one `verify` covers the combined state.

**Tech Stack:** npm, Node 24.

**Spec:** ledger line T-154 in `docs/plan/Ledger.md`.

## Global Constraints

- "each is merged with green gates or has a written reason to wait, and the audit section in `docs/maintenance.md` still matches `npm audit`".
- **[call]** Take exactly the versions the PRs propose: `astro` 7.5.3, `@astrojs/sitemap` 3.7.8.
- No `overrides`, no `npm audit fix`. LF line endings. Stage named files only.

## Review Focus

- The lockfile moves a direct dependency other than the two.
- A claim in the audit section that the new tree makes false (versions, ranges, what is parsed at build time).
- The built site differs in a way a reader sees: astro 7.5.3 changes how CSS is split into chunks, and sitemap 3.7.8 adds i18n fallback pages of dynamic routes.

---

### Task 1: apply both updates

**Files:** `package.json`, `package-lock.json`; `docs/maintenance.md` only if its audit section is no longer true.

- [ ] Before the update, run `npm run build` and save the list of `<loc>` URLs in `dist/sitemap-0.xml` outside the repo.
- [ ] `npm install astro@7.5.3 @astrojs/sitemap@3.7.8`.
- [ ] `npm run build` exits 0. Compare the sitemap URLs with the saved list and report every difference.
- [ ] `npm audit` and `npm ls`: check each claim of "Known npm audit findings" again; fix the section (and its date) if one changed.
- [ ] `npm test` and `npm run check:size` exit 0.
- [ ] Commit `chore(deps): bump astro to 7.5.3 and @astrojs/sitemap to 3.7.8` with this plan and the changed files.
