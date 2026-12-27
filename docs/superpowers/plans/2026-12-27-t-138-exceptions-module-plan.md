# T-138 Module 4, when something goes wrong: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add module 4: three lessons (payment status, payment return, cancelling a payment) and a quiz, so a beginner can name the message for each thing that can go wrong.

**Architecture:** Content only, in the course model of T-132: lessons, one quiz, and links from the three exception flows and their glossary terms to the new lessons.

**Tech Stack:** Markdown and YAML content checked by zod and `check-content`; Playwright checks. No new dependency.

**Spec:** [[2026-12-26-course-design]] (sections "The course", "Anti-goals", "Content model").

## Global Constraints

- Branch `feat/t-138-exceptions-module`. Stage specific files only, never `git add -A`. LF line endings. `content:` commits for teaching text, with the attribution trailer from the orchestrator.
- English only (Polish is T-140). Public sources only, each in `docs/sources.md`; claim only what the source says. Own wording; an official ISO definition may be quoted, marked as ISO's. Base ISO 20022, nothing CBPR+. Synthetic data only.
- The reader starts from zero and has read modules 0 to 3 and nothing later: no term before it is explained; no lesson needs XML; element names and links into the workspace are labelled as optional detail.
- Each lesson opens with a question a beginner would ask, answers it in plain words, then names the message. 3 to 5 minutes of reading. Section habits as in `message-is-not-money`, ending with "Check your understanding".
- The story is the payment of modules 2 and 3: EUR 1000.00 from Example Debtor Ltd (TESTGB2LXXX) to Example Creditor GmbH (TESTDEFFXXX). The samples `pacs.002-basic`, `pacs.004-basic`, `camt.056-basic` and `camt.029-basic` are **alternative** follow-ups to it, not one story: every lesson says that it shows another way the same payment could have gone. Every fact about the story comes from those files.
- Codes are explained only as far as the external code sets in the eRepository define them.
- `lastReviewed`: date "2026-12-27", by "Claude (AI-drafted, AI review in T-138; human review pending, T-145)".
- No empty table heading, and no table wider than a phone: at 390 px `.lesson` must not scroll sideways (scrollWidth equals clientWidth, with about 30 px to spare for wider Linux fonts). Both fail `check:a11y`. Prefer three columns to four. Never two builds at once.

## Calls

- **[call]** Three words are kept apart through the whole module: a **rejection** (the bank does not carry out the instruction; reported in a pacs.002), a **return** (the money had already settled and is sent back; pacs.004) and a **cancellation** (the sender asks to undo; camt.056, answered by camt.029).
- **[call]** pacs.002 can also bring good news; the lesson says so first, because the site has a sample of an acceptance and none of a rejection.
- **[call]** Few codes: in `payment-status` ACCP, PDNG, RJCT and one that speaks of settlement; in the others AC04, DUPL, CNCL and RJCR. The rest stays in the workspace.

## Review Focus

1. "Accepted" is never read as "settled": ACCP says only that checks passed.
2. A cancellation request is a request: the answer can be no, and an accepted cancellation still needs the money to go back separately.
3. The return in this module and the `INGA` example in `settlement-methods` tell the same story in the same way.
4. A bank tells its customer about a return through camt.054 or camt.053, never with the pacs.004 (ISO definition of PaymentReturn).
5. A reader who has not opened the workspace can follow all three lessons.

---

### Task 1: Module 4 content

**Files:**
- Create: `src/content/lessons/en/payment-status.md` (1), `payment-return.md` (2), `cancel-a-payment.md` (3), all `module: exceptions`; `src/content/quizzes/exceptions.yaml`; `src/content/changelog/2026-12-27-exceptions-module.yaml`
- Modify: `lesson` of the flows `pacs.002-status`, `pacs.004-return`, `camt.056-cancellation`; `lesson` of the terms `payment-status`, `return-reason`, `cancellation-reason`, `investigation-case`; `docs/sources.md`
- Checks to adjust only where they hard-code what changes: `scripts/check-*.ts`

- [ ] **Step 1: `payment-status`**, "The payment was sent. Did the other bank accept it?" The receiving bank can answer with a status report, pacs.002, to the bank that sent it the instruction. The answer can be good, bad or "not yet": a table of ACCP, PDNG and RJCT with the meaning in our words. In the story: ACCP, and what it does not say (that the money has settled; one sentence that another code, ACSC, does speak of completed settlement). A rejection: the payment is not carried out; the report can give a reason. How the report names the payment: it repeats the references. Whether banks send it at all can depend on their agreement (ISO). `message: pacs.002.001.16`, `relatedElements: [OrgnlGrpInfAndSts/OrgnlMsgId, TxInfAndSts/OrgnlEndToEndId, TxInfAndSts/TxSts, TxInfAndSts/StsRsnInf]`, tool `flow` `pacs.002-status`.
- [ ] **Step 2: `payment-return`**, "The money arrived, but the account is closed. What now?" The receiving bank sends the money back with pacs.004. Rejection and return compared in a small table (before or after settlement, message, does money move back). The story: EUR 1000.00 back on 2026-11-24, one day after the settlement date, reason AC04; the return settles like any payment between the banks (link to `settlement-methods`, where this return is the `INGA` example). It goes back along the chain, to the bank the payment came from; the payer hears from its own bank through a notice or a statement. `message: pacs.004.001.15`, `relatedElements: [TxInf/OrgnlEndToEndId, TxInf/RtrdIntrBkSttlmAmt, TxInf/IntrBkSttlmDt, TxInf/RtrRsnInf/Rsn/Cd]`, tool `flow` `pacs.004-return`.
- [ ] **Step 3: `cancel-a-payment`**, "The money was sent twice. Can we take it back?" The bank that sent the payment can ask, not take: camt.056 with a reason, here DUPL; the other bank answers with camt.029, yes or no (CNCL, RJCR), and ISO says the request must be answered. The **case**: one id, CASE-2026-0001, that ties question and answer together, and is optional. In the story the answer is yes; the money then goes back separately, for example with a pacs.004. Why the answer can be no (too late or irrevocable, in ISO's words). Close the module with a table: what happened, who acts, which message. `message: camt.056.001.12`, `relatedElements: [Case/Id, Undrlyg/TxInf/OrgnlEndToEndId, Undrlyg/TxInf/CxlRsnInf/Rsn/Cd]`, tool `flow` `camt.056-cancellation`.
- [ ] **Step 4: Quiz** `exceptions` ("When something goes wrong: quiz", `module: exceptions`), eight questions with a `lesson` each, options in mixed answer positions: what ACCP does not say; rejection or return for a given situation; who sends the return to whom; how the payer hears about it; whether a camt.056 moves money; what the camt.029 is for; what ties request and answer together; which message for a given event. No question that only asks for a memorised code.
- [ ] **Step 5: Links, sources, changelog.** The flows' `lesson`: `payment-status`, `payment-return`, `cancel-a-payment`; the terms' `lesson` likewise. Read modules 2, 3, 5 and 6 for a sentence this module now makes wrong or that should link here, and change only those. `docs/sources.md`: one line for the lessons and quiz with what rests on which source and what is the site's own gloss. Changelog: title "When something goes wrong", `messages: []`.
- [ ] **Step 6: Run** `npm run check:content`, `npm test`, `npm run lint`, `npm run format:check`, `npm run build`, `npm run check:ui`. All exit 0. A browser check that hard-codes what this changes is fixed and shown failing once. **Commit.**
