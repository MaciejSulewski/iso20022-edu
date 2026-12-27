// Zod shapes for content files (Project Plan section 3). No Astro import, so tests and scripts can use it.
import { z } from "zod";

const Loc = z.strictObject({
  en: z.string().min(1),
  pl: z.string().min(1).optional(),
});
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "YYYY-MM-DD");
const Overlay = z.strictObject({
  explanation: Loc,
  examples: z.array(z.string()).optional(),
  notes: Loc.optional(),
});

/** Groups of the Messages page, in order. */
export const MESSAGE_GROUPS = [
  "customer-to-bank",
  "between-banks",
  "bank-to-customer",
  "exceptions",
] as const;
export type MessageGroup = (typeof MESSAGE_GROUPS)[number];

/** The lanes of the payment map, left to right. */
export const PARTIES = [
  "debtor",
  "debtorAgent",
  "creditorAgent",
  "creditor",
] as const;

export const MessageSchema = z.strictObject({
  id: z.string(),
  family: z.string(),
  name: z.string(),
  purpose: z.string(),
  plainTitle: z.strictObject({ en: z.string().min(1), pl: z.string().min(1) }),
  group: z.enum(MESSAGE_GROUPS),
  /** Position inside the group. */
  order: z.number().int().min(1),
  /** Who sends it to whom, on the map. */
  route: z
    .strictObject({ from: z.enum(PARTIES), to: z.enum(PARTIES) })
    .refine((r) => r.from !== r.to, { message: "from and to must differ" }),
  mtEquivalent: z.string().optional(),
  sources: z
    .array(z.strictObject({ title: z.string(), url: z.url(), retrieved: day }))
    .min(1),
  lastReviewed: z.strictObject({ date: day, by: z.string() }),
});

export const AnnotationSchema = z.strictObject({
  message: z.string(),
  byPath: z.record(z.string(), Overlay),
  byType: z.record(z.string(), Overlay).default({}),
  codes: z.record(z.string(), z.record(z.string(), Loc)).default({}),
});

export const SampleSchema = z.strictObject({
  id: z.string(),
  message: z.string(),
  file: z.string(),
  title: z.string(),
  scenario: z.string(),
  order: z.number().int(),
});

/** The course modules in order. */
export const MODULES = [
  "money",
  "why",
  "payment",
  "settlement",
  "exceptions",
  "reading",
  "mt",
] as const;
export type ModuleId = (typeof MODULES)[number];

const Sources = z
  .array(
    z.strictObject({
      title: z.string(),
      url: z.url({ protocol: /^https$/ }),
      retrieved: day,
    }),
  )
  .min(1);
const Reviewed = z.strictObject({ date: day, by: z.string() });

export const LessonSchema = z
  .strictObject({
    title: z.string().min(1),
    summary: z.string().min(1),
    module: z.enum(MODULES),
    /** Position inside the module. */
    order: z.number().int().min(1),
    message: z.string().min(1).optional(),
    /** Further messages the lesson is about; `relatedElements` resolve in `message` only. */
    alsoMessages: z.array(z.string().min(1)).default([]),
    /** The tool the lesson sends the reader to. */
    tool: z
      .strictObject({
        kind: z.enum(["message", "flow", "mapping"]),
        id: z.string().min(1),
      })
      .optional(),
    relatedElements: z.array(z.string()).default([]),
    sources: Sources,
    lastReviewed: Reviewed,
  })
  .refine((l) => l.message || l.relatedElements.length === 0, {
    message: "relatedElements needs a message",
  })
  .refine((l) => l.message || l.alsoMessages.length === 0, {
    message: "alsoMessages needs a message",
  });

const FlowStep = z.strictObject({
  from: z.string().min(1),
  to: z.string().min(1),
  title: z.string().min(1),
  text: z.string().min(1),
  message: z.string().optional(),
  /** Full id of the message this step shows; default is the flow's `message`. */
  messageId: z.string().optional(),
  elements: z.array(z.string()).default([]),
  settlement: z.string().optional(),
  /** `true`: the flow's `sample`. A string: the id of a sample of the step's message. */
  sample: z.union([z.literal(true), z.string().min(1)]).optional(),
});

