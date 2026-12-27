import { test } from "node:test";
import assert from "node:assert/strict";
import { byGroup, shortId, usesOf } from "./messages.ts";
import type { MessageGroup } from "./content-schemas.ts";

const msg = (id: string, group: MessageGroup, order: number) => ({
  id,
  data: { group, order },
});
const ids = (groups: ReturnType<typeof byGroup<ReturnType<typeof msg>>>) =>
  groups.map((g) => [g.group, g.messages.map((m) => m.id)]);

test("byGroup: group order, then order inside a group, no empty groups", () => {
  const input = [
    msg("a", "exceptions", 1),
    msg("b", "between-banks", 1),
    msg("c", "customer-to-bank", 2),
    msg("d", "customer-to-bank", 1),
  ];
  assert.deepEqual(ids(byGroup(input)), [
    ["customer-to-bank", ["d", "c"]],
    ["between-banks", ["b"]],
    ["exceptions", ["a"]],
  ]);
});

test("shortId keeps the family and the message number", () =>
  assert.equal(shortId("pacs.008.001.14"), "pacs.008"));

test("usesOf: lessons by message, alsoMessages or message tool, flows also by a step", () => {
  const id = "pacs.008.001.14";
  type Tool = { kind: string; id: string };
  const lesson = (
    message?: string,
    tool?: Tool,
    alsoMessages: string[] = [],
  ) => ({ entry: { data: { message, tool, alsoMessages } } });
  const lessons = [
    lesson(id),
    lesson(undefined, { kind: "message", id }),
    lesson(undefined, { kind: "flow", id }),
    lesson("camt.053.001.14"),
    lesson("camt.053.001.14", undefined, [id]),
  ];
  const flow = (message: string, messageId?: string) => ({
    data: { message, variants: [{ steps: [{}, { messageId }] }] },
  });
  const flows = [flow(id), flow("other", id), flow("other", "another")];
  const used = usesOf(id, lessons, flows);
  assert.deepEqual(used.lessons, [lessons[0], lessons[1], lessons[4]]);
  assert.deepEqual(used.flows, flows.slice(0, 2));
});
