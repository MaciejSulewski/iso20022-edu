// Finished lessons, kept in the reader's browser only.
export const KEY = "progress.course";

export function parseDone(raw: string | null): string[] {
  try {
    const v: unknown = JSON.parse(raw ?? "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function loadDone(): string[] {
  try {
    return parseDone(localStorage.getItem(KEY));
  } catch {
    return []; // storage blocked
  }
}

export function saveDone(slugs: string[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(slugs));
  } catch {
    // storage blocked: progress lasts for this page only
  }
}

export function markDone(slug: string): void {
  const done = loadDone();
  if (!done.includes(slug)) saveDone([...done, slug]);
}
