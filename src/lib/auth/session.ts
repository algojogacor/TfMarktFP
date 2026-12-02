import { createHmac, timingSafeEqual } from "node:crypto";

export const ADMIN_COOKIE_NAME = "tfp_admin_session";
const DEFAULT_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const MIN_SECRET_LENGTH = 16;

interface SessionPayload {
  readonly role: "admin";
  readonly iat: number;
  readonly exp: number;
}

export interface SessionVerificationResult {
  readonly valid: boolean;
  readonly role: "admin" | null;
}

function assertStrongSecret(secret: string): void {
  if (secret.trim().length < MIN_SECRET_LENGTH) {
    throw new RangeError(
      `ADMIN_AUTH_SECRET minimal harus ${MIN_SECRET_LENGTH} karakter.`
    );
  }
}

function sign(encodedPayload: string, secret: string): string {
  return createHmac("sha256", secret)
    .update(encodedPayload)
    .digest("base64url");
}

export function createSessionToken(
  secret: string,
  options?: { readonly nowMs?: number; readonly ttlMs?: number }
): string {
  assertStrongSecret(secret);
  const nowMs = options?.nowMs ?? Date.now();
  const ttlMs = options?.ttlMs ?? DEFAULT_TTL_MS;
  if (!Number.isFinite(ttlMs) || ttlMs <= 0) {
    throw new RangeError("Session TTL harus > 0.");
  }

  const payload: SessionPayload = {
    role: "admin",
    iat: nowMs,
    exp: nowMs + ttlMs,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const signature = sign(encoded, secret);
  return `${encoded}.${signature}`;
}

export function verifySessionToken(
  token: string | null | undefined,
  secret: string | null | undefined,
  nowMs = Date.now()
): SessionVerificationResult {
  if (!token || !secret || secret.trim().length < MIN_SECRET_LENGTH) {
    return { valid: false, role: null };
  }
  const dotIndex = token.indexOf(".");
  if (dotIndex <= 0 || dotIndex !== token.lastIndexOf(".")) {
    return { valid: false, role: null };
  }

  const encoded = token.slice(0, dotIndex);
  const receivedSig = token.slice(dotIndex + 1);
  const expectedSig = sign(encoded, secret);

  const a = Buffer.from(receivedSig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return { valid: false, role: null };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
  } catch {
    return { valid: false, role: null };
  }

  if (
    typeof parsed !== "object" ||
    parsed === null ||
    (parsed as Partial<SessionPayload>).role !== "admin" ||
    typeof (parsed as Partial<SessionPayload>).exp !== "number" ||
    (parsed as SessionPayload).exp < nowMs
  ) {
    return { valid: false, role: null };
  }

  return { valid: true, role: "admin" };
}
