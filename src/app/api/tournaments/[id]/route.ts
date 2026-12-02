import { NextResponse } from "next/server";
import { z } from "zod";
import { getReadyDb } from "@/db/ensure";
import { isAdminAuthenticated } from "@/lib/auth/cookies";
import { CACHE_TAGS, revalidateMarketTags } from "@/lib/cache";
import { jsonError, ServiceError } from "@/lib/services/http";
import {
  advanceTournamentStage,
  generateTournamentSchedule,
  recordMatchScore,
  recordPlayerStat,
} from "@/lib/services/tournaments-actions";
import { getTournamentDetail } from "@/lib/services/tournaments-core";
import {
  tournamentMatchScoreSchema,
  tournamentStatSchema,
} from "@/lib/validators/tournament";

const actionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("generate_schedule"),
    committeeCode: z.string().optional().nullable(),
  }),
  z.object({
    action: z.literal("advance"),
    stage: z.enum(["cup_next", "rrko_sf", "rrko_final"]),
    committeeCode: z.string().optional().nullable(),
  }),
  tournamentMatchScoreSchema.extend({ action: z.literal("score") }),
  tournamentStatSchema.extend({ action: z.literal("stat") }),
]);

export async function GET(
  _request: Request,
  context: { readonly params: Promise<{ readonly id: string }> }
) {
  try {
    const { id } = await context.params;
    const db = await getReadyDb();
    const detail = await getTournamentDetail(db, id);
    if (!detail) {
      throw new ServiceError(404, "NOT_FOUND", "Turnamen tidak ditemukan.");
    }
    return NextResponse.json({ tournament: detail });
  } catch (err) {
    return jsonError(err);
  }
}

export async function PATCH(
  request: Request,
  context: { readonly params: Promise<{ readonly id: string }> }
) {
  try {
    const { id } = await context.params;
    const isAdmin = await isAdminAuthenticated();
    const body = actionSchema.parse(await request.json());
    const db = await getReadyDb();

    if (body.action === "generate_schedule") {
      await generateTournamentSchedule(db, id, isAdmin, body.committeeCode);
    } else if (body.action === "advance") {
      await advanceTournamentStage(
        db,
        id,
        body.stage,
        isAdmin,
        body.committeeCode
      );
    } else if (body.action === "score") {
      await recordMatchScore(db, id, body, isAdmin);
    } else {
      await recordPlayerStat(db, id, body, isAdmin);
    }

    revalidateMarketTags(CACHE_TAGS.tournaments, CACHE_TAGS.home);
    const detail = await getTournamentDetail(db, id);
    return NextResponse.json({ tournament: detail });
  } catch (err) {
    return jsonError(err);
  }
}
