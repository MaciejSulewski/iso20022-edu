import en from "./ui.en.json" with { type: "json" };
import pl from "./ui.pl.json" with { type: "json" };
import type { Locale } from "./locale.ts";

export type UiKey = keyof typeof en;

const strings: Record<Locale, Record<string, string | undefined>> = { en, pl };

export function t(key: UiKey, locale: Locale = "en"): string {
  const value = strings[locale][key];
  if (value === undefined) throw new Error(`Missing i18n key: ${key}`);
  return value;
}
