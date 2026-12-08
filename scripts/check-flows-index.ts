// Browser check for the /flows/ index: the list against the flow YAML, the Polish fallback,
// the footer link from the home page and the flow pages the list leads to.
// Needs a built dist (npm run build).
import { readdirSync, readFileSync } from "node:fs";
import { parse as parseYaml } from "yaml";
import { chromium } from "playwright";
import { serveDist, BASE } from "./serve-dist.ts";
import { throttle, verifying } from "./ui-wait.ts";

const { server, url } = await serveDist();
const flows = readdirSync("src/content/flows")
  .filter((f) => f.endsWith(".yaml"))
  .map(
    (f) =>
      parseYaml(readFileSync(`src/content/flows/${f}`, "utf8")) as {
        id: string;
        title: string;
      },
  )
  .sort((x, y) => x.id.localeCompare(y.id));
const ui = (l: string) =>
  JSON.parse(readFileSync(`src/i18n/ui.${l}.json`, "utf8")) as Record<
    string,
    string
  >;
const en = ui("en");
const pl = ui("pl");

const browser = await chromium.launch();
let bad = 0;
const check = (ok: boolean, what: string) => {
  console.log(`${ok ? "ok  " : "FAIL"} ${what}`);
  if (!ok) bad++;
};
const settle = verifying(check);
// Fresh page that collects console errors and uncaught page errors.
const open = async (to: string) => {
  const p = await (
    await browser.newContext({ viewport: { width: 1280, height: 900 } })
  ).newPage();
  await throttle(p);
  const errors: string[] = [];
  p.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  p.on("pageerror", (e) => errors.push(String(e)));
  await p.goto(to, { waitUntil: "networkidle" });
  return Object.assign(p, { errors });
};
const list = () => ({
  items: [...document.querySelectorAll("[data-flows-list] li h2 a")].map(
    (a) => [a.getAttribute("href") ?? "", a.textContent?.trim() ?? ""],
  ),
  lang: document.querySelector("[data-flows-list]")?.getAttribute("lang") ?? "",
  notices: [...document.querySelectorAll("main p")].map(
    (e) => e.textContent?.trim() ?? "",
  ),
});
const same = (a: unknown, b: unknown) =>
  JSON.stringify(a) === JSON.stringify(b);
const wantItems = (prefix: string) =>
  flows.map((f) => [`${BASE}${prefix}flows/${f.id}/`, f.title]);
const h1 = () => document.querySelector("h1")?.textContent?.trim() ?? "";

try {
  check(
    flows.length > 0,
    `flows in the YAML: ${flows.map((f) => f.id).join(", ")}`,
  );

  // 1. the English index
  const p1 = await open(`${url}flows/`);
  await settle(
    p1,
    `1. /flows/ links exactly the ${flows.length} flows with their titles`,
    list,
    (s) => same(s.items, wantItems("")),
  );

  // 2. the Polish index: same list, English content marked, one fallback notice
  const p2 = await open(`${url}pl/flows/`);
  await settle(
    p2,
    `2. /pl/flows/ links the same flows under ${BASE}pl/, lang="en", one fallback notice`,
    list,
    (s) =>
      same(s.items, wantItems("pl/")) &&
      s.lang === "en" &&
      s.notices.filter((n) => n === pl["lang.fallback"]).length === 1,
  );

  // 3. the footer link on the home page, then every listed flow opens
  const home = await open(url);
  await home.locator(`footer a[href="${BASE}flows/"]`).click();
  await home.waitForURL(`${url}flows/`);
  await settle(
    home,
    `3a. the footer link opens ${BASE}flows/ with h1 "${en["flows.title"]}"`,
    h1,
    (s) => s === en["flows.title"],
  );
  for (const f of flows) {
    await home.locator(`a[href="${BASE}flows/${f.id}/"]`).click();
    await home.waitForURL(`${url}flows/${f.id}/`);
    await settle(
      home,
      `3b. ${f.id} opens with h1 "${f.title}"`,
      h1,
      (s) => s === f.title,
    );
    await home.goBack();
    await home.waitForURL(`${url}flows/`);
  }

  check(
    [p1, p2, home].every((p) => p.errors.length === 0),
    `4. no console or page errors (${[p1, p2, home].flatMap((p) => p.errors).join(" | ")})`,
  );
} finally {
  await browser.close();
  server.close();
}
if (bad) process.exit(1);
