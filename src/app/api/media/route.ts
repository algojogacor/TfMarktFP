import { NextResponse } from "next/server";
import { getReadyDb } from "@/db/ensure";
import { isAdminAuthenticated } from "@/lib/auth/cookies";
import { jsonError, ServiceError } from "@/lib/services/http";
import { createAdminMediaPost, listMediaPosts } from "@/lib/services/media";
import { mediaCreateSchema } from "@/lib/validators/transfer-media";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const db = await getReadyDb();
    const posts = await listMediaPosts(
      db,
      searchParams.get("cat") ?? undefined
    );
    return NextResponse.json({ posts });
  } catch (err) {
    return jsonError(err);
  }
}

export async function POST(request: Request) {
  try {
    if (!(await isAdminAuthenticated())) {
      throw new ServiceError(
        401,
        "UNAUTHORIZED",
        "Publikasi berita & upload media khusus Admin."
      );
    }
    const parsed = mediaCreateSchema.parse(await request.json());
    const db = await getReadyDb();
    const post = await createAdminMediaPost(db, parsed);
    return NextResponse.json({ post }, { status: 201 });
  } catch (err) {
    return jsonError(err);
  }
}
