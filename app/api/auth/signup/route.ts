import { NextRequest, NextResponse } from "next/server";
import { jsonError, mapKnownError, readJsonBody } from "@/lib/api-response";
import { getDataStore } from "@/lib/data-store";
import { hashPassword } from "@/lib/password";
import { attachSessionCookie } from "@/lib/server-auth";
import { toPublicUser } from "@/lib/types";
import { validateSignupInput } from "@/lib/validation";

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const { email, password } = validateSignupInput(await readJsonBody(request));
    const store = await getDataStore();
    const user = await store.createUser(email, hashPassword(password));
    const response = NextResponse.json({ user: toPublicUser(user) }, { status: 201 });

    attachSessionCookie(response, user);
    return response;
  } catch (error) {
    return mapKnownError(error) || jsonError("Could not create account.", 500);
  }
}
