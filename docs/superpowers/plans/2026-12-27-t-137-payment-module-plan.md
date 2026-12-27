# T-137 Module 2, a payment that works: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Complete module 2: the customer's instruction (pain.001), the two kept lessons revised to fit the course, account reporting (camt.054, camt.053) and a quiz.

**Architecture:** Content only, in the course model of T-132. Two new lessons, two revised ones (and the Polish twin of one), one quiz, links from flows, glossary terms and the pacs.008 quiz moved to the lesson that now answers them.

**Tech Stack:** Markdown and YAML content checked by zod and `check-content`; Playwright checks. No new dependency.

**Spec:** [[2026-12-26-course-design]] (sections "The course", "Anti-goals", "Content model").

## Global Constraints

- Branch `feat/t-137-payment-module`. Stage specific files only, never `git add -A`. LF line endings. `content:` commits for teaching text, with the attribution trailer from the orchestrator.
- New text in English only (Polish is T-140), except that `src/content/lessons/pl/what-is-pacs008.md` stays a true twin of the revised English lesson.
- Public sources only, each in `docs/sources.md`; claim only what the source says. Own wording; an official ISO definition may be quoted, marked as ISO's. Base ISO 20022, nothing CBPR+. A SEPA or CHAPS rule is named as such. Synthetic data only.
- The reader starts from zero and has read modules 0 and 1 (`who-is-who`, `how-money-moves`, `why-iso-20022`, `message-families`) and nothing later: no term before it is explained; no lesson needs XML; element names and links into the workspace are labelled as optional detail.
- Each lesson opens with a question a beginner would ask, answers it in plain words, then names the message. 3 to 5 minutes of reading. Section habits as in `how-money-moves`, ending with "Check your understanding".
- The story: EUR 1000.00 from Example Debtor Ltd (bank TESTGB2LXXX) to Example Creditor GmbH (bank TESTDEFFXXX), as the samples `pain.001-basic`, `pacs.008-basic`, `camt.054-basic` and `camt.053-basic` tell it. Every fact about the story comes from those files.
- `lastReviewed` of new and revised lessons and the quiz: date "2026-12-27", by "Claude (AI-drafted, AI review in T-137; human review pending, T-144)".
- No empty table heading (it fails `check:a11y`). Never two builds at once.

## Calls

- **[call]** The settlement and cover sections leave `follow-the-flow`; one short paragraph says that the money is the subject of the next module and links it. The codes `INDA` to `COVE` are not named in module 2.
- **[call]** `follow-the-flow` keeps its slug and gets the story of its flow page, `pacs.008-agent-chain` serial (Sample Importer Ltd to Sample Supplier GmbH through TESTUS33XXX), instead of Ana and Ben, so that the lesson and the flow it opens tell one story.
- **[call]** The section on MT 103 in `what-is-pacs008` goes; module 6 covers it, and one sentence links there.
- **[call]** Balances: `camt.053-basic` opens at EUR 5000.00, while the tables of module 0 use a made-up EUR 200.00. The lesson says in one sentence that the earlier table was only an illustration.

## Review Focus

1. A reader who has not opened the workspace can follow all four lessons.
2. No sentence in module 2 relies on module 3, and no sentence in modules 3 to 6 relies on text removed here.
3. What pain.001 and camt.054 are not: a customer may instruct a bank in another way; a bank need not send either report; camt.054 can report items still pending, camt.053 booked entries only.
4. The two "same" references (`EndToEndId`, `UETR`) and the one that changes (`MsgId`) are stated only as far as the schema states them.
5. The Polish course: module 2 shows English lessons with the fallback notice next to one Polish lesson.

---

### Task 1: Module 2 content

**Files:**
- Create: `src/content/lessons/en/customer-instruction.md` (order 1), `src/content/lessons/en/account-reporting.md` (order 4), `src/content/quizzes/payment.yaml`, `src/content/changelog/2026-12-27-payment-module.yaml`
- Modify: `src/content/lessons/en/what-is-pacs008.md` (order 2), `src/content/lessons/pl/what-is-pacs008.md` (order 2), `src/content/lessons/en/follow-the-flow.md` (order 3), `src/content/flows/pain.001-to-camt.053.yaml`, `src/content/quizzes/pacs.008.yaml`, `src/content/glossary/*.yaml`, `docs/sources.md`
- Checks to adjust only where they hard-code what changes: `scripts/check-*.ts`

All lessons: `module: payment`.

