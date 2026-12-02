import { NextResponse } from "next/server";
import { getReadyDb } from "@/db/ensure";
import { isAdminAuthenticated } from "@/lib/auth/cookies";
import { CACHE_TAGS, revalidateMarketTags } from "@/lib/cache";
import { createClub, listClubsWithStats } from "@/lib/services/clubs";
import { jsonError, ServiceError } from "@/lib/services/http";
import { clubCreateSchema } from "@/lib/validators/club";

export async function GET() {
  try {
    const isAdmin = await isAdminAuthenticated();
    const db = await getReadyDb();
    const items = await listClubsWithStats(db, isAdmin);
    return NextResponse.json({ clubs: items });
  } catch (err) {
    return jsonError(err);
  }
}

export async function POST(request: Request) {
  try {
    if (!(await isAdminAuthenticated())) {
      throw new ServiceError(401, "UNAUTHORIZED", "Akses khusus Admin.");
    }
    const parsed = clubCreateSchema.parse(await request.json());
    const db = await getReadyDb();
    const club = await createClub(db, parsed);
    revalidateMarketTags(CACHE_TAGS.clubs, CACHE_TAGS.home);
    return NextResponse.json({ club }, { status: 201 });
  } catch (err) {
    return jsonError(err);
  }
}
