import type { Locale } from "../i18n/locale.ts";
import { MODULES, type ModuleId } from "./content-schemas.ts";

// The English set defines the lessons; a locale's own file replaces its English twin.
export function resolveLessons<
  E extends { id: string; data: { module: ModuleId; order: number } },
>(
  entries: E[],
  locale: Locale,
): { slug: string; entry: E; fallback: boolean }[] {
  const byId = new Map(entries.map((e) => [e.id, e]));
  return entries
    .filter((e) => e.id.startsWith("en/"))
    .map((en) => {
      const slug = en.id.slice("en/".length);
      const own = byId.get(`${locale}/${slug}`);
      return own
        ? { slug, entry: own, fallback: false }
        : { slug, entry: en, fallback: true };
    })
    .sort(
      (a, b) =>
        MODULES.indexOf(a.entry.data.module) -
          MODULES.indexOf(b.entry.data.module) ||
        a.entry.data.order - b.entry.data.order,
    );
}
