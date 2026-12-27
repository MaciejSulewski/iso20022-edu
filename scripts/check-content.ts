// Fails if content files disagree with the schema or with each other. Prints annotation coverage.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { parse as parseYaml } from "yaml";
import type { Schema } from "./schema-model.ts";
import {
  AnnotationSchema,
  ChangelogSchema,
  FlowSchema,
  GlossarySchema,
  LessonSchema,
  MappingSchema,
  MessageSchema,
  QuizSchema,
  QuizTextSchema,
  SampleSchema,
  type ModuleId,
} from "../src/lib/content-schemas.ts";
import { resolvePath } from "../src/lib/resolver.ts";
import { elementPaths, parseXml } from "../src/lib/xml-tree.ts";

type File = { name: string; data: unknown };
/** text is the whole lesson file, front matter and body. */
type Lesson = File & { text?: string };

// Modules 0 and 1 name no message until the lesson message-families (why 2).
const MESSAGE_ID = /\b(pain|pacs|camt)\.\d{3}|\bMT ?\d{3}\b/i;
export type Input = {
  schemas: Schema[];
  messages: File[];
  annotations: File[];
  /** xml is undefined when the sample's file is missing. */
  samples: (File & { xml?: string | undefined })[];
  /** name is the file name, data the front matter. */
  lessons?: Lesson[];
  /** Polish lessons; each must have an English twin in `lessons`. */
  plLessons?: Lesson[];
  flows?: File[];
  mappings?: File[];
  glossary?: File[];
  quizzes?: File[];
  /** Polish text of quizzes; each must have an English twin in `quizzes`. */
  plQuizzes?: File[];
  changelog?: File[];
};

