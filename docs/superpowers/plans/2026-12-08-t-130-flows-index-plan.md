# T-130 Flows index: plan

Simple task (no new island, no shared state, no new data format): plan, then build. Pattern to copy: the `/messages/` index (`src/pages/[...lang]/messages/index.astro`, `scripts/check-messages.ts`).

## Global constraints

- Content rules in `CLAUDE.md`; LF line endings; stage specific files only; Conventional Commits with the attribution trailer given by the orchestrator.
- Every UI string goes through `t()`, with keys in both `src/i18n/ui.en.json` and `ui.pl.json` (key parity is in `npm test`). Polish strings are AI-drafted: say so in the report.
- Flow titles and summaries are English-only content: on `/pl/flows/` mark the list `lang="en"` and show `FallbackNotice`, as `/messages/` does.
- Every new check is shown failing once against a deliberate break, then restored. Browser checks use `settled()`/`verifying` from `scripts/ui-wait.ts`; expected values come from the flow YAML, never the page.
- Do not run two builds at once. Do not run `npm run verify` (the orchestrator does).
- Use `ponytail:ponytail` in `full` mode.

## Task 1: the page and the link

- `src/pages/[...lang]/flows/index.astro`, `en` and `pl`: h1, lead, list of every flow in the `flows` collection sorted by id; per item an `h2` link to `${pages}flows/${id}/`, the flow's summary, and the lead message id in mono.
- Footer link "Flows" next to "Changelog" in `src/layouts/Base.astro` (so every page, including the home page, reaches it).
- UI keys `flows.title`, `flows.lead`, `footer.flows` (en and pl).
- Pagefind and sitemap: nothing to add unless the messages index does something extra (check, copy it).
- Changelog entry `src/content/changelog/2026-12-08-flows-index.yaml` in the format of `2026-12-07-flows.yaml`.

Done when: `npm run build` passes and `/flows/` lists all flows from the YAML.

## Task 2: the browser check

- `scripts/check-flows-index.ts` (model: `check-messages.ts`), added to `check:ui` in `package.json`:
  1. `/flows/` links exactly the flow ids from `src/content/flows/*.yaml`, sorted, under the base path; each link text equals the flow's `title`.
  2. `/pl/flows/`: same ids under `/pl/`, `lang="en"`, one fallback notice.
  3. From the home page, clicking the footer link lands on `/flows/` (h1 = `flows.title`); then clicking each listed flow link opens a page whose h1 is that flow's title.
  4. No console or page errors.
- Show it failing once (for example drop one flow from the page's list or break the footer href), then restore.
- `check:a11y` already scans every built page; leave it to `verify`.
