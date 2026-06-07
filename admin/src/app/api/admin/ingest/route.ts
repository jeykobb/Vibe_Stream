import { type NextRequest, NextResponse } from "next/server";
import RssParser from "rss-parser";
import { createServiceRoleClient } from "@/lib/supabase/service";

export const dynamic = "force-dynamic";

const parser = new RssParser({
  customFields: {
    feed: ["itunes:image", "itunes:category"],
    item: [
      ["itunes:duration", "duration"],
      ["itunes:image", "itunesImage"],
      ["enclosure", "enclosure"],
    ],
  },
});

/**
 * POST /api/admin/ingest
 *
 * Body: { feedId: string }
 *
 * Fetches the RSS feed URL from the feeds table, parses the XML,
 * writes podcasts + episodes to the DB, and logs the job result.
 *
 * Protected by INTER_SYSTEM_API_KEY header.
 */
export async function POST(request: NextRequest) {
  // --- Auth: only callable internally (server actions / admin UI) ---
  const apiKey = request.headers.get("x-api-key");
  if (apiKey !== process.env.INTER_SYSTEM_API_KEY) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let feedId: string;
  try {
    const body = await request.json();
    feedId = body.feedId;
    if (!feedId || typeof feedId !== "string") throw new Error("Missing feedId");
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const supabase = createServiceRoleClient();

  // --- Fetch feed record ---
  const { data: feed, error: feedError } = await supabase
    .from("feeds")
    .select("*")
    .eq("id", feedId)
    .single();

  if (feedError || !feed) {
    return NextResponse.json({ error: "Feed not found" }, { status: 404 });
  }

  // --- Create a running job entry ---
  const { data: job, error: jobCreateError } = await supabase
    .from("ingestion_jobs")
    .insert({ feed_id: feedId, status: "running", message: "Ingestion started" })
    .select()
    .single();

  if (jobCreateError || !job) {
    return NextResponse.json({ error: "Failed to create job" }, { status: 500 });
  }

  // --- Mark feed as pending during ingestion ---
  await supabase
    .from("feeds")
    .update({ status: "pending" })
    .eq("id", feedId);

  try {
    // --- Parse RSS feed ---
    const parsedFeed = await parser.parseURL(feed.url);

    // --- Upsert podcast record ---
    const { data: podcast, error: podcastError } = await supabase
      .from("podcasts")
      .upsert(
        {
          feed_id: feedId,
          title: parsedFeed.title ?? "Untitled Podcast",
          description: parsedFeed.description ?? null,
          image_url:
            parsedFeed.image?.url ??
            (parsedFeed as any)["itunes:image"]?.["$"]?.href ??
            null,
          feed_url: feed.url,
          category: feed.category,
          status: "ingested",
          ingested_at: new Date().toISOString(),
        },
        { onConflict: "feed_id" }
      )
      .select()
      .single();

    if (podcastError || !podcast) {
      throw new Error(podcastError?.message ?? "Failed to upsert podcast");
    }

    // --- Upsert episodes (up to 100 most recent) ---
    const items = (parsedFeed.items ?? []).slice(0, 100);
    const episodeRows = items.map((item) => {
      const audioUrl =
        item.enclosure?.url ??
        (item as any)["enclosure"]?.["$"]?.url ??
        null;

      // Parse duration: can be "HH:MM:SS", "MM:SS", or raw seconds string
      let durationSeconds: number | null = null;
      const rawDuration = item.duration ?? (item as any).itunes?.duration ?? null;
      if (rawDuration) {
        if (rawDuration.includes(":")) {
          const parts = rawDuration.split(":").map(Number);
          if (parts.length === 3) durationSeconds = parts[0] * 3600 + parts[1] * 60 + parts[2];
          else if (parts.length === 2) durationSeconds = parts[0] * 60 + parts[1];
        } else {
          durationSeconds = parseInt(rawDuration, 10) || null;
        }
      }

      return {
        podcast_id: podcast.id,
        title: item.title ?? "Untitled Episode",
        description: item.contentSnippet ?? item.content ?? null,
        audio_url: audioUrl,
        image_url:
          (item as any).itunesImage?.["$"]?.href ??
          (item as any).itunes?.image ??
          null,
        duration: durationSeconds,
        published_at: item.pubDate ? new Date(item.pubDate).toISOString() : null,
      };
    });

    if (episodeRows.length > 0) {
      const { error: episodeError } = await supabase
        .from("episodes")
        .upsert(episodeRows, { onConflict: "podcast_id,title" });

      if (episodeError) {
        // Non-fatal: log but continue — partial ingestion is better than none
        console.warn("Episode upsert warning:", episodeError.message);
      }
    }

    // --- Mark feed as active and update last_synced ---
    await supabase
      .from("feeds")
      .update({ status: "active", last_synced: new Date().toISOString() })
      .eq("id", feedId);

    // --- Mark job as success ---
    await supabase
      .from("ingestion_jobs")
      .update({
        status: "success",
        message: `Ingested ${episodeRows.length} episodes for "${podcast.title}"`,
      })
      .eq("id", job.id);

    return NextResponse.json({
      success: true,
      podcastId: podcast.id,
      episodesIngested: episodeRows.length,
    });
  } catch (err: any) {
    const message = err?.message ?? "Unknown ingestion error";
    console.error("Ingestion failed:", message);

    // --- Mark feed as failed ---
    await supabase
      .from("feeds")
      .update({ status: "failed" })
      .eq("id", feedId);

    // --- Mark job as error ---
    await supabase
      .from("ingestion_jobs")
      .update({ status: "error", message })
      .eq("id", job.id);

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
