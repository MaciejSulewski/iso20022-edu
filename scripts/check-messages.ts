// Browser check for the /messages/ index: the list against the YAML (messages with a sample, sorted by id),
// the Polish fallback, and the pacs.002 workspace page it leads to.
// Needs a built dist (npm run build).
import { readdirSync, readFileSync } from "node:fs";
import { parse as parseYaml } from "yaml";
import { chromium } from "playwright";
import { serveDist, BASE } from "./serve-dist.ts";
import { throttle, verifying } from "./ui-wait.ts";
import { parseXml } from "../src/lib/xml-tree.ts";

const { server, url } = await serveDist();
const yamls = (dir: string) =>
  readdirSync(`src/content/${dir}`)
    .filter((f) => f.endsWith(".yaml"))
    .map((f) => parseYaml(readFileSync(`src/content/${dir}/${f}`, "utf8")));
const sampled = new Set(
  yamls("samples").map((s: { message: string }) => s.message),
);
const messages = (yamls("messages") as { id: string; name: string }[])
  .filter((m) => sampled.has(m.id))
  .sort((x, y) => x.id.localeCompare(y.id));
const want = messages.map((m) => m.id);
const ui = JSON.parse(readFileSync("src/i18n/ui.en.json", "utf8")) as Record<
  string,
  string
>;
const PACS002 = "pacs.002.001.16";
const pacs002 = messages.find((m) => m.id === PACS002);
const root = (
  JSON.parse(readFileSync(`src/data/schema/${PACS002}.json`, "utf8")) as {
    root: string;
  }
).root;
const MSGID = "GrpHdr/MsgId";
// The XML pane leaves out Document/<root> and starts at its children: expect the sample's top-level tags,
// read from the sample under that root (undefined if the sample's root is not the schema's).
const sample = (yamls("samples") as { message: string; file: string }[]).find(
  (s) => s.message === PACS002,
);
const top = parseXml(
  readFileSync(`src/content/samples/${sample?.file}`, "utf8"),
  root,
)?.map((n) => n.tag);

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
  items: [...document.querySelectorAll("[data-messages-list] li h2 a")].map(
    (a) => a.getAttribute("href") ?? "",
  ),
  lang:
    document.querySelector("[data-messages-list]")?.getAttribute("lang") ?? "",
  notices: [...document.querySelectorAll("main p")].map(
    (e) => e.textContent?.trim() ?? "",
  ),
});
const same = (a: string[], b: string[]) =>
  JSON.stringify(a) === JSON.stringify(b);

try {
  check(
    want.includes(PACS002) && !!pacs002,
    `messages with a sample: ${want.join(", ")}`,
  );

  // 1. the English index
  const en = await open(`${url}messages/`);
  await settle(
    en,
    `1. /messages/ links exactly ${want.join(", ")} under ${BASE}messages/`,
    list,
    (s) =>
      same(
        s.items,
        want.map((id) => `${BASE}messages/${id}/`),
      ),
  );

  // 4. the header links the section and marks it: "page" on its own page (4b: "true" below it)
  const current = (href: string) =>
    document
      .querySelector(`header nav a[href="${href}"]`)
      ?.getAttribute("aria-current") ?? null;
  await settle(
    en,
    `4. the header links ${BASE}messages/ with aria-current="page"`,
    current,
    (c) => c === "page",
    `${BASE}messages/`,
  );

  // 2. the Polish index: same list, English content marked, one fallback notice
  const pl = await open(`${url}pl/messages/`);
  const plUi = JSON.parse(readFileSync("src/i18n/ui.pl.json", "utf8")) as {
    "lang.fallback": string;
  };
  await settle(
    pl,
    `2. /pl/messages/ links the same ids under ${BASE}pl/messages/, lang="en", one fallback notice`,
    list,
    (s) =>
      same(
        s.items,
        want.map((id) => `${BASE}pl/messages/${id}/`),
      ) &&
      s.lang === "en" &&
      s.notices.filter((n) => n === plUi["lang.fallback"]).length === 1,
  );

  // 3. the pacs.002 link leads to its workspace page; a click opens the details panel
  await en.locator(`a[href="${BASE}messages/${PACS002}/"]`).click();
  // wait for the navigation before reading, so the read never runs in the page being left
  check(
    await en.waitForURL(`${url}messages/${PACS002}/`).then(
      () => true,
      () => false,
    ),
    `3. the ${PACS002} link opens ${BASE}messages/${PACS002}/`,
  );
  await settle(
    en,
    `3a. the ${PACS002} page has h1 "${pacs002?.name}" and the XML pane shows the <${root}> content: ${top?.join(", ")}`,
    () => ({
      h1: document.querySelector("h1")?.textContent?.trim() ?? "",
      top: [...document.querySelectorAll("[data-id]")]
        .map((b) => b.getAttribute("data-id") ?? "")
        .filter((id) => !id.includes("/")),
    }),
    (s) => s.h1 === pacs002?.name && !!top && same(s.top, top),
  );
  await settle(
    en,
    `4b. on the ${PACS002} page the header link has aria-current="true"`,
    current,
    (c) => c === "true",
    `${BASE}messages/`,
  );
  await en.click(`[data-id="${MSGID}"]`);
  await settle(
    en,
    `3b. clicking ${MSGID} shows its path in the details panel`,
    (label) =>
      [
        ...document.querySelectorAll(`nav[aria-label="${label}"] li button`),
      ].map((b) => b.textContent ?? ""),
    (s) => same(s, ["<GrpHdr>", "<MsgId>"]),
    ui["xml.panel.path"],
  );
  check(
    en.errors.length === 0,
    `3c. no console or page errors (${en.errors.join(" | ")})`,
  );
} finally {
  await browser.close();
  server.close();
}
if (bad) process.exit(1);
