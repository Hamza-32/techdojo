import { NextRequest, NextResponse } from "next/server";
import { jsonError, mapKnownError, readJsonBody } from "@/lib/api-response";
import { getDataStore } from "@/lib/data-store";
import { getAuthenticatedUser } from "@/lib/server-auth";
import { sanitizeSceneObjects } from "@/lib/validation";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const auth = await getAuthenticatedUser(request);

  if (!auth) {
    return jsonError("You must be logged in.", 401);
  }

  const store = await getDataStore();
  const objects = await store.getScene(auth.record.id);

  return NextResponse.json({ objects });
}

export async function PUT(request: NextRequest): Promise<NextResponse> {
  const auth = await getAuthenticatedUser(request);

  if (!auth) {
    return jsonError("You must be logged in.", 401);
  }

  try {
    const body = await readJsonBody(request);
    const objects = sanitizeScenePayload(body);
    const store = await getDataStore();

    await store.saveScene(auth.record.id, objects);
    return NextResponse.json({ objects });
  } catch (error) {
    return mapKnownError(error) || jsonError("Could not save scene.", 500);
  }
}

function sanitizeScenePayload(body: unknown) {
  if (typeof body === "object" && body !== null && "objects" in body) {
    return sanitizeSceneObjects((body as { objects: unknown }).objects);
  }

  return sanitizeSceneObjects(body);
}
