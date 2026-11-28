export type Locale = "en" | "pl";

export const LOCALES: readonly Locale[] = ["en", "pl"];

// English pages have no [...lang] param; Polish pages have "pl".
export function localeFromParam(lang: string | undefined): Locale {
  if (lang === undefined) return "en";
  if (lang === "pl") return "pl";
  throw new Error(`Unknown locale: ${lang}`);
}

// `?.`: import.meta.env is undefined under plain `node --test`.
export function pageBase(
  locale: Locale,
  base: string = import.meta.env?.BASE_URL,
): string {
  return locale === "en" ? base : `${base}${locale}/`;
}

export function switchHref(
  pathname: string,
  to: Locale,
  base: string = import.meta.env?.BASE_URL,
): string {
  if (!pathname.startsWith(base))
    throw new Error(`Path ${pathname} is outside base ${base}`);
  const rest = pathname.slice(base.length);
  const tail = rest === "pl" || rest.startsWith("pl/") ? rest.slice(3) : rest;
  return pageBase(to, base) + tail;
}
