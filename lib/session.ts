import { createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

export type SessionInput = {
  userId: string;
  email: string;
};

export type SessionPayload = SessionInput & {
  expiresAt: number;
};

export function createSessionToken(
  input: SessionInput,
  secret: string,
  now = Date.now()
): string {
  const payload: SessionPayload = {
    ...input,
    expiresAt: now + SESSION_TTL_MS
  };
  const payloadPart = base64UrlEncode(JSON.stringify(payload));
  const signaturePart = sign(payloadPart, secret);

  return `${payloadPart}.${signaturePart}`;
}

export function verifySessionToken(
  token: string,
  secret: string,
  now = Date.now()
): SessionPayload | null {
  const parts = token.split(".");
  if (parts.length !== 2) {
    return null;
  }

  const [payloadPart, signaturePart] = parts;
  if (!safeEqual(signaturePart, sign(payloadPart, secret))) {
    return null;
  }

  try {
    const payload = JSON.parse(base64UrlDecode(payloadPart)) as SessionPayload;
    if (
      typeof payload.userId !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.expiresAt !== "number" ||
      payload.expiresAt < now
    ) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function getSessionSecret(): string {
  return process.env.SESSION_SECRET || "dev-session-secret-change-me";
}

function sign(payloadPart: string, secret: string): string {
  return createHmac("sha256", secret).update(payloadPart).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

function base64UrlEncode(value: string): string {
  return Buffer.from(value).toString("base64url");
}

function base64UrlDecode(value: string): string {
  return Buffer.from(value, "base64url").toString("utf8");
}
