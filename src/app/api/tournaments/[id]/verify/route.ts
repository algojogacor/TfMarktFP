import { NextResponse } from "next/server";
import { z } from "zod";
import { getReadyDb } from "@/db/ensure";
import { isAdminAuthenticated } from "@/lib/auth/cookies";
import { jsonError } from "@/lib/services/http";
import { assertCanManageTournament } from "@/lib/services/tournaments-auth";

const verifySchema = z.object({
  committeeCode: z.string().trim().min(1, "Kode panitia wajib diisi.").max(64),
});

export async function POST(
  request: Request,
  context: { readonly params: Promise<{ readonly id: string }> }
) {
  try {
    const { id } = await context.params;
    const isAdmin = await isAdminAuthenticated();
    const body = verifySchema.parse(await request.json());
    const db = await getReadyDb();
    await assertCanManageTournament(db, id, isAdmin, body.committeeCode);
    return NextResponse.json({ authorized: true });
  } catch (err) {
    return jsonError(err);
  }
}
