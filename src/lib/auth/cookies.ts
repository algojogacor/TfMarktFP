import { cookies } from "next/headers";
import { verifySecret } from "./crypto";
import {
  ADMIN_COOKIE_NAME,
  createSessionToken,
  verifySessionToken,
} from "./session";

const SESSION_MAX_AGE_SEC = 7 * 24 * 60 * 60;

export function getAuthSecret(): string {
  const secret = process.env.ADMIN_AUTH_SECRET ?? "";
  if (secret.trim().length < 16) {
    throw new Error(
      "ADMIN_AUTH_SECRET belum disetel atau terlalu pendek (minimal 16 karakter)."
    );
  }
  return secret;
}

export function verifyAdminPin(pin: string): boolean {
  const hash = process.env.ADMIN_PIN_HASH ?? "";
  if (!hash) {
    return false;
  }
  return verifySecret(pin, hash);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const secret = process.env.ADMIN_AUTH_SECRET;
  if (!secret || secret.trim().length < 16) {
    return false;
  }
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token, secret).valid;
}

export async function setAdminSessionCookie(): Promise<void> {
  const secret = getAuthSecret();
  const token = createSessionToken(secret);
  const store = await cookies();
  store.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SEC,
  });
}

export async function clearAdminSessionCookie(): Promise<void> {
  const store = await cookies();
  store.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}
