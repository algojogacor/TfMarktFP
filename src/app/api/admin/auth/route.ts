import { NextResponse } from "next/server";
import { z } from "zod";
import {
  clearAdminSessionCookie,
  isAdminAuthenticated,
  setAdminSessionCookie,
  verifyAdminPin,
} from "@/lib/auth/cookies";
import { getReadyDb } from "@/db/ensure";
import { recordAuditLog } from "@/lib/services/analytics";
import { jsonError, ServiceError } from "@/lib/services/http";

const loginSchema = z.object({
  pin: z.string().trim().min(4, "PIN Admin wajib diisi.").max(64),
});

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({ authenticated });
}

export async function POST(request: Request) {
  try {
    const body = loginSchema.parse(await request.json());
    if (!verifyAdminPin(body.pin)) {
      throw new ServiceError(401, "INVALID_PIN", "PIN Admin salah.");
    }
    await setAdminSessionCookie();
    const db = await getReadyDb();
    await recordAuditLog(db, {
      category: "Admin",
      actor: "Admin",
      summary: "Admin berhasil masuk ke panel manajemen.",
    });
    return NextResponse.json({ authenticated: true });
  } catch (err) {
    return jsonError(err);
  }
}

export async function DELETE() {
  await clearAdminSessionCookie();
  return NextResponse.json({ authenticated: false });
}
