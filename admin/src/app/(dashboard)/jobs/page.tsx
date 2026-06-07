import { createServiceRoleClient } from "@/lib/supabase/service";

export const dynamic = "force-dynamic";

export default async function JobLogsPage() {
  const supabase = createServiceRoleClient();
  const { data: tempJobs } = await supabase
    .from("ingestion_jobs")
    .select("*, feeds(url)")
    .order("created_at", { ascending: false })
    .limit(100);
  const jobs = tempJobs ?? [];

  return (
    <div className="max-w-[1440px] mx-auto">
      {/* Breadcrumb */}
      <nav className="flex text-cosmic-muted text-sm gap-2 mb-2 font-medium">
        <span className="hover:text-white cursor-pointer transition-colors">Dashboard</span>
        <span>/</span>
        <span className="text-white">Job Logs</span>
      </nav>

      {/* Header */}
      <div className="flex justify-between items-end mb-10">
        <h2 className="font-heading text-4xl font-bold text-white tracking-tight">Job Logs</h2>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm font-semibold text-white hover:bg-white/10 transition-all shadow-lg">
            <span className="material-symbols-outlined text-[20px]">
              download
            </span>
            Export CSV
          </button>
          <button className="flex items-center gap-2 px-5 py-2.5 bg-cosmic-accent border border-cosmic-accent/20 rounded-xl text-sm font-bold text-[#000000] hover:brightness-110 transition-all shadow-[0_0_15px_rgba(255,255,255,0.2)]">
            <span className="material-symbols-outlined text-[20px]">
              refresh
            </span>
            Auto-refresh
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="glass-panel rounded-2xl p-4 mb-10 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-black/30 px-4 py-2 rounded-xl border border-cosmic-border">
            <span className="text-xs font-semibold uppercase tracking-wider text-cosmic-muted">
              Status:
            </span>
            <select className="bg-transparent border-none focus:ring-0 text-sm font-semibold text-white p-0 cursor-pointer outline-none">
              <option className="bg-[#000000]">All Jobs</option>
              <option className="bg-[#000000]">Running</option>
              <option className="bg-[#000000]">Success</option>
              <option className="bg-[#000000]">Error</option>
            </select>
          </div>
          <div className="flex items-center gap-2 bg-black/30 px-4 py-2 rounded-xl border border-cosmic-border">
            <span className="text-xs font-semibold uppercase tracking-wider text-cosmic-muted">
              Feed:
            </span>
            <select className="bg-transparent border-none focus:ring-0 text-sm font-semibold text-white p-0 cursor-pointer outline-none">
              <option className="bg-[#000000]">All Feeds</option>
            </select>
          </div>
          <div className="flex items-center gap-2 bg-black/30 px-4 py-2 rounded-xl border border-cosmic-border">
            <span className="text-xs font-semibold uppercase tracking-wider text-cosmic-muted">
              Date:
            </span>
            <span className="text-sm font-semibold text-white">
              Last 24 Hours
            </span>
            <span className="material-symbols-outlined text-[16px] text-cosmic-muted">
              expand_more
            </span>
          </div>
        </div>
        <div className="text-sm font-semibold text-cosmic-muted uppercase tracking-wider">
          Showing{" "}
          <span className="text-white font-bold">{jobs.length}</span>{" "}
          Total Logs
        </div>
      </div>

      {/* Table */}
      <div className="glass-panel rounded-2xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-black/20 border-b border-cosmic-border">
                <th className="px-6 py-5 text-xs font-semibold uppercase tracking-wider text-cosmic-muted">
                  Feed
                </th>
                <th className="px-6 py-5 text-xs font-semibold uppercase tracking-wider text-cosmic-muted">
                  Status
                </th>
                <th className="px-6 py-5 text-xs font-semibold uppercase tracking-wider text-cosmic-muted">
                  Message
                </th>
                <th className="px-6 py-5 text-xs font-semibold uppercase tracking-wider text-cosmic-muted">
                  Time
                </th>
                <th className="px-6 py-5 text-xs font-semibold uppercase tracking-wider text-cosmic-muted text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cosmic-border">
              {jobs.map((job: any) => (
                <tr
                  key={job.id}
                  className="hover:bg-white/5 transition-colors cursor-pointer group"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
                        <span className="material-symbols-outlined text-cosmic-muted text-[20px]">
                          podcasts
                        </span>
                      </div>
                      <span className="text-sm font-medium text-white truncate max-w-[200px]">
                        {job.feeds?.url ?? "Unknown"}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider ${
                        job.status === "success"
                          ? "bg-cosmic-accent/10 border border-cosmic-accent/20 text-cosmic-accent"
                          : job.status === "error"
                          ? "bg-red-500/10 border border-red-500/20 text-red-400"
                          : "bg-blue-500/10 border border-blue-500/20 text-blue-400"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          job.status === "success"
                            ? "bg-cosmic-accent"
                            : job.status === "error"
                            ? "bg-red-500"
                            : "bg-blue-500 animate-pulse"
                        }`}
                      />
                      {job.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-cosmic-muted max-w-xs truncate">
                    {job.message || "—"}
                  </td>
                  <td className="px-6 py-4 font-mono text-cosmic-muted text-[13px]">
                    {new Date(job.created_at).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="text-cosmic-muted hover:text-white opacity-0 group-hover:opacity-100 transition-all p-2 rounded-full hover:bg-white/10">
                      <span className="material-symbols-outlined">
                        more_vert
                      </span>
                    </button>
                  </td>
                </tr>
              ))}
              {jobs.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="p-12 text-center text-cosmic-muted text-sm"
                  >
                    No job logs found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {jobs.length > 0 && (
          <div className="p-6 bg-black/10 flex items-center justify-between border-t border-cosmic-border">
            <div className="text-xs font-semibold uppercase tracking-wider text-cosmic-muted">
              Page <span className="text-white font-bold">1</span> of{" "}
              {Math.ceil(jobs.length / 10)}
            </div>
            <div className="flex gap-2">
              <button
                className="w-10 h-10 flex items-center justify-center rounded-xl border border-cosmic-border text-cosmic-muted hover:bg-white/5 transition-all"
                disabled
              >
                <span className="material-symbols-outlined text-[18px]">
                  chevron_left
                </span>
              </button>
              <button className="w-10 h-10 flex items-center justify-center rounded-xl border border-cosmic-accent text-cosmic-accent bg-cosmic-accent/10 font-bold text-sm">
                1
              </button>
              <button className="w-10 h-10 flex items-center justify-center rounded-xl border border-cosmic-border text-cosmic-muted hover:text-white hover:bg-white/5 font-bold text-sm transition-all">
                2
              </button>
              <button className="w-10 h-10 flex items-center justify-center rounded-xl border border-cosmic-border text-cosmic-muted hover:text-white hover:bg-white/5 font-bold text-sm transition-all">
                3
              </button>
              <button className="w-10 h-10 flex items-center justify-center rounded-xl border border-cosmic-border text-cosmic-muted hover:text-white hover:bg-white/5 transition-all">
                <span className="material-symbols-outlined text-[18px]">
                  chevron_right
                </span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Stats Mini-Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10">
        <div className="glass-panel p-6 rounded-2xl flex items-center gap-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-cosmic-accent/5 rounded-full blur-[30px] -mr-10 -mt-10 group-hover:bg-cosmic-accent/10 transition-colors duration-500" />
          <div className="w-14 h-14 rounded-2xl bg-cosmic-accent/10 border border-cosmic-accent/20 flex items-center justify-center relative z-10">
            <span className="material-symbols-outlined text-cosmic-accent text-[28px]">
              check_circle
            </span>
          </div>
          <div className="relative z-10">
            <p className="text-xs font-bold text-cosmic-muted uppercase tracking-widest mb-1">
              Successful Syncs
            </p>
            <p className="font-heading text-3xl font-bold text-white">
              98.2%
            </p>
          </div>
        </div>
        <div className="glass-panel p-6 rounded-2xl flex items-center gap-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 rounded-full blur-[30px] -mr-10 -mt-10 group-hover:bg-red-500/10 transition-colors duration-500" />
          <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center relative z-10">
            <span className="material-symbols-outlined text-red-400 text-[28px]">
              warning
            </span>
          </div>
          <div className="relative z-10">
            <p className="text-xs font-bold text-cosmic-muted uppercase tracking-widest mb-1">
              Active Alerts
            </p>
            <p className="font-heading text-3xl font-bold text-white">
              3
            </p>
          </div>
        </div>
        <div className="glass-panel p-6 rounded-2xl flex items-center gap-6 relative overflow-hidden group">
          <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-cosmic-accent opacity-50" />
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-[30px] -mr-10 -mt-10 group-hover:bg-blue-500/10 transition-colors duration-500" />
          <div className="w-14 h-14 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center relative z-10">
            <span className="material-symbols-outlined text-blue-400 text-[28px]">
              speed
            </span>
          </div>
          <div className="relative z-10">
            <p className="text-xs font-bold text-cosmic-muted uppercase tracking-widest mb-1">
              Avg Processing Time
            </p>
            <p className="font-heading text-3xl font-bold text-white">
              1.4s
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
