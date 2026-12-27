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
const quizzes = readdirSync("src/content/quizzes")
  .filter((f) => f.endsWith(".yaml")) // pl/ holds the translations
  .map((f) => {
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
const PHRASE = "groceries"; // a word only this lesson uses, so the glossary pages do not crowd it out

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

  const skip = ui["home.skip"]!.replace("{title}", ui["course.why.title"]!);
  await settle(
    home,
    `home page: "${skip}"`,
    () =>
      document
        .querySelector("main a[href='#module-why']")
        ?.closest("p")
        ?.textContent?.replace(/\s+/g, " ")
        .trim(),
    (s) => s === skip,
  );

  // 1b. on a phone, each row reads number, checkbox, title, with the number on the title's first line
  const phone = await page(390, url);
  await settle(
    phone,
    "home page at 390 px: every lesson row is its number, checkbox and title, in that order",
    () =>
      [...document.querySelectorAll("main section[id^=module-] li")].map(
        (li) => {
          const num = li.querySelector("span");
          const box = li.querySelector("input")!.getBoundingClientRect();
          const a = li.querySelector("a")!;
          // the text's own first rect for both: a box can hide spilling text, and its top varies by font
          const text = (el: Element) => {
            const range = document.createRange();
            range.selectNodeContents(el);
            return range.getClientRects()[0]!;
          };
          const line = text(a);
          const n = num && text(num);
          return {
            path: a.pathname,
            number: num?.textContent ?? null,
            numberFirst: !!n && n.right <= box.left,
            boxFirst: box.right <= line.left,
            sameLine: !!n && Math.abs(n.top - line.top) <= 2,
          };
        },
      ),
    (rows) =>
      JSON.stringify(rows) ===
      JSON.stringify(
        course.flatMap((m) =>
          m.lessons.map((l, i) => ({
            path: lessonPath(l.slug),
            number: `${i + 1}.`,
            numberFirst: true,
            boxFirst: true,
            sameLine: true,
          })),
        ),
      ),
  );
  await phone.context().close();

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

  // 5. progress: the start link, the status line and the ticks follow what this browser has stored
  const N = LESSONS.length;
  const SECOND = LESSONS[1]!;
  const str = (key: string) => ui[key] ?? `missing ${key}`;
  const statusOf = (done: number) =>
    str("course.progress")
      .replace("{done}", String(done))
      .replace("{total}", String(N));
  const startAtFirst = {
    text: str("course.start"),
    path: lessonPath(FIRST.slug),
  };
  // `ready`: the checkboxes are enabled only once the island has read the storage
  const state = () => {
    const a = document.querySelector<HTMLAnchorElement>("a[data-course-start]");
    const boxes = [
      ...document.querySelectorAll<HTMLInputElement>(
        "main input[type=checkbox]",
      ),
    ];
    return {
      ready: boxes.length > 0 && boxes.every((b) => !b.disabled),
      status: document.querySelector("main [role=status]")?.textContent,
      start: a ? { text: a.textContent?.trim(), path: a.pathname } : null,
      finished:
        document.querySelector("[data-course-finished]")?.textContent ?? null,
      ticked: boxes
        .filter((b) => b.checked)
        .map((b) => b.closest("li")!.querySelector("a")!.pathname),
    };
  };
  type State = ReturnType<typeof state>;
  const homeIs = (p: typeof home, what: string, want: Partial<State>) =>
    settle(
      p,
      what,
      state,
      (s) =>
        s.ready &&
        Object.entries(want).every(
          ([k, v]) => JSON.stringify(s[k as keyof State]) === JSON.stringify(v),
        ),
    );
  const fresh = async (init?: () => void, javaScriptEnabled = true) => {
    const ctx = await browser.newContext({ javaScriptEnabled });
    if (init) await ctx.addInitScript(init);
    const p = await ctx.newPage();
    const errors: string[] = [];
    p.on("pageerror", (e) => errors.push(String(e)));
    p.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    return { ctx, p, errors };
  };
  const go = (p: typeof home, to: string) =>
    p.goto(to, { waitUntil: "networkidle" });
  const stored = () => localStorage.getItem("progress.course");
  const arrives = async (p: typeof home, slug: string, what: string) => {
    // a miss is reported by the settled read below
    await p
      .waitForURL(`${url}lessons/${slug}/`, { timeout: 5000 })
      .catch(() => {});
    await settle(
      p,
      what,
      () => location.pathname,
      (path) => path === lessonPath(slug),
    );
  };

  {
    const { ctx, p } = await fresh();
    await go(p, url);
    await homeIs(p, `no progress: start link and "${statusOf(0)}"`, {
      start: startAtFirst,
      status: statusOf(0),
      ticked: [],
    });
    await go(p, LESSON);
    await p.locator("a[data-done]").click();
    await arrives(p, SECOND.slug, "the forward link opens lesson 2");
    await go(p, url);
    await homeIs(
      p,
      "after lesson 1: one done, ticked, and the start link continues with lesson 2",
      {
        start: {
          text: str("course.continue").replace(
            "{title}",
            SECOND.entry.data.title,
          ),
          path: lessonPath(SECOND.slug),
        },
        status: statusOf(1),
        ticked: [lessonPath(FIRST.slug)],
      },
    );
    await go(p, `${url}pl/`);
    await homeIs(p, "/pl/ shows lesson 1 ticked too", {
      ticked: [`${BASE}pl/lessons/${FIRST.slug}/`],
    });
    // the checkbox works both ways, from the keyboard
    await go(p, url);
    await homeIs(p, "back on the English home page", { status: statusOf(1) });
    const box = p.getByRole("checkbox", {
      name: str("course.mark").replace("{title}", TITLE),
    });
    await box.press("Space");
    await homeIs(p, "Space unticks lesson 1", {
      status: statusOf(0),
      start: startAtFirst,
      ticked: [],
    });
    await p.reload({ waitUntil: "networkidle" });
    await homeIs(p, "the untick survives a reload", {
      status: statusOf(0),
      ticked: [],
    });
    await box.press("Space");
    await homeIs(p, "Space ticks it again", { status: statusOf(1) });
    await p.reload({ waitUntil: "networkidle" });
    await homeIs(p, "the tick survives a reload", {
      ticked: [lessonPath(FIRST.slug)],
    });
    await ctx.close();
  }

  {
    const { ctx, p } = await fresh();
    await go(p, LESSON);
    const [tab] = await Promise.all([
      ctx.waitForEvent("page", { timeout: 5000 }).catch(() => undefined),
      p.locator("a[data-done]").click({ modifiers: ["ControlOrMeta"] }),
    ]);
    if (tab)
      await arrives(tab, SECOND.slug, "Ctrl+click opens lesson 2 in a new tab");
    else check(false, "Ctrl+click opens lesson 2 in a new tab: no tab opened");
    await settle(
      p,
      "Ctrl+click keeps the current page",
      () => location.pathname,
      (path) => path === lessonPath(FIRST.slug),
    );
    await settle(
      p,
      "Ctrl+click stores the lesson",
      stored,
      (v) => v === JSON.stringify([FIRST.slug]),
    );
    await ctx.close();
  }

  {
    const { ctx, p, errors } = await fresh(() => {
      const blocked = () => {
        throw new Error("blocked");
      };
      Storage.prototype.setItem = blocked;
      Storage.prototype.getItem = blocked;
    });
    await go(p, LESSON);
    await p.locator("a[data-done]").click();
    await arrives(p, SECOND.slug, "blocked storage: forward still opens");
    await go(p, url);
    await homeIs(p, "blocked storage: the home page shows no progress", {
      status: statusOf(0),
      start: startAtFirst,
    });
    check(
      errors.length === 0,
      `blocked storage: no errors (${errors.join("; ")})`,
    );
    await ctx.close();
  }

  {
    const { ctx, p, errors } = await fresh();
    await go(p, url);
    const seed = async (value: string) => {
      await p.evaluate(
        (v) => localStorage.setItem("progress.course", v),
        value,
      );
      await p.reload({ waitUntil: "networkidle" });
    };
    await seed(JSON.stringify(["gone", FIRST.slug]));
    await homeIs(p, "an unknown slug in storage is not counted", {
      status: statusOf(1),
    });
    await seed("{oops");
    await homeIs(p, "broken JSON in storage reads as no progress", {
      status: statusOf(0),
      start: startAtFirst,
    });
    check(errors.length === 0, `bad storage: no errors (${errors.join("; ")})`);
    await seed(JSON.stringify(LESSONS.map((l) => l.slug)));
    await homeIs(p, "all lessons done: the finished line, no start link", {
      status: statusOf(N),
      finished: str("course.finished"),
      start: null,
    });
    await ctx.close();
  }

  for (const to of [url, `${url}pl/`]) {
    const p = await page(375, to);
    await settle(
      p,
      `${new URL(to).pathname} at 375 px: no horizontal scroll`,
      () => ({ w: document.documentElement.scrollWidth, i: innerWidth }),
      (s) => s.w <= s.i,
    );
    await p.context().close();
  }

  {
    const { ctx, p } = await fresh(undefined, false);
    await go(p, url);
    const links = await p
      .locator("section[id^=module-] li a")
      .evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).pathname));
    check(
      links.join() === LESSONS.map((l) => lessonPath(l.slug)).join() &&
        (await p.locator("a[data-course-start]").isVisible()) &&
        (await p
          .locator("a[data-course-start]")
          .evaluate((a) => (a as HTMLAnchorElement).pathname)) ===
          lessonPath(FIRST.slug),
      "without JavaScript: every lesson link, and the start link to lesson 1",
    );
    await ctx.close();
  }
} finally {
  await browser.close();
  server.close();
}
if (bad) process.exit(1);
