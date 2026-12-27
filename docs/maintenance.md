# Yearly maintenance routine

Run this once a year, or when ISO 20022 or Swift publishes a new pacs.008 version. It follows section 8 of [[Project Plan]]. Licence and attribution rules: [[ADR-006 Licences]] and [[ADR-013 Commit the XSDs]] (the XSDs are committed unmodified in `schemas/`, with `THIRD-PARTY-NOTICES.md`).

Steps marked "not built yet" name the ledger task that will build them ([[Ledger]]). Until then, do that step by hand or skip it, and say so in the session note.

## Checklist

1. [ ] **Check for a new version.** In a browser, check iso20022.org for a newer pacs.008 version and for new Stage 2 messages. Record the version, the XSD download URL and the retrieval date in [[sources]]. Reading the terms (T-104) is a `#me` task.
2. [ ] **Add the XSD.** Download the message-set zip in a browser (automated downloads get HTTP 403), copy the new XSD unmodified into `schemas/`, and check `THIRD-PARTY-NOTICES.md` still fits.
3. [ ] **Generate the schema JSON.** Two steps. First extract the definitions from the local eRepository file (git-ignored, about 113 MB): `npm run extract-erepository -- <path-to>/<eRepository>.iso20022 <id>` writes `src/data/erepository/<id>.defs.json`. Then run `npm run import-xsd -- schemas/<id>.xsd src/data/schema src/data/erepository/<id>.defs.json`, which writes `src/data/schema/<id>.json`. The import throws if any complexType, element or code set has no eRepository entry (except the XSD helper types `*_SimpleType` and `ActiveCurrencyCode`). Do not hand-edit either output; change the scripts if the output is wrong.
4. [ ] **Read the diff.** Run `npm run schema-diff -- <old.json> <new.json>` on the old and new generated JSON. It prints added, removed and changed elements (by path), types (including added or removed codes) and constraints, or `No differences.`.
5. [ ] **Copy the overlay and samples** to the new id, then fix what `check-content.ts` flags (dead paths, unresolved elements). Also fix what `npm run check:xml` reports for the samples. For a message that is new to the site, follow the `add-message` skill (`.claude/skills/add-message/SKILL.md`) instead.
6. [ ] **Write explanations** for new elements in your own wording, with the official ISO definition shown beside them.
7. [ ] **Update metadata.** Set `sources.retrieved` and `lastReviewed` for the new version. Mark the old version `deprecated`, but keep it while it is still in use.
8. [ ] **Add a changelog entry** on the site: a new file `src/content/changelog/YYYY-MM-DD-slug.yaml` (`id` = the file name, `date`, a one-line `title`, a plain one-to-three-sentence `summary`, and the message ids it concerns in `messages`). It shows on `/changelog/`, newest first; `check-content` checks the id, the date and the message ids.
9. [ ] **Run the checks before a PR.** `npm run verify` must pass (every gate: tests, lint, format, ledger, xmllint, build with check-content, JS size, accessibility, browser checks). Run `npm audit` too, and bring [[#Known npm audit findings]] up to date.

## Rules for every run

- Synthetic data only in samples: fictional BICs and test IBANs.
- Public sources only, each one recorded in [[sources]].
- Work on a `feat/`, `fix/` or `docs/` branch with Conventional Commits (`content:` for content). Open a PR; it merges under the rule in [[ADR-020 Delegated merging and session loop]]. See [[ADR-011 Process per task]].

## Known npm audit findings

Checked on 2026-12-27: `npm audit` lists 9 packages (7 moderate, 2 high). Two have their own advisories; the other seven are listed only because they depend on those two.

| Root (fixed in) | Chain that brings it in | Also listed because of it |
| --- | --- | --- |
| `css-what` (8.1.0), `domutils` (after 4.0.2) | `astro` > `svgo` > `css-select` | `css-select`, `svgo`, `astro` |
| `css-what` (8.1.0), `domutils` (after 4.0.2) | `@astrojs/preact` > `@preact/preset-vite` > `vite-prerender-plugin` > `node-html-parser` > `css-select` | `css-select`, `node-html-parser`, `vite-prerender-plugin`, `@preact/preset-vite`, `@astrojs/preact` |

Why they wait: the newest releases upstream still ask for the old versions.

- `svgo` 4.1.0 (the latest) requires `css-what` `^7.0.0` and `css-select` `^6.0.0`, which requires `domutils` `^3.2.2`. `astro` 7.5.3 (the latest) still requires `svgo` `^4.1.0`.
- `vite-prerender-plugin` 0.5.15 (the latest) requires `node-html-parser` `^6.1.12`. The newest 6.x, 6.1.13, requires `css-select` `^5.1.0`, which requires `css-what` `^6.1.0` and `domutils` 3.
- The only fix npm offers is `npm audit fix --force`, a breaking downgrade to `astro` 5.15.9 and `@astrojs/preact` 4.0.3. We do not take it.

Why the risk is small: these are build-time parsers and the published site is static. Neither chain parses anything in this project today: `astro` loads `svgo` only through `svgoOptimizer`, and `@preact/preset-vite` adds the prerender plugin only when `prerender` is enabled. `astro.config.mjs` uses neither. Check this again if either is turned on.

Look again when a Dependabot PR updates `astro` or `@astrojs/preact`, and at each yearly run: run `npm audit` and remove the entries here that are gone.
