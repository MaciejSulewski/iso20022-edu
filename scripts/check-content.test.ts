import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { Schema } from "./schema-model.ts";
import { checkContent, sharedTypes, type Input } from "./check-content.ts";

const schema: Schema = JSON.parse(
  readFileSync(
    new URL("../src/data/schema/pacs.008.001.14.json", import.meta.url),
    "utf8",
  ),
);
const id = "pacs.008.001.14";
const loc = { en: "x" };
const loc2 = { en: "x", pl: "y" };
const base = (): Input => ({
  schemas: [schema],
  messages: [
    {
      name: `${id}.yaml`,
      data: {
        id,
        family: "pacs",
        name: "n",
        purpose: "p",
        plainTitle: loc2,
        group: "between-banks",
        order: 1,
        route: { from: "debtorAgent", to: "creditorAgent" },
        sources: [
          { title: "t", url: "https://example.com", retrieved: "2026-01-01" },
        ],
        lastReviewed: { date: "2026-01-01", by: "me" },
      },
    },
  ],
  annotations: [
    {
      name: `${id}.yaml`,
      data: {
        message: id,
        byPath: {
          GrpHdr: { explanation: loc },
          "GrpHdr/MsgId": { explanation: loc },
          "GrpHdr/NbOfTxs": { explanation: loc },
        },
      },
    },
  ],
  samples: [
    {
      name: "s.yaml",
      data: {
        id: "s",
        message: id,
        file: "s.xml",
        title: "t",
        scenario: "s",
        order: 1,
      },
      xml: `<Document><${schema.root}><GrpHdr><MsgId>1</MsgId><NbOfTxs>1</NbOfTxs></GrpHdr></${schema.root}></Document>`,
    },
  ],
});

test("clean content passes and coverage counts annotated paths", () => {
  const r = checkContent(base());
  assert.deepEqual(r.errors, []);
  // GrpHdr, MsgId, NbOfTxs: all annotated.
  assert.deepEqual(r.coverage, [{ message: id, annotated: 3, total: 3 }]);
});

test("a sample element without an overlay entry fails", () => {
  const i = base();
  anno(i).byPath = { "GrpHdr/MsgId": { explanation: loc } };
  const r = checkContent(i);
  assert.deepEqual(r.coverage, [{ message: id, annotated: 1, total: 3 }]);
  assert.deepEqual(r.errors, [
    `${id}: sample element "GrpHdr" has no overlay entry`,
    `${id}: sample element "GrpHdr/NbOfTxs" has no overlay entry`,
  ]);
});

test("a message without an annotation file may have unannotated samples", () => {
  const i = base();
  i.annotations = [];
  assert.doesNotMatch(errs(i), /has no overlay entry/);
});

test("dead byPath key fails", () => {
  const i = base();
  (i.annotations[0]!.data as { byPath: object }).byPath = {
    "GrpHdr/Nope": { explanation: loc },
  };
  assert.match(checkContent(i).errors.join(), /byPath "GrpHdr\/Nope"/);
});

test("unresolved sample element fails", () => {
  const i = base();
  i.samples[0]!.xml = `<Document><${schema.root}><Bogus/></${schema.root}></Document>`;
  assert.match(checkContent(i).errors.join(), /element "Bogus"/);
});

test("unknown message id fails", () => {
  const i = base();
  (i.samples[0]!.data as { message: string }).message = "pacs.999";
  assert.match(
    checkContent(i).errors.join(),
    /"pacs.999" is not a known message id/,
  );
});

const errs = (i: Input) => checkContent(i).errors.join("\n");
const sample = (i: Input) => i.samples[0]!;
const anno = (i: Input) => i.annotations[0]!.data as Record<string, unknown>;
const withOther = (i: Input) => {
  i.messages.push({
    name: "pacs.009.001.10.yaml",
    data: { ...(i.messages[0]!.data as object), id: "pacs.009.001.10" },
  });
  return i;
};

test("wrong sample root fails instead of passing with 0 of 0", () => {
  const i = base();
  sample(i).xml = `<Document><Other><GrpHdr/></Other></Document>`;
  assert.match(errs(i), /s\.xml: expected root Document\/FIToFICstmrCdtTrf/);
  sample(i).xml = "";
  assert.match(errs(i), /expected root/);
});

test("sample for a message with no loaded schema fails", () => {
  const i = withOther(base());
  (sample(i).data as { message: string }).message = "pacs.009.001.10";
  assert.match(errs(i), /s\.yaml: no schema for message "pacs.009.001.10"/);
});

test("annotation for a message with no loaded schema fails", () => {
  const i = withOther(base());
  anno(i).message = "pacs.009.001.10";
  assert.match(errs(i), /no schema for message "pacs.009.001.10"/);
});

test("bad byType fails", () => {
  const i = base();
  anno(i).byType = {
    Max35Text: { explanation: loc },
    Nope: { explanation: loc },
  };
  assert.match(errs(i), /byType "Max35Text" is not a complex type/);
  assert.match(errs(i), /byType "Nope"/);
});

