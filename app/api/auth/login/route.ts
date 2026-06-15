import { NextRequest, NextResponse } from "next/server";
import { jsonError, mapKnownError, readJsonBody } from "@/lib/api-response";
import { getDataStore } from "@/lib/data-store";
import { verifyPassword } from "@/lib/password";
import { attachSessionCookie } from "@/lib/server-auth";
import { toPublicUser } from "@/lib/types";
import { validateSignupInput } from "@/lib/validation";

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const { email, password } = validateSignupInput(await readJsonBody(request));
    const store = await getDataStore();
    const user = await store.findUserByEmail(email);

    if (!user || !verifyPassword(password, user.passwordHash)) {
      return jsonError("Email or password is incorrect.", 401);
    }

    const response = NextResponse.json({ user: toPublicUser(user) });
    attachSessionCookie(response, user);
    return response;
  } catch (error) {
    return mapKnownError(error) || jsonError("Could not log in.", 500);
  }
}