const SourceRefs = z.array(z.number().int().min(0)).min(1);

export const MappingSchema = z.strictObject({
  id: z.string().min(1),
  message: z.string(),
  title: z.string().min(1),
  summary: z.string().min(1),
  lesson: z.string(),
  sources: Sources,
  lastReviewed: Reviewed,
  rows: z.array(
    z.strictObject({
      // quote numeric field labels in YAML; the label is a strict string
      field: z.string().min(1),
      fieldName: z.string().optional(),
      paths: z.array(z.string()).min(1),
      codeList: z.string().optional(),
      codes: z
        .array(z.strictObject({ mt: z.string(), iso: z.string() }))
        .optional(),
      note: z.string().optional(),
      sources: SourceRefs,
    }),
  ),
  additions: z.array(
    z.strictObject({
      paths: z.array(z.string()).min(1),
      note: z.string().min(1),
      sources: SourceRefs,
    }),
  ),
});

export const FlowSchema = z.strictObject({
  id: z.string().min(1),
  message: z.string(),
  title: z.string().min(1),
  summary: z.string().min(1),
  lesson: z.string(),
  sample: z.string().optional(),
  sources: Sources,
  lastReviewed: Reviewed,
  participants: z
    .array(
      z.strictObject({
        id: z.string().min(1),
        role: z.string().min(1),
        who: z.string().min(1),
      }),
    )
    .min(2),
  variants: z
    .array(
      z.strictObject({
        id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
        title: z.string().min(1),
        intro: z.string().min(1),
        notice: z.string().optional(),
        steps: z.array(FlowStep).min(2),
      }),
    )
    .min(1),
});

// A term is either an element of a message, or a word outside any message that names its sources.
export const GlossarySchema = z
  .strictObject({
    id: z.string().min(1),
    term: z.string().min(1),
    plain: z.string().min(1),
    message: z.string().optional(),
    elements: z.array(z.string()).default([]),
    sources: Sources.optional(),
    related: z.array(z.string()).default([]),
    lesson: z.string().optional(),
    lastReviewed: Reviewed,
  })
  .refine(
    (t) =>
      t.message
        ? t.elements.length > 0 && !t.sources
        : t.elements.length === 0 && !!t.sources,
    { message: "a term needs a message with elements, or sources" },
  );

export const QuizSchema = z
  .strictObject({
    id: z.string().min(1),
    message: z.string().optional(),
    title: z.string().min(1),
    summary: z.string().min(1),
    module: z.enum(MODULES),
    lastReviewed: Reviewed,
    questions: z
      .array(
        z.strictObject({
          id: z.string().min(1),
          prompt: z.string().min(1),
          options: z.array(z.string().min(1)).min(3).max(4),
          answer: z.number().int().min(0),
          explanation: z.string().min(1),
          lesson: z.string().optional(),
          elements: z.array(z.string()).default([]),
        }),
      )
      .min(4)
      .max(8),
  })
  .refine((q) => q.message || q.questions.every((x) => !x.elements.length), {
    message: "elements need a message",
  });

/** A quiz in another language: text only. The answer, lesson and elements come from the English quiz. */
export const QuizTextSchema = z.strictObject({
  id: z.string().min(1),
  title: z.string().min(1),
  summary: z.string().min(1),
  lastReviewed: Reviewed,
  questions: z.array(
    z.strictObject({
      id: z.string().min(1),
      prompt: z.string().min(1),
      options: z.array(z.string().min(1)),
      explanation: z.string().min(1),
    }),
  ),
});

export const ChangelogSchema = z.strictObject({
  id: z.string().regex(/^\d{4}-\d{2}-\d{2}-[a-z0-9-]+$/, "YYYY-MM-DD-slug"),
  date: day,
  title: z.string().min(1),
  summary: z.string().min(1),
  messages: z.array(z.string()).default([]),
});
