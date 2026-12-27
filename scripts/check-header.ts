// Browser check for the header controls: one row and big enough targets on a phone; the language list by
// keyboard, mouse and without JavaScript; the theme switch, its stored value and its look before hydration;
// contrast and axe with the list open. Expected values come from LOCALES and the ui JSON. Needs a built dist.
import { readdirSync, readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { chromium, type BrowserContextOptions, type Page } from "playwright";
import { LOCALE_NAMES, LOCALES, type Locale } from "../src/i18n/locale.ts";
import { BASE, serveDist } from "./serve-dist.ts";
import { throttle, verifying } from "./ui-wait.ts";

const ui = Object.fromEntries(
  LOCALES.map((l) => [
    l,
    JSON.parse(readFileSync(`src/i18n/ui.${l}.json`, "utf8")) as Record<
      "theme.toggle" | "lang.list" | "palette.open",
      string
    >,
  ]),
);
// built here, not with switchHref: that is what is under test
const address = (l: Locale, tail: string) =>
  `${BASE}${l === "en" ? "" : `${l}/`}${tail}`;
const home = Object.fromEntries(LOCALES.map((l) => [l, address(l, "")]));
const tail = `lessons/${readdirSync("src/content/lessons/en")[0]!.replace(/\.md$/, "")}/`;
const lesson = address("en", tail);

const { server, url } = await serveDist();
const origin = new URL(url).origin;
const browser = await chromium.launch();
let bad = 0;
const check = (ok: boolean, what: string) => {
  console.log(`${ok ? "ok  " : "FAIL"} ${what}`);
  if (!ok) bad++;
};
const settle = verifying(check);

const newPage = async (options: BrowserContextOptions = {}) => {
  const p = await (await browser.newContext(options)).newPage();
  p.setDefaultTimeout(5000);
  p.setDefaultNavigationTimeout(30_000); // a loaded runner is slow to reach network idle
  await throttle(p);
  return p;
};
const go = async (p: Page, to: string) => {
  await p.goto(origin + to, { waitUntil: "networkidle" });
};

// a wrong address is reported and the next check still runs
const arrives = async (p: Page, what: string, path: string) => {
  const ok = await p.waitForURL(origin + path).then(
    () => true,
    () => false,
  );
  check(ok, `${what}${ok ? "" : `: at ${new URL(p.url()).pathname}`}`);
};

const listState = () => {
  const d = document.querySelector<HTMLDetailsElement>("header details")!;
  const at = document.activeElement;
  return {
    open: d.open,
    focus:
      at?.tagName === "SUMMARY"
        ? "summary"
        : at?.closest("header details")
          ? (at.getAttribute("hreflang") ?? "")
          : "outside",
    path: location.pathname,
  };
};
const list = (p: Page, what: string, open: boolean, focus: string) =>
  settle(p, what, listState, (s) => s.open === open && s.focus === focus);

const switchState = () => {
  const b = document.querySelector<HTMLElement>("header [role=switch]")!;
  const box = b.getBoundingClientRect();
  const thumb = b.querySelector("[data-thumb]")!.getBoundingClientRect();
  return {
    hydrated: !b.closest("astro-island")!.hasAttribute("ssr"),
    checked: b.getAttribute("aria-checked"),
    dark: document.documentElement.classList.contains("dark"),
    stored: localStorage.getItem("theme"),
    thumb:
      thumb.left + thumb.width / 2 > box.left + box.width / 2
        ? "right"
        : "left",
    // the icons the thumb leaves uncovered
    seen: [...b.querySelectorAll("[data-icon]")]
      .filter((i) => {
        const r = i.getBoundingClientRect();
        const x = r.left + r.width / 2;
        return r.width > 0 && (x < thumb.left || x > thumb.right);
      })
      .map((i) => i.getAttribute("data-icon"))
      .join(),
  };
};
const theme = (
  p: Page,
  what: string,
  dark: boolean,
  stored: string | null,
  hydrated = true,
) =>
  settle(
    p,
    what,
    switchState,
    (s) =>
      s.hydrated === hydrated &&
      // before hydration aria-checked is still the server's; the look must already be right
      (!hydrated || s.checked === String(dark)) &&
      s.dark === dark &&
      s.stored === stored &&
      s.thumb === (dark ? "right" : "left") &&
      s.seen === (dark ? "moon" : "sun"),
  );

try {
  // 1. layout, in every language: the three controls in one row; the open list on screen and on top
  for (const l of LOCALES)
    for (const width of [320, 390, 1280]) {
      const p = await newPage({ viewport: { width, height: 800 } });
      await go(p, home[l]!);
      await settle(
        p,
        `1. ${home[l]} at ${width} px: search (with icon), language and theme in one row, same height, each at least 24x24; no sideways scroll`,
        () => {
          const boxes = [
            "header button[aria-keyshortcuts]",
            "header summary",
            "header [role=switch]",
          ].map((q) => document.querySelector(q)!.getBoundingClientRect());
          return {
            tops: new Set(boxes.map((b) => Math.round(b.top))).size,
            heights: new Set(boxes.map((b) => Math.round(b.height))).size,
            small: boxes.filter((b) => b.width < 24 || b.height < 24).length,
            icon: document
              .querySelector("header button[aria-keyshortcuts] > svg")
              ?.getAttribute("aria-hidden"),
            wide:
              document.documentElement.scrollWidth -
              document.documentElement.clientWidth,
          };
        },
        (s) =>
          s.tops === 1 &&
          s.heights === 1 &&
          s.small === 0 &&
          s.icon === "true" &&
          s.wide <= 0,
      );
      const mainTop = () =>
        p.evaluate(
          () => document.querySelector("main")!.getBoundingClientRect().top,
        );
      const before = await mainTop();
      await p.locator("header summary").click();
      await settle(
        p,
        `1. ${home[l]} at ${width} px: the open list is on screen, on top, ${LOCALES.length} targets of at least 24x24`,
        () => {
          const links = [...document.querySelectorAll("header details a")];
          return {
            n: links.length,
            good: links.filter((a) => {
              const r = a.getBoundingClientRect();
              const hit = document.elementFromPoint(
                r.left + r.width / 2,
                r.top + r.height / 2,
              );
              return (
                r.left >= 0 &&
                r.right <= document.documentElement.clientWidth &&
                r.width >= 24 &&
                r.height >= 24 &&
                a.contains(hit)
              );
            }).length,
            wide:
              document.documentElement.scrollWidth -
              document.documentElement.clientWidth,
          };
        },
        (s) =>
          s.n === LOCALES.length && s.good === LOCALES.length && s.wide <= 0,
      );
      check(
        (await mainTop()) === before,
        `1. ${home[l]} at ${width} px: opening the list does not move the page`,
      );
      await p.context().close();
    }

  // 2. the list by keyboard and mouse, on a nested page
  const k = await newPage();
  await go(k, lesson);
  const name = `${LOCALE_NAMES.en} (${ui.en!["lang.list"]})`;
  const summary = k.locator("header summary");
  check(
    (await summary.ariaSnapshot()).includes(name),
    `2. the list's button is named "${name}"`,
  );
  await k.getByRole("button", { name: ui.en!["palette.open"] }).focus();
  await k.keyboard.press("Tab");
  await k.keyboard.press("Enter");
  await list(k, "2. Tab from Search, Enter: the list opens", true, "summary");
  for (const l of LOCALES) {
    await k.keyboard.press("Tab");
    await list(k, `2. Tab moves to ${LOCALE_NAMES[l]}`, true, l);
  }
  await k.keyboard.press("Shift+Tab");
  await list(k, "2. Shift+Tab moves back", true, LOCALES.at(-2)!);
  await k.keyboard.press("Escape");
  await list(
    k,
    "2. Escape closes the list and returns focus",
    false,
    "summary",
  );
  await k.keyboard.press("Space");
  await list(k, "2. Space opens the list", true, "summary");
  for (let i = 0; i <= LOCALES.length; i++) await k.keyboard.press("Tab");
  await list(k, "2. tabbing past the list closes it", false, "outside");
  await summary.click();
  await list(k, "2. a click opens the list", true, "summary");
  await k.locator("main h1").click();
  await list(k, "2. a click outside closes it", false, "outside");
  // Safari: a click does not focus the summary or a link, it only blurs what had focus
  await summary.click();
  await k.evaluate(() => (document.activeElement as HTMLElement).blur());
  await list(k, "2. focus lost to nowhere leaves it open", true, "outside");
  await k.keyboard.press("Escape");
  await list(k, "2. Escape still closes it then", false, "summary");

  // 2b. on a message page, Escape that closes the list is not also the Workspace's "clear the selection"
  const w = await newPage();
  await go(w, `${BASE}messages/pacs.008.001.14/`);
  const workspace = () => ({
    open: document.querySelector<HTMLDetailsElement>("header details")!.open,
    onBody: document.activeElement === document.body,
    selected: document.querySelectorAll("[data-id][aria-current=true]").length,
  });
  const state = (what: string, open: boolean, selected: number) =>
    settle(
      w,
      what,
      workspace,
      (s) => s.open === open && s.selected === selected,
    );
  const blur = () =>
    w.evaluate(() => (document.activeElement as HTMLElement).blur());
  await w.locator("[data-id]").first().click();
  await state("2b. an element of the message is selected", false, 1);
  await w.locator("header summary").click();
  await blur();
  await settle(
    w,
    "2b. the list is open and focus is on the body",
    workspace,
    (s) => s.open && s.onBody && s.selected === 1,
  );
  await w.keyboard.press("Escape");
  await state("2b. Escape closes the list and keeps the selection", false, 1);
  // the control: with the list closed the same key does clear it
  await blur();
  await w.keyboard.press("Escape");
  await state("2b. a second Escape clears the selection", false, 0);
  await w.context().close();

  // 3. the links lead to the same page in the other language, and back
  await summary.click();
  await k.locator("header details a[hreflang=pl]").focus();
  await k.keyboard.press("Enter");
  const pl = address("pl", tail);
  await arrives(k, `3. Enter on ${LOCALE_NAMES.pl} goes to ${pl}`, pl);
  await k.locator("header summary").click();
  await k.locator("header details a[hreflang=en]").click();
  await arrives(
    k,
    `3. a click on ${LOCALE_NAMES.en} goes back to ${lesson}`,
    lesson,
  );
  await k.context().close();

  // 4. without JavaScript the list still opens and leads there
  const n = await newPage({ javaScriptEnabled: false });
  await n.goto(origin + lesson);
  await n.locator("header summary").click();
  await n
    .locator("header details a[hreflang=pl]")
    .click()
    .catch(() => {});
  await arrives(n, `4. with JavaScript off the list leads to ${pl}`, pl);
  await n.context().close();

  // 5. the theme switch: state, stored value, both again after a reload
  for (const l of LOCALES) {
    const p = await newPage({ colorScheme: "light" });
    await go(p, home[l]!);
    const label = ui[l]!["theme.toggle"];
    const toggle = p.getByRole("switch", { name: label, exact: true });
    const at = `5. ${home[l]} switch "${label}"`;
    check((await toggle.count()) === 1, `${at} exists`);
    await theme(p, `${at}: off, sun shown, nothing stored`, false, null);
    await toggle.click();
    await theme(p, `${at}: a click turns it on and stores dark`, true, "dark");
    await p.reload({ waitUntil: "networkidle" });
    await theme(p, `${at}: still on after a reload`, true, "dark");
    await toggle.press("Space");
    await theme(p, `${at}: Space turns it off again`, false, "light");
    await p.reload({ waitUntil: "networkidle" });
    await theme(p, `${at}: still off after a reload`, false, "light");
    await p.context().close();
  }

  // 6. a dark page before the island hydrates: the head script has run, no other script arrives
  const h = await newPage({ colorScheme: "dark" });
  await h.route("**/*.js", (r) => r.abort());
  await h.goto(origin + BASE);
  await theme(
    h,
    "6. dark page, not hydrated: the switch already looks on",
    true,
    null,
    false,
  );
  await h.context().close();

  // 6b. forced colours replace backgrounds: the thumb must stay visible
  const f = await newPage();
  await f.emulateMedia({ forcedColors: "active" });
  await go(f, BASE);
  await settle(
    f,
    "6b. forced colours: the thumb's colour is not the page's",
    () => [
      getComputedStyle(document.body).backgroundColor,
      getComputedStyle(document.querySelector("header [data-thumb]")!)
        .backgroundColor,
    ],
    ([page, thumb]) => thumb !== page,
  );
  await f.context().close();

  // 7. contrast of the switch, and axe with the list open
  for (const l of LOCALES)
    for (const scheme of ["light", "dark"] as const)
      for (const width of [390, 1280]) {
        const p = await newPage({
          viewport: { width, height: 800 },
          colorScheme: scheme,
        });
        await go(p, home[l]!);
        const ratios = await p.evaluate(() => {
          const lum = (color: string) => {
            const [r, g, b] = color
              .match(/[\d.]+/g)!
              .slice(0, 3)
              .map((v) => {
                const c = Number(v) / 255;
                return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
              });
            return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
          };
          const bg = lum(getComputedStyle(document.body).backgroundColor);
          const b = document.querySelector("header [role=switch]")!;
          return [
            getComputedStyle(b).borderTopColor,
            getComputedStyle(b.querySelector("[data-thumb]")!).backgroundColor,
          ].map((c) => {
            const [hi, lo] = [lum(c), bg].sort((x, y) => y - x);
            return (hi! + 0.05) / (lo! + 0.05);
          });
        });
        check(
          ratios.every((r) => r >= 3),
          `7. ${home[l]} ${scheme} ${width}px: switch border and thumb at 3:1 or more (${ratios.map((r) => r.toFixed(1)).join(", ")})`,
        );
        await p.locator("header summary").click();
        await list(
          p,
          `7. ${home[l]} ${scheme} ${width}px: list open`,
          true,
          "summary",
        );
        const { violations } = await new AxeBuilder({ page: p })
          .setLegacyMode(true)
          .analyze();
        check(
          violations.length === 0,
          `7. ${home[l]} ${scheme} ${width}px: axe with the list open, ${violations.length} violation(s)${violations.map((v) => `\n  ${v.id}: ${v.nodes.map((x) => x.target.join(" ")).join(", ")}`).join("")}`,
        );
        await p.context().close();
      }
} finally {
  await browser.close();
  server.close();
}
if (bad) process.exit(1);
