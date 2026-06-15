import { NextResponse } from "next/server";
import { DuplicateUserError } from "@/lib/local-store";
import { ValidationError } from "@/lib/validation";

export function jsonError(message: string, status: number): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

export async function readJsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new ValidationError("Invalid JSON body.");
  }
}

export function mapKnownError(error: unknown): NextResponse | null {
  if (error instanceof ValidationError) {
    return jsonError(error.message, 400);
  }

  if (error instanceof DuplicateUserError) {
    return jsonError(error.message, 409);
  }

  return null;
}