test("bad codes type and bad code fail", () => {
  const i = base();
  anno(i).codes = {
    Max35Text: { X: loc },
    AddressType2Code: { ADDR: loc, ZZZZ: loc },
  };
  const e = errs(i);
  assert.match(e, /codes "Max35Text" is not a simple type with codes/);
  assert.match(e, /codes "AddressType2Code" has no code "ZZZZ"/);
  assert.doesNotMatch(e, /no code "ADDR"/);
});

test("missing sample xml fails", () => {
  const i = base();
  delete sample(i).xml;
  assert.match(errs(i), /file "s\.xml" does not exist/);
});

test("id must match file name", () => {
  const i = base();
  sample(i).name = "other.yaml";
  assert.match(errs(i), /other\.yaml: id "s" does not match the file name/);
});

test("repeated siblings count once", () => {
  const i = base();
  sample(i).xml =
    `<Document><${schema.root}><GrpHdr><MsgId>1</MsgId></GrpHdr><CdtTrfTxInf><PmtId/></CdtTrfTxInf><CdtTrfTxInf><PmtId/></CdtTrfTxInf></${schema.root}></Document>`;
  anno(i).byPath = {
    GrpHdr: { explanation: loc },
    "GrpHdr/MsgId": { explanation: loc },
    CdtTrfTxInf: { explanation: loc },
    "CdtTrfTxInf/PmtId": { explanation: loc },
  };
  const r = checkContent(i);
  assert.deepEqual(r.errors, []);
  assert.deepEqual(r.coverage, [{ message: id, annotated: 4, total: 4 }]);
});

test("sharedTypes counts types used by two or more elements and those overlaid", () => {
  const el = (type: string) => ({ tag: "x", type });
  const s = {
    complexTypes: {
      A: { elements: [el("B"), el("B"), el("C")] },
      B: { elements: [el("C"), el("Max35Text")] },
      C: { elements: [] },
    },
  } as unknown as Schema;
  // B is used twice, C twice, Max35Text is not a complex type.
  assert.deepEqual(sharedTypes(s, new Set(["B", "Z"])), {
    overlaid: 1,
    total: 2,
  });
});

test("two samples of one message with the same order fail", () => {
  const i = base();
  const copy = structuredClone(sample(i));
  (copy.data as { id: string }).id = "t";
  copy.name = "t.yaml";
  i.samples.push(copy);
  assert.match(errs(i), /same order 1/);
  (copy.data as { order: number }).order = 2;
  assert.doesNotMatch(errs(i), /same order/);
});

const lessonFile = (name: string, module: string, order: number) => ({
  name,
  data: {
    title: "T",
    message: id as string | undefined,
    tool: undefined as { kind: string; id: string } | undefined,
    summary: "S",
    module,
    order,
    relatedElements: ["GrpHdr/MsgId"],
    alsoMessages: [] as string[],
    sources: [
      { title: "t", url: "https://example.com", retrieved: "2026-11-22" },
    ],
    lastReviewed: { date: "2026-11-22", by: "u" },
  },
});
const withLessons = (...l: ReturnType<typeof lessonFile>[]) => ({
  ...base(),
  lessons: l,
});

test("clean lessons pass and are counted", () => {
  const r = checkContent(
    withLessons(
      lessonFile("a.md", "money", 1),
      lessonFile("b.md", "money", 2),
      lessonFile("c.md", "mt", 1),
    ),
  );
  assert.deepEqual(r.errors, []);
  assert.deepEqual(r.lessons, { count: 3, modules: 2 });
});

test("lesson with bad front matter fails", () => {
  const l = lessonFile("a.md", "money", 1);
  (l.data as { sources: unknown[] }).sources = [];
  assert.match(errs(withLessons(l)), /a\.md/);
});

test("two lessons at one position in a module fail", () => {
  const i = withLessons(
    lessonFile("a.md", "money", 1),
    lessonFile("b.md", "money", 1),
  );
  assert.match(errs(i), /b\.md: money 1 is already used by a\.md/);
});

test("orders in a module must be contiguous", () => {
  const i = withLessons(
    lessonFile("a.md", "money", 1),
    lessonFile("b.md", "money", 3),
  );
  assert.match(errs(i), /module "money": orders must run 1 to 2, found 1, 3/);
});

test("a lesson's tool must exist", () => {
  const l = lessonFile("a.md", "money", 1);
  l.data.tool = { kind: "flow", id: "nope" };
  assert.match(errs(withLessons(l)), /a\.md: tool flow "nope" does not exist/);
  l.data.tool = { kind: "message", id };
  assert.deepEqual(checkContent(withLessons(l)).errors, []);
});

test("related element that does not resolve fails", () => {
  const l = lessonFile("a.md", "money", 1);
  l.data.relatedElements = ["GrpHdr/Nope"];
  assert.match(errs(withLessons(l)), /a\.md: relatedElements "GrpHdr\/Nope"/);
});

test("a Polish lesson needs an English twin", () => {
  const i = {
    ...withLessons(lessonFile("a.md", "money", 1)),
    plLessons: [lessonFile("b.md", "money", 1)],
  };
  assert.match(errs(i), /Polish lesson b has no English twin/);
});

