# T-136 Module 3, how banks settle: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the settlement module: five lessons, a quiz and the glossary terms it needs, so a beginner can say on whose books a payment settles under `INDA` and `INGA`.

**Architecture:** Content in the course model of T-132. One code change: a glossary term may stand outside any message, with a public source instead of an ISO element.

**Tech Stack:** Markdown and YAML content checked by zod and `check-content`; Astro; `node --test`; Playwright. No new dependency.

**Spec:** [[2026-12-26-course-design]] (sections "Module 3 in detail", "Content model: Glossary", "Anti-goals").

## Global Constraints

- Branch `feat/t-136-settlement-module`. Stage specific files only, never `git add -A`. LF line endings. Conventional Commits (`content:` for teaching text) with the attribution trailer from the orchestrator.
- Lessons, quiz and terms in English only (Polish is T-140). UI strings in both languages.
- Public sources only, each in `docs/sources.md`; claim only what the source says. Own wording; an official ISO definition may be quoted, marked as ISO's. Base ISO 20022, nothing CBPR+. Synthetic data only.
- The reader starts from zero and has read modules 0 to 2: no term before it is explained; no lesson needs XML; element names and links into the workspace are labelled as optional detail.
- Each lesson opens with a question a beginner would ask, answers it in plain words, then names the message or code. 3 to 5 minutes of reading. Section habits as in `how-money-moves`, ending with "Check your understanding".
- The story: EUR 1000.00 from Example Debtor Ltd (TESTGB2LXXX) to Example Creditor GmbH (TESTDEFFXXX), where TESTGB2LXXX has an account at TESTDEFFXXX. The cover lesson uses the pair `pacs.008-cover` and `pacs.009-cover` (USD 3100.00, TESTUS33XXX).
- `lastReviewed`: date "2026-12-26", by "Claude (AI-drafted, AI review in T-136; human review pending, T-143)".
- Every new check is shown failing once against a deliberate break, then restored. Never two builds at once.

## Sources for the account terms (read on 2026-12-26)

- **ECB**, "Tenth survey on correspondent banking in euro", February 2017, chapter 1 (page 6) and figure 1 (page 7), https://www.ecb.europa.eu/pub/pdf/other/surveycorrespondentbankingineuro201702.en.pdf : the service-providing bank holds an account on its books for each customer bank; it calls it a "loro" (or "vostro") account, the customer bank calls the same account "nostro". A payment from Bank A to Bank C through Bank B debits A's account with B and credits C's account with B. A bank also keeps a mirror account for its own bookkeeping.
- **BIS CPMI**, "Correspondent banking", July 2016, https://www.bis.org/cpmi/publ/d147.htm : figure 1 (page 10) as above, with "loro account" for A's account with B; pages 33 to 35 on the serial and the cover method: with cover, the payment information goes straight to the receiving bank and the settlement goes through the banks in between; page 35, note 39: the plain MT 202 stays in use for transfers purely between banks.
- **Wikipedia**, "Nostro and vostro accounts", https://en.wikipedia.org/wiki/Nostro_and_vostro_accounts : loro as a record of an account that a second bank holds for a third party; "rarely used".
- Local text extracts for the implementer and the reviewers: the paths are in the dispatch.

## Calls

- **[call]** **Loro differs from the design.** The design says "loro is a third bank's account with you". The ECB and the CPMI report use loro for the same account as vostro; only Wikipedia gives the third-party sense. The lesson teaches the ECB use first and names the other use in one or two sentences, with both sources.
- **[call]** `INGA` is shown with the return in `pacs.004-basic`: TESTDEFFXXX sends it and credits the account TESTGB2LXXX holds with it. It is the site's only `INGA` sample and it uses the same account as the `INDA` example.
- **[call]** A term outside any message has `sources` (at least one) in place of `message` and `elements`, and its page shows those sources where the ISO definition stands on other pages.
- **[call]** The settlement text in `follow-the-flow` stays until T-137 revises that lesson; here it only gets a link to `settlement-methods`.
- **[call]** `mtEquivalent`, MT 202 and MT 202 COV are mentioned at most once; module 6 is the place for MT.

## Review Focus

1. A term with `message` but no `elements`, or with neither `message` nor `sources`, is rejected with a clear error.
2. The palette and the workspace's glossary links, which read terms by message, are unchanged by terms without a message.
3. The direction of each booking: which balance goes down, which goes up, and whose books they are in.
4. A reader who has not opened the workspace can follow all five lessons.
5. The Polish course: module 3 shows its Polish title with English lessons and the fallback notice.

---

### Task 1: Glossary terms outside a message

**Files:** `src/lib/content-schemas.ts` and test, `src/lib/glossary.ts` and test, `scripts/check-content.ts` and test, `src/pages/[...lang]/glossary/[id].astro`, `src/i18n/ui.en.json`, `src/i18n/ui.pl.json`, `scripts/check-glossary.ts`, `src/content/glossary/settlement.yaml` (first such term), `docs/sources.md`

