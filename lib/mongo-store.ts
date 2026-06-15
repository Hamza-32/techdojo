import { MongoClient, type Collection, type Db } from "mongodb";
import { randomUUID } from "node:crypto";
import { DuplicateUserError } from "@/lib/local-store";
import type { DataStore, SceneObject, UserRecord } from "@/lib/types";

type MongoUser = UserRecord & {
  _id: string;
};

type MongoScene = {
  _id: string;
  userId: string;
  objects: SceneObject[];
  updatedAt: string;
};

export class MongoDataStore implements DataStore {
  private ready: Promise<void> | null = null;

  constructor(private readonly db: Db) {}

  async createUser(email: string, passwordHash: string): Promise<UserRecord> {
    await this.ensureIndexes();

    const now = new Date().toISOString();
    const user: UserRecord = {
      id: randomUUID(),
      email,
      passwordHash,
      createdAt: now,
      updatedAt: now
    };

    try {
      await this.users.insertOne({ ...user, _id: user.id });
    } catch (error) {
      if (isDuplicateKey(error)) {
        throw new DuplicateUserError();
      }
      throw error;
    }

    return user;
  }

  async findUserByEmail(email: string): Promise<UserRecord | null> {
    await this.ensureIndexes();
    return toUserRecord(await this.users.findOne({ email }));
  }

  async findUserById(id: string): Promise<UserRecord | null> {
    await this.ensureIndexes();
    return toUserRecord(await this.users.findOne({ _id: id }));
  }

  async saveScene(userId: string, objects: SceneObject[]): Promise<void> {
    await this.scenes.updateOne(
      { _id: userId },
      {
        $set: {
          userId,
          objects,
          updatedAt: new Date().toISOString()
        }
      },
      { upsert: true }
    );
  }

  async getScene(userId: string): Promise<SceneObject[]> {
    const scene = await this.scenes.findOne({ _id: userId });
    return scene?.objects || [];
  }

  private get users(): Collection<MongoUser> {
    return this.db.collection<MongoUser>("users");
  }

  private get scenes(): Collection<MongoScene> {
    return this.db.collection<MongoScene>("scenes");
  }

  private async ensureIndexes(): Promise<void> {
    this.ready ||= this.users.createIndex({ email: 1 }, { unique: true }).then(() => undefined);
    await this.ready;
  }
}

let clientPromise: Promise<MongoClient> | null = null;

export async function createMongoStore(uri: string, dbName: string): Promise<MongoDataStore> {
  clientPromise ||= new MongoClient(uri).connect();
  const client = await clientPromise;
  return new MongoDataStore(client.db(dbName));
}

function toUserRecord(user: MongoUser | null): UserRecord | null {
  if (!user) {
    return null;
  }

  return {
    id: user.id,
    email: user.email,
    passwordHash: user.passwordHash,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  };
}

function isDuplicateKey(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === 11000;
}