for (const [field, edit] of [
  ["module", (d) => (d.module = "why")],
  ["order", (d) => (d.order = 2)],
  ["message", (d) => (d.message = "pacs.002.001.16")],
  ["tool", (d) => (d.tool = { kind: "message", id })],
  ["relatedElements", (d) => (d.relatedElements = [])],
  ["alsoMessages", (d) => (d.alsoMessages = [id])],
] as [string, (d: ReturnType<typeof lessonFile>["data"]) => void][])
  test(`a Polish lesson must keep its twin's ${field}`, () => {
    const pl = lessonFile("a.md", "money", 1);
    edit(pl.data);
    const i = {
      ...withLessons(lessonFile("a.md", "money", 1)),
      plLessons: [pl],
    };
    assert.match(
      errs(i),
      new RegExp(`Polish lesson a differs from English in ${field}`),
    );
  });

test("a Polish lesson with the same position and references passes", () => {
  const pl = lessonFile("a.md", "money", 1);
  pl.data.title = "Polski tytuł";
  const i = {
    ...withLessons(lessonFile("a.md", "money", 1)),
    plLessons: [pl],
  };
  assert.deepEqual(checkContent(i).errors, []);
});

const flowFile = () => ({
  name: "f.yaml",
  data: {
    id: "f",
    message: id,
    title: "T",
    summary: "S",
    lesson: "l",
    sample: "s" as string | undefined,
    sources: [
      { title: "t", url: "https://example.com", retrieved: "2026-11-22" },
    ],
    lastReviewed: { date: "2026-11-22", by: "u" },
    participants: [
      { id: "a", role: "A", who: "x" },
      { id: "b", role: "B", who: "y" },
    ],
    variants: [
      {
        id: "serial",
        title: "T",
        intro: "I",
        steps: [
          {
            from: "a",
            to: "b",
            title: "t",
            text: "x",
            elements: ["GrpHdr/MsgId"],
            settlement: "INDA",
            sample: true as boolean | string | undefined,
          },
          { from: "b", to: "a", title: "t", text: "x" },
        ],
      },
    ],
  },
});
type FlowData = ReturnType<typeof flowFile>["data"];
const withFlow = (edit?: (d: FlowData) => void) => {
  const f = flowFile();
  edit?.(f.data);
  return {
    ...base(),
    lessons: [lessonFile("l.md", "money", 1)],
    flows: [f],
  };
};

test("clean flow passes and is counted", () => {
  const r = checkContent(withFlow());
  assert.deepEqual(r.errors, []);
  assert.equal(r.flows, 1);
});

test("flow with bad data fails", () => {
  assert.match(errs(withFlow((d) => (d.variants = []))), /f\.yaml/);
});

test("flow id must match file name", () => {
  assert.match(
    errs(withFlow((d) => (d.id = "g"))),
    /f\.yaml: id "g" does not match/,
  );
});

test("flow message must have a schema", () => {
  assert.match(
    errs(withFlow((d) => (d.message = "pacs.009.001.10"))),
    /f\.yaml: no schema for message "pacs.009.001.10"/,
  );
});

test("flow element that does not resolve fails", () => {
  const i = withFlow((d) => (d.variants[0]!.steps[0]!.elements = ["Nope"]));
  assert.match(errs(i), /f\.yaml: element "Nope" does not resolve/);
});

test("flow settlement must be a SettlementMethod1Code code", () => {
  const i = withFlow((d) => (d.variants[0]!.steps[0]!.settlement = "XXXX"));
  assert.match(errs(i), /f\.yaml: settlement "XXXX" is not a code of/);
});

test("flow step from and to must be participants", () => {
  const i = withFlow((d) => (d.variants[0]!.steps[1]!.to = "z"));
  assert.match(errs(i), /f\.yaml: step 2 "to" "z" is not a participant/);
  const j = withFlow((d) => (d.variants[0]!.steps[0]!.from = "y"));
  assert.match(errs(j), /f\.yaml: step 1 "from" "y" is not a participant/);
});

test("flow participant in no step of a variant fails", () => {
  const i = withFlow((d) => {
    d.participants.push({ id: "c", role: "C", who: "z" });
  });
  assert.match(
    errs(i),
    /f\.yaml: variant "serial": participant "c" is in no step/,
  );
});

test("flow lesson and sample must exist for the message", () => {
  assert.match(
    errs(withFlow((d) => (d.lesson = "nope"))),
    /f\.yaml: lesson "nope" is not a lesson/,
  );
  assert.match(
    errs(withFlow((d) => (d.sample = "nope"))),
    /f\.yaml: sample "nope" is not a sample of/,
  );
});

test("flow variant ids must be unique", () => {
  const i = withFlow((d) => d.variants.push({ ...d.variants[0]! }));
  assert.match(errs(i), /f\.yaml: variant id "serial" is used twice/);
});