export function checkContent({
  schemas,
  messages,
  annotations,
  samples,
  lessons = [],
  plLessons = [],
  flows = [],
  mappings = [],
  glossary = [],
  quizzes = [],
  plQuizzes = [],
  changelog = [],
}: Input) {
  const errors: string[] = [];
  const ids = new Set<string>();
  const parsed = <T>(
    f: File,
    s: {
      safeParse: (d: unknown) => {
        success: boolean;
        data?: T;
        error?: { message: string };
      };
    },
  ) => {
    const r = s.safeParse(f.data);
    if (!r.success) errors.push(`${f.name}: ${r.error?.message}`);
    return r.data;
  };
  const byId = new Map(schemas.map((s) => [s.id, s]));
  const schemaFor = (f: File, message: string) => {
    const s = byId.get(message);
    if (!s) errors.push(`${f.name}: no schema for message "${message}"`);
    return s;
  };
  const setIn = (m: Map<string, Set<string>>, k: string) =>
    m.get(k) ?? m.set(k, new Set()).get(k)!;
  const idMatches = (f: File, id: string) => {
    if (id !== f.name.replace(/^pl\/|\.yaml$/g, ""))
      errors.push(`${f.name}: id "${id}" does not match the file name`);
  };

  for (const f of messages) {
    const m = parsed(f, MessageSchema);
    if (!m) continue;
    ids.add(m.id);
    idMatches(f, m.id);
  }

  // Keyed by message id.
  const paths = new Map<string, Set<string>>();
  const annotatedPaths = new Map<string, Set<string>>();
  const annotatedTypes = new Map<string, Set<string>>();
  const overlaid = new Set<string>();
  for (const f of annotations) {
    const a = parsed(f, AnnotationSchema);
    if (!a) continue;
    if (!ids.has(a.message)) {
      errors.push(
        `${f.name}: message "${a.message}" is not a known message id`,
      );
      continue;
    }
    overlaid.add(a.message);
    const schema = schemaFor(f, a.message);
    if (!schema) continue;
    for (const k of Object.keys(a.byPath)) {
      const r = resolvePath(schema, k);
      if (r) setIn(annotatedPaths, a.message).add(r.path);
      else
        errors.push(
          `${f.name}: byPath "${k}" does not resolve in ${schema.id}`,
        );
    }
    for (const k of Object.keys(a.byType)) {
      if (schema.complexTypes[k]) setIn(annotatedTypes, a.message).add(k);
      else errors.push(`${f.name}: byType "${k}" is not a complex type`);
    }
    for (const [k, codes] of Object.entries(a.codes)) {
      const known = schema.simpleTypes[k]?.codes;
      if (!known) {
        errors.push(`${f.name}: codes "${k}" is not a simple type with codes`);
        continue;
      }
      const values = known.map((c) => (typeof c === "string" ? c : c.code));
      for (const c of Object.keys(codes))
        if (!values.includes(c))
          errors.push(`${f.name}: codes "${k}" has no code "${c}"`);
    }
  }

  const orders = new Set<string>();
  const sampleMessage = new Map<string, string>();
  for (const f of samples) {
    const s = parsed(f, SampleSchema);
    if (!s) continue;
    const key = `${s.message}#${s.order}`;
    if (orders.has(key))
      errors.push(
        `${f.name}: another sample of ${s.message} has the same order ${s.order}`,
      );
    orders.add(key);
    idMatches(f, s.id);
    sampleMessage.set(s.id, s.message);
    if (!ids.has(s.message)) {
      errors.push(
        `${f.name}: message "${s.message}" is not a known message id`,
      );
      continue;
    }
    const schema = schemaFor(f, s.message);
    if (!schema) continue;
    const found = setIn(paths, s.message);
    if (f.xml === undefined) {
      errors.push(`${f.name}: file "${s.file}" does not exist`);
      continue;
    }
    const raw = parseXml(f.xml, schema.root);
    if (!raw) {
      errors.push(`${s.file}: expected root Document/${schema.root}`);
      continue;
    }
    for (const p of new Set(elementPaths(raw))) {
      if (resolvePath(schema, p)) found.add(p);
      else
        errors.push(
          `${s.file}: element "${p}" does not resolve in ${schema.id}`,
        );
    }
  }

  const toolIds = {
    message: ids,
    flow: new Set(flows.map((f) => (f.data as { id?: string }).id)),
    mapping: new Set(mappings.map((f) => (f.data as { id?: string }).id)),
  };
  const noIds = (name: string, text: string) => {
    if (MESSAGE_ID.test(text))
      errors.push(`${name}: names a message before message-families`);
  };
  const early = (module: ModuleId, order: number) =>
    module === "money" || (module === "why" && order === 1);
  // module -> order -> file name
  const places = new Map<ModuleId, Map<number, string>>();
  const moduleOrders = new Map<ModuleId, number[]>();
  for (const f of lessons) {
    const l = parsed(f, LessonSchema);
    if (!l) continue;
    if (early(l.module, l.order)) noIds(f.name, f.text ?? "");
    const taken =
      places.get(l.module) ?? places.set(l.module, new Map()).get(l.module)!;
    const used = taken.get(l.order);
    if (used)
      errors.push(
        `${f.name}: ${l.module} ${l.order} is already used by ${used}`,
      );
    else taken.set(l.order, f.name);
    moduleOrders.set(l.module, [
      ...(moduleOrders.get(l.module) ?? []),
      l.order,
    ]);
    if (l.tool && !toolIds[l.tool.kind].has(l.tool.id))
      errors.push(
        `${f.name}: tool ${l.tool.kind} "${l.tool.id}" does not exist`,
      );
    for (const id of l.alsoMessages)
      if (!ids.has(id))
        errors.push(
          `${f.name}: alsoMessages "${id}" is not a known message id`,
        );
    if (!l.message) continue;
    if (!ids.has(l.message)) {
      errors.push(
        `${f.name}: message "${l.message}" is not a known message id`,
      );
      continue;
    }
    const schema = schemaFor(f, l.message);
    if (!schema) continue;
    for (const p of l.relatedElements)
      if (!resolvePath(schema, p))
        errors.push(
          `${f.name}: relatedElements "${p}" does not resolve in ${schema.id}`,
        );
  }
  for (const [module, found] of moduleOrders) {
    found.sort((a, b) => a - b);
    if (found.some((o, i) => o !== i + 1))
      errors.push(
        `module "${module}": orders must run 1 to ${found.length}, found ${found.join(", ")}`,
      );
  }
  for (const f of plLessons) {
    const slug = f.name.replace(/\.md$/, "");
    const twin = lessons.find((e) => e.name === f.name);
    if (!twin) {
      errors.push(`Polish lesson ${slug} has no English twin`);
      continue;
    }
    const pl = parsed({ ...f, name: `pl/${f.name}` }, LessonSchema);
    const en = LessonSchema.safeParse(twin.data).data;
    if (pl && early(pl.module, pl.order)) noIds(`pl/${f.name}`, f.text ?? "");
    if (!pl || !en) continue;
    for (const k of [
      "module",
      "order",
      "message",
      "tool",
      "relatedElements",
      "alsoMessages",
    ] as const)
      if (JSON.stringify(pl[k]) !== JSON.stringify(en[k]))
        errors.push(`Polish lesson ${slug} differs from English in ${k}`);
  }
  const lessonIds = new Set(lessons.map((l) => l.name.replace(/\.md$/, "")));
  for (const f of flows) {
    const fl = parsed(f, FlowSchema);
    if (!fl) continue;
    idMatches(f, fl.id);
    const schema = schemaFor(f, fl.message);
    if (!schema) continue;
    const settlementCodes = (
      schema.simpleTypes["SettlementMethod1Code"]?.codes ?? []
    ).map((c) => (typeof c === "string" ? c : c.code));
    if (!lessonIds.has(fl.lesson))
      errors.push(`${f.name}: lesson "${fl.lesson}" is not a lesson id`);
    if (fl.sample && sampleMessage.get(fl.sample) !== fl.message)
      errors.push(
        `${f.name}: sample "${fl.sample}" is not a sample of ${fl.message}`,
      );
    const allSteps = fl.variants.flatMap((v) => v.steps);
    const flagged = allSteps.filter((s) => s.sample === true);
    if (!allSteps.some((s) => (s.messageId ?? fl.message) === fl.message))
      errors.push(`${f.name}: no step shows the lead message ${fl.message}`);
    if (fl.sample && flagged.length !== 1)
      errors.push(
        `${f.name}: sample "${fl.sample}" needs exactly one step with sample: true, found ${flagged.length}`,
      );
    if (!fl.sample && flagged.length)
      errors.push(
        `${f.name}: a step sets sample: true but the flow has no sample`,
      );
    const people = new Set<string>();
    for (const p of fl.participants) {
      if (people.has(p.id))
        errors.push(`${f.name}: participant id "${p.id}" is used twice`);
      people.add(p.id);
    }
    const seen = new Set<string>();
    for (const v of fl.variants) {
      if (seen.has(v.id))
        errors.push(`${f.name}: variant id "${v.id}" is used twice`);
      seen.add(v.id);
      const used = new Set<string>();
      v.steps.forEach((st, n) => {
        for (const end of ["from", "to"] as const) {
          if (people.has(st[end])) used.add(st[end]);
          else
            errors.push(
              `${f.name}: step ${n + 1} "${end}" "${st[end]}" is not a participant`,
            );
        }
        const stepId = st.messageId ?? fl.message;
        const stepSchema = st.messageId ? schemaFor(f, st.messageId) : schema;
        if (st.messageId && typeof st.sample !== "string")
          errors.push(
            `${f.name}: step ${n + 1} names ${st.messageId} and needs a sample id`,
          );
        if (
          typeof st.sample === "string" &&
          sampleMessage.get(st.sample) !== stepId
        )
          errors.push(
            `${f.name}: step ${n + 1} sample "${st.sample}" is not a sample of ${stepId}`,
          );
        for (const p of st.elements)
          if (stepSchema && !resolvePath(stepSchema, p))
            errors.push(
              `${f.name}: element "${p}" does not resolve in ${stepId}`,
            );
        if (st.settlement && !settlementCodes.includes(st.settlement))
          errors.push(
            `${f.name}: settlement "${st.settlement}" is not a code of SettlementMethod1Code`,
          );
      });
      for (const p of people)
        if (!used.has(p))
          errors.push(
            `${f.name}: variant "${v.id}": participant "${p}" is in no step`,
          );
    }
  }

  for (const f of mappings) {
    const m = parsed(f, MappingSchema);
    if (!m) continue;
    idMatches(f, m.id);
    const schema = schemaFor(f, m.message);
    if (!schema) continue;
    if (!lessonIds.has(m.lesson))
      errors.push(`${f.name}: lesson "${m.lesson}" is not a lesson id`);
    const seenPaths = new Set<string>();
    const seenFields = new Set<string>();
    const used = new Set<number>();
    const entries = [
      ...m.rows.map((r) => ({ ...r, where: `row "${r.field}"` })),
      ...m.additions.map((a, n) => ({ ...a, where: `addition ${n + 1}` })),
    ];
    for (const e of entries) {
      for (const p of e.paths) {
        if (!resolvePath(schema, p))
          errors.push(
            `${f.name}: ${e.where}: path "${p}" does not resolve in ${schema.id}`,
          );
        const key = resolvePath(schema, p)?.path ?? p;
        if (seenPaths.has(key))
          errors.push(`${f.name}: path "${p}" appears twice`);
        seenPaths.add(key);
      }
      for (const s of e.sources) {
        if (s >= m.sources.length)
          errors.push(
            `${f.name}: ${e.where}: source ${s} is not in the sources list`,
          );
        used.add(s);
      }
      if (!("field" in e)) continue;
      if (seenFields.has(e.field))
        errors.push(`${f.name}: field "${e.field}" appears twice`);
      seenFields.add(e.field);
      if (!e.codes && !e.codeList) continue;
      const known = e.codeList ? schema.simpleTypes[e.codeList]?.codes : null;
      if (!known) {
        errors.push(
          `${f.name}: ${e.where}: codeList "${e.codeList ?? ""}" is not a simple type with codes`,
        );
        continue;
      }
      const values = known.map((c) => (typeof c === "string" ? c : c.code));
      for (const c of e.codes ?? [])
        if (!values.includes(c.iso))
          errors.push(
            `${f.name}: ${e.where}: "${c.iso}" is not a code of ${e.codeList}`,
          );
    }
    m.sources.forEach((s, n) => {
      if (!used.has(n))
        errors.push(
          `${f.name}: source ${n} "${s.title}" is used by no row or addition`,
        );
    });
  }

  const terms = glossary.flatMap((f) => {
    const t = parsed(f, GlossarySchema);
    return t ? [{ f, t }] : [];
  });
  const termIds = new Set(terms.map(({ t }) => t.id));
  const byTerm = new Map<string, string>();
  const byElement = new Map<string, string>();
  for (const { f, t } of terms) {
    idMatches(f, t.id);
    const schema = t.message ? schemaFor(f, t.message) : undefined;
    if (t.lesson && !lessonIds.has(t.lesson))
      errors.push(`${f.name}: lesson "${t.lesson}" is not a lesson id`);
    const key = t.term.toLowerCase();
    const sameTerm = byTerm.get(key);
    if (sameTerm)
      errors.push(`${f.name}: term "${t.term}" is already used by ${sameTerm}`);
    else byTerm.set(key, f.name);
    if (schema)
      for (const p of t.elements) {
        const r = resolvePath(schema, p);
        if (!r) {
          errors.push(
            `${f.name}: element "${p}" does not resolve in ${schema.id}`,
          );
          continue;
        }
        const claim = `${t.message}#${r.path}`;
        const owner = byElement.get(claim);
        if (owner)
          errors.push(
            `${f.name}: element "${p}" is already claimed by ${owner}`,
          );
        else byElement.set(claim, f.name);
      }
    const seenRelated = new Set<string>();
    for (const r of t.related) {
      if (r === t.id)
        errors.push(`${f.name}: related "${r}" is the term itself`);
      else if (!termIds.has(r))
        errors.push(`${f.name}: related "${r}" is not a term id`);
      if (seenRelated.has(r))
        errors.push(`${f.name}: related "${r}" appears twice`);
      seenRelated.add(r);
    }
  }

  const quizText = (q: {
    title: string;
    summary: string;
    questions: { prompt: string; options: string[]; explanation: string }[];
  }) =>
    [
      q.title,
      q.summary,
      ...q.questions.flatMap((x) => [x.prompt, ...x.options, x.explanation]),
    ].join("\n");
  const quizByModule = new Map<ModuleId, string>();
  for (const f of quizzes) {
    const q = parsed(f, QuizSchema);
    if (!q) continue;
    idMatches(f, q.id);
    if (q.module === "money") noIds(f.name, quizText(q));
    const schema = q.message ? schemaFor(f, q.message) : undefined;
    const other = quizByModule.get(q.module);
    if (other)
      errors.push(
        `${f.name}: module "${q.module}" already has quiz "${other}"`,
      );
    else quizByModule.set(q.module, q.id);
    if (!places.has(q.module))
      errors.push(`${f.name}: module "${q.module}" has no lesson`);
    const seenIds = new Set<string>();
    q.questions.forEach((qn, n) => {
      const where = `question ${n + 1} "${qn.id}"`;
      if (seenIds.has(qn.id))
        errors.push(`${f.name}: question id "${qn.id}" appears twice`);
      seenIds.add(qn.id);
      if (qn.answer >= qn.options.length)
        errors.push(
          `${f.name}: ${where}: answer ${qn.answer} is not an option index (${qn.options.length} options)`,
        );
      if (new Set(qn.options).size !== qn.options.length)
        errors.push(`${f.name}: ${where}: options are not all different`);
      if (qn.lesson && !lessonIds.has(qn.lesson))
        errors.push(
          `${f.name}: ${where}: lesson "${qn.lesson}" is not a lesson id`,
        );
      if (schema)
        for (const p of qn.elements)
          if (!resolvePath(schema, p))
            errors.push(
              `${f.name}: ${where}: element "${p}" does not resolve in ${schema.id}`,
            );
    });
    if (new Set(q.questions.map((qn) => qn.answer)).size === 1)
      errors.push(
        `${f.name}: every right answer is option ${q.questions[0]!.answer + 1}`,
      );
  }

  for (const f of plQuizzes) {
    const slug = f.name.replace(/\.yaml$/, "");
    const twin = quizzes.find((e) => e.name === f.name);
    if (!twin) {
      errors.push(`Polish quiz ${slug} has no English twin`);
      continue;
    }
    const file = { ...f, name: `pl/${f.name}` };
    const pl = parsed(file, QuizTextSchema);
    const en = QuizSchema.safeParse(twin.data).data;
    if (!pl || !en) continue;
    idMatches(file, pl.id);
    if (en.module === "money") noIds(file.name, quizText(pl));
    const want = en.questions.map((q) => q.id).join(", ");
    const found = pl.questions.map((q) => q.id).join(", ");
    if (found !== want) {
      errors.push(
        `Polish quiz ${slug}: question ids must be ${want} in this order, found ${found}`,
      );
      continue;
    }
    pl.questions.forEach((q, n) => {
      const count = en.questions[n]!.options.length;
      if (q.options.length !== count)
        errors.push(
          `Polish quiz ${slug}: question "${q.id}" has ${q.options.length} options, the English one ${count}`,
        );
      if (new Set(q.options).size !== q.options.length)
        errors.push(
          `Polish quiz ${slug}: question "${q.id}": options are not all different`,
        );
    });
  }

  for (const f of changelog) {
    const c = parsed(f, ChangelogSchema);
    if (!c) continue;
    idMatches(f, c.id);
    if (c.date !== c.id.slice(0, 10))
      errors.push(
        `${f.name}: date "${c.date}" does not match the id's date "${c.id.slice(0, 10)}"`,
      );
    for (const m of c.messages)
      if (!ids.has(m))
        errors.push(`${f.name}: message "${m}" is not a known message id`);
  }

  const coverage = [...paths]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([message, found]) => {
      const schema = byId.get(message)!;
      const byPath = annotatedPaths.get(message);
      const byType = annotatedTypes.get(message);
      // found holds only paths that resolve, so a miss here is a real gap.
      const missing = [...found].filter((p) => {
        const r = resolvePath(schema, p)!;
        return !(byPath?.has(r.path) || byType?.has(r.typeName));
      });
      if (overlaid.has(message))
        for (const p of missing.sort())
          errors.push(`${message}: sample element "${p}" has no overlay entry`);
      return {
        message,
        annotated: found.size - missing.length,
        total: found.size,
      };
    });
  return {
    errors,
    coverage,
    lessons: {
      count: [...places.values()].reduce((n, m) => n + m.size, 0),
      modules: places.size,
    },
    flows: flows.length,
    mappings: mappings.length,
    glossary: glossary.length,
    quizzes: quizzes.length,
    changelog: changelog.length,
  };
}

