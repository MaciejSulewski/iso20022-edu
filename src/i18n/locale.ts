export type Locale = "en" | "pl";

// Each language under its own name, in the order the list shows them. A Locale without a name fails the type check.
export const LOCALE_NAMES: Record<Locale, string> = {
  en: "English",
  pl: "Polski",
};
export const LOCALES = Object.keys(LOCALE_NAMES) as readonly Locale[];

// English has no URL prefix; every other locale has its own code.
const isPrefix = (s: string) =>
  s !== "en" && (LOCALES as readonly string[]).includes(s);

// English pages have no [...lang] param; the others have their code.
export function localeFromParam(lang: string | undefined): Locale {
  if (lang === undefined) return "en";
  if (isPrefix(lang)) return lang as Locale;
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
  const first = rest.split("/")[0]!;
  const tail = isPrefix(first) ? rest.slice(first.length + 1) : rest;
  return pageBase(to, base) + tail;
}