test("flow participant ids must be unique", () => {
  const i = withFlow((d) => d.participants.push({ ...d.participants[0]! }));
  assert.match(errs(i), /f\.yaml: participant id "a" is used twice/);
});

test("a flow sample needs exactly one step flagged sample: true", () => {
  const none = withFlow((d) => delete d.variants[0]!.steps[0]!.sample);
  assert.match(
    errs(none),
    /f\.yaml: sample "s" needs exactly one step with sample: true, found 0/,
  );
  const two = withFlow((d) => {
    (d.variants[0]!.steps[1]! as { sample?: boolean }).sample = true;
  });
  assert.match(errs(two), /exactly one step with sample: true, found 2/);
});

test("a step flagged sample: true needs a flow-level sample", () => {
  const i = withFlow((d) => (d.sample = undefined));
  assert.match(
    errs(i),
    /f\.yaml: a step sets sample: true but the flow has no sample/,
  );
  assert.deepEqual(
    checkContent(
      withFlow((d) => {
        d.sample = undefined;
        delete d.variants[0]!.steps[0]!.sample;
      }),
    ).errors,
    [],
  );
});

const mappingFile = () => ({
  name: "m.yaml",
  data: {
    id: "m",
    message: id,
    title: "T",
    summary: "S",
    lesson: "l",
    sources: [
      { title: "t", url: "https://example.com", retrieved: "2026-11-23" },
      { title: "u", url: "https://example.com/u", retrieved: "2026-11-23" },
    ],
    lastReviewed: { date: "2026-11-23", by: "u" },
    rows: [
      {
        field: "20",
        paths: ["GrpHdr/MsgId"],
        sources: [0],
      },
      {
        field: "71a",
        paths: ["CdtTrfTxInf/ChrgBr"],
        codeList: "ChargeBearerType1Code" as string | undefined,
        codes: [{ mt: "BEN", iso: "CRED" }] as { mt: string; iso: string }[],
        sources: [0],
      },
    ],
    additions: [{ paths: ["GrpHdr/NbOfTxs"], note: "n", sources: [1] }],
  },
});
type MappingData = ReturnType<typeof mappingFile>["data"];
const withMapping = (edit?: (d: MappingData) => void) => {
  const f = mappingFile();
  edit?.(f.data);
  return {
    ...base(),
    lessons: [lessonFile("l.md", "money", 1)],
    mappings: [f],
  };
};

test("clean mapping passes and is counted", () => {
  const r = checkContent(withMapping());
  assert.deepEqual(r.errors, []);
  assert.equal(r.mappings, 1);
});

test("mapping with bad data fails", () => {
  assert.match(errs(withMapping((d) => (d.rows[0]!.paths = []))), /m\.yaml/);
});

test("mapping id must match file name", () => {
  assert.match(
    errs(withMapping((d) => (d.id = "g"))),
    /m\.yaml: id "g" does not match/,
  );
});

test("mapping message must have a schema", () => {
  assert.match(
    errs(withMapping((d) => (d.message = "pacs.009.001.10"))),
    /m\.yaml: no schema for message "pacs.009.001.10"/,
  );
});

test("mapping lesson must exist", () => {
  assert.match(
    errs(withMapping((d) => (d.lesson = "nope"))),
    /m\.yaml: lesson "nope" is not a lesson/,
  );
});

test("mapping path that does not resolve fails in rows and additions", () => {
  assert.match(
    errs(withMapping((d) => (d.rows[0]!.paths = ["Nope"]))),
    /m\.yaml: row "20": path "Nope" does not resolve/,
  );
  assert.match(
    errs(withMapping((d) => (d.additions[0]!.paths = ["Nope"]))),
    /m\.yaml: addition 1: path "Nope" does not resolve/,
  );
});

test("mapping path used twice, within or across tables, fails", () => {
  const across = withMapping((d) => (d.additions[0]!.paths = ["GrpHdr/MsgId"]));
  assert.match(errs(across), /m\.yaml: path "GrpHdr\/MsgId" appears twice/);
  const within = withMapping((d) => d.rows[0]!.paths.push("GrpHdr/MsgId"));
  assert.match(errs(within), /path "GrpHdr\/MsgId" appears twice/);
});

test("mapping field used twice fails", () => {
  const i = withMapping((d) => (d.rows[1]!.field = "20"));
  assert.match(errs(i), /m\.yaml: field "20" appears twice/);
});

test("mapping code must be a code of the code list", () => {
  const i = withMapping((d) => (d.rows[1]!.codes![0]!.iso = "CREDX"));
  assert.match(errs(i), /m\.yaml: row "71a": "CREDX" is not a code of Charge/);
});

test("mapping codes need a known code list", () => {
  assert.match(
    errs(withMapping((d) => (d.rows[1]!.codeList = undefined))),
    /m\.yaml: row "71a": codeList "" is not a simple type with codes/,
  );
  assert.match(
    errs(withMapping((d) => (d.rows[1]!.codeList = "Nope"))),
    /codeList "Nope" is not a simple type/,
  );
});

