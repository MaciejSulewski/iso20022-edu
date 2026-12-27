// Scoring and translation of the quiz. Pure: no DOM, no Astro.
import type { z } from "zod";
import type { QuizSchema, QuizTextSchema } from "./content-schemas.ts";

type Quiz = z.infer<typeof QuizSchema>;

/** The quiz with the translated text put over it, or the English quiz when there is no translation. */
export function localizeQuiz(
  quiz: Quiz,
  text: z.infer<typeof QuizTextSchema> | undefined,
): Quiz & { fallback: boolean } {
  if (!text) return { ...quiz, fallback: true };
  // check-content makes sure that every question has its translation
  const byId = new Map(text.questions.map((q) => [q.id, q]));
  return {
    ...quiz,
    ...text,
    questions: quiz.questions.map((q) => ({ ...q, ...byId.get(q.id) })),
    fallback: false,
  };
}

export type Verdict = "right" | "wrong" | "skipped";

export type Scored = { correct: number; total: number; results: Verdict[] };

/** picks[i] is the chosen option index of question i, or undefined. An index outside the options counts as skipped. */
export function score(
  questions: { options: string[]; answer: number }[],
  picks: (number | undefined)[],
): Scored {
  const results = questions.map((q, i): Verdict => {
    const p = picks[i];
    if (
      p === undefined ||
      !Number.isInteger(p) ||
      p < 0 ||
      p >= q.options.length
    )
      return "skipped";
    return p === q.answer ? "right" : "wrong";
  });
  return {
    correct: results.filter((r) => r === "right").length,
    total: questions.length,
    results,
  };
}