/** Complex types that two or more elements use, and how many of them have a byType entry. */
export function sharedTypes(schema: Schema, byType: Set<string>) {
  const uses = new Map<string, number>();
  for (const t of Object.values(schema.complexTypes))
    for (const e of t.elements)
      if ("type" in e && schema.complexTypes[e.type])
        uses.set(e.type, (uses.get(e.type) ?? 0) + 1);
  const shared = [...uses].filter(([, n]) => n >= 2).map(([k]) => k);
  return {
    overlaid: shared.filter((k) => byType.has(k)).length,
    total: shared.length,
  };
}

if (import.meta.main) {
  const dir = (d: string) => new URL(`../src/content/${d}/`, import.meta.url);
  const loadErrors: string[] = [];
  const load = (d: string): File[] =>
    readdirSync(dir(d))
      .filter((n) => n.endsWith(".yaml"))
      .flatMap((name) => {
        try {
          const data = parseYaml(readFileSync(new URL(name, dir(d)), "utf8"));
          return [{ name, data }];
        } catch (e) {
          loadErrors.push(`${d}/${name}: parse error: ${(e as Error).message}`);
          return [];
        }
      });
  const samples = load("samples").map((f) => {
    const file = (f.data as { file?: string }).file ?? "";
    const url = new URL(file, dir("samples"));
    return {
      ...f,
      xml: file && existsSync(url) ? readFileSync(url, "utf8") : undefined,
    };
  });
  const schemaDir = new URL("../src/data/schema/", import.meta.url);
  const schemas: Schema[] = readdirSync(schemaDir)
    .filter((n) => n.endsWith(".json"))
    .map((n) => JSON.parse(readFileSync(new URL(n, schemaDir), "utf8")));
  const loadLessons = (d: string) => {
    const lessonDir = dir(d);
    if (!existsSync(lessonDir)) return [];
    return readdirSync(lessonDir)
      .filter((n) => n.endsWith(".md"))
      .flatMap((name) => {
        const text = readFileSync(new URL(name, lessonDir), "utf8");
        const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);

        try {
          if (!m) throw new Error("no front matter between --- lines");
          return [{ name, data: parseYaml(m[1]!), text }];
        } catch (e) {
          loadErrors.push(`${d}/${name}: parse error: ${(e as Error).message}`);
          return [];
        }
      });
  };
  const lessons = loadLessons("lessons/en");
  const {
    errors,
    coverage,
    lessons: lessonInfo,
    flows: flowCount,
    mappings: mappingCount,
    glossary: glossaryCount,
    quizzes: quizCount,
    changelog: changelogCount,
  } = checkContent({
    schemas,
    messages: load("messages"),
    annotations: load("annotations"),
    samples,
    lessons,
    plLessons: loadLessons("lessons/pl"),
    flows: load("flows"),
    mappings: load("mappings"),
    glossary: load("glossary"),
    quizzes: load("quizzes"),
    plQuizzes: load("quizzes/pl"),
    changelog: load("changelog"),
  });
  for (const c of coverage)
    console.log(
      `Coverage ${c.message}: ${c.annotated} of ${c.total} distinct sample element paths annotated`,
    );
  console.log(`Flows: ${flowCount}`);
  console.log(`Mappings: ${mappingCount}`);
  console.log(`Glossary: ${glossaryCount}`);
  console.log(`Quizzes: ${quizCount}`);
  console.log(`Changelog: ${changelogCount}`);
  console.log(`Lessons: ${lessonInfo.count} in ${lessonInfo.modules} modules`);
  const annotationData = load("annotations").map(
    (f) => f.data as { message?: string; byType?: object },
  );
  for (const schema of schemas) {
    const byType = new Set(
      annotationData
        .filter((a) => a.message === schema.id)
        .flatMap((a) => Object.keys(a.byType ?? {})),
    );
    const st = sharedTypes(schema, byType);
    console.log(
      `Shared types ${schema.id}: ${st.overlaid} of ${st.total} overlaid`,
    );
  }
  errors.unshift(...loadErrors);
  if (errors.length) {
    console.error(errors.map((e) => `ERROR ${e}`).join("\n"));
    process.exit(1);
  }
}
