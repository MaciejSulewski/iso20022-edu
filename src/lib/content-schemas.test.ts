import { test } from "node:test";
import assert from "node:assert/strict";
import {
  AnnotationSchema,
  ChangelogSchema,
  FlowSchema,
  GlossarySchema,
  LessonSchema,
  MessageSchema,
  QuizSchema,
  SampleSchema,
} from "./content-schemas.ts";

const message = {
  id: "pacs.008.001.14",
  family: "pacs",
  name: "X",
  purpose: "y",
  plainTitle: { en: "a", pl: "b" },
  group: "between-banks",
  order: 1,
  route: { from: "debtorAgent", to: "creditorAgent" },
  sources: [
    { title: "t", url: "https://example.org/a", retrieved: "2026-11-21" },
  ],
  lastReviewed: { date: "2026-11-21", by: "me" },
};

test("valid message passes", () =>
  assert.ok(MessageSchema.safeParse(message).success));

test("missing lastReviewed fails", () => {
  const bad = { ...message, lastReviewed: undefined };
  assert.ok(!MessageSchema.safeParse(bad).success);
});

test("a message needs a route between two parties and both plain titles", () => {
  for (const bad of [
    { ...message, route: undefined },
    { ...message, route: { from: "debtor", to: "debtor" } },
    { ...message, plainTitle: { en: "a" } },
  ])
    assert.ok(!MessageSchema.safeParse(bad).success);
});

test("bad source URL fails", () => {
  const bad = {
    ...message,
    sources: [{ ...message.sources[0], url: "not a url" }],
  };
  assert.ok(!MessageSchema.safeParse(bad).success);
});

test("annotation with empty byPath passes, localized text needs en", () => {
  assert.ok(AnnotationSchema.safeParse({ message: "m", byPath: {} }).success);
  const bad = { message: "m", byPath: { "A/B": { explanation: { pl: "x" } } } };
  assert.ok(!AnnotationSchema.safeParse(bad).success);
});

const sample = {
  id: "s",
  message: "m",
  file: "s.xml",
  title: "t",
  scenario: "x",
  order: 1,
};

test("sample needs an integer order", () => {
  assert.ok(SampleSchema.safeParse(sample).success);
  assert.ok(!SampleSchema.safeParse({ ...sample, order: undefined }).success);
  assert.ok(!SampleSchema.safeParse({ ...sample, order: 1.5 }).success);
});

const lesson = {
  title: "What is pacs.008?",
  summary: "One sentence.",
  module: "money",
  order: 1,
  message: "pacs.008.001.14",
  relatedElements: ["GrpHdr/MsgId"],
  sources: [
    { title: "t", url: "https://example.org/a", retrieved: "2026-11-22" },
  ],
  lastReviewed: { date: "2026-11-22", by: "unreviewed" },
};

test("valid lesson passes, relatedElements defaults to empty", () => {
  assert.ok(LessonSchema.safeParse(lesson).success);
  const r = LessonSchema.safeParse({ ...lesson, relatedElements: undefined });
  assert.deepEqual(r.data?.relatedElements, []);
});

test("lesson without sources, with an unknown module, an http url or an extra key fails", () => {
  const bad = (o: object) =>
    !LessonSchema.safeParse({ ...lesson, ...o }).success;
  assert.ok(bad({ sources: [] }));
  assert.ok(bad({ sources: undefined }));
  assert.ok(bad({ module: "video" }));
  assert.ok(bad({ order: 0 }));
  assert.ok(bad({ tool: { kind: "quiz", id: "q" } }));
  assert.ok(bad({ message: "" }));
  assert.ok(
    bad({ sources: [{ ...lesson.sources[0], url: "http://example.org/a" }] }),
  );
  assert.ok(bad({ extra: 1 }));
});

test("relatedElements without a message fails", () => {
  const r = LessonSchema.safeParse({ ...lesson, message: undefined });
  assert.match(r.error!.message, /relatedElements needs a message/);
});