test("mapping source index must be in the sources list", () => {
  const i = withMapping((d) => (d.rows[0]!.sources = [5]));
  assert.match(errs(i), /m\.yaml: row "20": source 5 is not in the sources/);
});

test("mapping codeList without codes must still be a known simple type", () => {
  const i = withMapping((d) => {
    delete d.rows[1]!.codes;
    d.rows[1]!.codeList = "Nope";
  });
  assert.match(errs(i), /row "71a": codeList "Nope" is not a simple type/);
});

test("mapping paths that resolve to the same element count as duplicates", () => {
  const i = withMapping(
    (d) => (d.additions[0]!.paths = ["FIToFICstmrCdtTrf/GrpHdr/MsgId"]),
  );
  assert.match(errs(i), /appears twice/);
});

test("every mapping source must be used", () => {
  const i = withMapping((d) => (d.additions[0]!.sources = [0]));
  assert.match(errs(i), /m\.yaml: source 1 "u" is used by no row or addition/);
});

const termFile = (n: string, term: string, el: string) => ({
  name: `${n}.yaml`,
  data: {
    id: n,
    term,
    plain: "p",
    message: id,
    elements: [el],
    related: [] as string[],
    lesson: "l" as string | undefined,
    lastReviewed: { date: "2026-11-23", by: "u" },
  },
});
type TermFile = ReturnType<typeof termFile>;
const withGlossary = (edit?: (a: TermFile, b: TermFile) => void) => {
  const a = termFile("a", "Alpha", "GrpHdr/MsgId");
  const b = termFile("b", "Beta", "CdtTrfTxInf/ChrgBr");
  edit?.(a, b);
  return {
    ...base(),
    lessons: [lessonFile("l.md", "money", 1)],
    glossary: [a, b],
  };
};

test("clean glossary passes and is counted", () => {
  const r = checkContent(withGlossary());
  assert.deepEqual(r.errors, []);
  assert.equal(r.glossary, 2);
});

const sourcedGlossary = (edit?: (b: Record<string, unknown>) => void) =>
  withGlossary((_, b) => {
    const data = b.data as Record<string, unknown>;
    delete data.message;
    data.elements = [];
    data.sources = [
      {
        title: "A report",
        url: "https://example.org/r",
        retrieved: "2026-12-26",
      },
    ];
    edit?.(data);
  });

test("a glossary term without a message passes", () => {
  const r = checkContent(sourcedGlossary());
  assert.deepEqual(r.errors, []);
  assert.equal(r.glossary, 2);
});

test("a term without a message still has related and lesson checked", () => {
  const out = errs(
    sourcedGlossary((b) => {
      b.related = ["zzz"];
      b.lesson = "nope";
    }),
  );
  assert.match(out, /related "zzz" is not a term id/);
  assert.match(out, /lesson "nope" is not a lesson id/);
});

test("glossary term with bad data fails", () => {
  assert.match(errs(withGlossary((a) => (a.data.elements = []))), /a\.yaml/);
});

test("glossary id must match file name", () => {
  assert.match(
    errs(withGlossary((a) => (a.data.id = "g"))),
    /a\.yaml: id "g" does not match/,
  );
});

test("glossary message must have a schema", () => {
  assert.match(
    errs(withGlossary((a) => (a.data.message = "pacs.009.001.10"))),
    /a\.yaml: no schema for message "pacs.009.001.10"/,
  );
});

test("glossary element that does not resolve fails", () => {
  assert.match(
    errs(withGlossary((a) => (a.data.elements = ["Nope"]))),
    /a\.yaml: element "Nope" does not resolve/,
  );
});

test("glossary related must exist, not be the term, and appear once", () => {
  assert.match(
    errs(withGlossary((a) => (a.data.related = ["zzz"]))),
    /a\.yaml: related "zzz" is not a term id/,
  );
  assert.match(
    errs(withGlossary((a) => (a.data.related = ["a"]))),
    /a\.yaml: related "a" is the term itself/,
  );
  assert.match(
    errs(withGlossary((a) => (a.data.related = ["b", "b"]))),
    /a\.yaml: related "b" appears twice/,
  );
});

test("glossary lesson must exist when given", () => {
  assert.match(
    errs(withGlossary((a) => (a.data.lesson = "nope"))),
    /a\.yaml: lesson "nope" is not a lesson/,
  );
  assert.deepEqual(
    checkContent(withGlossary((a) => (a.data.lesson = undefined))).errors,
    [],
  );
});

test("glossary terms must differ, ignoring case", () => {
  assert.match(
    errs(withGlossary((_, b) => (b.data.term = "ALPHA"))),
    /b\.yaml: term "ALPHA" is already used by a\.yaml/,
  );
});

test("glossary elements are claimed once, even through another spelling", () => {
  assert.match(
    errs(withGlossary((_, b) => (b.data.elements = ["GrpHdr/MsgId"]))),
    /b\.yaml: element "GrpHdr\/MsgId" is already claimed by a\.yaml/,
  );
  const spelled = withGlossary(
    (_, b) => (b.data.elements = ["FIToFICstmrCdtTrf/GrpHdr/MsgId"]),
  );
  assert.match(errs(spelled), /already claimed by a\.yaml/);
});

