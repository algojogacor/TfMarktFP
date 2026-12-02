import { NextResponse } from "next/server";
import { z } from "zod";
import { getReadyDb } from "@/db/ensure";
import { isAdminAuthenticated } from "@/lib/auth/cookies";
import { CACHE_TAGS, revalidateMarketTags } from "@/lib/cache";
import { jsonError, ServiceError } from "@/lib/services/http";
import {
  checkFeatureAvailability,
  saveScheduleConfig,
} from "@/lib/services/schedules";
import { scheduleConfigSchema } from "@/lib/validators/sparring-schedule";

const updateBodySchema = z.object({
  feature: z.enum(["sparring", "transfer"]),
  config: scheduleConfigSchema,
});

export async function GET() {
  try {
    const db = await getReadyDb();
    const [sparring, transfer] = await Promise.all([
      checkFeatureAvailability(db, "sparring"),
      checkFeatureAvailability(db, "transfer"),
    ]);
    return NextResponse.json({ sparring, transfer });
  } catch (err) {
    return jsonError(err);
  }
}

export async function PUT(request: Request) {
  try {
    if (!(await isAdminAuthenticated())) {
      throw new ServiceError(401, "UNAUTHORIZED", "Akses khusus Admin.");
    }
    const parsed = updateBodySchema.parse(await request.json());
    const db = await getReadyDb();
    const saved = await saveScheduleConfig(db, parsed.feature, parsed.config);
    revalidateMarketTags(CACHE_TAGS.schedules);
    return NextResponse.json({ feature: parsed.feature, config: saved });
  } catch (err) {
    return jsonError(err);
  }
}
