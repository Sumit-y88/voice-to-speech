import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { loginSchema, registerApiSchema, registerSchema } from "./auth.ts";

describe("auth validation schemas", () => {
  it("validates a proper login payload", () => {
    const parsed = loginSchema.safeParse({
      email: "user@example.com",
      password: "password123",
    });
    assert.equal(parsed.success, true);
  });

  it("rejects mismatched confirmPassword in registerSchema", () => {
    const parsed = registerSchema.safeParse({
      name: "Alex Rivera",
      email: "alex@example.com",
      password: "password123",
      confirmPassword: "differentPassword",
    });
    assert.equal(parsed.success, false);
  });

  it("rejects weak password in registerApiSchema", () => {
    const parsed = registerApiSchema.safeParse({
      name: "Alex Rivera",
      email: "alex@example.com",
      password: "short",
    });
    assert.equal(parsed.success, false);
  });
});
