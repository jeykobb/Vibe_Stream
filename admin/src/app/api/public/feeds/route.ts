import { createServiceRoleClient } from "@/lib/supabase/service";
import { type NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * GET /api/public/feeds
 *
 * Returns feed list for the Editor System to consume.
 * Protected by X-API-Key header (INTER_SYSTEM_API_KEY).
 *
 * Query params:
 *   status  - filter by feed status (active | failed | pending)
 *   limit   - items per page (default: 50, max: 200)
 *   offset  - pagination offset (default: 0)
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
  const status = searchParams.get("status");

  // Use service role to bypass RLS for inter-system reads
  const supabase = createServiceRoleClient();

  let query = supabase
    .from("feeds")
    .select("id, url, category, status, last_synced, created_at")
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (status) {
    query = query.eq("status", status);
  }

  const { data: feeds, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ feeds, meta: { limit, offset } });
}
