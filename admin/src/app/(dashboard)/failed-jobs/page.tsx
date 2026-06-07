"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { retryJobAction, dismissJobAction } from "./actions";

interface FailedJob {
  id: string;
  feed_id: string;
  status: string;
  message: string;
  retry_count: number;
  created_at: string;
  feeds?: { url: string };
}

export default function FailedJobsPage() {
  const [jobs, setJobs] = useState<FailedJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retrying, setRetrying] = useState<string | null>(null);

  useEffect(() => {
    async function fetchFailedJobs() {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("ingestion_jobs")
        .select("*, feeds(url)")
        .eq("status", "error")
        .order("created_at", { ascending: false })
        .limit(100);

      if (error) {
        setError(error.message);
      } else {
        setJobs(data ?? []);
      }
      setLoading(false);
    }

    fetchFailedJobs();
  }, []);

  async function handleRetry(jobId: string) {
    setRetrying(jobId);
    const result = await retryJobAction(jobId);
    if (result?.error) {
      setError(result.error);
    } else {
      setJobs((prev) => prev.filter((j) => j.id !== jobId));
    }
    setRetrying(null);
  }

  async function handleDismiss(jobId: string) {
    const result = await dismissJobAction(jobId);
    if (result?.error) {
      setError(result.error);
    } else {
      setJobs((prev) => prev.filter((j) => j.id !== jobId));
    }
  }

  return (
    <div className="max-w-[1440px] mx-auto">
      {/* Breadcrumb */}
      <nav className="flex text-cosmic-muted text-sm gap-2 mb-2 font-medium">
        <span className="hover:text-white cursor-pointer transition-colors">Dashboard</span>
        <span>/</span>
        <span className="text-white">Failed Jobs</span>
      </nav>

      {/* Header */}
      <div className="flex justify-between items-end mb-10">
        <div>
          <h2 className="font-heading text-4xl font-bold text-white tracking-tight">
            Failed Jobs
          </h2>
          <p className="text-sm text-cosmic-muted mt-2 font-medium">
            Jobs that require attention — review errors and retry.
          </p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm font-semibold text-white hover:bg-white/10 transition-all shadow-lg">
            <span className="material-symbols-outlined text-[20px]">
              refresh
            </span>
            Refresh
          </button>
        </div>
      </div>

      {/* Error display */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-xl flex items-center gap-3 mb-10 font-medium">
          <span className="material-symbols-outlined text-[20px]">error</span>
          {error}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-20">
          <span className="material-symbols-outlined text-cosmic-accent text-[40px] animate-spin">
            progress_activity
          </span>
        </div>
      )}

      {/* Filter Bar */}
      {!loading && jobs.length > 0 && (
        <div className="glass-panel rounded-2xl p-4 mb-10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-black/30 px-4 py-2 rounded-xl border border-cosmic-border">
              <span className="text-xs font-semibold uppercase tracking-wider text-cosmic-muted">
                Status:
              </span>
              <select className="bg-transparent border-none focus:ring-0 text-sm font-semibold text-white p-0 cursor-pointer outline-none">
                <option className="bg-[#000000]">All Failed</option>
                <option className="bg-[#000000]">Network Error</option>
                <option className="bg-[#000000]">Parse Error</option>
                <option className="bg-[#000000]">Timeout</option>
              </select>
            </div>
            <div className="flex items-center gap-2 bg-black/30 px-4 py-2 rounded-xl border border-cosmic-border">
              <span className="text-xs font-semibold uppercase tracking-wider text-cosmic-muted">
                Date:
              </span>
              <span className="text-sm font-semibold text-white">
                All Time
              </span>
              <span className="material-symbols-outlined text-[16px] text-cosmic-muted">
                expand_more
              </span>
            </div>
          </div>
          <div className="text-sm font-semibold text-cosmic-muted uppercase tracking-wider">
            Showing{" "}
            <span className="text-white font-bold">{jobs.length}</span>{" "}
            failed job{jobs.length !== 1 ? "s" : ""}
          </div>
        </div>
      )}

      {/* Empty state */}
      {!loading && jobs.length === 0 && !error && (
        <div className="glass-panel rounded-2xl p-16 text-center border border-cosmic-border">
          <div className="w-20 h-20 bg-cosmic-accent/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="material-symbols-outlined text-cosmic-accent text-[40px]">
              check_circle
            </span>
          </div>
          <h3 className="font-heading text-2xl font-bold text-white">
            No Failed Jobs
          </h3>
          <p className="text-cosmic-muted mt-2 font-medium">
            All systems operating normally.
          </p>
        </div>
      )}

      {/* Table */}
      {!loading && jobs.length > 0 && (
        <div className="glass-panel rounded-2xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-black/20 border-b border-cosmic-border">
                  <th className="px-6 py-5 text-xs font-semibold uppercase tracking-wider text-cosmic-muted">
                    Feed
                  </th>
                  <th className="px-6 py-5 text-xs font-semibold uppercase tracking-wider text-cosmic-muted">
                    Error Message
                  </th>
                  <th className="px-6 py-5 text-xs font-semibold uppercase tracking-wider text-cosmic-muted">
                    Last Attempt
                  </th>
                  <th className="px-6 py-5 text-xs font-semibold uppercase tracking-wider text-cosmic-muted text-center">
                    Retries
                  </th>
                  <th className="px-6 py-5 text-xs font-semibold uppercase tracking-wider text-cosmic-muted text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cosmic-border">
                {jobs.map((job) => (
                  <tr
                    key={job.id}
                    className="hover:bg-white/5 transition-colors group"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                          <span className="material-symbols-outlined text-red-400 text-[20px]">
                            error
                          </span>
                        </div>
                        <span className="text-sm font-medium text-white truncate max-w-[200px]">
                          {job.feeds?.url ?? "Unknown"}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-medium text-red-400 max-w-xs block truncate bg-red-500/5 px-3 py-1.5 rounded-lg border border-red-500/10">
                        {job.message || "Unknown error"}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono text-cosmic-muted text-[13px]">
                      {new Date(job.created_at).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 font-bold text-xs">
                        {job.retry_count ?? 0}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <button
                          onClick={() => handleRetry(job.id)}
                          disabled={retrying === job.id}
                          className="flex items-center gap-2 px-4 py-2 bg-cosmic-accent border border-cosmic-accent/20 rounded-xl text-sm font-bold text-[#000000] hover:brightness-110 transition-all shadow-[0_0_15px_rgba(255,255,255,0.2)] disabled:opacity-50 disabled:shadow-none"
                        >
                          {retrying === job.id ? (
                            <>
                              <span className="material-symbols-outlined text-[18px] animate-spin">
                                progress_activity
                              </span>
                              Retrying...
                            </>
                          ) : (
                            <>
                              <span className="material-symbols-outlined text-[18px]">
                                refresh
                              </span>
                              Retry
                            </>
                          )}
                        </button>
                        <button
                          onClick={() => handleDismiss(job.id)}
                          className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm font-semibold text-white hover:bg-white/10 transition-all"
                        >
                          <span className="material-symbols-outlined text-[18px]">close</span>
                          Dismiss
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Stats */}
      {!loading && jobs.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10">
          <div className="glass-panel p-6 rounded-2xl flex items-center gap-6 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 rounded-full blur-[30px] -mr-10 -mt-10 group-hover:bg-red-500/10 transition-colors duration-500" />
            <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center relative z-10">
              <span className="material-symbols-outlined text-red-400 text-[28px]">
                error_outline
              </span>
            </div>
            <div className="relative z-10">
              <p className="text-xs font-bold text-cosmic-muted uppercase tracking-widest mb-1">
                Total Failed
              </p>
              <p className="font-heading text-3xl font-bold text-white">
                {jobs.length}
              </p>
            </div>
          </div>
          <div className="glass-panel p-6 rounded-2xl flex items-center gap-6 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 rounded-full blur-[30px] -mr-10 -mt-10 group-hover:bg-orange-500/10 transition-colors duration-500" />
            <div className="w-14 h-14 rounded-2xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center relative z-10">
              <span className="material-symbols-outlined text-orange-400 text-[28px]">
                warning
              </span>
            </div>
            <div className="relative z-10">
              <p className="text-xs font-bold text-cosmic-muted uppercase tracking-widest mb-1">
                Unique Feeds Affected
              </p>
              <p className="font-heading text-3xl font-bold text-white">
                {new Set(jobs.map((j) => j.feed_id)).size}
              </p>
            </div>
          </div>
          <div className="glass-panel p-6 rounded-2xl flex items-center gap-6 relative overflow-hidden group">
            <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-cosmic-accent opacity-50" />
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-[30px] -mr-10 -mt-10 group-hover:bg-blue-500/10 transition-colors duration-500" />
            <div className="w-14 h-14 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center relative z-10">
              <span className="material-symbols-outlined text-blue-400 text-[28px]">
                history
              </span>
            </div>
            <div className="relative z-10">
              <p className="text-xs font-bold text-cosmic-muted uppercase tracking-widest mb-1">
                Oldest Failure
              </p>
              <p className="font-heading text-2xl font-bold text-white">
                {jobs.length > 0
                  ? new Date(
                      jobs[jobs.length - 1].created_at
                    ).toLocaleDateString()
                  : "—"}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
