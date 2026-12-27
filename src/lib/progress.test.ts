import { test } from "node:test";
import assert from "node:assert/strict";
import {
  firstOpen,
  KEY,
  loadDone,
  loadResults,
  markDone,
  parseDone,
  parseResults,
  passed,
  QUIZ_KEY,
  saveResult,
} from "./progress.ts";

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

const memory = () => {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => data.set(k, v),
  };
};

test("broken or impossible stored results count as no result", () => {
  for (const raw of [null, "{oops", "null", "5", '"a"', "[]"])
    assert.equal(parseResults(raw).size, 0, String(raw));
  assert.equal(parseResults('[{"correct":1,"total":2}]').size, 0);
  const bad = {
    none: null,
    number: 3,
    list: [5, 6],
    text: { correct: "5", total: "6" },
    half: { correct: 4.5, total: 6 },
    halfTotal: { correct: 4, total: 6.5 },
    negative: { correct: -1, total: 6 },
    over: { correct: 7, total: 6 },
    empty: { correct: 0, total: 0 },
    missing: { correct: 1 },
  };
  assert.deepEqual(
    [...parseResults(JSON.stringify({ ...bad, ok: { correct: 0, total: 6 } }))],
    [["ok", { correct: 0, total: 6 }]],
  );
});

test("ids that name object internals are ordinary ids", () => {
  const storage = memory();
  withStorage(storage, () => {
    assert.equal(loadResults().get("toString"), undefined);
    saveResult("__proto__", { correct: 1, total: 2 });
    assert.deepEqual(loadResults().get("__proto__"), { correct: 1, total: 2 });
  });
});

test("saveResult keeps the best; another total replaces it", () => {
  const storage = memory();
  let writes = 0;
  const set = storage.setItem;
  storage.setItem = (k, v) => (writes++, set(k, v));
  withStorage(storage, () => {
    saveResult("a", { correct: 4, total: 6 });
    saveResult("b", { correct: 1, total: 6 });
    saveResult("a", { correct: 2, total: 6 });
    assert.deepEqual(loadResults().get("a"), { correct: 4, total: 6 });
    saveResult("a", { correct: 4, total: 6 });
    assert.equal(writes, 2, "a worse or equal attempt writes nothing");
    saveResult("a", { correct: 5, total: 6 });
    assert.deepEqual(loadResults().get("a"), { correct: 5, total: 6 });
    saveResult("a", { correct: 1, total: 7 });
    assert.deepEqual(loadResults().get("a"), { correct: 1, total: 7 });
    assert.equal(
      storage.data.get(QUIZ_KEY),
      '{"a":{"correct":1,"total":7},"b":{"correct":1,"total":6}}',
    );
  });
});

test("saving a result does not throw on a blocked storage", () => {
  const blocked = () => {
    throw new Error("blocked");
  };
  withStorage({ getItem: blocked, setItem: blocked }, () => {
    assert.equal(loadResults().size, 0);
    assert.doesNotThrow(() => saveResult("a", { correct: 1, total: 2 }));
  });
});

test("passed means at least 80% right", () => {
  assert.equal(passed({ correct: 4, total: 5 }), true);
  assert.equal(passed({ correct: 4, total: 6 }), false);
  assert.equal(passed({ correct: 5, total: 6 }), true);
});
