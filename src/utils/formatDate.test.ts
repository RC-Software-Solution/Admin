import { test } from "node:test";
import assert from "node:assert/strict";
import { formatDate, formatDateTime, parseApiDate } from "./formatDate.ts";

// The rehearsal case: an order placed at 00:04 in Colombo on 20 Dec is 18:34 UTC on 19 Dec,
// and order-service sends it as "2026-12-19 18:34:00" with no zone.
test("a zone-less API timestamp is UTC, shown in Colombo time", () => {
  assert.equal(parseApiDate("2026-12-19 18:34:00").toISOString(), "2026-12-19T18:34:00.000Z");
  assert.equal(parseApiDate("2026-12-19T18:34:00.123").toISOString(), "2026-12-19T18:34:00.123Z");
  assert.match(formatDateTime("2026-12-19 18:34:00"), /Dec 20, 2026.*12:04/);
  assert.match(formatDate("2026-12-19 18:34:00"), /Dec 20, 2026/);
});

test("a timestamp that carries its zone is left as it is", () => {
  assert.equal(parseApiDate("2026-12-19T18:34:00.000Z").toISOString(), "2026-12-19T18:34:00.000Z");
  assert.equal(parseApiDate("2026-12-20T00:04:00+05:30").toISOString(), "2026-12-19T18:34:00.000Z");
  assert.match(formatDateTime("2026-12-19T18:34:00.000Z"), /Dec 20, 2026.*12:04/);
});

test("the result does not depend on the browser timezone", () => {
  const before = process.env.TZ;
  for (const tz of ["UTC", "Asia/Colombo", "America/New_York"]) {
    process.env.TZ = tz;
    assert.equal(parseApiDate("2026-12-19 18:34:00").toISOString(), "2026-12-19T18:34:00.000Z", tz);
  }
  process.env.TZ = before;
});
