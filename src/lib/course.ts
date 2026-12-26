// The course: lessons grouped in modules, and what comes after each lesson and quiz.
import { MODULES, type ModuleId } from "./content-schemas.ts";

type HasModule = { data: { module: ModuleId } };
export type CourseModule<L> = {
  id: ModuleId;
  number: number;
  lessons: L[];
  quiz: string | undefined;
};
export type Next =
  | { kind: "lesson"; slug: string }
  | { kind: "quiz"; id: string }
  | { kind: "end" };

export function buildCourse<L extends { slug: string; entry: HasModule }>(
  lessons: L[], // already in course order (resolveLessons)
  quizzes: ({ id: string } & HasModule)[],
): CourseModule<L>[] {
  const course = MODULES.map((id) => ({
    id,
    lessons: lessons.filter((l) => l.entry.data.module === id),
  }))
    .filter((m) => m.lessons.length > 0)
    .map((m, number): CourseModule<L> => ({ ...m, number, quiz: undefined }));
  for (const q of quizzes) {
    const m = course.find((m) => m.id === q.data.module);
    if (!m || m.quiz)
      throw new Error(
        `quiz "${q.id}": module "${q.data.module}" ${m ? "already has a quiz" : "has no lessons"}`,
      );
    m.quiz = q.id;
  }
  return course;
}

type Course = CourseModule<{ slug: string }>[];

/** The first lesson of the module at `index`, or the end of the course. */
function startOf(course: Course, index: number): Next {
  const slug = course[index]?.lessons[0]?.slug;
  return slug ? { kind: "lesson", slug } : { kind: "end" };
}

export function afterLesson(course: Course, slug: string): Next {
  for (const m of course) {
    const i = m.lessons.findIndex((l) => l.slug === slug);
    if (i < 0) continue;
    const next = m.lessons[i + 1];
    if (next) return { kind: "lesson", slug: next.slug };
    return m.quiz
      ? { kind: "quiz", id: m.quiz }
      : startOf(course, m.number + 1);
  }
  return { kind: "end" };
}

export function afterQuiz(course: Course, id: string): Next {
  const m = course.find((m) => m.quiz === id);
  return m ? startOf(course, m.number + 1) : { kind: "end" };
}

export function firstOpen(slugs: string[], done: string[]): string | undefined {
  return slugs.find((s) => !done.includes(s));
}
