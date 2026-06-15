import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { LocalJsonStore } from "@/lib/local-store";

describe("LocalJsonStore", () => {
  it("persists users and scenes to disk", async () => {
    const store = new LocalJsonStore(join(mkdtempSync(join(tmpdir(), "vr-store-")), "db.json"));
    const user = await store.createUser("artist@example.com", "hash-value");
    const found = await store.findUserByEmail("artist@example.com");

    await store.saveScene(user.id, [
      {
        id: "cube-1",
        kind: "cube",
        position: [1, 0.5, -1],
        rotation: [0, 0, 0],
        scale: 1,
        color: "#49a078"
      }
    ]);

    expect(found).toMatchObject({ id: user.id, email: "artist@example.com" });
    await expect(store.createUser("artist@example.com", "hash-value")).rejects.toThrow(
      "User already exists."
    );
    await expect(store.getScene(user.id)).resolves.toEqual([
      {
        id: "cube-1",
        kind: "cube",
        position: [1, 0.5, -1],
        rotation: [0, 0, 0],
        scale: 1,
        color: "#49a078"
      }
    ]);
  });
});
