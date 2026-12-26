// Browser check for the Polish mirror: every page has a twin, the right lang, Polish links, a switch to its
// twin; the Polish lesson and an English fallback lesson; the Polish home page. Needs a built dist.
import { readdirSync, readFileSync } from "node:fs";
import { parse as parseYaml } from "yaml";
import { chromium } from "playwright";
import { BASE, DIST, serveDist } from "./serve-dist.ts";
import { throttle, verifying } from "./ui-wait.ts";

const PL = `${BASE}pl/`;
const ui = JSON.parse(readFileSync("src/i18n/ui.pl.json", "utf8")) as Record<
  | "lang.fallback"
  | "home.title"
  | "nav.course"
  | "nav.messages"
  | "nav.flows"
  | "nav.glossary",
  string
>;
const en_ui = JSON.parse(
  readFileSync("src/i18n/ui.en.json", "utf8"),
) as typeof ui;
const title = (lang: string, slug: string) =>
  (
    parseYaml(
      readFileSync(`src/content/lessons/${lang}/${slug}.md`, "utf8").split(
        /^---$/m,
      )[1]!,
    ) as { title: string }
  ).title;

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
      switchTo: [...document.querySelectorAll("header a[hreflang]")].map(
        (a) => new URL(a.getAttribute("href")!, location.href).pathname,
      ),
    }));
    const isPl = p.startsWith(PL);
    if (s.lang !== (isPl ? "pl" : "en"))
      wrongLang.push(`${p} lang="${s.lang}"`);
    if (isPl)
      for (const l of s.links.filter((l) => !l.startsWith(PL)))
        leaks.push(`${p} -> ${l}`);
    if (s.switchTo.length !== 1 || s.switchTo[0] !== twin(p))
      switches.push(`${p} -> ${s.switchTo.join(" ") || "none"}`);
  }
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
    `4. every page's language switch leads to its twin${switches.length ? `: ${switches.join(", ")}` : ""}`,
  );

  const open = async (to: string) => {
    const p = await (await browser.newContext()).newPage();
    await throttle(p);
    await p.goto(origin + to, { waitUntil: "networkidle" });
    return p;
  };
  const lessonState = () => ({
    h1: document.querySelector("h1")?.textContent?.trim() ?? "",
    h1Lang:
      document.querySelector("h1")?.closest("[lang]")?.getAttribute("lang") ??
      "",
    notices: [...document.querySelectorAll("main p")].map(
      (e) => e.textContent?.trim() ?? "",
    ),
  });

  // 5. the Polish lesson
  const plTitle = title("pl", "what-is-pacs008");
  const a = await open(`${PL}lessons/what-is-pacs008/`);
  await settle(
    a,
    `5. /pl/lessons/what-is-pacs008/ shows h1 "${plTitle}" and no fallback notice`,
    lessonState,
    (s) => s.h1 === plTitle && !s.notices.includes(ui["lang.fallback"]),
  );

  // 6. an English fallback lesson
  const enTitle = title("en", "read-the-xml");
  const b = await open(`${PL}lessons/read-the-xml/`);
  await settle(
    b,
    `6. /pl/lessons/read-the-xml/ shows the fallback notice and h1 "${enTitle}" inside lang="en"`,
    lessonState,
    (s) =>
      s.h1 === enTitle &&
      s.h1Lang === "en" &&
      s.notices.includes(ui["lang.fallback"]),
  );

  // 7. the Polish home page, JS on
  const c = await open(PL);
  await settle(
    c,
    `7. /pl/ shows the h1 "${ui["home.title"]}"`,
    () => document.querySelector("main h1")?.textContent?.trim() ?? "",
    (h) => h === ui["home.title"],
  );

  // 8. the header navigation on a phone: all four links on screen, no sideways scroll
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
      `8. ${home} at 375 px: the header shows ${want.join(", ")}; no sideways scroll`,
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
