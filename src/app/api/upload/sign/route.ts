import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdminAuthenticated } from "@/lib/auth/cookies";
import {
  UPLOAD_FOLDERS,
  buildSignedUploadParams,
} from "@/lib/integrations/cloudinary";
import { jsonError } from "@/lib/services/http";

const signRequestSchema = z.object({
  folder: z.enum(UPLOAD_FOLDERS),
  resourceType: z.enum(["image", "video"]).default("image"),
});

export async function POST(request: Request) {
  try {
    const parsed = signRequestSchema.parse(await request.json());
    const isAdmin = await isAdminAuthenticated();
    const signed = buildSignedUploadParams({
      folder: parsed.folder,
      resourceType: parsed.resourceType,
      isAdmin,
    });
    return NextResponse.json(signed);
  } catch (err) {
    return jsonError(err);
  }
}