- [ ] **Step 1: `customer-instruction`**, "How does a payer tell its bank to pay?" An instruction needs: which account to take the money from, how much, who gets it and at which bank, by when, and a reference. A table of these against the story (amount EUR 1000.00, requested date 2026-11-21, reference `E2E-0001`). Then the name: pain.001, ISO's `CustomerCreditTransferInitiation`, sent by the initiating party, which can be the debtor or someone acting for it. One message can hold many payments (one short example such as salaries, marked as ours). What it is not: a customer can instruct in another way, such as a banking app; it asks, it does not pay; the bank does not send the pain.001 on to the other bank but a message of its own (ISO: the debtor agent must use the FIToFICustomerCreditTransfer to execute it); no bank-to-bank message is needed when both accounts are at one bank. `message: pain.001.001.13`, `relatedElements: [GrpHdr/InitgPty, PmtInf/ReqdExctnDt, PmtInf/DbtrAcct, PmtInf/CdtTrfTxInf/Amt/InstdAmt, PmtInf/CdtTrfTxInf/PmtId/EndToEndId]`, tool `message` pain.001.001.13.
- [ ] **Step 2: `what-is-pacs008`**, revised: opens with the question what the payer's bank does with the instruction. Do not re-teach debtor, creditor and agent (a one-line reminder is enough) or how to read a name. Keep: what the message is for, who sends it to whom, what it carries (in plain words first; the element table stays as optional detail), one block per payment. The contrast with pain.001 in the story's terms: same payment, new message, the end-to-end reference carried over. Remove the MT 103 section (see Calls). Apply the same changes to the Polish twin, in the vocabulary it already uses.
- [ ] **Step 3: `follow-the-flow`**, revised: "What if the two banks do not deal with each other directly?" The serial chain of `pacs.008-agent-chain`: two pacs.008 messages, who is instructing and instructed agent in each, what is new in each message and what stays. A table with one row per reference (`MsgId`, `EndToEndId`, `UETR`) and one column per message, saying "new" or "the same". Settlement and cover removed (see Calls); `relatedElements` without `GrpHdr/SttlmInf/SttlmMtd`; sources no longer used are dropped from the front matter. Title and summary changed to fit. Keep tool `flow` `pacs.008-agent-chain` and the one link to it in the body.
- [ ] **Step 4: `account-reporting`**, "How does the payee find out that the money is there?" Two ways: a notice about one or more entries (camt.054) and a statement for a period with balances (camt.053). An **entry**, a **credit** and a **debit** in plain words, seen from the account owner. The story: the notice at 14:05 UTC on 2026-11-23 reports one credit of EUR 1000.00; the statement for 2026-11-23, made shortly after midnight, shows 5000.00 + 1000.00 = 6000.00. A table comparing the two messages (what it covers, balances yes or no, pending items yes or no). How the payee knows which payment it is: the reference `E2E-0001` set by the payer. The payer's bank can report to the payer in the same way. A bank sends what it has agreed with its customer. Close the module: the four messages of the story in order. `message: camt.053.001.14`, `relatedElements: [Stmt/Bal, Stmt/Ntry, Stmt/Ntry/CdtDbtInd, Stmt/Ntry/NtryDtls/TxDtls/Refs/EndToEndId]`, tool `flow` `pain.001-to-camt.053`.
- [ ] **Step 5: Quiz** `payment` ("A payment that works: quiz", `module: payment`), eight questions with a `lesson` each, options in mixed answer positions: what pain.001 does and does not do; who may send it; which message the payer's bank sends on; what pacs.008 names; how many pacs.008 messages for three banks; which reference stays and which changes; notice or statement for a given need; what the statement's closing balance follows from in the story. No question that only asks for a memorised name.
- [ ] **Step 6: Links.** Flow `pain.001-to-camt.053` → `lesson: account-reporting`. pacs.008 quiz, question `cover` → `lesson: settlement-methods`. Glossary `lesson`: `initiating-party` → `customer-instruction`; `booking-notification`, `booking-status` → `account-reporting`; check every term and question that points at a revised lesson and move the ones whose answer is no longer there. Read modules 3 to 6 for a sentence that relies on removed text ("previous module", "next module") and fix it.
- [ ] **Step 7: Sources and changelog.** `docs/sources.md`: update the rows of removed uses, add one line for the new lessons and quiz with what rests on which source and what is the site's own gloss. Changelog: title "A payment that works", `messages: []`.
- [ ] **Step 8: Run** `npm run check:content`, `npm test`, `npm run lint`, `npm run format:check`, `npm run build`, `npm run check:ui`. All exit 0. A browser check that hard-codes what this changes is fixed and shown failing once. **Commit.**
