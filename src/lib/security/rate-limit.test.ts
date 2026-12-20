import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { checkRateLimit } from "./rate-limit.ts";

describe("checkRateLimit", () => {
  it("allows requests up to the limit and blocks subsequent ones", () => {
    const key = `test-rate-limit-${Date.now()}`;
    const first = checkRateLimit({ key, limit: 2, windowMs: 10_000 });
    const second = checkRateLimit({ key, limit: 2, windowMs: 10_000 });
    const third = checkRateLimit({ key, limit: 2, windowMs: 10_000 });

    assert.equal(first.allowed, true);
    assert.equal(first.remaining, 1);
    assert.equal(second.allowed, true);
    assert.equal(second.remaining, 0);
    assert.equal(third.allowed, false);
    assert.ok(third.retryAfterSeconds >= 1);
  });
});
