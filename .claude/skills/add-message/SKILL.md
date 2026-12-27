---
name: add-message
description: Add one more ISO 20022 message (Stage 2, for example pacs.002 or camt.056) to iso20022-edu, from the official XSD to the workspace page. Use when a ledger task says "add <message>" or the user asks to add a message type. Needs the multi-message foundations task (T-112) merged first.
---

# Add a message

This is one ledger task per message, run inside `/next-phase`. It uses steps 2, 3, 6 and 7 of `docs/maintenance.md` (add the XSD, generate the JSON, write explanations, set metadata); steps 4 and 5 (diff and copy from an old version) do not apply to a new message. `<id>` is the full version id, for example `pacs.002.001.15`.

## 0. Owner inputs (`#me`, before the agent starts)

iso20022.org answers automated downloads with HTTP 403. So the owner downloads, in a browser:

- the message-set zip, with the `<id>` XSD copied unmodified into `schemas/`;
- the eRepository file, if the current local copy predates the message (git-ignored, about 113 MB, never committed).

They also record the version, URL and retrieval date in `docs/sources.md`. If any of this is missing, stop and say which `#me` task is needed.

## 1. Generated data (never hand-edited)

```sh
npm run extract-erepository -- <path-to>/<eRepository>.iso20022 <id>
npm run import-xsd -- schemas/<id>.xsd src/data/schema src/data/erepository/<id>.defs.json
```

- If the import throws (unknown construct, missing definition), fix `scripts/import-xsd.ts` or `scripts/extract-erepository.ts` with a test. Do not hand-edit the output.
- Check `THIRD-PARTY-NOTICES.md` still covers the new XSD.

## 2. Content

- **Message metadata:** `src/content/messages/<id>.yaml`. Copy the pacs.008 file's shape: name, purpose, `mtEquivalent`, sources, and `lastReviewed` set to unreviewed. Also set `plainTitle` (`en` and `pl`), `group`, `order` (position inside the group) and `route` (`from` and `to`, two different parties): the map and the list on `/messages/` are built from them and need nothing else. The draft notices (`lesson.draft`, `flow.draft`, `glossary.draft` and others in `src/i18n/`) say an AI reviewer checked the text, on every page: do not merge new text before the `content-reviewer` has checked it, and never word a notice or `lastReviewed` as a human review unless a person did one.
- **Synthetic sample:** `src/content/samples/<sample>.xml` plus its YAML (fictional BICs, test IBANs), valid under `xmllint --schema schemas/<id>.xsd`. `npm run check:xml` picks `schemas/<id>.xsd` from the sample YAML's `message`; no map entry is needed.
- **Overlay:** `src/content/annotations/<id>.yaml`. Cover every element of the sample: `byPath` first, then `byType` for shared types, then `codes`. Use your own wording; the official definition is shown by the site, never typed.
- **Glossary terms:** new terms for elements only this message has, in `src/content/glossary/`. `scripts/check-glossary.ts` and the UI strings `glossary.official.note` and `glossary.draft` still assume pacs.008.001.14; generalise them in the first task that adds a term for another message.
- **Links:** to and from related lessons or flows, where they exist. A new lesson needs `module` and `order` in its front matter, with `message: <id>` when it has related elements, and `alsoMessages: [<id>]` for any further message it covers.
- **Sources:** every new source goes in `docs/sources.md`.
- **UI strings:** a new key in `src/i18n/ui.en.json` needs a `src/i18n/ui.pl.json` entry with the same `{placeholders}` (`npm test` fails otherwise). Content stays English and falls back on Polish pages ([[ADR-022 Polish locale]]).

## 3. Checks and review

- **Changelog entry:** add `src/content/changelog/YYYY-MM-DD-slug.yaml` (step 8 of `docs/maintenance.md`) with `messages: [<id>]`, so `/changelog/` names the new message.
- `npm run check:content` must be clean. Once the message has an annotation file, every sample element needs an overlay entry (`byPath` or `byType`): a gap fails the check with `<id>: sample element "<path>" has no overlay entry`, and the `Coverage <id>:` line shows the count.
- As soon as the sample is in, run `npm run build`, `npm run check:ui` and `npm run check:a11y` once: a new message changes palette results and page lists, and in T-112, T-116 and T-118 that broke browser checks after clean task reviews (reviewers do not run `dist/` checks). A script must not hard-code a path such as `GrpHdr/MsgId` that only some messages have.
- Content reviews keep finding the same overclaims: an optional element described as "always" or "every", a rule attached to the block when the schema states it for the message (or the reverse), a near copy of a usage note, and a code defined from memory. Put them in the plan's constraints from the start.
- YAML date examples in an overlay (`examples:`) must stay quoted strings (`"2026-11-21"`); unquoted they parse as dates and `build` fails the content schema. After any fix round, including a prettier run, run `npm run build` before calling it done.
- Overlay wording: rewrite each ISO definition in your own words, do not trim it (every message so far had near copies). They recur at the same elements: account servicer (`Svcr`), entry status (`Sts`), value date, end-to-end id, UETR, credit/debit codes, `Domn`/`Fmly`. Put an own-wording example for each into the brief, for example `Svcr`: "The bank that holds the account for its owner." Do not write an inferred role or meaning for a code ("tells pending from booked", "opening balance") unless the schema states it. When the two reviewers suggest different wording for teaching text, the content reviewer's wins; a task reviewer's example can reintroduce a meaning from memory.
- Run `npm run verify` on the branch head. Run it as a foreground command inside a background task and read its table; never a polling loop with `pgrep` (not installed here).
- Reviews run as usual: `task-reviewer`, and `content-reviewer` for every text file.
- Add a `#me` ledger task to review the new message's content for accuracy, and link it from the session note's "Important for the owner".
