import type { NextRequest, NextResponse } from "next/server";
import { getDataStore } from "@/lib/data-store";
import {
  createSessionToken,
  getSessionSecret,
  SESSION_TTL_MS,
  verifySessionToken
} from "@/lib/session";
import type { PublicUser, UserRecord } from "@/lib/types";
import { toPublicUser } from "@/lib/types";

export const SESSION_COOKIE_NAME = "vr_session";

export type AuthenticatedUser = {
  record: UserRecord;
  publicUser: PublicUser;
};

export function attachSessionCookie(response: NextResponse, user: UserRecord): void {
  response.cookies.set(
    SESSION_COOKIE_NAME,
    createSessionToken({ userId: user.id, email: user.email }, getSessionSecret()),
    {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: SESSION_TTL_MS / 1000
    }
  );
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0
  });
}

export async function getAuthenticatedUser(
  request: NextRequest
): Promise<AuthenticatedUser | null> {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!token) {
    return null;
  }

  const payload = verifySessionToken(token, getSessionSecret());
  if (!payload) {
    return null;
  }

  const store = await getDataStore();
  const user = await store.findUserById(payload.userId);
  if (!user) {
    return null;
  }

  return { record: user, publicUser: toPublicUser(user) };
}
