import { NextResponse } from "next/server";
import { getReadyDb } from "@/db/ensure";
import { isAdminAuthenticated } from "@/lib/auth/cookies";
import { jsonError, ServiceError } from "@/lib/services/http";
import { executePlayerTransfer, listTransfers } from "@/lib/services/transfers";
import { transferExecuteSchema } from "@/lib/validators/transfer-media";

export async function GET() {
  try {
    const db = await getReadyDb();
    const rows = await listTransfers(db, 60);
    return NextResponse.json({ transfers: rows });
  } catch (err) {
    return jsonError(err);
  }
}

export async function POST(request: Request) {
  try {
    if (!(await isAdminAuthenticated())) {
      throw new ServiceError(401, "UNAUTHORIZED", "Akses khusus Admin.");
    }
    const parsed = transferExecuteSchema.parse(await request.json());
    const db = await getReadyDb();
    const result = await executePlayerTransfer(db, parsed);
    return NextResponse.json({ transfer: result }, { status: 201 });
  } catch (err) {
    return jsonError(err);
  }
}
