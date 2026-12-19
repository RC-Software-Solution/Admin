import { test } from "node:test";
import assert from "node:assert/strict";
import { scrubBreadcrumb, scrubEvent, scrubString } from "./sentryScrub.ts";
import { sentryOrigins } from "../../deploy/sentryEnv.ts";
import { buildHeaders } from "../../deploy/securityHeaders.ts";

test("emails, phones, tokens and sensitive query values are removed from text", () => {
  assert.equal(scrubString("no customer nimal.perera@example.lk"), "no customer [email]");
  for (const phone of ["0771234567", "+94771234567", "+94 77 123 4567", "077-123-4567"]) {
    assert.equal(scrubString(`call ${phone}`), "call [phone]", phone);
  }
  assert.equal(scrubString("Bearer abc.def"), "Bearer [Filtered]");
  assert.equal(scrubString("https://admin.x/api/users/customers?search=Kamal&page=2"), "https://admin.x/api/users/customers?search=[Filtered]&page=2");
  for (const keep of ["order 1234", "2026-12-19 10:30:00", "/orders/42?status=pending", "1734612345678"]) assert.equal(scrubString(keep), keep);
});

test("an event keeps the error and component stack, and loses personal data", () => {
  const event = {
    message: "save failed for kamal@example.com",
    user: { id: 3, email: "kamal@example.com", ip_address: "1.2.3.4" },
    request: { url: "https://admin.x/customers?phone=0771234567", headers: { Referer: "https://admin.x/", Cookie: "a=b" }, cookies: { a: "b" } },
    extra: { row: { name: "Kamal Perera", phone: "0771234567", address: "12 Galle Rd", orderId: 9 } },
    contexts: { react: { componentStack: "at CustomerRow\nat CustomersPage" } },
    breadcrumbs: [
      { category: "fetch", data: { url: "https://admin.x/api/users/customers?search=0771234567", method: "GET", status_code: 500 } },
      { category: "console", message: "Failed for +94 77 123 4567" },
    ],
    exception: { values: [{ type: "TypeError", value: "Cannot read 'kamal@example.com'", stacktrace: { frames: [{ filename: "app.js", vars: { phone: "x" } }] } }] },
  };
  const out = scrubEvent(event) as typeof event & { user: unknown };
  const text = JSON.stringify(out);
  for (const leak of ["kamal@example.com", "0771234567", "123 4567", "Kamal", "Galle", "1.2.3.4", "a=b"]) assert.ok(!text.includes(leak), `leaked ${leak}`);
  assert.deepEqual(out.user, { id: 3 });
  assert.equal(out.extra.row.orderId, 9);
  assert.equal(out.contexts.react.componentStack, "at CustomerRow\nat CustomersPage");
  assert.equal(out.exception.values[0].type, "TypeError");
  assert.deepEqual(out.exception.values[0].stacktrace.frames, [{ filename: "app.js" }]);
  assert.equal(out.breadcrumbs[0].data?.status_code, 500);
  assert.equal(event.user.email, "kamal@example.com", "the original is not mutated");
  assert.equal(scrubEvent(null), null);
  assert.deepEqual(scrubBreadcrumb({ message: "a@b.lk", data: { email: "a@b.lk" } }), { message: "[email]", data: { email: "[Filtered]" } });
  assert.deepEqual(scrubEvent({ extra: { city: "Galle", capacity: 40 } }), { extra: { city: "[Filtered]", capacity: 40 } });
});

test("the CSP allows the Sentry ingest host only when a DSN is configured", () => {
  const apiOrigins = ["https://admin.example.com"];
  const connectSrc = (sentry: string[]) =>
    buildHeaders({ apiOrigins, sentryOrigins: sentry })["Content-Security-Policy"].split("; ").find((d) => d.startsWith("connect-src"));

  assert.deepEqual(sentryOrigins({}), []);
  assert.deepEqual(sentryOrigins({ VITE_SENTRY_DSN: "  " }), []);
  assert.equal(connectSrc(sentryOrigins({})), "connect-src 'self' https://admin.example.com");
  assert.equal(buildHeaders({ apiOrigins })["Content-Security-Policy"].includes("sentry"), false);

  const on = sentryOrigins({ VITE_SENTRY_DSN: "https://abc123@o4507.ingest.us.sentry.io/4508" });
  assert.deepEqual(on, ["https://o4507.ingest.us.sentry.io"]);
  assert.equal(connectSrc(on), "connect-src 'self' https://admin.example.com https://o4507.ingest.us.sentry.io");

  for (const bad of ["not a url", "http://abc@o1.ingest.sentry.io/2", "https://o1.ingest.sentry.io/2", "https://abc@o1.ingest.sentry.io/"]) {
    assert.throws(() => sentryOrigins({ VITE_SENTRY_DSN: bad }), /VITE_SENTRY_DSN/, bad);
  }
});