**Interfaces, produced:** `GlossarySchema`: `message` optional, `elements` defaults to `[]`, `sources` optional (same shape as a lesson's). Refinement: either `message` and at least one element and no `sources`, or no `message`, no elements and at least one source. Error text: `a term needs a message with elements, or sources`.

- [ ] **Step 1: Failing tests:** both valid shapes pass; `message` without elements, elements without `message`, neither, and both shapes at once fail; `termsByPath` ignores a term without a message; `check-content` accepts a term without a message and still checks its `related` and `lesson`.
- [ ] **Step 2: Schema, `termsByPath`, `check-content`.** `npm test` passes.
- [ ] **Step 3: Term page.** With a message: unchanged. Without: in place of the official section, an h2 `glossary.sources` with one line `glossary.sources.note` and the list of sources (title as link, retrieved date), in the way the lesson page shows its sources. Strings: `glossary.sources` "Sources" / "Źródła"; `glossary.sources.note` "This word is not defined by an ISO 20022 message on this site. Our wording rests on these public sources." / "To pojęcie nie jest zdefiniowane w żadnym komunikacie ISO 20022 na tej stronie. Nasz opis opiera się na tych publicznych źródłach." Change `glossary.lead` to "Plain-language meanings for the main words on this site. A term from a message links to the official ISO definition and to the element in the workspace; other terms list their sources." / a matching Polish version, and `glossary.draft` to "AI-drafted from the ISO definitions and public sources, and checked by an AI reviewer, not by a human expert. Do not rely on it for real payments." / a matching Polish version. Search `scripts/` for the old wording first.
- [ ] **Step 4: First term** `settlement.yaml`: the moment the money itself moves between the banks, as opposed to the message about it. Sources: only ones that carry the claim. `related`: `settlement-method`, `interbank-settlement-date`.
- [ ] **Step 5: `check-glossary.ts`:** a term without a message has no workspace link, no official section, and links exactly its sources from the YAML (English and Polish page). Show it failing once.
- [ ] **Step 6: Run** `npm test`, `npm run lint`, `npm run format:check`, `npm run build`, `node scripts/check-glossary.ts`, `node scripts/check-palette.ts`, `node scripts/check-i18n.ts`. **Commit.**

### Task 2: Five lessons, the quiz and the terms

**Files:** `src/content/lessons/en/` `message-is-not-money.md` (1), `nostro-vostro-loro.md` (2), `settlement-methods.md` (3), `bank-to-bank-payments.md` (4), `cover-payments.md` (5), all `module: settlement`; `src/content/quizzes/settlement.yaml` (`module: settlement`, 8 questions, each with a `lesson`); `src/content/glossary/` `nostro-account`, `vostro-account`, `loro-account`, `clearing-system`, `cover-payment`, `correspondent-bank`; `lesson:` of `settlement` and `settlement-method`; `follow-the-flow.md` (one link); `docs/sources.md`; `src/content/changelog/2026-12-26-settlement-module.yaml`

- [ ] **Step 1: Lessons.**
  1. `message-is-not-money`, "A message arrived. Has the money moved?" The message tells; settlement moves. Two moments, which can fall on different days: in `pacs.008-basic` the message is made on 2026-11-21 and the settlement date is 2026-11-23. No code names yet.
  2. `nostro-vostro-loro`, "Where does one bank keep money at another bank?" One account, two names: TESTGB2LXXX says nostro, "our account with you"; TESTDEFFXXX says vostro, "your account with us", or loro. A before-and-after table of TESTDEFFXXX's books for the EUR 1000.00 (TESTGB2LXXX's account down, Example Creditor GmbH's up; made-up balances, marked as such). The mirror record TESTGB2LXXX keeps for itself. Then loro: the ECB use, and the third-party use.
  3. `settlement-methods`, "How do the two banks know where the money moves?" The message carries one of four codes. For `INDA`, `INGA` and `CLRG`: whose books, one worked example with a small table (`INDA` = `pacs.008-basic`; `INGA` = `pacs.004-basic`, the return; `CLRG` in general, no named system needed). `COVE`: one sentence and a link to lesson 5. The four ISO definitions quoted from the schema and marked as ISO's. `message: pacs.008.001.14`, `relatedElements: [GrpHdr/SttlmInf/SttlmMtd]`, tool `message` pacs.008.
  4. `bank-to-bank-payments`, "What if the payer is a bank itself?" pacs.009: debtor and creditor are financial institutions. The `pacs.009-basic` story (a loan repaid, EUR 500000.00) and what is different from a pacs.008. `message: pacs.009.001.13`, `relatedElements` a few of `CdtTrfTxInf/Dbtr`, `CdtTrfTxInf/Cdtr`, `CdtTrfTxInf/IntrBkSttlmAmt`; tool `message` pacs.009.
  5. `cover-payments`, "What if the two banks hold no account with each other?" The pacs.008 with `COVE` tells the creditor's bank; the pacs.009 moves the money on the books of TESTUS33XXX, where both banks have an account: one table of those books. How the pacs.009 names the customer payment. Compare with the serial method in two or three sentences. What can go wrong: the message without the money (CPMI, pages 33 to 36). `message: pacs.009.001.13`, `relatedElements: [CdtTrfTxInf/UndrlygCstmrCdtTrf]`; tool `flow` `pacs.008-agent-chain`.
- [ ] **Step 2: Terms.** `nostro-account`, `vostro-account`, `loro-account`, `correspondent-bank` rest on the ECB and CPMI texts; `loro-account` names both uses. `cover-payment`: `message: pacs.009.001.13`, `elements: [CdtTrfTxInf/UndrlygCstmrCdtTrf]`. `clearing-system`: `message: pacs.008.001.14` with `GrpHdr/SttlmInf/ClrSys` if its definition fits a beginner's reading, otherwise sources. `related` links between them; `lesson` set.
- [ ] **Step 3: Quiz.** Eight questions, options in mixed answer positions: message and money; nostro or vostro for one account; whose books under `INDA`; whose books under `INGA`; `CLRG`; who are debtor and creditor in a pacs.009; which of the two cover messages moves the money; why cover needs a third bank. No question that only asks for a memorised abbreviation.
- [ ] **Step 4: Sources, changelog** (title "How banks settle", the module, its quiz and the new terms; `messages: []`).
- [ ] **Step 5: Run** `npm run check:content`, `npm test`, `npm run format:check`, `npm run build`, `npm run check:ui`. A browser check that hard-codes what this changes is fixed and shown failing once. **Commit.**
