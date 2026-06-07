import { createServiceRoleClient } from "@/lib/supabase/service";

export const dynamic = "force-dynamic";

async function getStats() {
  // Use service role client for aggregate counts — bypasses RLS so we get real numbers
  const serviceSupabase = createServiceRoleClient();

  const [podcasts, episodes, failedJobs, activeFeeds, lastSync] = await Promise.all([
    serviceSupabase.from("podcasts").select("id", { count: "exact", head: true }),
    serviceSupabase.from("episodes").select("id", { count: "exact", head: true }),
    serviceSupabase
      .from("ingestion_jobs")
      .select("id", { count: "exact", head: true })
      .eq("status", "error"),
    serviceSupabase
      .from("feeds")
      .select("id", { count: "exact", head: true })
      .eq("status", "active"),
    serviceSupabase
      .from("feeds")
      .select("last_synced")
      .eq("status", "active")
      .order("last_synced", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  return {
    totalPodcasts: podcasts.count ?? 0,
    totalEpisodes: episodes.count ?? 0,
    failedJobs: failedJobs.count ?? 0,
    activeFeeds: activeFeeds.count ?? 0,
    lastSynced: lastSync.data?.last_synced ?? null,
  };
}

export default async function DashboardPage() {
  const stats = await getStats();

  return (
    <div className="max-w-[1440px] mx-auto">
      {/* Header */}
      <div className="mb-10">
        <h2 className="font-heading text-4xl font-bold text-white mb-2 tracking-tight">
          System Overview
        </h2>
        <p className="text-cosmic-muted text-lg">
          Real-time status of your cosmic audio stream infrastructure.
        </p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        {/* Total Podcasts */}
        <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-cosmic-accent/10 rounded-full blur-[40px] -mr-10 -mt-10 transition-transform group-hover:scale-150 duration-700" />
          <div className="flex justify-between items-start mb-6 relative z-10">
            <div className="p-3 bg-cosmic-accent/20 rounded-xl border border-cosmic-accent/30">
              <span className="material-symbols-outlined text-cosmic-accent">
                podcasts
              </span>
            </div>
            <span className="flex items-center gap-1 text-cosmic-accent font-semibold text-xs uppercase tracking-wider bg-cosmic-accent/10 px-2 py-1 rounded-md">
              <span className="material-symbols-outlined text-[14px]">
                trending_up
              </span>
              +12%
            </span>
          </div>
          <p className="text-sm text-cosmic-muted font-medium mb-1 relative z-10">
            Active Sources
          </p>
          <h3 className="font-heading text-4xl font-bold text-white relative z-10">
            {stats.totalPodcasts}
          </h3>
        </div>

        {/* Total Episodes */}
        <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-[40px] -mr-10 -mt-10 transition-transform group-hover:scale-150 duration-700" />
          <div className="flex justify-between items-start mb-6 relative z-10">
            <div className="p-3 bg-blue-500/20 rounded-xl border border-blue-500/30">
              <span className="material-symbols-outlined text-blue-400">
                library_music
              </span>
            </div>
            <span className="text-cosmic-muted font-semibold text-xs uppercase tracking-wider bg-white/5 px-2 py-1 rounded-md">
              Lifetime
            </span>
          </div>
          <p className="text-sm text-cosmic-muted font-medium mb-1 relative z-10">
            Total Episodes
          </p>
          <h3 className="font-heading text-4xl font-bold text-white relative z-10">
            {stats.totalEpisodes.toLocaleString()}
          </h3>
        </div>

        {/* Failed Jobs */}
        <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group border-red-500/30 bg-red-500/5">
          <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 rounded-full blur-[40px] -mr-10 -mt-10 transition-transform group-hover:scale-150 duration-700" />
          <div className="flex justify-between items-start mb-6 relative z-10">
            <div className="p-3 bg-red-500/20 rounded-xl border border-red-500/30">
              <span className="material-symbols-outlined text-red-400">
                warning
              </span>
            </div>
            <span className="animate-pulse bg-red-500/20 text-red-400 border border-red-500/30 px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider">
              Requires Action
            </span>
          </div>
          <p className="text-sm text-red-400/80 font-medium mb-1 relative z-10">Failed Jobs</p>
          <h3 className="font-heading text-4xl font-bold text-white relative z-10">
            {stats.failedJobs}
          </h3>
        </div>
      </div>

      {/* Recent Activity */}
      <section className="glass-panel rounded-2xl overflow-hidden mb-10">
        <div className="px-6 py-5 border-b border-cosmic-border flex justify-between items-center bg-black/20">
          <h4 className="font-heading text-xl font-semibold text-white">
            Recent System Activity
          </h4>
          <button className="text-cosmic-accent text-sm font-medium hover:text-white transition-colors flex items-center gap-1 group">
            View All Logs
            <span className="material-symbols-outlined text-[16px] group-hover:translate-x-1 transition-transform">
              arrow_forward
            </span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 border-b border-cosmic-border">
                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-cosmic-muted">
                  Task
                </th>
                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-cosmic-muted">
                  Target
                </th>
                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-cosmic-muted">
                  Status
                </th>
                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-cosmic-muted text-right">
                  Time
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cosmic-border">
              <tr className="hover:bg-white/5 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-cosmic-accent text-[18px]">
                      sync
                    </span>
                    <span className="text-sm font-medium text-white">
                      RSS Sync
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-cosmic-muted">
                  The Daily Podcast
                </td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-cosmic-accent/10 border border-cosmic-accent/20 text-cosmic-accent text-[11px] font-bold uppercase tracking-wider">
                    <span className="w-1.5 h-1.5 rounded-full bg-cosmic-accent" />
                    Success
                  </span>
                </td>
                <td className="px-6 py-4 text-right text-sm text-cosmic-muted font-mono">
                  2 mins ago
                </td>
              </tr>
              <tr className="hover:bg-white/5 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-blue-400 text-[18px]">
                      search_insights
                    </span>
                    <span className="text-sm font-medium text-white">
                      Metadata Fetch
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-cosmic-muted">
                  True Crime Weekly
                </td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[11px] font-bold uppercase tracking-wider">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
                    Running
                  </span>
                </td>
                <td className="px-6 py-4 text-right text-sm text-cosmic-muted font-mono">
                  Just now
                </td>
              </tr>
              <tr className="hover:bg-white/5 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-red-400 text-[18px]">
                      settings_suggest
                    </span>
                    <span className="text-sm font-medium text-white">
                      Audio Processing
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-cosmic-muted">
                  Tech Talk Live
                </td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-red-500/10 border border-red-500/20 text-red-400 text-[11px] font-bold uppercase tracking-wider">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
                    Failed
                  </span>
                </td>
                <td className="px-6 py-4 text-right text-sm text-cosmic-muted font-mono">
                  15 mins ago
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Bottom cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* System Health */}
        <div className="h-48 rounded-2xl bg-gradient-to-br from-[#1a1a1a] to-[#000000] p-8 relative overflow-hidden flex flex-col justify-end border border-[#333333]/50 shadow-lg">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-cosmic-accent/20 blur-3xl rounded-full" />
          <div className="relative z-10">
            <h5 className="text-white font-heading text-2xl font-bold mb-2">
              System Health: Optimal
            </h5>
            <p className="text-cosmic-muted text-sm max-w-[80%]">
              All regional nodes are currently operating within nominal latency parameters. Sync tasks are functioning normally.
            </p>
          </div>
        </div>

        {/* AI Transcription Feature */}
        <div className="h-48 rounded-2xl glass-panel p-8 flex flex-col justify-center items-center text-center">
          <span className="material-symbols-outlined text-purple-400 text-[40px] mb-3">
            rocket_launch
          </span>
          <h5 className="font-heading text-xl font-bold text-white mb-2">
            New Feature: AI Transcription
          </h5>
          <p className="text-cosmic-muted text-sm px-6">
            Beta testing for automated deep-learning transcription is now available for enterprise feeds.
          </p>
        </div>
      </div>
    </div>
  );
}
