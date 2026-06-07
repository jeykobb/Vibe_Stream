import { createServiceRoleClient } from "@/lib/supabase/service";
import { AddFeedForm } from "./add-feed-form";

export const dynamic = "force-dynamic";

export default async function FeedsPage() {
  const supabase = createServiceRoleClient();
  const { data: tempFeeds } = await supabase
    .from("feeds")
    .select("*")
    .order("created_at", { ascending: false });
  const feeds = tempFeeds ?? [];

  return (
    <div className="max-w-[1440px] mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-10">
        <div>
          <h2 className="font-heading text-4xl font-bold text-white mb-2 tracking-tight">
            RSS Feeds
          </h2>
          <p className="text-cosmic-muted text-lg">
            Manage and monitor global podcast and audio stream sources.
          </p>
        </div>
        <button className="bg-white/5 border border-white/10 text-white text-sm font-semibold px-6 py-2.5 rounded-lg hover:bg-white/10 transition-all flex items-center gap-2 shadow-lg">
          <span className="material-symbols-outlined text-[18px]">sync</span>
          Refresh All
        </button>
      </div>

      {/* Add Feed Form */}
      <AddFeedForm />

      {/* Status Filters */}
      <div className="flex items-center gap-3 mb-6">
        <button className="px-6 py-2 rounded-full bg-cosmic-accent text-[#000000] text-xs font-bold uppercase tracking-wider transition-all shadow-[0_0_15px_rgba(255,255,255,0.3)]">
          All
        </button>
        <button className="px-6 py-2 rounded-full bg-white/5 text-cosmic-muted hover:text-white hover:bg-white/10 text-xs font-bold uppercase tracking-wider transition-all border border-transparent hover:border-white/10">
          Active
        </button>
        <button className="px-6 py-2 rounded-full bg-white/5 text-cosmic-muted hover:text-white hover:bg-white/10 text-xs font-bold uppercase tracking-wider transition-all border border-transparent hover:border-white/10">
          Failed
        </button>
        <button className="px-6 py-2 rounded-full bg-white/5 text-cosmic-muted hover:text-white hover:bg-white/10 text-xs font-bold uppercase tracking-wider transition-all border border-transparent hover:border-white/10">
          Pending
        </button>
      </div>

      {/* Feeds Table */}
      <div className="glass-panel rounded-2xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-black/20 border-b border-cosmic-border">
              <tr>
                <th className="p-6 text-xs font-semibold uppercase tracking-wider text-cosmic-muted">
                  Feed URL
                </th>
                <th className="p-6 text-xs font-semibold uppercase tracking-wider text-cosmic-muted">
                  Category
                </th>
                <th className="p-6 text-xs font-semibold uppercase tracking-wider text-cosmic-muted">
                  Status
                </th>
                <th className="p-6 text-xs font-semibold uppercase tracking-wider text-cosmic-muted">
                  Last Synced
                </th>
                <th className="p-6 text-xs font-semibold uppercase tracking-wider text-cosmic-muted text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cosmic-border">
              {feeds.map((feed) => (
                <tr
                  key={feed.id}
                  className="hover:bg-white/5 transition-colors group"
                >
                  <td className="p-6">
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-cosmic-muted">
                        link
                      </span>
                      <span className="font-mono text-[13px] text-white truncate max-w-[300px]">
                        {feed.url}
                      </span>
                    </div>
                  </td>
                  <td className="p-6">
                    <span className="px-3 py-1 bg-white/5 border border-white/10 text-cosmic-muted rounded-md text-[11px] font-bold uppercase tracking-wider">
                      {feed.category}
                    </span>
                  </td>
                  <td className="p-6">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider ${
                        feed.status === "active"
                          ? "bg-cosmic-accent/10 border border-cosmic-accent/20 text-cosmic-accent"
                          : feed.status === "failed"
                          ? "bg-red-500/10 border border-red-500/20 text-red-400"
                          : "bg-white/10 border border-white/20 text-cosmic-muted"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          feed.status === "active"
                            ? "bg-cosmic-accent"
                            : feed.status === "failed"
                            ? "bg-red-500"
                            : "bg-cosmic-muted"
                        }`}
                      />
                      {feed.status}
                    </span>
                  </td>
                  <td className="p-6 text-sm text-cosmic-muted">
                    {feed.last_synced
                      ? new Date(feed.last_synced).toLocaleString()
                      : "—"}
                  </td>
                  <td className="p-6 text-right">
                    <button className="text-cosmic-muted hover:text-white p-2 rounded-full hover:bg-white/10 transition-colors">
                      <span className="material-symbols-outlined">
                        more_vert
                      </span>
                    </button>
                  </td>
                </tr>
              ))}
              {feeds.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="p-12 text-center text-cosmic-muted text-sm"
                  >
                    No cosmic audio streams found. Initialize your first feed above.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {feeds.length > 0 && (
          <div className="p-6 border-t border-cosmic-border bg-black/10 flex items-center justify-between">
            <p className="text-xs text-cosmic-muted uppercase tracking-wider font-semibold">
              Showing {feeds.length} of {feeds.length} Feeds
            </p>
            <div className="flex gap-2">
              <button className="p-2 rounded-lg border border-cosmic-border bg-white/5 hover:bg-white/10 text-cosmic-muted hover:text-white transition-all disabled:opacity-30">
                <span className="material-symbols-outlined text-[18px]">
                  chevron_left
                </span>
              </button>
              <button className="p-2 rounded-lg border border-cosmic-border bg-white/5 hover:bg-white/10 text-cosmic-muted hover:text-white transition-all disabled:opacity-30">
                <span className="material-symbols-outlined text-[18px]">
                  chevron_right
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
