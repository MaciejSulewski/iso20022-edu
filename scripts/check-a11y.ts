// Runs axe on every built page, light and dark, at desktop and phone width, served under the site base path.
// A11Y_WORKERS (default: one per CPU) page views are scanned at once in one browser.
// Arguments limit the run to the built pages whose path starts with one of them:
// node scripts/check-a11y.ts lessons/payment-return pl/lessons
import { readdirSync, readFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import AxeBuilder from "@axe-core/playwright";
import { chromium } from "playwright";
import { parse as parseYaml } from "yaml";
import { DIST, serveDist } from "./serve-dist.ts";
import { settled } from "./ui-wait.ts";

const built = (readdirSync(DIST, { recursive: true }) as string[])
  .filter((f) => f.endsWith(".html"))
  .map((f) => f.replaceAll("\\", "/"));
const only = process.argv.slice(2);
for (const arg of only)
  if (!built.some((p) => p.startsWith(arg))) {
    console.error(`check:a11y: no built page matches "${arg}"`);
    process.exit(1);
  }
const pages = only.length
  ? built.filter((p) => only.some((arg) => p.startsWith(arg)))
  : built;

const { server, url } = await serveDist();

// Polish pages: two views, no interaction stages (the stages find controls by their English names)
const jobs = pages.flatMap((page) =>
  (page.startsWith("pl/")
    ? ([
        [1280, "light"],
        [390, "dark"],
      ] as const)
    : ([
        [1280, "light"],
        [1280, "dark"],
        [390, "light"],
        [390, "dark"],
      ] as const)
  ).map(([width, theme]) => ({ page, width, theme })),
);

let bad = 0;
let scans = 0;

async function scanView({ page, width, theme }: (typeof jobs)[number]) {
  // printed together when the view ends, so parallel views do not interleave
  const lines: string[] = [];
  const context = await browser.newContext({
    viewport: { width, height: 800 },
  });
  const scan = async (label: string) => {
    // legacy mode skips the extra blank page per scan that joins cross-origin frame results
    const { violations } = await new AxeBuilder({ page: tab })
      .setLegacyMode(true)
      .analyze();
    scans++;
    if (await tab.locator("iframe, frame").count()) {
      bad++;
      lines.push(
        `FAIL ${page} (${label}): the page has a frame, and axe in legacy mode does not look into cross-origin frames`,
      );
    }
    lines.push(
      `${violations.length ? "FAIL" : "ok  "} ${page} (${label}): ${violations.length} violation(s)`,
    );
    for (const v of violations) {
      bad++;
      lines.push(`  ${v.id} [${v.impact}] ${v.help}`);
      for (const n of v.nodes) lines.push(`    ${n.target.join(" ")}`);
    }
  };
  const tab = await context.newPage();
  try {
    await tab.goto(`${url}${page}`, {
      waitUntil: "networkidle",
    });
    await tab.evaluate(
      (t) => document.documentElement.classList.toggle("dark", t === "dark"),
      theme,
    );
    // The workspace page shows one pane at a time at 390: scan each tab, with an element selected.
    // Workspace pages are messages/<id>/...; messages/index.html is the plain index.
    const stages: [string, (() => Promise<unknown>) | null][] = [["", null]];
    if (width === 390 && /^messages\/[^/]+\//.test(page))
      stages.splice(
        0,
        1,
        ["XML tab", null],
        // the first element of the sample: not every message has GrpHdr/MsgId (camt has Assgnmt/Id)
        ["Details tab", () => tab.locator("[data-id]").first().click()],
        ["Tree tab", () => tab.getByRole("tab", { name: "Tree" }).click()],
        [
          "XML tab, selected",
          () => tab.getByRole("tab", { name: "XML" }).click(),
        ],
      );
    // The flow page: scan the first step, then the last step of each variant (the inactive tab's aria-controls is scanned too).
    // Variants and step counts come from the flow YAML; a one-variant flow has no tab list.
    const flowId = /^flows\/([^/]+)\//.exec(page)?.[1];
    if (flowId) {
      const { variants } = parseYaml(
        readFileSync(`src/content/flows/${flowId}.yaml`, "utf8"),
      ) as { variants: { title: string; steps: unknown[] }[] };
      for (const [tabName, steps] of variants.map(
        (v) => [v.title, v.steps.length] as const,
      ))
        stages.push([
          `${tabName}, last step`,
          async () => {
            if (variants.length > 1)
              await tab.getByRole("tab", { name: tabName }).click();
            for (let i = 1; i < steps; i++)
              await tab.getByRole("button", { name: "Next step" }).click();
            await settled(
              tab,
              `${page} ${tabName}: at the last step`,
              () => document.querySelector("[data-flow-detail] p")?.textContent,
              (v) => v === `Step ${steps} of ${steps}`,
            );
          },
        ]);
    }
    for (const [stage, go] of stages) {
      await go?.();
      await scan(`${width}px ${theme}${stage ? ", " + stage : ""}`);
    }
    // The palette open: empty (no listbox rows), with element rows, and with a Pages row.
    if (!page.startsWith("pl/")) {
      await tab.getByRole("button", { name: "Search" }).click();
      for (const [stage, query, group] of [
        ["palette, empty", "", ""],
        ["palette, elements", "Id", "Elements"],
        ["palette, pages", "money", "Pages"],
      ] as const) {
        await tab.getByRole("combobox").fill(query);
        // the expected group must be listed before the scan (the empty state lists none)
        await settled(
          tab,
          `${page} ${stage}: group shown`,
          (g) =>
            [...document.querySelectorAll("dialog[open] [role=group]")].some(
              (e) => e.firstElementChild?.textContent === g,
            ) || g === "",
          (v) => v,
          group,
        );
        await scan(`${width}px ${theme}, ${stage}`);
      }
    }
  } catch (e) {
    // with several views in flight, say which one failed
    throw new Error(`${page} (${width}px ${theme}) failed`, { cause: e });
  } finally {
    if (lines.length) console.log(lines.join("\n"));
    await context.close();
  }
}

// junk or anything below 1 falls back to the default: a pool of none would scan nothing
const workers =
  Math.max(0, Math.floor(Number(process.env.A11Y_WORKERS) || 0)) ||
  availableParallelism();
const browser = await chromium.launch();
try {
  const queue = jobs.values();
  // the workers share one iterator; the first error rejects and fails the run
  await Promise.all(
    Array.from({ length: workers }, async () => {
      for (const job of queue) await scanView(job);
    }),
  );
} finally {
  await browser.close();
  server.close();
}
console.log(
  `${scans} scans on ${pages.length} of ${built.length} pages, ${bad} violation(s)`,
);
if (bad || !scans) process.exit(1);
