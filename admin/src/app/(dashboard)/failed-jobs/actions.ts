"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

/**
 * retryJobAction
 *
 * Resets the failed job status to "pending", finds its associated feed,
 * and triggers a fresh ingestion run for that feed.
 */
export async function retryJobAction(jobId: string) {
  const supabase = createClient();

  // Fetch the job to get its feed_id
  const { data: job, error: fetchError } = await supabase
    .from("ingestion_jobs")
    .select("feed_id")
    .eq("id", jobId)
    .single();

  if (fetchError || !job) {
    return { error: fetchError?.message ?? "Job not found." };
  }

  // Reset job status to pending
  const { error: updateError } = await supabase
    .from("ingestion_jobs")
    .update({ status: "pending", message: "Retrying..." })
    .eq("id", jobId);

  if (updateError) {
    return { error: updateError.message };
  }

  // Trigger fresh ingestion for this feed
  if (job.feed_id) {
    const baseUrl =
      process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3000";
    const apiKey = process.env.INTER_SYSTEM_API_KEY;

    // Fire-and-forget — the ingest route will update the job status
    fetch(`${baseUrl}/api/admin/ingest`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey ?? "",
      },
      body: JSON.stringify({ feedId: job.feed_id }),
    }).catch((err) => console.error("Retry ingestion trigger failed:", err));
  }

  revalidatePath("/failed-jobs");
  return { error: null };
}

/**
 * dismissJobAction
 *
 * Permanently removes a failed job entry from the queue.
 * Used when the admin wants to clear/acknowledge an error without retrying.
 */
export async function dismissJobAction(jobId: string) {
  const supabase = createClient();

  const { error } = await supabase
    .from("ingestion_jobs")
    .delete()
    .eq("id", jobId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/failed-jobs");
  return { error: null };
}
