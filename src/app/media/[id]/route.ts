import { db } from "@/prisma/db";

/** Serves an image uploaded in the theme editor. Uploads never change, so cache forever. */
export async function GET(_request: Request, { params }: RouteContext<"/media/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) return new Response(null, { status: 404 });

  const media = await db.orm.public.Media.where({ id }).first();
  if (!media) return new Response(null, { status: 404 });

  return new Response(Buffer.from(media.data), {
    headers: {
      "Content-Type": media.mimeType,
      "Content-Length": String(media.size),
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
