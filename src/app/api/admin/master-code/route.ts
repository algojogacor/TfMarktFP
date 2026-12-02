import { NextResponse } from "next/server";
import { z } from "zod";
import { getReadyDb } from "@/db/ensure";
import { isAdminAuthenticated } from "@/lib/auth/cookies";
import { jsonError, ServiceError } from "@/lib/services/http";
import { setMasterCommitteeCode } from "@/lib/services/tournaments-core";

const bodySchema = z.object({
  masterCode: z.string().trim().min(4).max(40),
});

export async function PUT(request: Request) {
  try {
    if (!(await isAdminAuthenticated())) {
      throw new ServiceError(401, "UNAUTHORIZED", "Akses khusus Admin.");
    }
    const { masterCode } = bodySchema.parse(await request.json());
    const db = await getReadyDb();
    await setMasterCommitteeCode(db, masterCode);
    return NextResponse.json({ updated: true });
  } catch (err) {
    return jsonError(err);
  }
}
