# Course for beginners: design

Status: waiting for the owner's approval. Design calls made without the owner are marked **[call]**. Process: [[ADR-011 Process per task]].

## Why

The owner's words, translated: the current form "does not help a beginner learn ISO 20022". The home page opens with pacs.008 and no introduction, the other messages hide behind a link at the bottom, and nothing explains why the messages exist.

What the site does today:

- The six Start-here steps are one pacs.008 path: lesson, XML, tree, flow, MT mapping, quiz. XML comes second.
- No lesson says what ISO 20022 is, why it exists or what pain, pacs and camt mean as families.
- Seven of the eight messages have no lesson. `/messages/` sorts them by id, so camt.029 comes first.
- A message page shows its sample's scenario but not the message's purpose, and links to no lesson or flow.
- The header has no navigation. Flows are linked from the footer.

The cause is [[ADR-004 Scope pacs.008]]: the path was built for one message and was not changed when Stage 2 added seven.

## Who it is for

Decided by the owner: **someone starting from zero**, who knows neither ISO 20022 nor how banks pay each other. A reader who knows payments can skip a module. This replaces the reader in [[Project Plan]] ("knows payments but not MX messages").

## Goals

1. The first screen says what ISO 20022 is and what to do first, with no message id in the opening sentences.
2. One course in modules, where every lesson leads to the next.
3. Every message is introduced by the problem it solves.
4. A module on settlement: nostro, vostro and loro accounts, the four settlement methods, bank-to-bank payments and pacs.009.
5. A map of one payment from which every message can be reached.

**Success:** after modules 0 to 4 a beginner can say what ISO 20022 is, name the message for each moment of a payment, and say on whose books a payment settles under `INDA` and `INGA`. They have not needed to read XML.

## Non-goals

- No accounts, no server, no analytics, no certificate.
- No new interactive tool. The workspace, flow player and quiz stay as they are, apart from the links and fields named here.
- No CBPR+ rules ([[ADR-002 Base ISO]]) and no other new message than pacs.009.
- No visual redesign: same tokens, type and components.

## Anti-goals

It fails, even if all of it works, when:

- a lesson in modules 0 to 4 needs XML to be understood;
- a term is used before the course has explained it;
- the home page is a catalogue of tools again, not a path.

## Approaches

- **A. Course in modules (picked by the owner), plus the map from B.** The reader always knows what comes next. Costs the most new text and a new lesson model.
- **B. Payment map as the home page.** Shows at once why each message exists, but gives no order, has no natural place for nostro accounts or cover payments, and is tight on a phone. Its map is kept, on the Messages page.
- **C. Extra lessons in front of the six steps.** Fastest, but pacs.008 stays the core, so the problem stays.

## The course

19 lessons in 7 modules. "Kept" lessons keep their slug and are edited to fit; the others are new.

