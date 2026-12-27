# Contributing

This is an educational, public site that teaches ISO 20022 to someone starting from zero. It is not affiliated with ISO or Swift. Thanks for helping.

The project plan, task ledger and decisions live in the `docs/` folder (an Obsidian vault). Start with [docs/Home.md](docs/Home.md) and [docs/plan/Ledger.md](docs/plan/Ledger.md).

## Workflow

- Work on a branch, one task per branch: `feat/…`, `fix/…` or `docs/…`.
- Never commit straight to `main`. Open a pull request; the maintainer merges it. (Claude agents merge their own PRs under the rule in `CLAUDE.md` and ADR-020.)
- Keep commits small and use Conventional Commits: `feat:`, `fix:`, `docs:`, `content:`, `chore:`.
- `npm run verify` (tests, lint, format, ledger, content and XML checks, build, JS size, accessibility and browser checks) must pass before you open a PR. The browser checks need Playwright's Chromium: `npx playwright install chromium`.

## Content rules

- Use public sources only, and record each one in `docs/sources.md`.
- Base ISO 20022 definitions only. CBPR+ usage guidelines are not public, so do not copy them.
- Write explanations in your own words and show the official ISO definition beside them.
- Use synthetic data only: fictional BICs, test IBANs. No secrets and no real client data.

## Adding a translated lesson

- English lessons in `src/content/lessons/en/` define the set; a Polish lesson goes in `src/content/lessons/pl/` with the same file name (slug).
- Copy the English frontmatter and keep `module`, `order`, `message`, `alsoMessages`, `tool` and `relatedElements` the same (`check-content` fails otherwise). Translate `title`, `summary` and the body; keep element paths, message ids, XML and code unchanged.
- Keep links inside a lesson relative (as `follow-the-flow.md` does): an absolute `/iso20022-edu/...` link leads a Polish reader to English (`check-i18n` fails on it).
- Untranslated lessons show the English text with a notice, so a partial translation never breaks the build. See `docs/decisions/ADR-022 Polish locale.md`.

## Adding a translated quiz

- English quizzes in `src/content/quizzes/` define the set; the Polish text of a quiz goes in `src/content/quizzes/pl/` with the same file name and `id`.
- The file holds text only: `id`, `title`, `summary`, `lastReviewed` and, for each question, `id`, `prompt`, `options` and `explanation`. The right answer, the lesson and the elements come from the English file; `check-content` rejects them here.
- Keep the questions and the options in the English order. `check-content` compares the question ids and the number of options, but it cannot see two options that changed places, and then the wrong one counts as right.
- Use the vocabulary table in `docs/superpowers/specs/2026-12-27-t-140-polish-course-design.md`, one Polish word for each term.

## Reporting a content error

Open a GitHub issue with the "Report a content error" template: say which page and element is wrong and what the correct text should be, with a public source.

## Licences

- Code: MIT, see [LICENSE](LICENSE).
- Own content: CC BY 4.0, see [CONTENT-LICENSE](CONTENT-LICENSE).

By contributing you agree your work is released under these licences.
