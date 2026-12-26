import { test } from "node:test";
import assert from "node:assert/strict";
import { toolLabelKey, toolPath } from "./lesson-tools.ts";

test("each tool kind has its page and label", () => {
  assert.equal(toolPath({ kind: "message", id: "m" }), "messages/m/");
  assert.equal(toolPath({ kind: "flow", id: "f" }), "flows/f/");
  assert.equal(toolPath({ kind: "mapping", id: "p" }), "mappings/p/");
  assert.equal(toolLabelKey("message"), "lesson.tool");
  assert.equal(toolLabelKey("flow"), "lesson.toolFlow");
  assert.equal(toolLabelKey("mapping"), "lesson.toolMapping");
});
