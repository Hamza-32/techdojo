import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/server-auth";

export async function POST(): Promise<NextResponse> {
  const response = NextResponse.json({ ok: true });
  clearSessionCookie(response);
  return response;
}
