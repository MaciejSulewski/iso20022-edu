// Browser check for the quiz: scoring and verdicts against the YAML's answers, Try again, keyboard only,
// no sideways scroll at 390px, axe on the results state, the lesson and home page links, and the best
// result shown on the home page.
// Expected values come from the YAML, never from the page. Needs a built dist (npm run build).
import { readdirSync, readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { parse as parseYaml } from "yaml";
import { chromium, type Page } from "playwright";
import { serveDist } from "./serve-dist.ts";
import { throttle, verifying } from "./ui-wait.ts";

const { server, url } = await serveDist();
const BASE = "/iso20022-edu/";
type Q = {
  id: string;
  options: string[];
  answer: number;
  explanation: string;
};
const quiz = parseYaml(
  readFileSync("src/content/quizzes/pacs.008.yaml", "utf8"),
) as { id: string; questions: Q[] };
const qs = quiz.questions;
const N = qs.length;
const PAGE = `${url}quiz/${quiz.id}/`;
const RIGHT = "Right";
const WRONG = "Not quite";
const SKIPPED = "Not answered";
// the quiz closes its module: the module's last lesson leads to it
const MODULE = (quiz as unknown as { module: string }).module;
const LESSON = readdirSync("src/content/lessons/en")
  .map((f) => {
    const front = readFileSync(`src/content/lessons/en/${f}`, "utf8").split(
      /^---$/m,
    )[1]!;
    const { module, order } = parseYaml(front) as {
      module: string;
      order: number;
    };
    return { slug: f.replace(/\.md$/, ""), module, order };
  })
  .filter((l) => l.module === MODULE)
  .sort((a, b) => b.order - a.order)[0]!.slug;

const browser = await chromium.launch();
let bad = 0;
const check = (ok: boolean, what: string) => {
  console.log(`${ok ? "ok  " : "FAIL"} ${what}`);
  if (!ok) bad++;
};
const settle = verifying(check);
const open = async (width: number, to: string) => {
  const p = await (
    await browser.newContext({ viewport: { width, height: 900 } })
  ).newPage();
  await throttle(p);
  await p.goto(to, { waitUntil: "networkidle" });
  // the island must be hydrated before the first click
  await settled0(p);
  return p;
};
const settled0 = (p: Page) =>
  p
    .waitForFunction(() => !document.querySelector("astro-island[ssr]"), null, {
      timeout: 5000,
    })
    .then(() => undefined);
const radio = (p: Page, i: number, j: number) =>
  p.locator(`[data-quiz-question="${qs[i]!.id}"] input[value="${j}"]`);
const submit = (p: Page) => p.getByRole("button", { name: "Check my answers" });
// what the page shows after checking, per question and for the status line
const readResults = () => ({
  status: document.querySelector("[data-quiz-status]")?.textContent ?? "",
  radios: [...document.querySelectorAll("input[type=radio]")].map(
    (r) => (r as HTMLInputElement).disabled,
  ),
  qs: [...document.querySelectorAll("[data-quiz-question]")].map((li) => {
    const box = li.querySelector("[data-quiz-result]");
    const ps = [...(box?.querySelectorAll(":scope > p") ?? [])].map(
      (x) => x.textContent ?? "",
    );
    return {
      id: li.getAttribute("data-quiz-question")!,
      kind: box?.getAttribute("data-quiz-result") ?? "",
      verdict: ps[0] ?? "",
      paras: ps,
    };
  }),
});
type Read = ReturnType<typeof readResults>;

// answers: the picked option index per question, or undefined. Clicks, then submits.
async function answerAndCheck(p: Page, picks: (number | undefined)[]) {
  for (const [i, j] of picks.entries())
    if (j !== undefined) await radio(p, i, j).check();
  await submit(p).click();
}
// the verdicts expected from the picks, built from the YAML
const expectKind = (picks: (number | undefined)[]) =>
  qs.map((q, i) =>
    picks[i] === undefined
      ? "skipped"
      : picks[i] === q.answer
        ? "right"
        : "wrong",
  );
const VERDICT = { right: RIGHT, wrong: WRONG, skipped: SKIPPED };
const verdictsOk = (s: Read, picks: (number | undefined)[]) =>
  s.qs.length === N &&
  s.qs.every((r, i) => {
    const q = qs[i]!;
    const kind = expectKind(picks)[i]!;
    return (
      r.id === q.id &&
      r.kind === kind &&
      r.verdict === VERDICT[kind] &&
      r.paras.includes(q.explanation) &&
      r.paras.some((x) => x.includes(q.options[q.answer]!)) ===
        (kind !== "right")
    );
  });
const allRight = qs.map((q) => q.answer);
const sum = (picks: (number | undefined)[]) =>
  picks.filter((j, i) => j === qs[i]!.answer).length;

try {
  check(
    qs.some((q) => q.answer > 0) && qs.every((q) => q.options.length > 1),
    "the YAML has questions with options and a right answer beyond the first (so a wrong pick differs from option 0)",
  );

  // (a) all right
  {
    const p = await open(1280, PAGE);
    await answerAndCheck(p, allRight);
    await settle(
      p,
      `(a) all right: the status says ${N} of ${N}, every question reads Right with its explanation, radios disabled`,
      readResults,
      (s) =>
        s.status === `You scored ${N} of ${N}` &&
        verdictsOk(s, allRight) &&
        s.radios.length > 0 &&
        s.radios.every((d) => d),
    );
    await p.context().close();
  }

  // (b) exactly one wrong, then (d) Try again
  {
    const k = Math.floor(N / 2);
    const picks: (number | undefined)[] = qs.map((q) => q.answer);
    picks[k] = (qs[k]!.answer + 1) % qs[k]!.options.length;
    const p = await open(1280, PAGE);
    await answerAndCheck(p, picks);
    await settle(
      p,
      `(b) one wrong (question ${k + 1}): the status says ${N - 1} of ${N}, only that question reads Not quite and names the right answer, the rest read Right`,
      readResults,
      (s) =>
        s.status === `You scored ${N - 1} of ${N}` &&
        verdictsOk(s, picks) &&
        s.qs.filter((r) => r.verdict === WRONG).length === 1,
    );
    await p.getByRole("button", { name: "Try again" }).click();
    await settle(
      p,
      "(d) Try again: no radio checked, none disabled, no verdict or status text, focus on the first radio",
      () => ({
        checked: document.querySelectorAll("input[type=radio]:checked").length,
        disabled: document.querySelectorAll("input[type=radio]:disabled")
          .length,
        results: document.querySelectorAll("[data-quiz-result]").length,
        status: document.querySelector("[data-quiz-status]")?.textContent,
        focus: document.activeElement?.id ?? "",
      }),
      (s) =>
        s.checked === 0 &&
        s.disabled === 0 &&
        s.results === 0 &&
        s.status === "" &&
        s.focus === `q-${qs[0]!.id}-0`,
    );
    await p.context().close();
  }

  // (c) nothing picked
  {
    const none = qs.map(() => undefined);
    const p = await open(1280, PAGE);
    await answerAndCheck(p, none);
    await settle(
      p,
      `(c) nothing picked: the status says 0 of ${N} and every question reads Not answered`,
      readResults,
      (s) => s.status === `You scored 0 of ${N}` && verdictsOk(s, none),
    );
    await p.context().close();
  }

  // (e) keyboard only: arrows and Space pick, Tab moves on, Enter submits
  {
    const picks: (number | undefined)[] = qs.map((q, i) =>
      i === 1 ? (q.answer + 1) % q.options.length : q.answer,
    );
    const p = await open(1280, PAGE);
    await radio(p, 0, 0).focus();
    for (const [i, j] of picks.entries()) {
      for (let a = 0; a < j!; a++) await p.keyboard.press("ArrowDown");
      await p.keyboard.press("Space");
      await settle(
        p,
        `(e) keyboard: question ${i + 1} holds option ${j} before Tab`,
        (id) => ({
          on: [
            ...document.querySelectorAll(
              `[data-quiz-question="${id}"] input:checked`,
            ),
          ].map((r) => (r as HTMLInputElement).value),
        }),
        (s) => s.on.length === 1 && s.on[0] === String(j),
        qs[i]!.id,
      );
      await p.keyboard.press("Tab");
    }
    await settle(
      p,
      "(e) keyboard: after the last question Tab reaches the submit button",
      () => ({ name: document.activeElement?.textContent ?? "" }),
      (s) => s.name === "Check my answers",
    );
    await p.keyboard.press("Enter");
    await settle(
      p,
      `(e) keyboard: Enter submits and the score is ${sum(picks)} of ${N}`,
      readResults,
      (s) =>
        s.status === `You scored ${sum(picks)} of ${N}` && verdictsOk(s, picks),
    );
    await p.context().close();
  }

  // (f) no sideways scroll at 390 with the results showing
  {
    const p = await open(390, PAGE);
    await answerAndCheck(p, allRight);
    await settle(
      p,
      "(f) 390: results showing, the page does not scroll sideways",
      () => ({
        n: document.querySelectorAll("[data-quiz-result]").length,
        w: document.documentElement.scrollWidth,
        i: innerWidth,
      }),
      (x) => x.n > 0 && x.w <= x.i,
    );
    await p.context().close();
  }

  // axe on the results state (check:a11y scans only the state before checking)
  for (const [width, scheme] of [
    [1280, "light"],
    [1280, "dark"],
    [390, "light"],
    [390, "dark"],
  ] as const) {
    const p = await open(width, PAGE);
    await p.evaluate(
      (t) => document.documentElement.classList.toggle("dark", t === "dark"),
      scheme,
    );
    // one wrong and one skipped, so every verdict style and the right-answer line are scanned
    const picks: (number | undefined)[] = qs.map((q) => q.answer);
    picks[0] = (qs[0]!.answer + 1) % qs[0]!.options.length;
    picks[1] = undefined;
    await answerAndCheck(p, picks);
    const ready = await settle(
      p,
      `axe ${width} ${scheme}: results showing before the scan`,
      readResults,
      (s) => verdictsOk(s, picks),
    );
    if (ready) {
      const { violations } = await new AxeBuilder({ page: p })
        .setLegacyMode(true) // as in check-a11y.ts: no extra blank page per scan
        .analyze();
      check(
        violations.length === 0,
        `axe ${width} ${scheme}, results state: ${violations.length} violation(s) ${violations
          .map(
            (v) =>
              `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`,
          )
          .join("; ")}`,
      );
    }
    await p.context().close();
  }

  // (g) the module's last lesson and the module on the home page link the quiz
  {
    const want = `${BASE}quiz/${quiz.id}/`;
    const l = await open(1280, `${url}lessons/${LESSON}/`);
    await settle(
      l,
      `(g) lesson ${LESSON}: the forward link goes to ${want}`,
      () =>
        [...document.querySelectorAll("a[data-done]")].map(
          (a) => (a as HTMLAnchorElement).pathname,
        ),
      (hrefs) => hrefs.length === 1 && hrefs[0] === want,
    );
    const h = await open(1280, url);
    await settle(
      h,
      `(g) home page: module ${MODULE} links ${want}`,
      (id) =>
        [...document.querySelectorAll(`#module-${id} a`)].map(
          (a) => (a as HTMLAnchorElement).pathname,
        ),
      (hrefs) => hrefs.includes(want),
      MODULE,
    );
    const q = await open(1280, PAGE);
    await settle(
      q,
      `(g) quiz page: links #module-${MODULE} on the home page`,
      (hash) =>
        [...document.querySelectorAll("article a")]
          .map(
            (a) =>
              (a as HTMLAnchorElement).pathname + (a as HTMLAnchorElement).hash,
          )
          .filter((h) => h.endsWith(hash)),
      (hrefs) => hrefs.length === 1 && hrefs[0] === `${BASE}#module-${MODULE}`,
      `#module-${MODULE}`,
    );
  }
  // (h) the home page shows the best result next to the quiz link
  {
    const ui = (locale: string) =>
      JSON.parse(readFileSync(`src/i18n/ui.${locale}.json`, "utf8")) as Record<
        string,
        string
      >;
    // any second quiz, so that a passed and an unpassed result can show side by side
    const other = parseYaml(
      readFileSync("src/content/quizzes/money.yaml", "utf8"),
    ) as { id: string; module: string; questions: Q[] };
    const PASS = `${N} of ${N}`;
    // the most right answers that stay under 80%
    const under = Math.ceil(N * 0.8) - 1;
    const firstRight = (k: number) =>
      qs.map((q, i) => (i < k ? q.answer : (q.answer + 1) % q.options.length));
    // `ready`: the checkboxes are enabled only once the island has read the storage
    const home = () => {
      const boxes = [
        ...document.querySelectorAll<HTMLInputElement>(
          "main input[type=checkbox]",
        ),
      ];
      return {
        ready: boxes.length > 0 && boxes.every((b) => !b.disabled),
        shown: [...document.querySelectorAll("[data-quiz-best]")].map((e) => ({
          module: e.closest("section")!.id,
          after: (e.previousElementSibling as HTMLAnchorElement | null)
            ?.pathname,
          kind: e.getAttribute("data-quiz-best"),
          text: e.textContent,
          mark: e.querySelector("svg")?.getAttribute("aria-hidden") ?? "none",
        })),
      };
    };
    const badge = (
      kind: "passed" | "best",
      n: number,
      locale = "en",
      of = { id: quiz.id, module: MODULE, total: N },
    ) => {
      const key = kind === "passed" ? "course.quizPassed" : "course.quizBest";
      const label = ui(locale)[key]!;
      return {
        module: `module-${of.module}`,
        after: `${BASE}${locale === "en" ? "" : `${locale}/`}quiz/${of.id}/`,
        kind,
        text: label
          .replace("{n}", String(n))
          .replace("{total}", String(of.total)),
        mark: kind === "passed" ? "true" : "none",
      };
    };
    const shows = (p: Page, what: string, want: ReturnType<typeof badge>[]) =>
      settle(
        p,
        what,
        home,
        (s) => s.ready && JSON.stringify(s.shown) === JSON.stringify(want),
      );
    // takes the quiz in this page, and waits for the score so that the next page load cannot overtake it
    const take = async (p: Page, picks: (number | undefined)[]) => {
      await p.goto(PAGE, { waitUntil: "networkidle" });
      await settled0(p);
      await answerAndCheck(p, picks);
      await settle(
        p,
        `(h) a quiz attempt scores ${sum(picks)} of ${N}`,
        readResults,
        (s) => s.status === `You scored ${sum(picks)} of ${N}`,
      );
    };

    {
      const p = await open(1280, url);
      await shows(p, "(h) no quiz taken: the home page shows no result", []);
      const tab = await p.context().newPage();
      await take(tab, allRight);
      await shows(p, `(h) an open home page picks up "${PASS}"`, [
        badge("passed", N),
      ]);
      await p.reload({ waitUntil: "networkidle" });
      await shows(
        p,
        `(h) after ${PASS}: the passed badge in module ${MODULE} only`,
        [badge("passed", N)],
      );
      await take(tab, firstRight(1));
      await p.reload({ waitUntil: "networkidle" });
      await shows(p, "(h) a worse attempt: the badge keeps the best", [
        badge("passed", N),
      ]);
      await p.goto(`${url}pl/`, { waitUntil: "networkidle" });
      await shows(p, "(h) /pl/ shows the English quiz's result in Polish", [
        badge("passed", N, "pl"),
      ]);
      await p.context().close();
    }

    {
      const p = await open(1280, PAGE);
      await take(p, firstRight(under));
      await p.goto(url, { waitUntil: "networkidle" });
      await shows(p, `(h) ${under} of ${N}: a plain result, no badge`, [
        badge("best", under),
      ]);
      await p.context().close();
    }

    {
      const p = await open(1280, PAGE);
      await answerAndCheck(
        p,
        qs.map(() => undefined),
      );
      await settle(
        p,
        "(h) nothing picked: checked",
        readResults,
        (s) => s.status === `You scored 0 of ${N}`,
      );
      await p.goto(url, { waitUntil: "networkidle" });
      await shows(p, "(h) nothing picked: no result on the home page", []);
      await p.context().close();
    }

    {
      const p = await open(1280, url);
      const errors: string[] = [];
      p.on("pageerror", (e) => errors.push(String(e)));
      for (const [what, value] of [
        [
          "a result with another total",
          JSON.stringify({ [quiz.id]: { correct: N, total: N + 1 } }),
        ],
        ["broken JSON", "{oops"],
      ] as const) {
        await p.evaluate(
          (v) => localStorage.setItem("progress.quiz", v),
          value,
        );
        await p.reload({ waitUntil: "networkidle" });
        await shows(p, `(h) ${what}: nothing shown`, []);
      }
      check(
        errors.length === 0,
        `(h) bad stored results: no page error (${errors.join("; ")})`,
      );
      await p.context().close();
    }

    // one passed and one unpassed result showing: width and axe
    const otherOf = {
      id: other.id,
      module: other.module,
      total: other.questions.length,
    };
    const stored = JSON.stringify({
      [quiz.id]: { correct: N, total: N },
      [other.id]: { correct: 0, total: otherOf.total },
    });
    for (const locale of ["en", "pl"]) {
      const to = locale === "en" ? url : `${url}${locale}/`;
      // in the course's order
      const want = [
        badge("best", 0, locale, otherOf),
        badge("passed", N, locale),
      ];
      for (const [width, scheme] of [
        [1280, "light"],
        [1280, "dark"],
        [390, "light"],
        [390, "dark"],
      ] as const) {
        const p = await open(width, to);
        await p.evaluate(
          (v) => localStorage.setItem("progress.quiz", v),
          stored,
        );
        await p.reload({ waitUntil: "networkidle" });
        await p.evaluate(
          (t) =>
            document.documentElement.classList.toggle("dark", t === "dark"),
          scheme,
        );
        const where = `(h) ${locale} home ${width} ${scheme}`;
        if (await shows(p, `${where}: both results showing`, want)) {
          await settle(
            p,
            `${where}: no sideways scroll`,
            () => ({
              w: document.documentElement.scrollWidth,
              i: innerWidth,
            }),
            (x) => x.w <= x.i,
          );
          const { violations } = await new AxeBuilder({ page: p })
            .setLegacyMode(true)
            .analyze();
          check(
            violations.length === 0,
            `${where}: ${violations.length} axe violation(s) ${violations
              .map(
                (v) =>
                  `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`,
              )
              .join("; ")}`,
          );
        }
        await p.context().close();
      }
    }
  }
} finally {
  await browser.close();
  server.close();
}
if (bad) process.exit(1);
