import { describe, expect, it } from "vitest";
import { createSessionToken, verifySessionToken } from "@/lib/session";

describe("session tokens", () => {
  it("verifies a signed session token", () => {
    const token = createSessionToken(
      { userId: "user-1", email: "artist@example.com" },
      "test-secret",
      1_000
    );

    expect(verifySessionToken(token, "test-secret", 1_500)).toEqual({
      userId: "user-1",
      email: "artist@example.com",
      expiresAt: 86_401_000
    });
  });

  it("rejects expired or tampered tokens", () => {
    const token = createSessionToken(
      { userId: "user-1", email: "artist@example.com" },
      "test-secret",
      1_000
    );

    expect(verifySessionToken(token, "test-secret", 86_401_001)).toBeNull();
    expect(verifySessionToken(`${token}x`, "test-secret", 1_500)).toBeNull();
  });
});
