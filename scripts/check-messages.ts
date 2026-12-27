// Browser check for /messages/: the map and the list against the YAML (messages with a sample, in group order,
// then `order`), both languages, the map's geometry, and what the message pages say and link.
// Needs a built dist (npm run build).
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { parse as parseYaml } from "yaml";
import { chromium } from "playwright";
import { serveDist, BASE } from "./serve-dist.ts";
import { throttle, verifying } from "./ui-wait.ts";
import { parseXml } from "../src/lib/xml-tree.ts";
import { MODULES, type ModuleId } from "../src/lib/content-schemas.ts";

const { server, url } = await serveDist();
const yamls = (dir: string) =>
  readdirSync(`src/content/${dir}`)
    .filter((f) => f.endsWith(".yaml"))
    .map((f) => parseYaml(readFileSync(`src/content/${dir}/${f}`, "utf8")));
const sampled = new Set(
  yamls("samples").map((s: { message: string }) => s.message),
);
const GROUPS = [
  "customer-to-bank",
  "between-banks",
  "bank-to-customer",
  "exceptions",
];
const PARTIES = ["debtor", "debtorAgent", "creditorAgent", "creditor"];
type Lang = "en" | "pl";
type Message = {
  id: string;
  name: string;
  purpose: string;
  plainTitle: Record<Lang, string>;
  group: string;
  order: number;
  route: { from: string; to: string };
};
const messages = (yamls("messages") as Message[])
  .filter((m) => sampled.has(m.id))
  .sort(
    (x, y) =>
      GROUPS.indexOf(x.group) - GROUPS.indexOf(y.group) || x.order - y.order,
  );
const want = messages.map((m) => m.id);
const strings = (l: Lang) =>
  JSON.parse(readFileSync(`src/i18n/ui.${l}.json`, "utf8")) as Record<
    string,
    string
  >;
const ui = strings("en");
const prefix = (l: Lang) => (l === "en" ? "" : "pl/");
const byId = (id: string) => messages.find((m) => m.id === id)!;

// What a message page must link, read from the flow YAML and the lesson front matter.
type Lesson = {
  slug: string;
  module: ModuleId;
  order: number;
  message?: string;
  alsoMessages?: string[];
  tool?: { kind: string; id: string };
};
const lessons = readdirSync("src/content/lessons/en")
  .map((f): Lesson => {
    const md = readFileSync(`src/content/lessons/en/${f}`, "utf8");
    return { slug: f.replace(".md", ""), ...parseYaml(md.split("---")[1]!) };
  })
  .sort(
    (x, y) =>
      MODULES.indexOf(x.module) - MODULES.indexOf(y.module) ||
      x.order - y.order,
  );
const flows = (
  yamls("flows") as {
    id: string;
    message: string;
    variants: { steps: { messageId?: string }[] }[];
  }[]
).sort((x, y) => x.id.localeCompare(y.id));
const lessonsOf = (id: string) =>
  lessons.filter(
    (l) =>
      l.message === id ||
      l.alsoMessages?.includes(id) ||
      (l.tool?.kind === "message" && l.tool.id === id),
  );
const flowsOf = (id: string) =>
  flows.filter(
    (f) =>
      f.message === id ||
      f.variants.some((v) => v.steps.some((s) => s.messageId === id)),
  );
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
const open = async (to: string, width = 1280) => {
  const p = await (
    await browser.newContext({ viewport: { width, height: 900 } })
  ).newPage();
  await throttle(p);
  const errors: string[] = [];
  p.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  p.on("pageerror", (e) => errors.push(String(e)));
  await p.goto(to, { waitUntil: "networkidle" });
  return Object.assign(p, { errors });
};
const list = () => {
  const root = document.querySelector("[data-messages-list]");
  const lang = (e: Element) => e.closest("[lang]")?.getAttribute("lang") ?? "";
  return {
    headings: [...(root?.querySelectorAll("h2") ?? [])].map(
      (h) => h.textContent?.trim() ?? "",
    ),
    items: [...(root?.querySelectorAll("li[data-message]") ?? [])].map((li) => {
      const link = li.querySelector("h3 a")!;
      const [name, purpose] = [
        li.querySelector("h3 + p > span")!,
        li.querySelector("h3 + p + p")!,
      ];
      return [
        link.getAttribute("href"),
        link.textContent?.trim(),
        lang(link),
        name.textContent?.trim(),
        lang(name),
        purpose.textContent?.trim(),
        lang(purpose),
      ];
    }),
    notices: [...document.querySelectorAll("main p")].map(
      (e) => e.textContent?.trim() ?? "",
    ),
  };
};
const wantList = (l: Lang) => ({
  headings: GROUPS.filter((g) => messages.some((m) => m.group === g)).map(
    (g) => strings(l)[`messages.group.${g}`],
  ),
  items: messages.map((m) => [
    `${BASE}${prefix(l)}messages/${m.id}/`,
    m.plainTitle[l],
    l,
    m.name,
    "en",
    m.purpose,
    "en",
  ]),
});
const sameList = (s: ReturnType<typeof list>, l: Lang) =>
  JSON.stringify({ headings: s.headings, items: s.items }) ===
  JSON.stringify(wantList(l));

