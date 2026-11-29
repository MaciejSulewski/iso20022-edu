import { test } from "node:test";
import assert from "node:assert/strict";
import { toolPath } from "./lesson-tools.ts";

const ref = (id: string, message = "m", lesson = "l") => ({
  id,
  message,
  lesson,
});
const tools = { flows: [ref("f")], mappings: [ref("p")], quizzes: [ref("q")] };
const at = (step: string) => ({ slug: "l", step, message: "m" });

test("xml and tree open the lesson's message workspace", () => {
  assert.equal(toolPath(at("xml"), tools), "messages/m/");
  assert.equal(toolPath(at("tree"), tools), "messages/m/");
});

test("the lesson step has no tool", () => {
  assert.equal(toolPath(at("lesson"), tools), undefined);
});

test("flow, mapping and quiz open the entry for this lesson and message", () => {
  assert.equal(toolPath(at("flow"), tools), "flows/f/");
  assert.equal(toolPath(at("mapping"), tools), "mappings/p/");
  assert.equal(toolPath(at("quiz"), tools), "quiz/q/");
});

test("an entry for the right lesson but another message does not match", () => {
  const other = { ...tools, flows: [ref("f", "other")] };
  assert.throws(() => toolPath(at("flow"), other));
});

test("two matching entries fail, naming the step and the lesson", () => {
  const twice = { ...tools, flows: [ref("f"), ref("g")] };
  assert.throws(() => toolPath(at("flow"), twice), /step "flow".*lesson "l"/);
});
