import { describe, expect, it } from "vitest";
import {
  normalizeEmail,
  sanitizeSceneObjects,
  validateSignupInput
} from "@/lib/validation";

describe("validation", () => {
  it("normalizes email addresses", () => {
    expect(normalizeEmail("  USER@Example.COM ")).toBe("user@example.com");
  });

  it("accepts valid signup input", () => {
    expect(
      validateSignupInput({ email: "artist@example.com", password: "password123" })
    ).toEqual({ email: "artist@example.com", password: "password123" });
  });

  it("rejects invalid signup input", () => {
    expect(() =>
      validateSignupInput({ email: "bad-address", password: "short" })
    ).toThrow("Enter a valid email address.");
  });

  it("sanitizes scene objects and rounds transform values", () => {
    expect(
      sanitizeSceneObjects([
        {
          id: "cube-1",
          kind: "cube",
          position: [1.1234, 0.5, -2.6789],
          rotation: [0, 1.23456, 0],
          scale: 1.23456,
          color: "#49a078"
        }
      ])
    ).toEqual([
      {
        id: "cube-1",
        kind: "cube",
        position: [1.123, 0.5, -2.679],
        rotation: [0, 1.235, 0],
        scale: 1.235,
        color: "#49a078"
      }
    ]);
  });

  it("rejects unsupported scene object kinds", () => {
    expect(() =>
      sanitizeSceneObjects([
        {
          id: "bad-1",
          kind: "pyramid",
          position: [0, 0, 0],
          rotation: [0, 0, 0],
          scale: 1,
          color: "#ffffff"
        }
      ])
    ).toThrow("Unsupported object type.");
  });
});