| Module | Lessons (slug) |
|---|---|
| 0 How money moves | `who-is-who` (payer, payee, their banks; debtor, creditor, agent); `how-money-moves` (account balances as entries in a bank's books; same bank, two banks, a bank in between) |
| 1 Why ISO 20022 | `why-iso-20022` (what the standard is, the problem it solves, MT and MX); `message-families` (pain, pacs, camt; how to read a name such as pacs.008.001.14; links the map) |
| 2 A payment that works | `customer-instruction` (pain.001); `what-is-pacs008` (kept); `follow-the-flow` (kept: several banks and references; settlement moves to module 3); `account-reporting` (camt.054, camt.053) |
| 3 How banks settle | `message-is-not-money`; `nostro-vostro-loro`; `settlement-methods`; `bank-to-bank-payments` (pacs.009); `cover-payments` (`COVE`, pacs.008 with pacs.009) |
| 4 When something goes wrong | `payment-status` (pacs.002); `payment-return` (pacs.004); `cancel-a-payment` (camt.056, camt.029) |
| 5 Reading a message | `read-the-xml` (kept); `explore-the-tree` (kept) |
| 6 Coming from MT | `from-mt103` (kept); marked optional |

- Each lesson opens with a question a beginner would ask ("The money was sent twice. What now?"), answers it in plain words, then names the message. About 3 to 5 minutes of reading. **[call]**
- One story runs through the course: the payment the samples already tell (EUR 1000.00 from Example Debtor Ltd to Example Creditor GmbH), with the banks TESTGB2LXXX and TESTDEFFXXX.
- Links from modules 0 to 4 into the workspace are labelled as optional detail. **[call]**
- `check-yourself` is removed: it repeats the pacs.008 quiz question by question. Its URL stops working. **[call]**

### Module 3 in detail

The order matters: `INDA` and `INGA` make no sense before nostro and vostro.

1. **`message-is-not-money`**: an instruction and the settlement of it are two things.
2. **`nostro-vostro-loro`**: nostro is "our account with you", vostro is "your account with us", loro is "a third bank's account with you". One account is nostro to one bank and vostro to the other. A small before-and-after balance table shows the booking.
3. **`settlement-methods`**: one worked example per code, each with whose books move:

   | Code | ISO definition (short) | Example |
   |---|---|---|
   | `INDA` | settled by the instructed agent | The receiver debits the sender's account in its own books: the sender's nostro. This is the `pacs.008-basic` sample. |
   | `INGA` | settled by the instructing agent | The sender credits the receiver's account in its own books: the receiver's nostro. |
   | `CLRG` | settled through a clearing system | Both banks settle in a clearing system. |
   | `COVE` | settled through a cover payment | Covered in lesson 5. |

4. **`bank-to-bank-payments`**: pacs.009, where debtor and creditor are themselves financial institutions, for example a bank moving its own funds.
5. **`cover-payments`**: the pacs.008 tells the creditor agent about the payment, the pacs.009 moves the money.

The table wording is a draft; the lesson follows the official definitions and passes `content-reviewer`. The account terms are not ISO 20022 message terms, so they need a public source in [[sources]] before the lesson is written.

## Screens

**Home** (`/`) is the course.

```text
ISO 20022 Edu        Course  Messages  Flows  Glossary   Search  Polski  Dark
-----------------------------------------------------------------------------
Learn ISO 20022 from zero
Banks tell each other about payments in messages. ISO 20022 is the shared
language for those messages. This course explains it one payment at a time.

[ Start the first lesson ]        (later: Continue: Nostro, vostro and loro)
3 of 19 lessons done  ====--------------

0  How money moves                                              2 of 2
   Who takes part in a payment, and what does a bank really move?
   [x] Who takes part in a payment
   [x] How money gets from one bank to another
1  Why ISO 20022                                                1 of 2
   ...
```

- Every module shows its number, title, question, lessons and, when it has one, its quiz. Module 0 says "Know how payments work? Start at module 1."
- The button goes to the first lesson not yet done.

**Lesson page:** "Module 3, lesson 2 of 5" on top. At the end: the tool link, sources, then "Done, next lesson". That link marks the lesson done in `localStorage` and goes on; without JavaScript it is a plain link. The last lesson of a module leads to the module's quiz, and the quiz to the next module. A "Previous lesson" link stays.

**Header:** Course, Messages, Flows, Glossary, with `aria-current` on the active section. On a narrow screen the links sit in a second row, with no hamburger menu. **[call]**

**Messages** (`/messages/`): the map, then the list grouped by role.

```text
             pain.001              pacs.008               camt.054
 Customer  ------------>  Bank A  ------------>  Bank B  ------------>  Customer
 (debtor)                    |                      |    camt.053       (creditor)
                             |  pacs.009 (banks' own money, cover)  -->
                             |  <--  pacs.002 status
                             |  <--  pacs.004 return
                             |  camt.056 cancel?  -->
                             |  <--  camt.029 answer
```

- The map is static HTML and CSS, no island. Each message is a link with its id and a plain label. On a phone it becomes a vertical list of steps in the same order.
- List groups, in order: customer to bank; between banks; bank to customer; when something goes wrong. Titles lead with plain words ("Customer credit transfer between banks"), then the ISO name and id.

**Message page:** the plain title and purpose go above the scenario, followed by links to the lessons and flows that use the message. The heading keeps the ISO name. The workspace is unchanged.

## Content model

- **Modules:** `STEPS` in `content-schemas.ts` becomes `MODULES`, an ordered list of ids: `money`, `why`, `payment`, `settlement`, `exceptions`, `reading`, `mt`. Titles and questions are UI strings (`course.<id>.title`, `course.<id>.question`), so `t.test.ts` already forces a Polish version. A module without lessons is not shown.
- **Lesson front matter:** `step` is replaced by `module`; `order` is the position inside the module; `message` becomes optional and `relatedElements` needs it; `tool` is an optional `{ kind: flow | mapping | quiz | message, id }`, which replaces the matching in `lesson-tools.ts`.
- **Quiz:** gains `module`, at most one quiz per module, 4 to 8 questions. `message` becomes optional; a question with `elements` needs it. `quiz/pacs.008` keeps its URL and belongs to `reading`. `lesson` goes away: the way back is the module on the home page.
- **Glossary:** `message` and `elements` become optional together, for terms outside any schema. New terms: nostro account, vostro account, loro account, settlement, clearing system, cover payment, correspondent bank, MT, MX, message family.
- **Message:** gains `plainTitle` (`{ en, pl }`) and `group`.
- **Lesson numbers** ("lesson 4") disappear from text and UI strings, replaced by linked titles. Today they appear in three lessons, the quiz and the "Read lesson {n}" strings.
- **Progress:** a new key, `progress.course`, holding lesson slugs. Old progress is not carried over. **[call]**
- **`check-content`** checks: orders inside a module run 1..n; `tool` and quiz `module` exist; a lesson's `relatedElements` resolve; a Polish lesson matches its twin in `module`, `order`, `message`, `tool` and `relatedElements`. It no longer requires one lesson per step.
- **`/lessons/`** stays as a plain list grouped by module, so old links work.

## pacs.009

Version pacs.009.001.13. The XSD is in `schemas/` and the definition is in the local eRepository, so the owner has nothing to download. Built with the `add-message` skill, plus three samples:

- `pacs.009-basic`: a bank moves its own funds to another bank.
- `pacs.008-cover`: a pacs.008 with `COVE`.
- `pacs.009-cover`: the matching cover payment, using `UndrlygCstmrCdtTrf`.

The cover variant of `pacs.008-agent-chain` then links the two cover samples and drops its "This site has no cover sample" notice.

## Constraints

- All content rules in `CLAUDE.md`: public sources, own wording, official definition beside it, synthetic data.
- Existing URLs keep working, except `/lessons/check-yourself/`.
- WCAG AA, full keyboard use, about 100 KB of JS per page ([[ADR-010 UX direction]]).
- English first ([[ADR-003 English first]]). UI strings and module titles are in both languages from the start; lessons fall back to English with the notice until the translation task.

## Order of work

One PR per task. Ids are taken when the ledger is updated, after approval.

1. **Course skeleton:** content model, home page, header, lesson navigation, progress, checks. The five kept lessons move into their modules. A new ADR records the course and supersedes the parts of ADR-004 and ADR-016 it changes.
2. **Modules 0 and 1**, with quizzes. Merged right after task 1, because until then the course starts with pacs.008.
3. **Messages page:** map, groups, purpose and links on message pages.
4. **pacs.009** and the cover samples.
5. **Module 3**, with its quiz and glossary terms.
6. **Module 2**, with its quiz.
7. **Module 4**, with its quiz.
8. **Modules 5 and 6:** revise the kept lessons for a reader who arrives through the course.
9. **Polish lessons and quizzes.**

Tasks 2 and 4 to 9 add teaching text, so each gets a `#me` review task. The owner's review matters most for module 3.

## Testing

- Each new `check-content` rule is shown failing once.
- `check-lessons.ts` is rewritten to read the course from the front matter instead of a fixed list of six.
- Browser checks: the Start button moves on after a lesson is done; "Done, next lesson" saves progress; the header marks the active section; every message with a page is on the map; the map has no horizontal scroll at 375 px.
- `npm run verify` passes on every branch head.

## Left to the builder

Exact lesson wording and titles, map styling within the current tokens, quiz questions, component names, and which public sources to cite.
