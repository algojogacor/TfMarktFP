import { NextResponse } from "next/server";
import { getReadyDb } from "@/db/ensure";
import { CACHE_TAGS, revalidateMarketTags } from "@/lib/cache";
import { jsonError } from "@/lib/services/http";
import {
  createSparringListing,
  listSparringListings,
} from "@/lib/services/sparring";
import { sparringCreateSchema } from "@/lib/validators/sparring-schedule";

export async function GET() {
  try {
    const db = await getReadyDb();
    const listings = await listSparringListings(db);
    return NextResponse.json({ listings });
  } catch (err) {
    return jsonError(err);
  }
}

export async function POST(request: Request) {
  try {
    const parsed = sparringCreateSchema.parse(await request.json());
    const db = await getReadyDb();
    const listing = await createSparringListing(db, parsed);
    revalidateMarketTags(
      CACHE_TAGS.sparring,
      CACHE_TAGS.media,
      CACHE_TAGS.home
    );
    return NextResponse.json({ listing }, { status: 201 });
  } catch (err) {
    return jsonError(err);
  }
}