const quizQ = (n: number, answer: number) => ({
  id: `q${n}`,
  prompt: "P",
  options: ["a", "b", "c"],
  answer,
  explanation: "E",
  lesson: "l" as string | undefined,
  elements: ["GrpHdr/MsgId"],
});
const withQuiz = (
  edit?: (q: { questions: ReturnType<typeof quizQ>[] }) => void,
) => {
  const data = {
    id: "z",
    message: id,
    title: "T",
    summary: "S",
    module: "money",
    lastReviewed: { date: "2026-11-23", by: "u" },
    questions: [quizQ(1, 0), quizQ(2, 1), quizQ(3, 2), quizQ(4, 0)],
  };
  edit?.(data);
  return {
    ...base(),
    lessons: [lessonFile("l.md", "money", 1)],
    quizzes: [{ name: "z.yaml", data }],
  };
};

test("clean quiz passes and is counted", () => {
  const r = checkContent(withQuiz());
  assert.deepEqual(r.errors, []);
  assert.equal(r.quizzes, 1);
});

test("quiz with bad data fails", () => {
  assert.match(
    errs(withQuiz((q) => (q.questions[0]!.options = ["a"]))),
    /z\.yaml.*"questions",\s*0,\s*"options"/s,
  );
});

test("quiz id must match file name", () => {
  const i = withQuiz();
  (i.quizzes[0]!.data as { id: string }).id = "other";
  assert.match(errs(i), /z.yaml: id "other" does not match/);
});

test("quiz message must have a schema", () => {
  const i = withQuiz();
  (i.quizzes[0]!.data as { message: string }).message = "pacs.009.001.10";
  assert.match(errs(i), /z.yaml: no schema for message "pacs.009.001.10"/);
});

test("a question's lesson must exist", () => {
  assert.match(
    errs(withQuiz((q) => (q.questions[1]!.lesson = "nope"))),
    /z.yaml: question 2 "q2": lesson "nope" is not a lesson id/,
  );
  assert.deepEqual(
    checkContent(withQuiz((q) => (q.questions[1]!.lesson = undefined))).errors,
    [],
  );
});

test("a module has one quiz at most", () => {
  const i = withQuiz();
  const second = structuredClone(i.quizzes![0]!);
  (second.data as { id: string }).id = "y";
  second.name = "y.yaml";
  i.quizzes!.push(second);
  assert.match(errs(i), /module "money" already has quiz/);
});

test("a quiz needs a module with a lesson", () => {
  const i = withQuiz();
  (i.quizzes![0]!.data as { module: string }).module = "mt";
  assert.match(errs(i), /module "mt" has no lesson/);
});

test("quiz element that does not resolve fails", () => {
  assert.match(
    errs(withQuiz((q) => (q.questions[0]!.elements = ["Nope"]))),
    /z.yaml: question 1 "q1": element "Nope" does not resolve/,
  );
});

test("quiz answer must be an option index", () => {
  assert.match(
    errs(withQuiz((q) => (q.questions[2]!.answer = 3))),
    /z.yaml: question 3 "q3": answer 3 is not an option index/,
  );
});

test("quiz options must differ within a question", () => {
  assert.match(
    errs(withQuiz((q) => (q.questions[0]!.options = ["a", "b", "a"]))),
    /z.yaml: question 1 "q1": options are not all different/,
  );
});

test("quiz question ids must be unique", () => {
  assert.match(
    errs(withQuiz((q) => (q.questions[1]!.id = "q1"))),
    /z.yaml: question id "q1" appears twice/,
  );
});

test("quiz right answers must not all sit at one index", () => {
  assert.match(
    errs(
      withQuiz((q) => {
        for (const x of q.questions) x.answer = 1;
      }),
    ),
    /z.yaml: every right answer is option 2/,
  );
});

const withPlQuiz = (
  edit?: (q: {
    title: string;
    questions: { id: string; options: string[] }[];
  }) => void,
) => {
  const i = withQuiz();
  const data = {
    id: "z",
    title: "T",
    summary: "S",
    lastReviewed: { date: "2026-12-27", by: "u" },
    questions: i.quizzes[0]!.data.questions.map(
      ({ id, prompt, options, explanation }) => ({
        id,
        prompt,
        options: [...options],
        explanation,
      }),
    ),
  };
  edit?.(data);
  return { ...i, plQuizzes: [{ name: "z.yaml", data }] };
};

test("a Polish quiz that matches its twin passes", () => {
  assert.deepEqual(checkContent(withPlQuiz()).errors, []);
});

test("a Polish quiz needs an English twin and its own file name as id", () => {
  const i = withPlQuiz();
  i.plQuizzes[0]!.name = "y.yaml";
  assert.deepEqual(checkContent(i).errors, [
    "Polish quiz y has no English twin",
  ]);
  const j = withPlQuiz();
  j.plQuizzes[0]!.data.id = "y";
  assert.deepEqual(checkContent(j).errors, [
    'pl/z.yaml: id "y" does not match the file name',
  ]);
});

