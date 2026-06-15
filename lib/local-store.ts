import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import type { DataStore, SceneObject, UserRecord } from "@/lib/types";

type LocalDb = {
  users: UserRecord[];
  scenes: Record<string, SceneObject[]>;
};

export class DuplicateUserError extends Error {
  constructor() {
    super("User already exists.");
    this.name = "DuplicateUserError";
  }
}

export class LocalJsonStore implements DataStore {
  constructor(private readonly filePath: string) {}

  async createUser(email: string, passwordHash: string): Promise<UserRecord> {
    const db = await this.readDb();
    if (db.users.some((user) => user.email === email)) {
      throw new DuplicateUserError();
    }

    const now = new Date().toISOString();
    const user: UserRecord = {
      id: randomUUID(),
      email,
      passwordHash,
      createdAt: now,
      updatedAt: now
    };

    db.users.push(user);
    await this.writeDb(db);
    return user;
  }

  async findUserByEmail(email: string): Promise<UserRecord | null> {
    const db = await this.readDb();
    return db.users.find((user) => user.email === email) || null;
  }

  async findUserById(id: string): Promise<UserRecord | null> {
    const db = await this.readDb();
    return db.users.find((user) => user.id === id) || null;
  }

  async saveScene(userId: string, objects: SceneObject[]): Promise<void> {
    const db = await this.readDb();
    db.scenes[userId] = objects;
    await this.writeDb(db);
  }

  async getScene(userId: string): Promise<SceneObject[]> {
    const db = await this.readDb();
    return db.scenes[userId] || [];
  }

  private async readDb(): Promise<LocalDb> {
    try {
      const contents = await readFile(this.filePath, "utf8");
      return JSON.parse(contents) as LocalDb;
    } catch (error) {
      if (isNodeError(error) && error.code === "ENOENT") {
        return { users: [], scenes: {} };
      }
      throw error;
    }
  }

  private async writeDb(db: LocalDb): Promise<void> {
    await mkdir(dirname(this.filePath), { recursive: true });
    await writeFile(this.filePath, JSON.stringify(db, null, 2), "utf8");
  }
}

function isNodeError(error: unknown): error is NodeJS.ErrnoException {
  return error instanceof Error && "code" in error;
}
