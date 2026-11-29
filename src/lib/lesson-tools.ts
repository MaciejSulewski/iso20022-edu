// Where each Start-here step's tool lives, so the home page and the lesson pages agree.
// The workspace steps open the lesson's message; flow, mapping and quiz open the one entry whose `message` and `lesson` match.
type ToolRef = { id: string; message: string; lesson: string };
type Tools = { flows: ToolRef[]; mappings: ToolRef[]; quizzes: ToolRef[] };

const ENTRIES = {
  flow: ["flows", "flows/"],
  mapping: ["mappings", "mappings/"],
  quiz: ["quizzes", "quiz/"],
} as const;

// Path relative to the page base; undefined for the `lesson` step. Throws when a flow/mapping/quiz step has zero or several entries.
export function toolPath(
  lesson: { slug: string; step: string; message: string },
  tools: Tools,
): string | undefined {
  if (lesson.step === "lesson") return undefined;
  if (!(lesson.step in ENTRIES)) return `messages/${lesson.message}/`;
  const [key, dir] = ENTRIES[lesson.step as keyof typeof ENTRIES];
  const hits = tools[key].filter(
    (r) => r.message === lesson.message && r.lesson === lesson.slug,
  );
  const [hit] = hits;
  if (!hit || hits.length > 1)
    throw new Error(
      `Start-here step "${lesson.step}" for lesson "${lesson.slug}" (${lesson.message}) needs one ${key} entry, found ${hits.length}`,
    );
  return `${dir}${hit.id}/`;
}

// ui.en.json key of the lesson page's tool link text; a step not listed uses the workspace wording
export const toolLabelKey = (step: string) =>
  step === "flow"
    ? ("lesson.toolFlow" as const)
    : step === "mapping"
      ? ("lesson.toolMapping" as const)
      : step === "quiz"
        ? ("lesson.toolQuiz" as const)
        : ("lesson.tool" as const);
