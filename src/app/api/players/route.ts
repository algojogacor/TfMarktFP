import { NextResponse } from "next/server";
import { getReadyDb } from "@/db/ensure";
import { isAdminAuthenticated } from "@/lib/auth/cookies";
import { CACHE_TAGS, revalidateMarketTags } from "@/lib/cache";
import { jsonError } from "@/lib/services/http";
import { listPlayers, registerPlayer } from "@/lib/services/players";
import { playerRegistrationSchema } from "@/lib/validators/player";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const isAdmin = await isAdminAuthenticated();
    const sortParam = searchParams.get("sort");
    const sort =
      sortParam === "market" ||
      sortParam === "rating" ||
      sortParam === "stars" ||
      sortParam === "transfer"
        ? sortParam
        : "transfer";

    const db = await getReadyDb();
    const items = await listPlayers(db, {
      isAdmin,
      includeInactive: isAdmin && searchParams.get("all") === "1",
      search: searchParams.get("q") ?? undefined,
      position: searchParams.get("pos") ?? undefined,
      clubId: searchParams.get("clubId") ?? undefined,
      freeAgentOnly: searchParams.get("fa") === "1",
      sort,
    });
    return NextResponse.json({ players: items });
  } catch (err) {
    return jsonError(err);
  }
}

export async function POST(request: Request) {
  try {
    const parsed = playerRegistrationSchema.parse(await request.json());
    const db = await getReadyDb();
    const created = await registerPlayer(db, parsed);
    revalidateMarketTags(
      CACHE_TAGS.players,
      CACHE_TAGS.clubs,
      CACHE_TAGS.media,
      CACHE_TAGS.home
    );
    return NextResponse.json({ player: created }, { status: 201 });
  } catch (err) {
    return jsonError(err);
  }
}
