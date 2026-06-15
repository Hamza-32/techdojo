import { join } from "node:path";
import { LocalJsonStore } from "@/lib/local-store";
import { createMongoStore } from "@/lib/mongo-store";
import type { DataStore } from "@/lib/types";

let cachedStore: Promise<DataStore> | null = null;

export function getDataStore(): Promise<DataStore> {
  cachedStore ||= createDataStore();
  return cachedStore;
}

async function createDataStore(): Promise<DataStore> {
  if (process.env.MONGODB_URI) {
    return createMongoStore(process.env.MONGODB_URI, process.env.MONGODB_DB || "vr_scene_editor");
  }

  return new LocalJsonStore(join(process.cwd(), ".data", "db.json"));
}
