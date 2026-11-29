// Validates each sample XML against the XSD of its own message (from the sample's YAML).
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse as parseYaml } from "yaml";

const dir = "src/content/samples";
const byMessage = new Map<string, string[]>();
for (const name of readdirSync(dir).filter((f) => f.endsWith(".yaml"))) {
  const { message, file } = parseYaml(
    readFileSync(join(dir, name), "utf8"),
  ) as {
    message: string;
    file: string;
  };
  byMessage.set(message, [...(byMessage.get(message) ?? []), join(dir, file)]);
}

let failed = false;
for (const [message, files] of byMessage) {
  const xsd = join("schemas", `${message}.xsd`);
  const missing = [xsd, ...files].filter((f) => !existsSync(f));
  if (missing.length) {
    const what = missing.map((f) =>
      f === xsd ? `no XSD ${f}` : `no sample file ${f}`,
    );
    console.error(`check:xml: ${message}: ${what.join(", ")}`);
    failed = true;
    continue;
  }
  const { status, error } = spawnSync(
    "xmllint",
    ["--noout", "--schema", xsd, ...files],
    {
      stdio: "inherit",
    },
  );
  if (error || status !== 0) {
    console.error(
      `check:xml: ${message}: xmllint failed${error ? ` (${error.message})` : ""}`,
    );
    failed = true;
  } else console.log(`check:xml: ${message}: ${files.length} sample(s) ok`);
}
process.exit(failed ? 1 : 0);
