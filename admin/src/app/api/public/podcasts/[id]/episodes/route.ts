import { createServiceRoleClient } from "@/lib/supabase/service";
import { type NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * GET /api/public/podcasts/[id]/episodes
 *
 * Returns all episodes for a specific podcast.
 * Protected by X-API-Key header (INTER_SYSTEM_API_KEY).
 *
 * Query params:
 *   limit   - items per page (default: 50, max: 200)
 *   offset  - pagination offset (default: 0)
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  // --- API Key Guard ---
  const apiKey = request.headers.get("x-api-key");
  if (!apiKey || apiKey !== process.env.INTER_SYSTEM_API_KEY) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: podcastId } = await params;
  const searchParams = request.nextUrl.searchParams;
  const limit = Math.min(Number(searchParams.get("limit") ?? 50), 200);
  const offset = Number(searchParams.get("offset") ?? 0);

  const supabase = createServiceRoleClient();

  const { data: episodes, error } = await supabase
    .from("episodes")
    .select("id, title, description, audio_url, image_url, duration, published_at, created_at")
    .eq("podcast_id", podcastId)
    .order("published_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ episodes, meta: { podcastId, limit, offset } });
}
