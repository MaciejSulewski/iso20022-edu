import { test } from "node:test";
import assert from "node:assert/strict";
import { afterLesson, afterQuiz, buildCourse, firstOpen } from "./course.ts";

const lessons = [
  { slug: "a", entry: { data: { module: "money" as const } } },
  { slug: "b", entry: { data: { module: "money" as const } } },
  { slug: "c", entry: { data: { module: "payment" as const } } },
];
const quiz = { id: "q", data: { module: "money" as const } };
const course = buildCourse(lessons, [quiz]);

test("modules without lessons are left out and numbers have no gaps", () => {
  assert.deepEqual(
    course.map((m) => [m.id, m.number, m.lessons.length, m.quiz]),
    [
      ["money", 0, 2, "q"],
      ["payment", 1, 1, undefined],
    ],
  );
});

test("a lesson leads to the next lesson, the module quiz, then the next module", () => {
  assert.deepEqual(afterLesson(course, "a"), { kind: "lesson", slug: "b" });
  assert.deepEqual(afterLesson(course, "b"), { kind: "quiz", id: "q" });
  assert.deepEqual(afterQuiz(course, "q"), { kind: "lesson", slug: "c" });
  assert.deepEqual(afterLesson(course, "c"), { kind: "end" });
});

test("firstOpen skips done lessons, ignores unknown ones, is undefined at the end", () => {
  assert.equal(firstOpen(["a", "b"], ["a", "gone"]), "b");
  assert.equal(firstOpen(["a"], ["a"]), undefined);
});

test("a quiz in a module without lessons is an error", () => {
  assert.throws(
    () => buildCourse(lessons, [{ id: "z", data: { module: "mt" } }]),
    /quiz "z".*"mt"/,
  );
});

test("a second quiz in one module is an error, not silently dropped", () => {
  assert.throws(
    () => buildCourse(lessons, [quiz, { ...quiz, id: "r" }]),
    /quiz "r".*"money"/,
  );
});
