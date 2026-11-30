import test from "node:test";
import assert from "node:assert/strict";

import { clearAuth, readAuth, writeAuth } from "./authStorage.js";

function createMemoryStorage() {
  const values = new Map();

  return {
    getItem(key) {
      return values.has(key) ? values.get(key) : null;
    },
    setItem(key, value) {
      values.set(key, String(value));
    },
    removeItem(key) {
      values.delete(key);
    },
  };
}

test("readAuth returns false when no demo session exists", () => {
  assert.equal(readAuth(createMemoryStorage()), false);
});

test("writeAuth stores a readable demo session", () => {
  const storage = createMemoryStorage();

  writeAuth(storage);

  assert.equal(readAuth(storage), true);
});

test("clearAuth removes the demo session", () => {
  const storage = createMemoryStorage();
  writeAuth(storage);

  clearAuth(storage);

  assert.equal(readAuth(storage), false);
});
