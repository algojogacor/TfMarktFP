import { describe, expect, it } from "vitest";
import { hashSecret, verifySecret } from "./crypto";
import { createSessionToken, verifySessionToken } from "./session";

describe("auth crypto — scrypt + timingSafeEqual", () => {
  it("hashes and verifies matching secrets with unique random salts", () => {
    const hash1 = hashSecret("123456");
    const hash2 = hashSecret("123456");

    expect(hash1).not.toBe(hash2);
    expect(hash1.startsWith("scrypt:")).toBe(true);
    expect(hash1.includes("$")).toBe(false);
    expect(verifySecret("123456", hash1)).toBe(true);
    expect(verifySecret("123456", `  ${hash1}\n`)).toBe(true);
    expect(verifySecret("123456", hash1.replaceAll(":", "$"))).toBe(true);
    expect(verifySecret("123456", hash2)).toBe(true);
    expect(verifySecret("000000", hash1)).toBe(false);
  });

  it("fails closed on empty secrets or malformed hashes", () => {
    expect(() => hashSecret("")).toThrow(RangeError);
    expect(verifySecret("", "scrypt$aa$bb")).toBe(false);
    expect(verifySecret("123456", "")).toBe(false);
    expect(verifySecret("123456", "plain-text-hash")).toBe(false);
    expect(verifySecret("123456", "scrypt$nothex$nothex")).toBe(false);
  });
});

describe("auth session — signed HMAC token", () => {
  const secret = "a1b2c3d4e5f60718293a4b5c6d7e8f90";

  it("issues and verifies valid admin session tokens", () => {
    const now = 1_750_000_000_000;
    const token = createSessionToken(secret, { nowMs: now, ttlMs: 60_000 });
    const verified = verifySessionToken(token, secret, now + 30_000);

    expect(verified.valid).toBe(true);
    expect(verified.role).toBe("admin");
  });

  it("rejects expired, tampered, wrong-secret, or weak-secret tokens", () => {
    const now = 1_750_000_000_000;
    const token = createSessionToken(secret, { nowMs: now, ttlMs: 60_000 });

    expect(verifySessionToken(token, secret, now + 60_001).valid).toBe(false);
    expect(
      verifySessionToken(`${token}tampered`, secret, now + 1000).valid
    ).toBe(false);
    expect(
      verifySessionToken(token, "wrong-secret-0123456789abcdef", now + 1000)
        .valid
    ).toBe(false);
    expect(() => createSessionToken("short")).toThrow(RangeError);
    expect(verifySessionToken(token, "short", now + 1000).valid).toBe(false);
  });
});
