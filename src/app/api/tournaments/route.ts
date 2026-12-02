import { NextResponse } from "next/server";
import { getReadyDb } from "@/db/ensure";
import { isAdminAuthenticated } from "@/lib/auth/cookies";
import { CACHE_TAGS, revalidateMarketTags } from "@/lib/cache";
import { jsonError } from "@/lib/services/http";
import {
  createTournament,
  listTournaments,
} from "@/lib/services/tournaments-core";
import { tournamentCreateSchema } from "@/lib/validators/tournament";

export async function GET() {
  try {
    const db = await getReadyDb();
    const items = await listTournaments(db);
    return NextResponse.json({ tournaments: items });
  } catch (err) {
    return jsonError(err);
  }
}

export async function POST(request: Request) {
  try {
    const isAdmin = await isAdminAuthenticated();
    const parsed = tournamentCreateSchema.parse(await request.json());
    const db = await getReadyDb();
    const created = await createTournament(db, parsed, isAdmin);
    revalidateMarketTags(
      CACHE_TAGS.tournaments,
      CACHE_TAGS.media,
      CACHE_TAGS.home
    );
    return NextResponse.json({ tournament: created }, { status: 201 });
  } catch (err) {
    return jsonError(err);
  }
}
