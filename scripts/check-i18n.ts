// Browser check for the Polish mirror: every page has a twin, the right lang, Polish links, a language list
// and alternates that lead to its twin; every lesson and quiz in Polish when it has a translation, else in English with the notice; the score
// of each translated quiz; a glossary page (still English); the Polish home page; search in Polish. Expected values come from
// the content files. Needs a built dist.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { parse as parseYaml } from "yaml";
import { chromium, type Page } from "playwright";
import { LOCALE_NAMES, LOCALES } from "../src/i18n/locale.ts";
import { BASE, DIST, serveDist } from "./serve-dist.ts";
import { throttle, verifying } from "./ui-wait.ts";

const PL = `${BASE}pl/`;
const ui = JSON.parse(readFileSync("src/i18n/ui.pl.json", "utf8")) as Record<
  | "lang.fallback"
  | "home.title"
  | "nav.course"
  | "nav.messages"
  | "nav.flows"
  | "nav.glossary"
  | "palette.group.pages"
  | "quiz.check"
  | "quiz.score",
  string
>;
const en_ui = JSON.parse(
  readFileSync("src/i18n/ui.en.json", "utf8"),
) as typeof ui;
type Text = { title: string; summary: string };
type Quiz = Text & {
  questions: {
    id: string;
    prompt: string;
    options: string[];
    answer: number;
    explanation: string;
  }[];
};
const lesson = (file: string) =>
  parseYaml(
    readFileSync(`src/content/lessons/${file}`, "utf8").split(/^---$/m)[1]!,
  ) as Text;
const quiz = (file: string) =>
  parseYaml(readFileSync(`src/content/quizzes/${file}`, "utf8")) as Quiz;
const idsIn = (dir: string, ext: string) =>
  readdirSync(`src/content/${dir}`)
    .filter((f) => f.endsWith(ext))
    .map((f) => f.slice(0, -ext.length));

// dist file -> site path: "lessons/x/index.html" -> "/iso20022-edu/lessons/x/"
const files = (readdirSync(DIST, { recursive: true }) as string[])
  .filter((f) => f.endsWith(".html"))
  .map((f) => f.replaceAll("\\", "/"));
const path = (f: string) => BASE + f.replace(/(^|\/)index\.html$/, "$1");
const en = files
  .filter(
    (f) => !f.startsWith("pl/") && f !== "404.html" && !f.startsWith("dev/"),
  )
  .map(path)
  .sort();
const pl = files
  .filter((f) => f.startsWith("pl/"))
  .map(path)
  .sort();
const twin = (p: string) =>
  p.startsWith(PL) ? BASE + p.slice(PL.length) : PL + p.slice(BASE.length);

const { server, url } = await serveDist();
const origin = new URL(url).origin;
const browser = await chromium.launch();
let bad = 0;
const check = (ok: boolean, what: string) => {
  console.log(`${ok ? "ok  " : "FAIL"} ${what}`);
  if (!ok) bad++;
};
const settle = verifying(check);

