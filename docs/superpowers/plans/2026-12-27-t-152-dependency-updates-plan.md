# T-152 Dependency updates Plan

**Goal:** Go through the open Dependabot PRs 9, 94, 95, 96 and 97.

## Global Constraints

- Take exactly the versions the Dependabot PRs propose, in one branch, so one `verify` covers the combined state. **[call]**
- Gates: `npm run verify` on the branch head and a green CI `build`.

### Task 1: apply or defer each update

- [ ] Apply `astro` 7.4.14 (95), `preact` 11.3.0 (96), `@astrojs/sitemap` 3.7.7 (97) and `eslint` 10.17.0 (94) with `npm install`; `package.json` and `package-lock.json` only.
- [ ] Defer `typescript` 7.0.2 (9) with a written reason on the PR: `@astrojs/check` 0.9 allows `^5 || ^6` and `typescript-eslint` allows `<6.1.0`, and its CI `build` fails.