test("alsoMessages defaults to empty, takes ids and needs a message", () => {
  assert.deepEqual(LessonSchema.safeParse(lesson).data?.alsoMessages, []);
  const alsoMessages = ["camt.029.001.14"];
  assert.ok(LessonSchema.safeParse({ ...lesson, alsoMessages }).success);
  const r = LessonSchema.safeParse({
    ...lesson,
    message: undefined,
    relatedElements: [],
    alsoMessages,
  });
  assert.match(r.error!.message, /alsoMessages needs a message/);
});

test("a lesson with no message and no elements passes", () => {
  const bare = { ...lesson, message: undefined, relatedElements: [] };
  assert.ok(LessonSchema.safeParse(bare).success);
});

const step = (from: string, to: string) => ({
  from,
  to,
  title: "t",
  text: "x",
});
const flow = () => ({
  id: "f",
  message: "m",
  title: "t",
  summary: "s",
  lesson: "l",
  sample: "s",
  sources: [
    { title: "t", url: "https://example.org/a", retrieved: "2026-11-22" },
  ],
  lastReviewed: { date: "2026-11-22", by: "me" },
  participants: [
    { id: "a", role: "A", who: "x" },
    { id: "b", role: "B", who: "y" },
  ],
  variants: [
    {
      id: "serial",
      title: "t",
      intro: "i",
      steps: [step("a", "b"), step("b", "a")],
    },
  ],
});

test("good flow passes and elements default to empty", () => {
  const r = FlowSchema.safeParse(flow());
  assert.ok(r.success);
  assert.deepEqual(r.data.variants[0]!.steps[0]!.elements, []);
});

test("flow without variants fails", () => {
  assert.ok(!FlowSchema.safeParse({ ...flow(), variants: undefined }).success);
});

test("flow with a non-kebab variant id fails", () => {
  const f = flow();
  f.variants[0]!.id = "Not Kebab";
  assert.ok(!FlowSchema.safeParse(f).success);
});

test("flow with a non-https source fails", () => {
  const f = flow();
  f.sources[0]!.url = "http://example.org/a";
  assert.ok(!FlowSchema.safeParse(f).success);
});

test("flow with an extra key fails", () => {
  assert.ok(!FlowSchema.safeParse({ ...flow(), extra: 1 }).success);
});

test("flow needs two participants and a variant with two steps", () => {
  const one = flow();
  one.participants.pop();
  assert.ok(!FlowSchema.safeParse(one).success);
  const short = flow();
  short.variants[0]!.steps.pop();
  assert.ok(!FlowSchema.safeParse(short).success);
});

test("flow sample is optional and a step may flag sample: true only", () => {
  const f = flow();
  assert.ok(FlowSchema.safeParse({ ...f, sample: undefined }).success);
  const ok = flow();
  Object.assign(ok.variants[0]!.steps[0]!, { sample: true });
  assert.ok(FlowSchema.safeParse(ok).success);
  const bad = flow();
  Object.assign(bad.variants[0]!.steps[0]!, { sample: false });
  assert.ok(!FlowSchema.safeParse(bad).success);
});

const term = () => ({
  id: "debtor",
  term: "Debtor",
  plain: "The payer.",
  message: "pacs.008.001.14",
  elements: ["CdtTrfTxInf/Dbtr"],
  lastReviewed: { date: "2026-11-23", by: "me" },
});

test("good glossary term passes and related defaults to empty", () => {
  const r = GlossarySchema.safeParse(term());
  assert.ok(r.success);
  assert.deepEqual(r.data.related, []);
  assert.equal(r.data.lesson, undefined);
});

test("glossary term with an extra key fails", () => {
  assert.ok(!GlossarySchema.safeParse({ ...term(), extra: 1 }).success);
});

test("glossary term needs at least one element", () => {
  assert.ok(!GlossarySchema.safeParse({ ...term(), elements: [] }).success);
});

