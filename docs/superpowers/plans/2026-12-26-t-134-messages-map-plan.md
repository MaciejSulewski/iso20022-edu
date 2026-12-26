# T-134 Messages page: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The Messages page opens with a map of one payment, lists the messages by role under plain titles, and each message page says what the message is for and links its lessons and flows.

**Architecture:** Each message YAML gains `plainTitle`, `group`, `order` and `route`. The map and the list are both built from those fields, so a message cannot have a page and miss the map. Pure helpers in `src/lib/messages.ts`; static HTML and CSS, no island.

**Tech Stack:** Astro, TypeScript strict, zod, Tailwind v4, `node --test`, Playwright. No new dependency.

**Spec:** [[2026-12-26-course-design]] (sections "Screens: Messages", "Message page", "Content model: Message")

## Global Constraints

- Branch `feat/t-134-messages-map`. Stage specific files only, never `git add -A`. LF line endings. Conventional Commits with the attribution trailer from the orchestrator.
- Every UI string goes through `t()`, with the key in both `ui.en.json` and `ui.pl.json`. Use the copy in this plan word for word.
- Existing URLs keep working. The workspace, flow player and quiz are unchanged.
- WCAG AA, full keyboard use, no horizontal scroll at 375 px, no new client JS. Only existing colour tokens.
- Text that is English on a Polish page carries `lang="en"`; Polish text inside it carries `lang="pl"`.
- Every new check is shown failing once against a deliberate break, then restored. Browser checks read state with `settled()`/`verifying` from `scripts/ui-wait.ts`; expected values come from the YAML and front matter, never from the page.
- Implementers use `ponytail:ponytail` in `full` mode and `frontend-design:frontend-design` within the current tokens. They do not run `npm run verify`; the orchestrator does. Never two builds at once.

## Calls

- **[call]** `route` and `order` are added to the message YAML next to the `plainTitle` and `group` of the spec. The schema requires them, so a new message is on the map by construction.
- **[call]** The map shows the plain title and the short id (`pacs.008`); the list shows the full id. One title for both places, not a second set of map labels.
- **[call]** The lanes are named "Payer (debtor)", "Payer's bank (debtor agent)" and so on, not "Bank A" and "Bank B": module 0 teaches these words.
- **[call]** The map has two parts, the payment itself and "When something goes wrong", because the second part is not a sequence.
- **[call]** pacs.009 is not drawn until T-135 adds it.

## Review Focus

1. A payment that goes back (`pacs.004`, camt.029, pacs.002) is read by a screen reader: the direction is in text, not only in the arrow.
2. A 375 px phone in Polish, where titles are longer: no sideways scroll, nothing cut off.
3. A message with flows but no lesson (all but pacs.008 today): no empty "Lessons" heading.
4. A flow that shows a message only as one of its steps (`camt.029`): the message page still links that flow.
5. A page of a second sample (`pacs.008-intermediary`): it shows the same purpose and links, and the sample's own scenario.

---

### Task 1: Map, groups and message pages

**Files:**
- Create: `src/lib/messages.ts`, `src/lib/messages.test.ts` (add it to `test` in `package.json`), `src/content/changelog/2026-12-26-messages-map.yaml`
- Modify: `src/lib/content-schemas.ts` and its test, `scripts/check-content.test.ts` (fixture only), `src/content/messages/*.yaml` (8), `src/pages/[...lang]/messages/index.astro`, `src/pages/[...lang]/messages/[id]/[...sample].astro`, `src/i18n/ui.en.json`, `src/i18n/ui.pl.json`, `scripts/check-messages.ts`, `.claude/skills/add-message/SKILL.md` (section 2, message metadata), `docs/plan/Project Plan.md` (the `messages/<id>.yaml` comment)

**Interfaces, produced:**

