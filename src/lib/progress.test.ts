import { test } from "node:test";
import assert from "node:assert/strict";
import { firstOpen, KEY, loadDone, markDone, parseDone } from "./progress.ts";

// Node has its own localStorage global: swap it for the test, then put it back.
function withStorage(storage: object, run: () => void) {
  const old = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", {
    value: storage,
    configurable: true,
  });
  try {
    run();
  } finally {
    if (old) Object.defineProperty(globalThis, "localStorage", old);
    else Reflect.deleteProperty(globalThis, "localStorage");
  }
}

test("broken or foreign stored values give an empty or cleaned list", () => {
  assert.deepEqual(parseDone(null), []);
  assert.deepEqual(parseDone("{oops"), []);
  assert.deepEqual(parseDone('{"a":1}'), []);
  assert.deepEqual(parseDone('["a",1,"b"]'), ["a", "b"]);
});

test("markDone adds a lesson once", () => {
  const data = new Map<string, string>();
  withStorage(
    {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => data.set(k, v),
    },
    () => {
      markDone("a");
      markDone("b");
      markDone("a");
      assert.equal(data.get(KEY), '["a","b"]');
      assert.deepEqual(loadDone(), ["a", "b"]);
    },
  );
});

test("a blocked storage does not throw", () => {
  const blocked = () => {
    throw new Error("blocked");
  };
  withStorage({ getItem: blocked, setItem: blocked }, () => {
    assert.deepEqual(loadDone(), []);
    assert.doesNotThrow(() => markDone("a"));
  });
});

test("firstOpen skips done lessons, ignores unknown ones, is undefined at the end", () => {
  assert.equal(firstOpen(["a", "b"], ["a", "gone"]), "b");
  assert.equal(firstOpen(["a"], ["a"]), undefined);
});
