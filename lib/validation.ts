import { OBJECT_KINDS, type SceneObject, type SceneObjectKind, type Vector3 } from "@/lib/types";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;
const MAX_OBJECTS = 120;

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validateSignupInput(input: unknown): { email: string; password: string } {
  if (!isRecord(input)) {
    throw new ValidationError("Enter a valid email address.");
  }

  const email = typeof input.email === "string" ? normalizeEmail(input.email) : "";
  if (!EMAIL_PATTERN.test(email)) {
    throw new ValidationError("Enter a valid email address.");
  }

  const password = typeof input.password === "string" ? input.password : "";
  if (password.length < 8) {
    throw new ValidationError("Password must be at least 8 characters.");
  }

  return { email, password };
}

export function sanitizeSceneObjects(input: unknown): SceneObject[] {
  if (!Array.isArray(input)) {
    throw new ValidationError("Scene objects must be an array.");
  }

  if (input.length > MAX_OBJECTS) {
    throw new ValidationError("Scene has too many objects.");
  }

  return input.map((item) => sanitizeSceneObject(item));
}

function sanitizeSceneObject(input: unknown): SceneObject {
  if (!isRecord(input)) {
    throw new ValidationError("Scene object is invalid.");
  }

  const id = readString(input.id, "Object id is required.");
  const kind = readKind(input.kind);
  const position = readVector3(input.position, "Object position is invalid.");
  const rotation = readVector3(input.rotation, "Object rotation is invalid.");
  const scale = readScale(input.scale);
  const color = readColor(input.color);

  return { id, kind, position, rotation, scale, color };
}

function readString(value: unknown, message: string): string {
  if (typeof value !== "string" || value.trim().length === 0 || value.length > 100) {
    throw new ValidationError(message);
  }
  return value;
}

function readKind(value: unknown): SceneObjectKind {
  if (typeof value !== "string" || !OBJECT_KINDS.includes(value as SceneObjectKind)) {
    throw new ValidationError("Unsupported object type.");
  }
  return value as SceneObjectKind;
}

function readVector3(value: unknown, message: string): Vector3 {
  if (!Array.isArray(value) || value.length !== 3) {
    throw new ValidationError(message);
  }

  return value.map((item) => {
    if (typeof item !== "number" || !Number.isFinite(item)) {
      throw new ValidationError(message);
    }
    return round3(item);
  }) as Vector3;
}

function readScale(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0.2 || value > 4) {
    throw new ValidationError("Object scale is invalid.");
  }
  return round3(value);
}

function readColor(value: unknown): string {
  if (typeof value !== "string" || !HEX_COLOR_PATTERN.test(value)) {
    throw new ValidationError("Object color is invalid.");
  }
  return value;
}

function round3(value: number): number {
  return Math.round(value * 1000) / 1000;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
