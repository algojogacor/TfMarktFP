import { NextResponse } from "next/server";
import { getReadyDb } from "@/db/ensure";
import { isAdminAuthenticated } from "@/lib/auth/cookies";
import { CACHE_TAGS, revalidateMarketTags } from "@/lib/cache";
import { jsonError, ServiceError } from "@/lib/services/http";
import {
  adminDeletePlayer,
  adminUpdatePlayer,
  getPlayerById,
} from "@/lib/services/players";
import { playerAdminUpdateSchema } from "@/lib/validators/player";

export async function GET(
  _request: Request,
  context: { readonly params: Promise<{ readonly id: string }> }
) {
  try {
    const { id } = await context.params;
    const isAdmin = await isAdminAuthenticated();
    const db = await getReadyDb();
    const player = await getPlayerById(db, id, isAdmin);
    if (!player) {
      throw new ServiceError(404, "NOT_FOUND", "Player tidak ditemukan.");
    }
    return NextResponse.json({ player });
  } catch (err) {
    return jsonError(err);
  }
}

export async function PATCH(
  request: Request,
  context: { readonly params: Promise<{ readonly id: string }> }
) {
  try {
    if (!(await isAdminAuthenticated())) {
      throw new ServiceError(401, "UNAUTHORIZED", "Akses khusus Admin.");
    }
    const { id } = await context.params;
    const patch = playerAdminUpdateSchema.parse(await request.json());
    const db = await getReadyDb();
    const updated = await adminUpdatePlayer(db, id, patch);
    revalidateMarketTags(
      CACHE_TAGS.players,
      CACHE_TAGS.clubs,
      CACHE_TAGS.media,
      CACHE_TAGS.home
    );
    return NextResponse.json({ player: updated });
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
    await adminDeletePlayer(db, id);
    revalidateMarketTags(CACHE_TAGS.players, CACHE_TAGS.clubs, CACHE_TAGS.home);
    return NextResponse.json({ deleted: true });
  } catch (err) {
    return jsonError(err);
  }
}