for (const [what, edit, found] of [
  ["a missing question", (q) => q.pop(), "q1, q2, q3"],
  ["another order", (q) => q.reverse(), "q4, q3, q2, q1"],
] as [string, (q: { id: string }[]) => void, string][])
  test(`a Polish quiz with ${what} gives one error`, () => {
    assert.deepEqual(
      checkContent(withPlQuiz((q) => edit(q.questions))).errors,
      [
        `Polish quiz z: question ids must be q1, q2, q3, q4 in this order, found ${found}`,
      ],
    );
  });

test("a Polish question must have as many options as its twin", () => {
  assert.deepEqual(
    checkContent(withPlQuiz((q) => q.questions[1]!.options.pop())).errors,
    ['Polish quiz z: question "q2" has 2 options, the English one 3'],
  );
});

test("Polish options must differ within a question", () => {
  assert.deepEqual(
    checkContent(withPlQuiz((q) => (q.questions[1]!.options = ["a", "b", "a"])))
      .errors,
    ['Polish quiz z: question "q2": options are not all different'],
  );
});

test("a Polish quiz must not hold an answer", () => {
  const { errors } = checkContent(
    withPlQuiz((q) => Object.assign(q.questions[0]!, { answer: 1 })),
  );
  assert.equal(errors.length, 1);
  assert.match(errors[0]!, /^pl\/z\.yaml: .*"answer"/s);
});

test("a Polish quiz of module money names no message", () => {
  assert.deepEqual(
    checkContent(withPlQuiz((q) => (q.title = "Czym jest MT 103?"))).errors,
    ["pl/z.yaml: names a message before message-families"],
  );
});

test("no message id before message-families", () => {
  const named = (module: string, order: number, text: string) => {
    const l = lessonFile("a.md", module, order);
    return errs(withLessons({ ...l, text } as typeof l));
  };
  const re = /a\.md: names a message before message-families/;
  for (const t of ["pain.001", "PACS.008", "a camt.053", "MT103", "MT 202"]) {
    assert.match(named("money", 1, t), re, t);
    assert.match(named("why", 1, t), re, t);
  }
  assert.doesNotMatch(named("money", 1, "pain, pacs, camt, MT and MX"), re);
  assert.doesNotMatch(named("why", 2, "pacs.008"), re);
  assert.doesNotMatch(named("mt", 1, "MT 103"), re);
  const quiz = withQuiz((q) => (q.questions[0]!.prompt = "What is\nMT 103?"));
  assert.match(errs(quiz), /z\.yaml: names a message before message-families/);
});

const withChangelog = (edit?: (d: Record<string, unknown>) => void) => {
  const data: Record<string, unknown> = {
    id: "2026-11-24-quiz",
    date: "2026-11-24",
    title: "T",
    summary: "S.",
    messages: [id],
  };
  edit?.(data);
  return { ...base(), changelog: [{ name: "2026-11-24-quiz.yaml", data }] };
};

test("clean changelog entry passes and is counted", () => {
  const r = checkContent(withChangelog());
  assert.deepEqual(r.errors, []);
  assert.equal(r.changelog, 1);
});

test("changelog entry with bad data fails", () => {
  assert.match(
    errs(withChangelog((d) => (d.title = ""))),
    /2026-11-24-quiz\.yaml/,
  );
});

test("changelog id must match file name", () => {
  assert.match(
    errs(withChangelog((d) => (d.id = "2026-11-24-other"))),
    /2026-11-24-quiz\.yaml: id "2026-11-24-other" does not match/,
  );
});

test("changelog date must equal the id's date", () => {
  assert.match(
    errs(withChangelog((d) => (d.date = "2026-11-23"))),
    /2026-11-24-quiz\.yaml: date "2026-11-23" does not match the id's date "2026-11-24"/,
  );
});

test("changelog messages must be known message ids", () => {
  assert.match(
    errs(withChangelog((d) => (d.messages = ["pacs.999"]))),
    /2026-11-24-quiz\.yaml: message "pacs.999" is not a known message id/,
  );
});

// A tiny synthetic second message: Document/FIToFIPmtStsRpt/GrpHdr/MsgId.
const id2 = "pacs.002.001.16";
const text = { base: "string", maxLength: 35 };
const el = (tag: string, type: string) => ({
  tag,
  isoName: tag,
  type,
  min: 1,
  max: 1,
  definition: "d",
});
const second: Schema = {
  id: id2,
  root: "FIToFIPmtStsRpt",
  complexTypes: {
    Report: {
      isoName: "R",
      definition: "d",
      choice: false,
      elements: [el("GrpHdr", "Header")],
    },
    Header: {
      isoName: "H",
      definition: "d",
      choice: false,
      elements: [el("MsgId", "Max35Text")],
    },
  },
  simpleTypes: { Max35Text: text },
};
const withSecond = (i: Input = base()) => {
  i.schemas.push(second);
  i.messages.push({
    name: `${id2}.yaml`,
    data: { ...(i.messages[0]!.data as object), id: id2 },
  });
  i.annotations.push({
    name: `${id2}.yaml`,
    data: {
      message: id2,
      byPath: {
        GrpHdr: { explanation: loc },
        "GrpHdr/MsgId": { explanation: loc },
      },
    },
  });
  i.samples.push({
    name: "p.yaml",
    data: {
      id: "p",
      message: id2,
      file: "p.xml",
      title: "t",
      scenario: "s",
      order: 1,
    },
    xml: `<Document><FIToFIPmtStsRpt><GrpHdr><MsgId>1</MsgId></GrpHdr></FIToFIPmtStsRpt></Document>`,
  });
  return i;
};

