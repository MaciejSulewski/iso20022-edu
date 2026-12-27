// Finished lessons and best quiz results, kept in the reader's browser only.
export const KEY = "progress.course";
export const QUIZ_KEY = "progress.quiz";

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null; // storage blocked
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage blocked: progress lasts for this page only
  }
}

export function parseDone(raw: string | null): string[] {
  try {
    const v: unknown = JSON.parse(raw ?? "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function loadDone(): string[] {
  return parseDone(read(KEY));
}

export function saveDone(slugs: string[]): void {
  write(KEY, slugs);
}

export function markDone(slug: string): void {
  const done = loadDone();
  if (!done.includes(slug)) saveDone([...done, slug]);
}

export function firstOpen(slugs: string[], done: string[]): string | undefined {
  return slugs.find((s) => !done.includes(s));
}

export type Result = { correct: number; total: number };

const isResult = (v: unknown): v is Result => {
  const { correct, total } = (v ?? {}) as Partial<Result>;
  return (
    Number.isInteger(correct) &&
    Number.isInteger(total) &&
    total! > 0 &&
    correct! >= 0 &&
    correct! <= total!
  );
};

// a Map, so that an id such as "toString" finds no inherited property
export function parseResults(raw: string | null): Map<string, Result> {
  try {
    const v: unknown = JSON.parse(raw ?? "{}");
    if (typeof v !== "object" || v === null || Array.isArray(v))
      return new Map();
    return new Map(
      Object.entries(v).flatMap(([id, r]) =>
        isResult(r) ? [[id, { correct: r.correct, total: r.total }]] : [],
      ),
    );
  } catch {
    return new Map();
  }
}

export function loadResults(): Map<string, Result> {
  return parseResults(read(QUIZ_KEY));
}

/** Keeps the best attempt. Another total means the quiz changed, so the new result replaces the old. */
export function saveResult(id: string, { correct, total }: Result): void {
  const all = loadResults();
  const old = all.get(id);
  if (old?.total === total && old.correct >= correct) return;
  write(QUIZ_KEY, Object.fromEntries(all.set(id, { correct, total })));
}

export function passed({ correct, total }: Result): boolean {
  return correct * 5 >= total * 4; // 80%, in whole numbers
}
