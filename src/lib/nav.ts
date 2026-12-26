export type Section = "course" | "messages" | "flows" | "glossary";

const SECTIONS: Record<string, Section> = {
  "": "course",
  lessons: "course",
  quiz: "course",
  messages: "messages",
  flows: "flows",
  glossary: "glossary",
};

// pages = pageBase(locale), the prefix every page path of that locale starts with
export function navSection(path: string, pages: string): Section | undefined {
  return SECTIONS[path.slice(pages.length).split("/")[0]!];
}
