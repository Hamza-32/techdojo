import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/server-auth";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const auth = await getAuthenticatedUser(request);

  if (!auth) {
    return NextResponse.json({ user: null }, { status: 401 });
  }

  return NextResponse.json({ user: auth.publicUser });
}
