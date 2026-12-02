"use client";

import type { UploadFolder } from "@/lib/integrations/cloudinary";

export interface UploadedAssetResult {
  readonly url: string;
  readonly publicId: string;
  readonly type: "image" | "video";
}

async function compressImageFile(file: File, maxDim = 720): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    throw new Error("Canvas tidak didukung pada browser ini.");
  }
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  for (const quality of [0.82, 0.68, 0.55]) {
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", quality)
    );
    if (blob && blob.size <= 300 * 1024) {
      return blob;
    }
  }
  const fallback = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.65)
  );
  if (!fallback) {
    throw new Error("Gagal mengompresi gambar.");
  }
  return fallback;
}

export async function uploadToCloudinary(
  file: File,
  folder: UploadFolder,
  resourceType: "image" | "video" = "image"
): Promise<UploadedAssetResult> {
  const signRes = await fetch("/api/upload/sign", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ folder, resourceType }),
  });
  const signData = await signRes.json();
  if (!signRes.ok) {
    throw new Error(signData.error ?? "Gagal menyiapkan upload Cloudinary.");
  }

  const payloadBlob: Blob =
    resourceType === "image" ? await compressImageFile(file) : file;

  if (payloadBlob.size > signData.maxBytes) {
    throw new Error(
      `Ukuran file terlalu besar (maksimal ${Math.round(signData.maxBytes / 1024)} KB).`
    );
  }

  const form = new FormData();
  form.append("file", payloadBlob, file.name);
  form.append("api_key", signData.apiKey);
  form.append("timestamp", String(signData.timestamp));
  form.append("signature", signData.signature);
  form.append("folder", signData.folder);

  const uploadRes = await fetch(
    `https://api.cloudinary.com/v1_1/${signData.cloudName}/${resourceType}/upload`,
    { method: "POST", body: form }
  );
  const uploaded = await uploadRes.json();
  if (!uploadRes.ok || !uploaded.secure_url) {
    throw new Error(uploaded.error?.message ?? "Upload ke Cloudinary gagal.");
  }
  return {
    url: String(uploaded.secure_url),
    publicId: String(uploaded.public_id ?? ""),
    type: resourceType,
  };
}
