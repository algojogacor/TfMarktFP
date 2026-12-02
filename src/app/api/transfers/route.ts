import { NextResponse } from "next/server";
import { getReadyDb } from "@/db/ensure";
import { isAdminAuthenticated } from "@/lib/auth/cookies";
import { CACHE_TAGS, revalidateMarketTags } from "@/lib/cache";
import { formatRupiah } from "@/lib/domain/pricing";
import { sendTelegramAnnouncement } from "@/lib/integrations/telegram";
import { jsonError, ServiceError } from "@/lib/services/http";
import { executePlayerTransfer, listTransfers } from "@/lib/services/transfers";
import { transferExecuteSchema } from "@/lib/validators/transfer-media";

export async function GET() {
  try {
    const db = await getReadyDb();
    const rows = await listTransfers(db, 60);
    return NextResponse.json({ transfers: rows });
  } catch (err) {
    return jsonError(err);
  }
}

export async function POST(request: Request) {
  try {
    if (!(await isAdminAuthenticated())) {
      throw new ServiceError(401, "UNAUTHORIZED", "Akses khusus Admin.");
    }
    const parsed = transferExecuteSchema.parse(await request.json());
    const db = await getReadyDb();
    const result = await executePlayerTransfer(db, parsed);
    revalidateMarketTags(
      CACHE_TAGS.players,
      CACHE_TAGS.clubs,
      CACHE_TAGS.media,
      CACHE_TAGS.home
    );
    const siteUrl = (
      process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
    ).replace(/\/+$/, "");

    const telegram = await sendTelegramAnnouncement({
      category: "TRANSFER PLAYER",
      title: result.mediaTitle,
      description: `${result.playerNick}: ${result.fromClubName} → ${result.toClubName} • Total Bayar: ${formatRupiah(result.totalPaid)} (Player ${formatRupiah(result.playerShare)} | Manajemen ${formatRupiah(result.managementShare)} | Admin ${formatRupiah(result.adminShare)})`,
      linkUrl: `${siteUrl}/media/${result.mediaSlug}`,
    });

    return NextResponse.json({ transfer: result, telegram }, { status: 201 });
  } catch (err) {
    return jsonError(err);
  }
}
