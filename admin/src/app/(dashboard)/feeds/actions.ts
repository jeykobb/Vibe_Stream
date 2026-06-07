"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const addFeedSchema = z.object({
  url: z.string().url("Invalid URL format"),
  category: z.string().min(1, "Category is required"),
});

// ─── Add Feed ────────────────────────────────────────────────────────────────

export async function addFeedAction(
  _prevState: { error: string | null } | undefined,
  formData: FormData
) {
  const result = addFeedSchema.safeParse({
    url: formData.get("url"),
    category: formData.get("category"),
  });

  if (!result.success) {
    return { error: result.error.issues[0].message };
  }

  const supabase = createClient();

  // Insert the feed record
  const { data: feed, error: insertError } = await supabase
    .from("feeds")
    .insert({
      url: result.data.url,
      category: result.data.category,
      status: "pending",
    })
    .select()
    .single();

  if (insertError || !feed) {
    // Handle unique constraint violation (duplicate URL)
    if (insertError?.code === "23505") {
      return { error: "This RSS feed URL is already registered." };
    }
    return { error: insertError?.message ?? "Failed to add feed." };
  }

  // Trigger ingestion in the background (fire-and-forget via fetch)
  triggerIngestion(feed.id).catch((err) =>
    console.error("Background ingestion trigger failed:", err)
  );

  revalidatePath("/feeds");
  return { error: null };
}

// ─── Delete Feed ──────────────────────────────────────────────────────────────

export async function deleteFeedAction(feedId: string) {
  const supabase = createClient();

  // Cascade delete is handled by DB foreign keys (ON DELETE CASCADE)
  const { error } = await supabase.from("feeds").delete().eq("id", feedId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/feeds");
  return { error: null };
}

// ─── Sync Feed (manual re-sync) ───────────────────────────────────────────────

export async function syncFeedAction(feedId: string) {
  await triggerIngestion(feedId);
  revalidatePath("/feeds");
  return { error: null };
}

// ─── Internal helper ──────────────────────────────────────────────────────────

async function triggerIngestion(feedId: string) {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3000";
  const apiKey = process.env.INTER_SYSTEM_API_KEY;

  const res = await fetch(`${baseUrl}/api/admin/ingest`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey ?? "",
    },
    body: JSON.stringify({ feedId }),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Ingest HTTP ${res.status}`);
  }

  return res.json();
}
