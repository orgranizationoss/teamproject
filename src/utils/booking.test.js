import test from "node:test";
import assert from "node:assert/strict";

import {
  calculateTotal,
  clampQuantity,
  formatCurrency,
} from "./booking.js";

test("clampQuantity keeps a valid ticket quantity unchanged", () => {
  assert.equal(clampQuantity(3, 10), 3);
});

test("clampQuantity prevents quantities below one", () => {
  assert.equal(clampQuantity(0, 10), 1);
  assert.equal(clampQuantity(-2, 10), 1);
});

test("clampQuantity prevents booking more than the available tickets", () => {
  assert.equal(clampQuantity(12, 8), 8);
});

test("clampQuantity returns zero when the event is sold out", () => {
  assert.equal(clampQuantity(1, 0), 0);
});

test("calculateTotal multiplies the unit price by the selected quantity", () => {
  assert.equal(calculateTotal(10_000, 3), 30_000);
});

test("calculateTotal returns zero for invalid or negative values", () => {
  assert.equal(calculateTotal(-10_000, 3), 0);
  assert.equal(calculateTotal(10_000, -1), 0);
  assert.equal(calculateTotal(Number.NaN, 2), 0);
});

test("formatCurrency renders Korean won without fractional digits", () => {
  assert.equal(formatCurrency(30_000), "₩30,000");
});
