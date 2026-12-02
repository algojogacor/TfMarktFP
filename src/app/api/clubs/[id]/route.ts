import { NextResponse } from "next/server";
import { getReadyDb } from "@/db/ensure";
import { isAdminAuthenticated } from "@/lib/auth/cookies";
import { deleteClub, updateClub } from "@/lib/services/clubs";
import { jsonError, ServiceError } from "@/lib/services/http";
import { clubUpdateSchema } from "@/lib/validators/club";

export async function PATCH(
  request: Request,
  context: { readonly params: Promise<{ readonly id: string }> }
) {
  try {
    if (!(await isAdminAuthenticated())) {
      throw new ServiceError(401, "UNAUTHORIZED", "Akses khusus Admin.");
    }
    const { id } = await context.params;
    const patch = clubUpdateSchema.parse(await request.json());
    const db = await getReadyDb();
    const club = await updateClub(db, id, patch);
    return NextResponse.json({ club });
  } catch (err) {
    return jsonError(err);
  }
}

export async function DELETE(
  _request: Request,
  context: { readonly params: Promise<{ readonly id: string }> }
) {
  try {
    if (!(await isAdminAuthenticated())) {
      throw new ServiceError(401, "UNAUTHORIZED", "Akses khusus Admin.");
    }
    const { id } = await context.params;
    const db = await getReadyDb();
    await deleteClub(db, id);
    return NextResponse.json({ deleted: true });
  } catch (err) {
    return jsonError(err);
  }
}
