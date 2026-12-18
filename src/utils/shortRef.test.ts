import { test } from "node:test";
import assert from "node:assert/strict";
import { shortRef } from "./shortRef.ts";

// The same cases as Frontend-Delivery services/delivery/__tests__/stopView.test.ts, so the label and the driver's screen can't drift.
test("shortRef is the last four letters or digits, upper-case, look-alikes mapped, with #", () => {
  assert.equal(shortRef("ORD-1792999353509-9f6o7l"), "#6D7T"); // O,0 -> D; 1,I,L -> T
  assert.equal(shortRef("ab"), "#AB");
  assert.equal(shortRef("x-10il"), "#TDTT");
  assert.equal(shortRef(""), "#");
});