```ts
// content-schemas.ts
export const MESSAGE_GROUPS = ["customer-to-bank", "between-banks", "bank-to-customer", "exceptions"] as const;
export const PARTIES = ["debtor", "debtorAgent", "creditorAgent", "creditor"] as const;
// MessageSchema gains, all required:
//   plainTitle: strictObject({ en, pl })  (both non-empty)
//   group: enum(MESSAGE_GROUPS)
//   order: int >= 1            position inside the group
//   route: strictObject({ from: enum(PARTIES), to: enum(PARTIES) }), from !== to

// messages.ts
export function byGroup<M extends { id: string; data: { group: MessageGroup; order: number } }>(
  messages: M[],
): { group: MessageGroup; messages: M[] }[]; // group order, then order, then id; empty groups left out
export const shortId = (id: string): string; // "pacs.008.001.14" -> "pacs.008"
export function usesOf<L extends { entry: { data: { message?: string; tool?: { kind: string; id: string } } } },
  F extends { data: { message: string; variants: { steps: { messageId?: string }[] }[] } }>(
  id: string, lessons: L[], flows: F[],
): { lessons: L[]; flows: F[] };
// a lesson uses the message when its `message` is the id or its tool is { kind: "message", id };
// a flow when its `message` or any step's `messageId` is the id
```

**Message data (word for word):**

| id | group | order | route | plainTitle.en | plainTitle.pl |
|---|---|---|---|---|---|
| pain.001.001.13 | customer-to-bank | 1 | debtor → debtorAgent | Customer asks its bank to pay | Klient zleca swojemu bankowi płatność |
| pacs.008.001.14 | between-banks | 1 | debtorAgent → creditorAgent | Customer credit transfer between banks | Przelew klienta między bankami |
| camt.054.001.14 | bank-to-customer | 1 | creditorAgent → creditor | Notice of entries on an account | Powiadomienie o zapisach na rachunku |
| camt.053.001.14 | bank-to-customer | 2 | creditorAgent → creditor | Account statement | Wyciąg z rachunku |
| pacs.002.001.16 | exceptions | 1 | creditorAgent → debtorAgent | Status of a payment | Status płatności |
| pacs.004.001.15 | exceptions | 2 | creditorAgent → debtorAgent | Return of a payment | Zwrot płatności |
| camt.056.001.12 | exceptions | 3 | debtorAgent → creditorAgent | Request to cancel a payment | Prośba o anulowanie płatności |
| camt.029.001.14 | exceptions | 4 | creditorAgent → debtorAgent | Answer to a cancellation request | Odpowiedź na prośbę o anulowanie |

**UI strings (word for word):**

| Key | en | pl |
|---|---|---|
| `messages.map.title` | One payment, message by message | Jedna płatność, komunikat po komunikacie |
| `messages.map.lead` | A map of one payment with two banks. A real payment can pass through more banks, and not every payment uses every message. Choose a message to explore it. | Mapa jednej płatności z udziałem dwóch banków. Prawdziwa płatność może przejść przez więcej banków i nie każda płatność używa wszystkich komunikatów. Wybierz komunikat, aby go obejrzeć. |
| `messages.party.debtor` | Payer (debtor) | Płatnik (dłużnik) |
| `messages.party.debtorAgent` | Payer's bank (debtor agent) | Bank płatnika (debtor agent) |
| `messages.party.creditorAgent` | Payee's bank (creditor agent) | Bank odbiorcy (creditor agent) |
| `messages.party.creditor` | Payee (creditor) | Odbiorca (wierzyciel) |
| `messages.route` | From {from} to {to} | Od: {from}. Do: {to} |
| `messages.group.customer-to-bank` | Customer to bank | Od klienta do banku |
| `messages.group.between-banks` | Between banks | Między bankami |
| `messages.group.bank-to-customer` | Bank to customer | Od banku do klienta |
| `messages.group.exceptions` | When something goes wrong | Gdy coś pójdzie nie tak |
| `messages.lessons` | Lessons | Lekcje |
| `messages.flows` | Flows | Przepływy |

