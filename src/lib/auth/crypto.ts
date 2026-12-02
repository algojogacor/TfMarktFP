import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const PREFIX = "scrypt";
const SALT_BYTES = 16;
const KEY_LENGTH = 64;
const HEX_RE = /^[0-9a-f]+$/i;

export function hashSecret(plain: string): string {
  if (plain.length === 0) {
    throw new RangeError("Secret/PIN tidak boleh kosong.");
  }
  const salt = randomBytes(SALT_BYTES).toString("hex");
  const derived = scryptSync(plain, salt, KEY_LENGTH).toString("hex");
  // Colon separator avoids `$VAR` expansion in `.env` loaders (@next/env / dotenv-expand).
  return `${PREFIX}:${salt}:${derived}`;
}

export function verifySecret(plain: string, storedHash: string): boolean {
  const cleaned = storedHash.trim();
  if (!plain || !cleaned) {
    return false;
  }
  const separator = cleaned.includes(":") ? ":" : "$";
  const parts = cleaned.split(separator);
  if (parts.length !== 3) {
    return false;
  }
  const [prefix, salt, expectedHex] = parts;
  if (
    prefix !== PREFIX ||
    !salt ||
    !expectedHex ||
    salt.length !== SALT_BYTES * 2 ||
    expectedHex.length !== KEY_LENGTH * 2 ||
    !HEX_RE.test(salt) ||
    !HEX_RE.test(expectedHex)
  ) {
    return false;
  }

  const expectedBuf = Buffer.from(expectedHex, "hex");
  const actualBuf = scryptSync(plain, salt, KEY_LENGTH);
  if (actualBuf.length !== expectedBuf.length) {
    return false;
  }
  return timingSafeEqual(actualBuf, expectedBuf);
}
