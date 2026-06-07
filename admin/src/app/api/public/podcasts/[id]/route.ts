import { createServiceRoleClient } from "@/lib/supabase/service";
import { type NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * GET /api/public/podcasts/[id]
 *
 * Returns a single podcast with its episodes.
 * Protected by X-API-Key header (INTER_SYSTEM_API_KEY).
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

  const { id } = await params;

  // Use service role to bypass RLS for inter-system reads
  const supabase = createServiceRoleClient();

  const { data: podcast, error } = await supabase
    .from("podcasts")
    .select("*, episodes(*)")
    .eq("id", id)
    .single();

  if (error) {
    if (error.code === "PGRST116") {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ podcast });
}