const source = {
  title: "A report",
  url: "https://example.org/r",
  retrieved: "2026-12-26",
};
const sourced = () => ({
  ...term(),
  message: undefined,
  elements: undefined,
  sources: [source],
});

test("glossary term without a message passes with sources", () => {
  const r = GlossarySchema.safeParse(sourced());
  assert.ok(r.success);
  assert.deepEqual(r.data.elements, []);
});

test("glossary term needs a message with elements, or sources, not both", () => {
  const { message, elements } = term();
  for (const bad of [
    { ...term(), elements: undefined },
    { ...term(), message: undefined },
    { ...sourced(), sources: undefined },
    { ...term(), sources: [source] },
    { ...sourced(), message },
    { ...sourced(), elements },
  ]) {
    const r = GlossarySchema.safeParse(bad);
    assert.ok(!r.success, JSON.stringify(bad));
    assert.match(
      r.error.message,
      /a term needs a message with elements, or sources/,
    );
  }
  assert.ok(!GlossarySchema.safeParse({ ...sourced(), sources: [] }).success);
});

const quiz = () => ({
  id: "pacs.008",
  message: "pacs.008.001.14",
  title: "T",
  summary: "S",
  module: "reading",
  lastReviewed: { date: "2026-11-23", by: "me" },
  questions: [1, 2, 3, 4].map((n) => ({
    id: `q${n}`,
    prompt: "P",
    options: ["a", "b", "c"],
    answer: 1,
    explanation: "E",
  })),
});

test("a quiz has 4 to 8 questions", () => {
  const q = quiz();
  const sized = (n: number) =>
    QuizSchema.safeParse({ ...q, questions: Array(n).fill(q.questions[0]) })
      .success;
  assert.deepEqual([3, 4, 8, 9].map(sized), [false, true, true, false]);
});

test("good quiz passes and elements default to empty", () => {
  const r = QuizSchema.safeParse(quiz());
  assert.ok(r.success);
  assert.deepEqual(r.data.questions[0]!.elements, []);
});

test("a quiz question with elements needs the quiz's message", () => {
  const q = { ...quiz(), message: undefined };
  assert.ok(QuizSchema.safeParse(q).success);
  Object.assign(q.questions[0]!, { elements: ["GrpHdr"] });
  assert.match(
    QuizSchema.safeParse(q).error!.message,
    /elements need a message/,
  );
});

test("quiz with an extra key fails", () => {
  assert.ok(!QuizSchema.safeParse({ ...quiz(), extra: 1 }).success);
});

test("quiz question with two options fails", () => {
  const q = quiz();
  q.questions[0]!.options = ["a", "b"];
  assert.ok(!QuizSchema.safeParse(q).success);
});

test("quiz question with an empty explanation fails", () => {
  const q = quiz();
  q.questions[0]!.explanation = "";
  assert.ok(!QuizSchema.safeParse(q).success);
});

const entry = () => ({
  id: "2026-11-24-quiz",
  date: "2026-11-24",
  title: "T",
  summary: "S.",
});

test("good changelog entry passes and messages default to empty", () => {
  const r = ChangelogSchema.safeParse(entry());
  assert.ok(r.success);
  assert.deepEqual(r.data.messages, []);
});

test("changelog entry with an extra key fails", () => {
  assert.ok(!ChangelogSchema.safeParse({ ...entry(), extra: 1 }).success);
});

test("changelog entry with a bad date fails", () => {
  assert.ok(
    !ChangelogSchema.safeParse({ ...entry(), date: "24.11.2026" }).success,
  );
});

test("flow step may name a message and a sample id; variant id is kebab-case", () => {
  const f = flow();
  Object.assign(f.variants[0]!.steps[0]!, { messageId: "m2", sample: "s2" });
  f.variants[0]!.id = "story";
  assert.ok(FlowSchema.safeParse(f).success);
});
