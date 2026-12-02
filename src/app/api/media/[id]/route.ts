import { NextResponse } from "next/server";
import { getReadyDb } from "@/db/ensure";
import { isAdminAuthenticated } from "@/lib/auth/cookies";
import { CACHE_TAGS, revalidateMarketTags } from "@/lib/cache";
import { jsonError, ServiceError } from "@/lib/services/http";
import { deleteAdminMediaPost } from "@/lib/services/media";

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
    await deleteAdminMediaPost(db, id);
    revalidateMarketTags(CACHE_TAGS.media, CACHE_TAGS.home);
    return NextResponse.json({ deleted: true });
  } catch (err) {
    return jsonError(err);
  }
}
