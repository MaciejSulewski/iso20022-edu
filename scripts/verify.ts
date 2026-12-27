// Runs every pre-PR gate, independent ones side by side (never two builds at once), and prints
// one row per gate and per check:ui script as it finishes. Logs go to the OS temp folder.
import { spawn, spawnSync } from "node:child_process";
import { closeSync, openSync, readFileSync } from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import { join } from "node:path";

const t0 = Date.now();
const seconds = (from: number) => ((Date.now() - from) / 1000).toFixed(0);
let ran = 0;
let skipped = 0;
let failed = 0;

function skip(cmd: string, why: string) {
  skipped++;
  console.log(`skip ${cmd.padEnd(36)} (${why})`);
}

async function gate(cmd: string, env = {}) {
  const start = Date.now();
  const log = join(tmpdir(), `verify-${cmd.replace(/\W+/g, "-")}.log`);
  const fd = openSync(log, "w");
  // the exit code, or the signal or start error that left none; only 0 passes
  const exit = await new Promise<number | string | null>((resolve) => {
    // npm is npm.cmd on Windows, which only starts through a shell
    spawn(cmd, {
      shell: true,
      stdio: ["ignore", fd, fd],
      env: { ...process.env, ...env },
    })
      .on("error", (e) => resolve(e.message))
      .on("close", (code, signal) => resolve(code ?? signal));
  });
  closeSync(fd);
  const fails = readFileSync(log, "utf8").match(/^FAIL/gm)?.length ?? 0;
  ran++;
  if (exit !== 0) failed++;
  console.log(
    `${exit === 0 ? "ok  " : "FAIL"} ${cmd.padEnd(36)} exit=${exit} FAIL-lines=${fails} ${seconds(start)}s  ${log}`,
  );
  return exit === 0;
}

// package.json is the one list of check:ui scripts
const { scripts } = JSON.parse(readFileSync("package.json", "utf8")) as {
  scripts: Record<string, string>;
};
const laneGates = ["npm run check:size", ...scripts["check:ui"]!.split(" && ")];

// Phase 1: the gates that need no dist/, next to the one build.
// xmllint is a system tool (CI installs it); skip it, loudly, where it is missing.
const hasXmllint = spawnSync("xmllint --version", { shell: true }).status === 0;
if (!hasXmllint) skip("npm run check:xml", "xmllint not installed; CI runs it");
const [built] = await Promise.all([
  gate("npm run build"),
  gate("npm test"),
  gate("npm run lint"),
  gate("npm run format:check"),
  gate("npm run check:ledger"),
  hasXmllint && gate("npm run check:xml"),
]);

// Phase 2: the gates that need dist/. Lanes plus a11y workers add up to the CPUs (at least one each); this overrides A11Y_WORKERS.
if (built) {
  const lanes = Math.max(1, Math.floor(availableParallelism() / 3));
  const workers = Math.max(1, availableParallelism() - lanes);
  const queue = laneGates.values();
  await Promise.all([
    gate("npm run check:a11y", { A11Y_WORKERS: String(workers) }),
    ...Array.from({ length: lanes }, async () => {
      for (const cmd of queue) await gate(cmd);
    }),
  ]);
} else {
  for (const cmd of [...laneGates, "npm run check:a11y"])
    skip(cmd, "build failed; dist/ is stale");
}

console.log(
  `verify: ${ran} ran, ${skipped} skipped, ${failed} failed, ${seconds(t0)}s`,
);
if (failed) process.exit(1);
