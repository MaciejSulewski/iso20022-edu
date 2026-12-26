import assert from "node:assert/strict";
import { test } from "node:test";
import { navSection } from "./nav.ts";

const at = (p: string) => navSection(`/iso20022-edu/${p}`, "/iso20022-edu/");
test("each page belongs to its section", () => {
  assert.equal(at(""), "course");
  assert.equal(at("lessons/read-the-xml/"), "course");
  assert.equal(at("quiz/pacs.008/"), "course");
  assert.equal(at("messages/pacs.008.001.14/"), "messages");
  assert.equal(at("flows/"), "flows");
  assert.equal(at("glossary/uetr/"), "glossary");
  assert.equal(at("changelog/"), undefined);
});
