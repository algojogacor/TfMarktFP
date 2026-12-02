import { NextResponse } from "next/server";
import { z } from "zod";
import { getReadyDb } from "@/db/ensure";
import { isAdminAuthenticated } from "@/lib/auth/cookies";
import { CACHE_TAGS, revalidateMarketTags } from "@/lib/cache";
import { jsonError } from "@/lib/services/http";
import {
  registerTournamentPlayer,
  registerTournamentTeam,
} from "@/lib/services/tournaments-actions";
import { assertCanManageTournament } from "@/lib/services/tournaments-auth";
import {
  tournamentPlayerRegisterSchema,
  tournamentTeamRegisterSchema,
} from "@/lib/validators/tournament";

const bodySchema = z.discriminatedUnion("kind", [
  tournamentTeamRegisterSchema.extend({ kind: z.literal("team") }),
  tournamentPlayerRegisterSchema.extend({ kind: z.literal("player") }),
]);

export async function POST(
  request: Request,
  context: { readonly params: Promise<{ readonly id: string }> }
) {
  try {
    const { id } = await context.params;
    const parsed = bodySchema.parse(await request.json());
    const db = await getReadyDb();

    if (parsed.kind === "team") {
      let isVerifiedByPanitia = await isAdminAuthenticated();
      if (!isVerifiedByPanitia && parsed.committeeCode) {
        try {
          await assertCanManageTournament(db, id, false, parsed.committeeCode);
          isVerifiedByPanitia = true;
        } catch {
          isVerifiedByPanitia = false;
        }
      }
      const team = await registerTournamentTeam(db, id, parsed, {
        isVerifiedByPanitia,
      });
      revalidateMarketTags(CACHE_TAGS.tournaments, CACHE_TAGS.home);
      return NextResponse.json({ team }, { status: 201 });
    }
    const player = await registerTournamentPlayer(db, id, parsed);
    revalidateMarketTags(CACHE_TAGS.tournaments, CACHE_TAGS.home);
    return NextResponse.json({ player }, { status: 201 });
  } catch (err) {
    return jsonError(err);
  }
}