- [ ] **Step 1: Failing unit tests.** `messages.test.ts`: `byGroup` puts `between-banks` after `customer-to-bank` whatever the input order, sorts by `order` inside a group, leaves out empty groups; `shortId`; `usesOf` finds a lesson by `message` and by a message tool but not by a flow tool with the same id, and a flow by a step's `messageId` only. `content-schemas.test.ts`: a message without `route`, with `route.from === route.to`, or without `plainTitle.pl` fails. Run `npm test`, see them fail.
- [ ] **Step 2: Schema, helpers, YAML, UI strings.** `npm test` and `npm run check:content` pass. Do not touch `purpose`, `sources` or `lastReviewed`.
- [ ] **Step 3: Messages page.** Order: h1, lead, `<section>` with h2 `messages.map.title` and its lead, then one `<section>` per group of the list with an h2.
  - Map: `data-messages-map` on its root. From `md` up, a grid with four equal lanes headed by the party names and one row per message, whose arrow runs from the centre of the `from` lane to the centre of the `to` lane, with an arrowhead at the `to` end. Below `md`, a vertical list in the same order with the route as visible text. Each message is an `<li data-map-message={id}>` in a `<ul>`, holding one link (plain title and short id) and the `messages.route` text, which is `sr-only` from `md` up. Lane heads and arrows are `aria-hidden` (the route text says the same) and the lane heads are hidden below `md`. The first three groups form one `<ul>`; `exceptions` is a second `<ul>` under an h3 `messages.group.exceptions`.
  - The map may use `max-w-5xl`; the text and the list keep `max-w-2xl`.
  - List: keeps `data-message={id}`; each item has an h3 with a link of the plain title, then the ISO name and the full id in `font-mono`, the purpose, and the MT line. One `data-messages-list` around all groups.
  - Polish page: titles and headings are Polish; only the ISO name and the purpose carry `lang="en"`. The fallback notice stays.
- [ ] **Step 4: Message page.** Under the h1 and the id: the plain title (`text-lg`), the purpose, then `messages.lessons` and `messages.flows` lines with links (`data-message-lessons`, `data-message-flows`), each shown only when it has links. Then the scenario and the rest as today. Lesson links use `resolveLessons(..., locale)`; an English title on a Polish page has `lang="en"`. The purpose has `lang="en"` on a Polish page; add it to the scenario too. Keep the block compact, so the workspace stays near the first screen.
- [ ] **Step 5: `scripts/check-messages.ts`.** Expected order is group order, then `order`. Update checks 1 and 2 (link hrefs in the new order, English and Polish titles from the YAML, `lang="en"` on the purpose). Add: every message with a sample is on the map exactly once with the right href, in both languages; each map item's route text matches the YAML route and the UI strings; at 1280 px the arrow of `pain.001` ends to the right of its start lane and the one of `pacs.004` points left (compare the item's box with the lane head boxes, and the arrowhead side by a `data-dir="left|right"` attribute); at 375 px, in both languages, `document.documentElement.scrollWidth <= 375` and every route text is visible; the pacs.002 page shows its plain title and purpose and links exactly the flows that use it, with no lessons line; the `pacs.008` page links exactly its lessons in course order; the `camt.029` page links `camt.056-cancellation`; the `pacs.008-intermediary` page shows the same purpose.
- [ ] **Step 6: Show each new check failing once** (for example drop one message from the map, swap a route, force a 400 px min-width, remove the flows line), then restore.
- [ ] **Step 7: Changelog and docs.** Changelog entry, id `2026-12-26-messages-map`, title "A map of one payment", summary "The Messages page now shows where each message fits in one payment and lists the messages by role, with plain titles. Each message page says what the message is for and links the lessons and flows that use it.", `messages: []`. In the `add-message` skill, name the four new YAML fields and say the map and the list need nothing else.
- [ ] **Step 8: Gates.** `npm test`, `npm run lint`, `npm run format:check`, `npm run build`, `npm run check:size`, then `node scripts/check-messages.ts`, `node scripts/check-changelog.ts`, `node scripts/check-i18n.ts`, `node scripts/check-workspace.ts`, `node scripts/check-samples.ts`, `node scripts/check-palette.ts`. Nothing else.
- [ ] **Step 9: Commit** in small commits (`feat:`, `content:`, `docs:`).
