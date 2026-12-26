// Browser check for the lessons: the course on the home page, lesson page structure, related-element deep
// links, the walk through the course, palette search. Expected values come from the front matter and the
// quiz YAML. Needs a built dist (npm run build, which also runs Pagefind).
import { readdirSync, readFileSync } from "node:fs";
import { parse as parseYaml } from "yaml";
import { chromium } from "playwright";
import { LessonSchema, QuizSchema } from "../src/lib/content-schemas.ts";
import { afterLesson, afterQuiz, buildCourse } from "../src/lib/course.ts";
import type { Next } from "../src/lib/course.ts";
import { toolLabelKey, toolPath } from "../src/lib/lesson-tools.ts";
import { resolveLessons } from "../src/lib/lessons.ts";
import { serveDist } from "./serve-dist.ts";
import { verifying } from "./ui-wait.ts";

const { server, url } = await serveDist();
const BASE = "/iso20022-edu/";
const ui = JSON.parse(readFileSync("src/i18n/ui.en.json", "utf8")) as Record<
  string,
  string
>;
const entries = readdirSync("src/content/lessons/en").map((f) => ({
  id: `en/${f.replace(/\.md$/, "")}`,
  data: LessonSchema.parse(
    parseYaml(
      readFileSync(`src/content/lessons/en/${f}`, "utf8").split(/^---$/m)[1]!,
    ),
  ),
}));
const quizzes = readdirSync("src/content/quizzes").map((f) => {
  const data = QuizSchema.parse(
    parseYaml(readFileSync(`src/content/quizzes/${f}`, "utf8")),
  );
  return { id: data.id, data };
});
const LESSONS = resolveLessons(entries, "en");
const course = buildCourse(LESSONS, quizzes);
const lessonPath = (slug: string) => `${BASE}lessons/${slug}/`;
const pathOf = (n: Next) =>
  n.kind === "lesson"
    ? lessonPath(n.slug)
    : n.kind === "quiz"
      ? `${BASE}quiz/${n.id}/`
      : BASE;
const FIRST = LESSONS[0]!;
const LESSON = `${url}lessons/${FIRST.slug}/`;
const TITLE = FIRST.entry.data.title;
const PHRASE = "exchanging"; // a word only this lesson uses, so the glossary pages do not crowd it out

const browser = await chromium.launch();
let bad = 0;
const check = (ok: boolean, what: string) => {
  console.log(`${ok ? "ok  " : "FAIL"} ${what}`);
  if (!ok) bad++;
};
const settle = verifying(check);
const page = async (width: number, to: string) => {
  const p = await (
    await browser.newContext({ viewport: { width, height: 900 } })
  ).newPage();
  await p.goto(to, { waitUntil: "networkidle" });
  return p;
};