try {
  // 1. twins
  const plAsEn = pl.map(twin).sort();
  const missing = [
    ...en.filter((p) => !plAsEn.includes(p)).map((p) => `no pl twin: ${p}`),
    ...plAsEn
      .filter((p) => !en.includes(p))
      .map((p) => `no en twin: ${twin(p)}`),
  ];
  check(
    en.length > 0 && missing.length === 0,
    `1. ${en.length} English pages and ${pl.length} Polish pages are twins${missing.length ? `: ${missing.join(", ")}` : ""}`,
  );

  // 2-4: static reads, JS off
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  const wrongLang: string[] = [];
  const leaks: string[] = [];
  const switches: string[] = [];
  for (const p of [...en, ...pl]) {
    await page.goto(origin + p);
    const s = await page.evaluate(() => ({
      lang: document.documentElement.lang,
      // same-site page links (no asset, no external, no pure #hash), minus the switch to English
      links: [...document.querySelectorAll("a[href]:not([hreflang=en])")]
        .filter((a) => !a.getAttribute("href")!.startsWith("#"))
        .map((a) => new URL(a.getAttribute("href")!, location.href))
        .filter(
          (u) =>
            u.origin === location.origin &&
            !/\.(css|js|json|svg|png|ico|xml|txt|webmanifest)$/i.test(
              u.pathname,
            ),
        )
        .map((u) => u.pathname),
      list: [...document.querySelectorAll("header details a")].map((a) => [
        a.textContent?.trim(),
        a.getAttribute("hreflang"),
        a.getAttribute("lang"),
        new URL(a.getAttribute("href")!, location.href).pathname,
        a.getAttribute("aria-current"),
        !!a.querySelector("svg[aria-hidden=true]:not(.invisible)"),
      ]),
      current:
        document.querySelector("header summary span")?.textContent ?? null,
      alternates: [
        ...document.querySelectorAll("link[rel=alternate][hreflang]"),
      ].map((a) => [
        a.getAttribute("hreflang"),
        new URL(a.getAttribute("href")!).pathname,
      ]),
    }));
    const isPl = p.startsWith(PL);
    if (s.lang !== (isPl ? "pl" : "en"))
      wrongLang.push(`${p} lang="${s.lang}"`);
    if (isPl)
      for (const l of s.links.filter((l) => !l.startsWith(PL)))
        leaks.push(`${p} -> ${l}`);
    const here = isPl ? "pl" : "en";
    // built here, not with switchHref: that is what is under test
    const tail = p.slice((isPl ? PL : BASE).length);
    const to = LOCALES.map(
      (l) => [l, `${BASE}${l === "en" ? "" : `${l}/`}${tail}`] as const,
    );
    const want = {
      list: to.map(([l, href]) => [
        LOCALE_NAMES[l],
        l,
        l,
        href,
        l === here ? "true" : null,
        l === here,
      ]),
      current: LOCALE_NAMES[here],
      alternates: [...to, ["x-default", `${BASE}${tail}`]],
    };
    const got = {
      list: s.list,
      current: s.current,
      alternates: s.alternates,
    };
    if (JSON.stringify(got) !== JSON.stringify(want))
      switches.push(`${p} -> ${JSON.stringify(got)}`);
  }
  await page.goto(`${origin}${BASE}404.html`);
  const lists404 = await page.locator("header details, header summary").count();
  await ctx.close();
  check(
    wrongLang.length === 0,
    `2. every Polish page has lang="pl" and every English page lang="en"${wrongLang.length ? `: ${wrongLang.join(", ")}` : ""}`,
  );
  check(
    leaks.length === 0,
    `3. every same-site link on a Polish page stays under ${PL}${leaks.length ? `: ${leaks.join(", ")}` : ""}`,
  );
  check(
    switches.length === 0,
    `4. every page's language list (${LOCALES.join(", ")}; the current one marked) and alternates lead to it in each language${switches.length ? `: ${switches.slice(0, 3).join(", ")} (${switches.length} pages)` : ""}`,
  );
  check(lists404 === 0, `4b. the 404 page has no language list (${lists404})`);

  const open = async (to: string) => {
    const p = await (await browser.newContext()).newPage();
    await throttle(p);
    await p.goto(origin + to, { waitUntil: "networkidle" });
    return p;
  };
  const textState = () => {
    const langOf = (e: Element | null) =>
      e?.closest("[lang]")?.getAttribute("lang") ?? "";
    const h1 = document.querySelector("main h1");
    const summary = h1?.nextElementSibling ?? null;
    return {
      h1: h1?.textContent?.trim() ?? "",
      h1Lang: langOf(h1),
      summary: summary?.textContent?.trim() ?? "",
      summaryLang: langOf(summary),
      paras: [...document.querySelectorAll("main p")].map(
        (e) => e.textContent?.trim() ?? "",
      ),
    };
  };
  // the page of a lesson or quiz: Polish without the notice when translated, else English with it
  const checkText = (p: Page, where: string, text: Text, lang: string) =>
    settle(
      p,
      `${where} shows "${text.title}" and its summary in lang="${lang}", ${lang === "pl" ? "no" : "with the"} fallback notice`,
      textState,
      (s) =>
        s.h1 === text.title &&
        s.h1Lang === lang &&
        s.summary === text.summary &&
        s.summaryLang === lang &&
        s.paras.includes(ui["lang.fallback"]) === (lang === "en"),
    );

  // 5. every lesson
  const lessons = idsIn("lessons/en", ".md");
  for (const slug of lessons) {
    const lang = existsSync(`src/content/lessons/pl/${slug}.md`) ? "pl" : "en";
    const p = await open(`${PL}lessons/${slug}/`);
    const where = `5. /pl/lessons/${slug}/`;
    await checkText(p, where, lesson(`${lang}/${slug}.md`), lang);
    await p.context().close();
  }

  // 6. every quiz; a translated one also shows its questions and gives full marks for the right answers
  const quizzes = idsIn("quizzes", ".yaml");
  const plQuizzes = idsIn("quizzes/pl", ".yaml");
  check(
    idsIn("lessons/pl", ".md").length > 0 && plQuizzes.length > 0,
    "5-6. there is a Polish lesson and a Polish quiz to check",
  );
  for (const id of quizzes) {
    const translated = plQuizzes.includes(id);
    const english = quiz(`${id}.yaml`);
    const text = translated ? quiz(`pl/${id}.yaml`) : english;
    const p = await open(`${PL}quiz/${id}/`);
    const where = `6. /pl/quiz/${id}/`;
    await checkText(p, where, text, translated ? "pl" : "en");
    if (translated) {
      const want = text.questions.map((q, i) => ({
        prompt: `${i + 1}. ${q.prompt}`,
        options: q.options,
      }));
      const ready = await settle(
        p,
        `${where} shows the ${want.length} Polish questions with their options`,
        () => ({
          hydrated: !document.querySelector("astro-island[ssr]"),
          questions: [...document.querySelectorAll("[data-quiz-question]")].map(
            (li) => ({
              prompt: li.querySelector("legend")?.textContent ?? "",
              options: [...li.querySelectorAll("label")].map(
                (l) => l.textContent ?? "",
              ),
            }),
          ),
        }),
        (s) =>
          s.hydrated && JSON.stringify(s.questions) === JSON.stringify(want),
      );
      if (ready) {
        for (const q of english.questions)
          await p
            .locator(
              `[data-quiz-question="${q.id}"] input[value="${q.answer}"]`,
            )
            .check();
        await p.getByRole("button", { name: ui["quiz.check"] }).click();
        const total = String(english.questions.length);
        const score = ui["quiz.score"]
          .replace("{n}", total)
          .replace("{total}", total);
        await settle(
          p,
          `${where} with every right answer says "${score}" and shows the Polish explanations`,
          () => ({
            status:
              document.querySelector("[data-quiz-status]")?.textContent ?? "",
            results: [...document.querySelectorAll("[data-quiz-result]")].map(
              (r) =>
                [...r.querySelectorAll("p")].map((e) => e.textContent ?? ""),
            ),
          }),
          (s) =>
            s.status === score &&
            s.results.length === text.questions.length &&
            s.results.every((r, i) =>
              r.includes(text.questions[i]!.explanation),
            ),
        );
      }
    }
    await p.context().close();
  }

  // 7. a glossary page: the glossary has no translations, so the notice stays covered when the course is all Polish
  const termId = idsIn("glossary", ".yaml")[0]!;
  const { term } = parseYaml(
    readFileSync(`src/content/glossary/${termId}.yaml`, "utf8"),
  ) as { term: string };
  await settle(
    await open(`${PL}glossary/${termId}/`),
    `7. /pl/glossary/${termId}/ shows "${term}" in lang="en" with the fallback notice`,
    textState,
    (s) =>
      s.h1 === term &&
      s.h1Lang === "en" &&
      s.paras.includes(ui["lang.fallback"]),
  );

  // 8. the Polish home page, JS on
  const c = await open(PL);
  await settle(
    c,
    `8. /pl/ shows the h1 "${ui["home.title"]}"`,
    () => document.querySelector("main h1")?.textContent?.trim() ?? "",
    (h) => h === ui["home.title"],
  );

  // 9. search on a Polish page finds the Polish lessons, each by its own title
  await c.keyboard.press("Control+K");
  const pageRows = (name: string) =>
    [...document.querySelectorAll("dialog[data-palette] [role=group]")]
      .filter((g) => g.firstElementChild?.textContent === name)
      .flatMap((g) => [...g.querySelectorAll("[role=option]")])
      .map((o) => o.textContent ?? "");
  for (const slug of idsIn("lessons/pl", ".md")) {
    const { title } = lesson(`pl/${slug}.md`);
    // the previous title's rows may still be up: they must be gone before the next search
    await c.getByRole("combobox").fill("");
    await settle(
      c,
      `9. /pl/: an empty search lists nothing under ${ui["palette.group.pages"]}`,
      pageRows,
      (rows) => rows.length === 0,
      ui["palette.group.pages"],
    );
    await c.getByRole("combobox").fill(title);
    await settle(
      c,
      `9. /pl/: searching "${title}" lists that lesson under ${ui["palette.group.pages"]}`,
      pageRows,
      (rows) => rows.some((r) => r.startsWith(title)),
      ui["palette.group.pages"],
    );
  }

  // 10. the header navigation on a phone: all four links on screen, no sideways scroll
  for (const [home, strings] of [
    [BASE, en_ui],
    [PL, ui],
  ] as const) {
    const want = (["course", "messages", "flows", "glossary"] as const).map(
      (id) =>
        `${strings[`nav.${id}`]} ${home}${id === "course" ? "" : `${id}/`}`,
    );
    const m = await (
      await browser.newContext({ viewport: { width: 375, height: 800 } })
    ).newPage();
    await throttle(m);
    await m.goto(origin + home, { waitUntil: "networkidle" });
    await settle(
      m,
      `10. ${home} at 375 px: the header shows ${want.join(", ")}; no sideways scroll`,
      () => ({
        wide:
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
        visible: [
          ...document.querySelectorAll<HTMLAnchorElement>("header nav a"),
        ]
          .filter((a) => {
            const r = a.getBoundingClientRect();
            return (
              a.checkVisibility() &&
              r.width > 0 &&
              r.left >= 0 &&
              r.right <= document.documentElement.clientWidth
            );
          })
          .map((a) => `${a.textContent?.trim()} ${a.pathname}`),
      }),
      (s) => s.wide <= 0 && JSON.stringify(s.visible) === JSON.stringify(want),
    );
    await m.context().close();
  }
} finally {
  await browser.close();
  server.close();
}
if (bad) process.exit(1);
