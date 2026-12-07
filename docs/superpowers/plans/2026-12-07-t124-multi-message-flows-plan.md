# T-124 Multi-message flows: plan

Spec: [[2026-12-07-t124-multi-message-flows-design]]. Branch `feat/t-124-multi-message-flows`.

## Global constraints

- Read the spec first; follow its **[call]** decisions.
- Never hand-edit `src/data/schema/*.json`. Stage specific files only, no `git add -A`. LF line endings.
- Every new check is shown failing once against a deliberate break, then restored.
- Existing flow `pacs.008-agent-chain` and its tests (`flow.test.ts`, `check-flow.ts` cases) must keep passing unchanged except where the spec changes them (variant id type).
- Run `npm run build` after any content edit before reporting done (a fix round once broke it through unquoted dates).
- Commit trailer: the one in the session's attribution reminder.
- Use `ponytail:ponytail` in full mode.

## Task 1: Schema, check, page, player

Files: `src/lib/content-schemas.ts` (+ test), `scripts/check-content.ts` (+ its test), `src/pages/[...lang]/flows/[id].astro`, `src/components/FlowPlayer.tsx`.

Do what the spec's Schema, `check-content` and Page and player sections say. Unit tests: schema accepts `messageId`, string `sample`, kebab-case variant id and rejects a non-kebab id; `check-content` fails for a step whose element does not resolve in its own message, for a step with `messageId` and no string `sample`, for a string `sample` of another message, and for a flow whose lead message no step uses. Done when: `npm test`, `npm run lint`, `npm run build` pass and the existing flow page is unchanged in output.

## Task 2: The four flows and the browser check

Files: `src/content/flows/{pacs.002-status,pacs.004-return,camt.056-cancellation,pain.001-to-camt.053}.yaml`, `scripts/check-flow.ts`, `src/content/changelog/` (one entry), `docs/sources.md` (notes line).

Write the flows from the spec's table. Read each message's sample YAML and overlay first and say only what they and the schema support. Own words; example of the register: "The creditor agent answers the debtor agent: the payment passed its checks." Not: a restatement of an ISO definition. Each step has `from`, `to`, `title`, `text`, `message` (label such as `pacs.008`), `messageId`, `sample` (id) and a few `elements` (3 to 6, real paths of that message). Steps without a message (a customer instruction outside the site) are allowed only where no sample exists; the pain.001 flow has a sample for its first step. Extend `check-flow.ts` with one case per new flow. Done when: `npm run verify` passes, `check:content` lists 5 flows, and each flow page's sample links resolve.
