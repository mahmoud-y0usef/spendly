import test from "node:test";
import assert from "node:assert/strict";
import { totalOf, byCategory, byMonth, validate, toCSV } from "./logic.js";

const items = [
  { title: "Lunch", amount: 10.1, category: "Food", date: "2026-11-02" },
  { title: "Metro", amount: 0.2, category: "Transport", date: "2026-11-03" },
  { title: "Cinema", amount: 15, category: "Fun", date: "2026-10-30" },
];

test("totalOf avoids float drift", () => assert.equal(totalOf(items.slice(0, 2)), 10.3));
test("byCategory groups sums", () => {
  const r = byCategory(items);
  assert.equal(r.Food, 10.1);
  assert.equal(r.Fun, 15);
  assert.equal(r.Bills, 0);
});
test("byMonth sorts chronologically", () => {
  assert.deepEqual(byMonth(items), { "2026-10": 15, "2026-11": 10.3 });
});
test("validate catches bad input", () => {
  assert.equal(validate({ title: "", amount: 1, category: "Food", date: "2026-01-01" }), "Title is required");
  assert.equal(validate({ title: "a", amount: -3, category: "Food", date: "2026-01-01" }), "Amount must be a positive number");
  assert.equal(validate({ title: "a", amount: 3, category: "X", date: "2026-01-01" }), "Unknown category");
  assert.equal(validate({ title: "a", amount: 3, category: "Food", date: "2026-01-01" }), null);
});
test("toCSV escapes quotes", () => {
  const csv = toCSV([{ title: 'He said "hi"', amount: 5, category: "Other", date: "2026-01-01" }]);
  assert.match(csv, /"He said ""hi"""/);
});
