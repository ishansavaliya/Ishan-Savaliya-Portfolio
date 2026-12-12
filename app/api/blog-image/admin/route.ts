import { createAdminClient } from "@/lib/supabase/admin";
import { createServerSupabase } from "@/lib/supabase/server";
import {
  COVER_FORMAT_ERROR, COVER_LIMIT, COVER_TYPES, coverMatchesType, coverSizeError,
} from "@/app/is-control-portal/blogs/validation";

function failure(error: string, status: number) {
  return Response.json({ error }, { status });
}

export async function POST(request: Request) {
  try {
    const session = await createServerSupabase();
    const auth = await session?.auth.getUser();
    if (!auth?.data.user) return failure("Sign in again to upload a cover.", 401);

    const type = request.headers.get("content-type")?.toLowerCase() ?? "";
    if (!COVER_TYPES.includes(type)) return failure(COVER_FORMAT_ERROR, 415);
    const length = Number(request.headers.get("content-length"));
    if (length > COVER_LIMIT) return failure(coverSizeError(length), 413);
    if (!request.body) return failure("Choose a non-empty image.", 400);

    // Accept just the image bytes. Enforce the limit even for chunked requests.
    const reader = request.body.getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > COVER_LIMIT) {
        await reader.cancel().catch(() => {});
        return failure("Choose a cover of 5 MB or less.", 413);
      }
      chunks.push(value);
    }
    if (!size) return failure("Choose a non-empty image.", 400);
    const bytes = Buffer.concat(chunks, size);
    if (!coverMatchesType(bytes, type)) return failure(COVER_FORMAT_ERROR, 415);

    const admin = createAdminClient();
    if (!admin) return failure("Cover storage is unavailable. Try again later.", 503);
    const ext = type === "image/jpeg" ? "jpg" : type.slice(6);
    const path = "covers/" + crypto.randomUUID() + "." + ext;
    const bucket = admin.storage.from("blog-images");
    const { error } = await bucket.upload(path, bytes, { contentType: type, upsert: false });
    if (error) return failure("Could not store the cover. Try again.", 502);
    return Response.json({ url: bucket.getPublicUrl(path).data.publicUrl });
  } catch {
    return failure("Could not upload the cover. Please try again.", 500);
  }
}