try {
  // 1. the home page lists exactly the modules, lessons and quizzes of the course, in order
  const home = await page(1280, url);
  const want = course.map((m) => ({
    id: `module-${m.id}`,
    title: `${m.number}. ${ui[`course.${m.id}.title`]}`,
    links: [
      ...m.lessons.map((l) => lessonPath(l.slug)),
      ...(m.quiz ? [`${BASE}quiz/${m.quiz}/`] : []),
    ],
  }));
  await settle(
    home,
    `home page: modules ${course.map((m) => m.id).join(", ")} with their lessons and quizzes, in order`,
    () =>
      [...document.querySelectorAll("main section[id^=module-]")].map((s) => ({
        id: s.id,
        title: s.querySelector("h2")?.textContent?.trim(),
        links: [...s.querySelectorAll("a")].map(
          (a) => (a as HTMLAnchorElement).pathname,
        ),
      })),
    (s) => JSON.stringify(s) === JSON.stringify(want),
  );
  await settle(
    home,
    "home page: the start link goes to the first lesson",
    () =>
      document.querySelector<HTMLAnchorElement>("a[data-course-start]")
        ?.pathname,
    (p) => p === lessonPath(FIRST.slug),
  );

  for (const l of LESSONS) {
    const { slug } = l;
    const { title, tool, message, relatedElements } = l.entry.data;
    // 2. the lesson page
    const p = await page(1280, `${url}lessons/${slug}/`);
    await settle(
      p,
      `lesson ${slug}: one h1 with the title, the draft notice, Sources with at least one link`,
      () => ({
        h1: [...document.querySelectorAll("h1")].map((h) =>
          h.textContent?.trim(),
        ),
        draft: document.body.textContent!.includes(
          "AI-drafted from public sources and checked by an AI reviewer, not by a human expert.",
        ),
        sources: document.querySelectorAll("#sources ~ ul a[href^='https://']")
          .length,
      }),
      (s) =>
        s.h1.length === 1 && s.h1[0] === title && s.draft && s.sources >= 1,
    );

    // 2b. the tool link at the end of the lesson: its wording and target (a lesson without a tool has none)
    const wantTool = tool
      ? [{ text: ui[toolLabelKey(tool.kind)], path: BASE + toolPath(tool) }]
      : [];
    await settle(
      p,
      `${slug}: the tool link is ${JSON.stringify(wantTool)}`,
      () =>
        [...document.querySelectorAll("article > p > a")]
          .filter((a) => a.textContent?.trim().startsWith("Open the"))
          .map((a) => ({
            text: a.textContent?.trim(),
            path: (a as HTMLAnchorElement).pathname,
          })),
      (links) => JSON.stringify(links) === JSON.stringify(wantTool),
    );

    // 3. related-element links point into the workspace and select the element
    if (!relatedElements.length) continue;
    const workspace = `${BASE}messages/${message}/`;
    await settle(
      p,
      `${slug}: related-element links go to ${workspace}#<path>`,
      () =>
        [...document.querySelectorAll("#related ~ ul a")].map(
          (a) =>
            (a as HTMLAnchorElement).pathname + (a as HTMLAnchorElement).hash,
        ),
      (links) =>
        links.join() ===
        relatedElements.map((path) => `${workspace}#${path}`).join(),
    );
    const first = relatedElements[0]!;
    const target = `${url}messages/${message}/#${first}`;
    await p.locator("#related ~ ul a").first().click();
    await p.waitForURL(target).catch(() => {}); // a miss shows up in the settled read below
    await settle(
      p,
      `${slug}: following the first related link selects ${first} in the tree`,
      (path) => ({
        tree: !!document.querySelector(
          `[role=treeitem][aria-selected='true'][data-path="${path}"]`,
        ),
        url: location.pathname + location.hash,
      }),
      (s) => s.tree && s.url === `${workspace}#${first}`,
      first,
    );
  }

  // 3b. the forward link walks the course from the first lesson to the end, through the quizzes
  const w = await page(1280, LESSON);
  await settle(
    w,
    "the first lesson has no previous link",
    () => document.querySelectorAll("a[rel=prev]").length,
    (n) => n === 0,
  );
  let at: Next = { kind: "lesson", slug: FIRST.slug };
  for (let i = 0; at.kind !== "end"; i++) {
    const next: Next =
      at.kind === "lesson"
        ? afterLesson(course, at.slug)
        : afterQuiz(course, at.id);
    // a quiz at the very end has no forward link: its way out is "Back to the course"
    if (at.kind === "quiz" && next.kind === "end") break;
    const link = w.locator(
      at.kind === "lesson" ? "a[data-done]" : "a[rel=next]",
    );
    const done = at.kind === "lesson" ? at.slug : undefined;
    if (done)
      await settle(
        w,
        `step ${i + 1}: the forward link's data-done is ${done}`,
        () => document.querySelector<HTMLElement>("a[data-done]")?.dataset.done,
        (d) => d === done,
      );
    await link.click();
    await w.waitForURL(new URL(pathOf(next), url).href).catch(() => {});
    await settle(
      w,
      `step ${i + 1}: forward goes to ${pathOf(next)}`,
      () => location.pathname,
      (p) => p === pathOf(next),
    );
    at = next;
  }

  // 3c. previous goes back one lesson, across modules
  const last = LESSONS.at(-1)!;
  const b = await page(1280, `${url}lessons/${last.slug}/`);
  for (const l of LESSONS.slice(0, -1).reverse()) {
    await b.locator("a[rel=prev]").click();
    await b.waitForURL(`${url}lessons/${l.slug}/`).catch(() => {});
    await settle(
      b,
      `Previous walks back to ${l.slug}`,
      () => location.pathname,
      (p) => p === lessonPath(l.slug),
    );
  }

  // 4. Ctrl+K finds the lesson under Pages, and Enter opens it
  const q = await page(1280, url);
  await q.keyboard.press("Control+K");
  await q.getByRole("combobox").fill(PHRASE);
  const view = (t: string) => {
    const d = document.querySelector("dialog[data-palette]")!;
    const group = [...d.querySelectorAll("[role=group]")].find(
      (g) => g.firstElementChild?.textContent === "Pages",
    );
    const opts = [...d.querySelectorAll("[role=option]")];
    return {
      pages: group
        ? [...group.querySelectorAll("[role=option]")].map(
            (o) => o.textContent ?? "",
          )
        : [],
      all: opts.map((o) => o.textContent ?? ""),
      active: opts.findIndex((o) => o.getAttribute("aria-selected") === "true"),
      activeText:
        opts.find((o) => o.getAttribute("aria-selected") === "true")
          ?.textContent ?? "",
      t,
    };
  };
  await settle(
    q,
    `searching "${PHRASE}" lists the lesson in the Pages group, titled "${TITLE}"`,
    view,
    (s) => s.pages.some((x) => x.startsWith(TITLE)),
    TITLE,
  );
  // walk to the lesson row one key press at a time, waiting for each move to settle
  const target = (await q.evaluate(view, TITLE)).all.findIndex((x) =>
    x.startsWith(TITLE),
  );
  for (let k = 1; k <= target; k++) {
    await q.keyboard.press("ArrowDown");
    await settle(q, `row ${k} is active`, view, (v) => v.active === k, TITLE);
  }
  await q.keyboard.press("Enter");
  await q.waitForURL(LESSON, { timeout: 5000 }).then(
    () => check(true, "Enter on the lesson hit opens the lesson page"),
    () =>
      check(false, `Enter on the lesson hit opens the lesson (at ${q.url()})`),
  );
} finally {
  await browser.close();
  server.close();
}
if (bad) process.exit(1);