// every map item: its id, its links (href and text) and its route text
const map = () =>
  [
    ...document.querySelectorAll("[data-messages-map] li[data-map-message]"),
  ].map((li) => [
    li.getAttribute("data-map-message"),
    [...li.querySelectorAll("a")].map((a) => [
      a.getAttribute("href"),
      a.textContent?.replace(/\s+/g, " ").trim(),
    ]),
    li.querySelector("a + span")?.textContent?.trim(),
  ]);
const wantMap = (l: Lang) => {
  const s = strings(l);
  const party = (p: string) => s[`messages.party.${p}`]!;
  return messages.map((m) => [
    m.id,
    [
      [
        `${BASE}${prefix(l)}messages/${m.id}/`,
        `${m.plainTitle[l]} ${m.id.split(".").slice(0, 2).join(".")}`,
      ],
    ],
    s["messages.route"]!.replace("{from}", party(m.route.from)).replace(
      "{to}",
      party(m.route.to),
    ),
  ]);
};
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
    `1. /messages/ lists ${want.join(", ")} by group, with plain titles`,
    list,
    (s) => sameList(s, "en"),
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

  // 2. the Polish index: same order, Polish titles, English name and purpose marked, one fallback notice
  const pl = await open(`${url}pl/messages/`);
  await settle(
    pl,
    `2. /pl/messages/ lists them with Polish titles, lang="en" on name and purpose, one fallback notice`,
    list,
    (s) =>
      sameList(s, "pl") &&
      s.notices.filter((n) => n === strings("pl")["lang.fallback"]).length ===
        1,
  );

  // 5. the map: every message once, with its link and its route in words
  for (const [l, page] of [
    ["en", en],
    ["pl", pl],
  ] as const) {
    await settle(
      page,
      `5. the ${l} map has each message once, with its href, title and route text`,
      map,
      (s) => JSON.stringify(s) === JSON.stringify(wantMap(l)),
    );
  }

  // 6. at 1280 px each arrow runs from the middle of its `from` lane to the middle of its `to` lane
  await settle(
    en,
    `6. at 1280 px every arrow joins its two lanes, with the head at the "to" end`,
    () => {
      const box = (e: Element) => e.getBoundingClientRect();
      const mid = (e: Element) => box(e).left + box(e).width / 2;
      return {
        lanes: [...document.querySelectorAll("[data-lane]")].map(
          (e) => [e.getAttribute("data-lane")!, mid(e)] as const,
        ),
        arrows: [...document.querySelectorAll("[data-map-message]")].map(
          (li) => {
            const a = li.querySelector("[data-dir]")!;
            return {
              id: li.getAttribute("data-map-message")!,
              dir: a.getAttribute("data-dir")!,
              left: box(a).left,
              right: box(a).right,
              head: mid(a.lastElementChild!),
            };
          },
        ),
      };
    },
    ({ lanes, arrows }) =>
      lanes.map(([p]) => p).join() === PARTIES.join() &&
      arrows.length === messages.length &&
      arrows.every((a) => {
        const { route } = byId(a.id);
        const from = lanes[PARTIES.indexOf(route.from)]![1];
        const to = lanes[PARTIES.indexOf(route.to)]![1];
        return (
          a.dir === (to > from ? "right" : "left") &&
          Math.abs(a.left - Math.min(from, to)) < 2 &&
          Math.abs(a.right - Math.max(from, to)) < 2 &&
          Math.abs(a.head - to) < 6
        );
      }),
  );

  // 7. on a phone: no sideways scroll, and the route is text on the screen
  for (const l of ["en", "pl"] as const) {
    const phone = await open(`${url}${prefix(l)}messages/`, 375);
    await settle(
      phone,
      `7. at 375 px the ${l} page does not scroll sideways and shows every route`,
      () => ({
        width: document.documentElement.scrollWidth,
        routes: [
          ...document.querySelectorAll("[data-map-message] a + span"),
        ].filter((e) => {
          const b = e.getBoundingClientRect();
          return e.checkVisibility() && b.width > 1 && b.height > 1;
        }).length,
      }),
      (s) => s.width <= 375 && s.routes === messages.length,
    );
  }

  // 8. the message pages: plain title, purpose, and the lessons and flows that use the message
  const about = () => {
    const links = (kind: string) => {
      const root = document.querySelector(`[data-message-${kind}]`);
      return root
        ? [...root.querySelectorAll("a")].map((a) => [
            a.getAttribute("href"),
            a.getAttribute("lang") ?? "",
          ])
        : null;
    };
    const text = (q: string) =>
      document.querySelector(q)?.textContent?.trim() ?? "";
    return {
      title: text("[data-message-title]"),
      summary: text("[data-message-uses] summary"),
      purpose: text("[data-message-purpose]"),
      purposeLang:
        document
          .querySelector("[data-message-purpose]")
          ?.getAttribute("lang") ?? "",
      lessons: links("lessons"),
      flows: links("flows"),
    };
  };
  const wantAbout = (id: string, l: Lang) => {
    const links = (rows: string[][]) => (rows.length ? rows : null);
    const en = l === "en" ? "" : "en";
    return {
      title: byId(id).plainTitle[l],
      summary: strings(l)["messages.uses"],
      purpose: byId(id).purpose,
      purposeLang: en,
      lessons: links(
        lessonsOf(id).map((x) => [
          `${BASE}${prefix(l)}lessons/${x.slug}/`,
          existsSync(`src/content/lessons/${l}/${x.slug}.md`) ? "" : en,
        ]),
      ),
      flows: links(
        flowsOf(id).map((x) => [`${BASE}${prefix(l)}flows/${x.id}/`, en]),
      ),
    };
  };
  const PACS008 = "pacs.008.001.14";
  const CAMT029 = "camt.029.001.14";
  check(
    lessonsOf(CAMT029).some((l) => l.message !== CAMT029) &&
      lessonsOf(PACS002).length === 1 &&
      !!flowsOf(PACS002).length &&
      lessonsOf(PACS008).length > 1 &&
      flowsOf(CAMT029).some((f) => f.id === "camt.056-cancellation"),
    `8. the content gives the cases: ${PACS002} flows and one lesson, ${PACS008} lessons, ${CAMT029} in camt.056-cancellation and a lesson through alsoMessages`,
  );
  for (const [id, l, path] of [
    [PACS002, "en", `${PACS002}/`],
    [PACS008, "en", `${PACS008}/`],
    [PACS008, "pl", `${PACS008}/`],
    [PACS008, "en", `${PACS008}/pacs.008-intermediary/`],
    [CAMT029, "en", `${CAMT029}/`],
  ] as const) {
    const page = await open(`${url}${prefix(l)}messages/${path}`);
    await settle(
      page,
      `8. ${prefix(l)}messages/${path} shows the plain title and purpose, and links its lessons and flows`,
      about,
      (s) => JSON.stringify(s) === JSON.stringify(wantAbout(id, l)),
    );
  }

  // 9. the links wait in a closed <details> that the keyboard opens
  const uses = await open(`${url}messages/${PACS008}/`);
  const state = () => {
    const d = document.querySelector("[data-message-uses]");
    const links = [...(d?.querySelectorAll("a") ?? [])];
    return {
      open: d?.hasAttribute("open"),
      links: links.length,
      visible: links.filter((a) => a.checkVisibility()).length,
      focus: links.indexOf(document.activeElement as HTMLAnchorElement),
    };
  };
  const total = lessonsOf(PACS008).length + flowsOf(PACS008).length;
  await settle(
    uses,
    `9. the ${total} links are in a closed <details>`,
    state,
    (s) => s.open === false && s.links === total && s.visible === 0,
  );
  await uses.locator("[data-message-uses] summary").focus();
  await uses.keyboard.press("Enter");
  await uses.keyboard.press("Tab");
  await settle(
    uses,
    "9a. Enter on the summary shows the links, and Tab reaches the first one",
    state,
    (s) => s.open === true && s.visible === total && s.focus === 0,
  );

  // 3. the pacs.002 link leads to its workspace page; a click opens the details panel
  await en
    .locator(`[data-messages-list] a[href="${BASE}messages/${PACS002}/"]`)
    .click();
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
