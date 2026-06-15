import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "@/lib/password";

describe("password helpers", () => {
  it("hashes and verifies a password", () => {
    const hash = hashPassword("password123");

    expect(hash).not.toContain("password123");
    expect(verifyPassword("password123", hash)).toBe(true);
    expect(verifyPassword("wrong-password", hash)).toBe(false);
  });
});
