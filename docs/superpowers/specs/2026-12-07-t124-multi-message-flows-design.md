# T-124 Multi-message flows: design

Status: approved by the project rules (design calls without a live round, marked **[call]**). Process: [[ADR-011 Process per task]]. Builds on [[ADR-017 Flows as YAML content]].

## Why

A flow today is one message type: `FlowSchema` has one `message` and one `sample`, and every step's `elements` resolve in that one schema. Stage 2 added pacs.002, pacs.004, camt.056, camt.029, pain.001, camt.053 and camt.054, each with a synthetic sample that points at pacs.008-basic. Nothing shows how they connect. T-124 adds four flows that step through those messages.

## Goals

- Four flow pages, each stepping through every message of its story and linking the workspace sample of each message.
- `check-content` resolves every step's message, sample and element paths against that step's own schema.
- Existing pacs.008 flow keeps working unchanged (same YAML, same URL).

## Non-goals

- No new sample, no new message, no change to the pacs.008 flow text.
- No `/flows/` index page and no new Start-here step (see Calls; deferred minor).
- No Polish flow text: flows stay English-only with the existing fallback notice.

## Approaches

1. **Per-step message (chosen).** Optional `messageId` and a string `sample` on a step; flow-level `message` is the lead message. Small change: schema, check, page, player.
2. One flow file per message with cross links. Rejects the goal: a story across messages is one page.
3. A new "story" collection. A second player and second schema for what is the same shape. Rejected as more code for no gain.

## Design

**Schema (`FlowSchema`)**

- `FlowStep.messageId?: string`: the full message id the step's `message` label and `elements` belong to. Default: the flow's `message`.
- `FlowStep.sample`: `true | string`. `true` keeps its meaning (the flow-level `sample`, exactly one such step). A string is a sample id; it must be a sample of the step's message.
- Variant `id` is a kebab-case string instead of `serial | cover`. **[call]** The new flows use one variant, id `story`, title `The flow`.
- Flow-level `message` stays and is the lead message (the one the flow is about), so `toolPath` keeps matching on `message` and `lesson` and stays unique.

**`check-content`** per step: `schemaFor(messageId ?? fl.message)`; `elements` resolve in that schema; a step with `messageId` must have a string `sample` that is a sample of that message; `sample: true` rules stay as they are; the flow's `message` must be the `messageId` (or default) of at least one step; settlement codes stay checked against the flow's lead schema when `settlement` is set.

**Page and player**

- The page passes `messagesBase` (`${pages}messages/`), the lead `message` and a map `sampleHrefs: sampleId → href` for the samples any step names (same rule as today: the lowest-order sample of a message is at `/messages/<id>/`, the others under their id).
- `FlowPlayer` links elements to `${messagesBase}${step.messageId ?? message}/#path` and the sample link from `sampleHrefs` (string) or the flow's `sampleHref` (`true`). One variant: no variant tab list. **[call]**
- Browser check (`scripts/check-flow.ts`) gains one case per new flow: step count, from/to, message label, sample link target.

**The four flows** (all synthetic, participants debtor, debtor agent, creditor agent, creditor as needed; sources: the ISO schemas already recorded in [[sources]] and the sample scenarios)

| id | lead message | steps (message, sample) |
|---|---|---|
| `pacs.002-status` | pacs.002.001.16 | pacs.008 (`pacs.008-basic`), then pacs.002 (`pacs.002-basic`) |
| `pacs.004-return` | pacs.004.001.15 | pacs.008 (`pacs.008-basic`), then pacs.004 (`pacs.004-basic`) |
| `camt.056-cancellation` | camt.056.001.12 | pacs.008, camt.056 (`camt.056-basic`), camt.029 (`camt.029-basic`) |
| `pain.001-to-camt.053` | pain.001.001.13 | pain.001, pacs.008, camt.054, camt.053 (their `-basic` samples) |

**[call]** `pacs.002-status` instead of "reject": the only pacs.002 sample is an acceptance (ACCP). The text says a rejection is the same message with status RJCT, as far as the schema's own rules say so, and no further.
**[call]** The new flows use `lesson: follow-the-flow`. They are linked from nowhere but their URL, the Ctrl+K palette and Pagefind. A `/flows/` index is a deferred minor.
**[call]** camt.053 and camt.054 both go to the creditor in the last flow, as alternatives: camt.054 after the credit, camt.053 as the day's statement.

## Constraints

Content rules in `CLAUDE.md`: own wording (the content reviewer rejects near copies of ISO definitions, as in earlier sessions), no code meaning claimed without a read source (OPBD, CLBD, BOOK, PMNT, RCDT, ESCT, DUPL, CNCL stay unexplained), synthetic data, `lastReviewed.by: unreviewed (AI-drafted, pending T-125)`. YAML dates in quotes.
