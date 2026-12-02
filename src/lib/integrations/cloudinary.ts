import { createHash } from "node:crypto";
import { ServiceError } from "@/lib/services/http";

export const UPLOAD_FOLDERS = [
  "avatars",
  "club-logos",
  "sparring-logos",
  "tournaments",
  "media",
] as const;
export type UploadFolder = (typeof UPLOAD_FOLDERS)[number];

export interface SignedUploadParams {
  readonly cloudName: string;
  readonly apiKey: string;
  readonly timestamp: number;
  readonly folder: string;
  readonly signature: string;
  readonly resourceType: "image" | "video";
  readonly maxBytes: number;
}

export function createCloudinarySignature(
  params: Record<string, string | number>,
  apiSecret: string
): string {
  const sorted = Object.keys(params)
    .sort()
    .map((key) => `${key}=${String(params[key])}`)
    .join("&");
  return createHash("sha1").update(`${sorted}${apiSecret}`).digest("hex");
}

export function buildSignedUploadParams(input: {
  readonly folder: UploadFolder;
  readonly resourceType: "image" | "video";
  readonly isAdmin: boolean;
  readonly env?: {
    readonly cloudName?: string;
    readonly apiKey?: string;
    readonly apiSecret?: string;
  };
  readonly nowSec?: number;
}): SignedUploadParams {
  if (input.resourceType === "video" && !input.isAdmin) {
    throw new ServiceError(
      403,
      "FORBIDDEN",
      "Upload video hanya diizinkan untuk Admin."
    );
  }
  if (input.folder === "media" && !input.isAdmin) {
    throw new ServiceError(
      403,
      "FORBIDDEN",
      "Upload aset Media hanya diizinkan untuk Admin."
    );
  }

  const cloudName =
    input.env?.cloudName ?? process.env.CLOUDINARY_CLOUD_NAME ?? "";
  const apiKey = input.env?.apiKey ?? process.env.CLOUDINARY_API_KEY ?? "";
  const apiSecret =
    input.env?.apiSecret ?? process.env.CLOUDINARY_API_SECRET ?? "";

  if (!cloudName || !apiKey || !apiSecret) {
    throw new ServiceError(
      503,
      "CLOUDINARY_NOT_CONFIGURED",
      "Cloudinary belum dikonfigurasi di environment server."
    );
  }

  const timestamp = input.nowSec ?? Math.floor(Date.now() / 1000);
  const fullFolder = `transfermarkt-fpeak/${input.folder}`;
  const signature = createCloudinarySignature(
    { folder: fullFolder, timestamp },
    apiSecret
  );

  return {
    cloudName,
    apiKey,
    timestamp,
    folder: fullFolder,
    signature,
    resourceType: input.resourceType,
    maxBytes: input.resourceType === "video" ? 15 * 1024 * 1024 : 350 * 1024,
  };
}
