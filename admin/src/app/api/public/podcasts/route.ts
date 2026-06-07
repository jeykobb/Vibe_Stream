import { createServiceRoleClient } from "@/lib/supabase/service";
import { type NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * GET /api/public/podcasts
 *
 * Returns ingested podcasts for the Editor System to consume.
 * Protected by X-API-Key header (INTER_SYSTEM_API_KEY).
 *
 * Query params:
 *   page    - page number (default: 1)
 *   limit   - items per page (default: 50, max: 200)
 *   status  - filter by podcast status (default: "ingested")
 */
export async function GET(request: NextRequest) {
  // --- API Key Guard ---
  const apiKey = request.headers.get("x-api-key");
  if (!apiKey || apiKey !== process.env.INTER_SYSTEM_API_KEY) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const searchParams = request.nextUrl.searchParams;
  const limit = Math.min(Number(searchParams.get("limit") ?? 50), 200);
  const offset = Number(searchParams.get("offset") ?? 0);
  const status = searchParams.get("status") ?? "ingested";

  // Use service role to bypass RLS for inter-system reads
  const supabase = createServiceRoleClient();

  const { data: podcasts, error } = await supabase
    .from("podcasts")
    .select("id, title, description, image_url, feed_url, category, status, ingested_at, created_at")
    .eq("status", status)
    .order("ingested_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ podcasts, meta: { limit, offset } });
}
