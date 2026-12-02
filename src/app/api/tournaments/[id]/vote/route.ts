import { NextResponse } from "next/server";
import { getReadyDb } from "@/db/ensure";
import { jsonError } from "@/lib/services/http";
import { castBestPlayerVote } from "@/lib/services/tournaments-actions";
import { tournamentVoteSchema } from "@/lib/validators/tournament";

export async function POST(
  request: Request,
  context: { readonly params: Promise<{ readonly id: string }> }
) {
  try {
    const { id } = await context.params;
    const parsed = tournamentVoteSchema.parse(await request.json());
    const db = await getReadyDb();
    await castBestPlayerVote(db, id, parsed);
    return NextResponse.json({ voted: true }, { status: 201 });
  } catch (err) {
    return jsonError(err);
  }
}
