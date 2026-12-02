import { NextResponse } from "next/server";
import { getReadyDb } from "@/db/ensure";
import { isAdminAuthenticated } from "@/lib/auth/cookies";
import { CACHE_TAGS, revalidateMarketTags } from "@/lib/cache";
import { jsonError, ServiceError } from "@/lib/services/http";
import {
  deleteSparringListing,
  updateSparringStatus,
} from "@/lib/services/sparring";
import { sparringStatusUpdateSchema } from "@/lib/validators/sparring-schedule";

export async function PATCH(
  request: Request,
  context: { readonly params: Promise<{ readonly id: string }> }
) {
  try {
    if (!(await isAdminAuthenticated())) {
      throw new ServiceError(401, "UNAUTHORIZED", "Akses khusus Admin.");
    }
    const { id } = await context.params;
    const { status } = sparringStatusUpdateSchema.parse(await request.json());
    const db = await getReadyDb();
    const listing = await updateSparringStatus(db, id, status);
    revalidateMarketTags(CACHE_TAGS.sparring, CACHE_TAGS.home);
    return NextResponse.json({ listing });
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
    await deleteSparringListing(db, id);
    revalidateMarketTags(CACHE_TAGS.sparring, CACHE_TAGS.home);
    return NextResponse.json({ deleted: true });
  } catch (err) {
    return jsonError(err);
  }
}