test("each item resolves in its own message's schema", () => {
  const i = withSecond();
  assert.deepEqual(checkContent(i).errors, []);
  (i.annotations[1]!.data as { byPath: object }).byPath = {
    CdtTrfTxInf: { explanation: loc },
  };
  assert.match(
    errs(i),
    /byPath "CdtTrfTxInf" does not resolve in pacs.002.001.16/,
  );
});

const withStory = (
  edit?: (st: FlowData["variants"][number]["steps"][number]) => void,
) => {
  const i = withSecond(
    withFlow((d) => {
      const st = d.variants[0]!.steps[1]! as Record<string, unknown>;
      Object.assign(st, {
        messageId: id2,
        sample: "p",
        elements: ["GrpHdr/MsgId"],
      });
      edit?.(st as never);
    }),
  );
  return i;
};

test("a flow step resolves its elements in its own message", () => {
  assert.deepEqual(checkContent(withStory()).errors, []);
  const bad = withStory((st) => (st.elements = ["GrpHdr/NbOfTxs"]));
  assert.match(
    errs(bad),
    /f\.yaml: element "GrpHdr\/NbOfTxs" does not resolve in pacs.002.001.16/,
  );
});

test("a flow step with messageId needs a string sample", () => {
  const i = withStory((st) => delete (st as { sample?: unknown }).sample);
  assert.match(
    errs(i),
    /f\.yaml: step 2 names pacs.002.001.16 and needs a sample id/,
  );
});

test("a flow step sample must belong to the step's message", () => {
  const i = withStory((st) => (st.sample = "s"));
  assert.match(
    errs(i),
    /f\.yaml: step 2 sample "s" is not a sample of pacs.002.001.16/,
  );
});

test("a flow needs a step that shows its lead message", () => {
  const i = withStory();
  const st = (i.flows![0]!.data as FlowData).variants[0]!.steps[0]! as Record<
    string,
    unknown
  >;
  Object.assign(st, {
    messageId: id2,
    sample: "p",
    elements: [],
    settlement: undefined,
  });
  assert.match(errs(i), /no step shows the lead message/);
});

test("coverage is reported per message", () => {
  assert.deepEqual(checkContent(withSecond()).coverage, [
    { message: id2, annotated: 2, total: 2 },
    { message: id, annotated: 3, total: 3 },
  ]);
});

test("a known message without a schema is an error", () => {
  const i = base();
  i.messages.push({
    name: "pacs.004.001.15.yaml",
    data: { ...(i.messages[0]!.data as object), id: "pacs.004.001.15" },
  });
  const copy = structuredClone(sample(i));
  Object.assign(copy.data as object, { id: "r", message: "pacs.004.001.15" });
  copy.name = "r.yaml";
  i.samples.push(copy);
  assert.match(errs(i), /r\.yaml: no schema for message "pacs.004.001.15"/);
});

test("lesson relatedElements resolve in the lesson's message", () => {
  const l = lessonFile("a.md", "money", 1);
  l.data.message = id2;
  const i = { ...withSecond(), lessons: [l] };
  assert.deepEqual(checkContent(i).errors, []);
  l.data.relatedElements = ["CdtTrfTxInf"];
  assert.match(
    errs(i),
    /a\.md: relatedElements "CdtTrfTxInf" does not resolve in pacs.002.001.16/,
  );
  l.data.message = "pacs.999.001.01";
  assert.match(
    errs(i),
    /a\.md: message "pacs.999.001.01" is not a known message id/,
  );
});

test("a lesson's alsoMessages must be known message ids", () => {
  const l = lessonFile("a.md", "money", 1);
  l.data.alsoMessages = [id2];
  const i = { ...withSecond(), lessons: [l] };
  assert.deepEqual(checkContent(i).errors, []);
  l.data.alsoMessages = [id2, "pacs.999.001.01"];
  assert.match(
    errs(i),
    /a\.md: alsoMessages "pacs\.999\.001\.01" is not a known message id/,
  );
});

test("a Polish lesson must name the same message as its twin", () => {
  const pl = lessonFile("a.md", "money", 1);
  pl.data.message = id2;
  pl.data.relatedElements = ["GrpHdr/MsgId"];
  const i = {
    ...withSecond(),
    lessons: [lessonFile("a.md", "money", 1)],
    plLessons: [pl],
  };
  assert.match(errs(i), /Polish lesson a differs from English in message/);
});
