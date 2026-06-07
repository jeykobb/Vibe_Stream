import { createServiceRoleClient } from "@/lib/supabase/service";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ page?: string }>;
}

export default async function RawDataPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const page = Number(params.page ?? 1);
  const pageSize = 20;
  const supabase = createServiceRoleClient();

  const { data: podcasts } = await supabase
    .from("podcasts")
    .select("*")
    .range((page - 1) * pageSize, page * pageSize - 1)
    .order("created_at", { ascending: false });

  const { count: totalCount } = await supabase
    .from("podcasts")
    .select("id", { count: "exact", head: true });

  const totalPages = Math.ceil((totalCount ?? 0) / pageSize);
  const firstPodcast = podcasts?.[0];

  return (
    <div className="max-w-[1440px] mx-auto">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 mb-2">
        <span className="text-sm font-medium text-cosmic-muted hover:text-white transition-colors cursor-pointer">System</span>
        <span className="material-symbols-outlined text-[14px] text-cosmic-muted">
          chevron_right
        </span>
        <span className="text-sm font-medium text-white">Raw Data</span>
        {firstPodcast && (
          <>
            <span className="material-symbols-outlined text-[14px] text-cosmic-muted">
              chevron_right
            </span>
            <span className="text-sm font-medium text-cosmic-accent">
              {firstPodcast.title ?? "Podcast Data"}
            </span>
          </>
        )}
      </nav>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-4">
        <div>
          <h2 className="font-heading text-4xl font-bold text-white tracking-tight">
            Raw Data Viewer
            {firstPodcast ? `: ${firstPodcast.title}` : ""}
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative inline-block text-left">
            <select className="appearance-none bg-black/30 border border-cosmic-border rounded-xl pl-4 pr-10 py-2.5 text-sm font-semibold text-white focus:ring-2 focus:ring-cosmic-accent/50 focus:border-transparent transition-all cursor-pointer outline-none shadow-inner">
              <option className="bg-[#000000]">Feed Metadata</option>
              <option className="bg-[#000000]" selected>Episode List</option>
              <option className="bg-[#000000]">Audio Transcripts</option>
            </select>
            <span className="absolute right-3 top-1/2 -translate-y-1/2 material-symbols-outlined pointer-events-none text-cosmic-muted">
              expand_more
            </span>
          </div>
          <button className="flex items-center gap-2 bg-cosmic-accent text-[#000000] px-6 py-2.5 rounded-xl font-bold text-sm hover:brightness-110 active:scale-[0.98] transition-all shadow-[0_0_15px_rgba(255,255,255,0.2)]">
            <span className="material-symbols-outlined text-[18px]">
              download
            </span>
            Export JSON
          </button>
        </div>
      </div>

      {/* JSON Card */}
      <div className="glass-panel rounded-2xl overflow-hidden shadow-2xl mb-10">
        {/* Card Header */}
        <div className="px-6 py-4 border-b border-cosmic-border flex items-center justify-between bg-black/20">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-cosmic-accent">
              code
            </span>
            <span className="text-sm font-semibold text-white">
              response_payload_v2.json
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-cosmic-accent/10 border border-cosmic-accent/20 text-cosmic-accent font-mono text-[11px] uppercase tracking-wider font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-cosmic-accent" />
              Status 200 OK
            </span>
            <span className="font-mono text-xs text-cosmic-muted font-semibold">
              {new Blob([JSON.stringify(podcasts ?? [], null, 2)]).size / 1000}kb
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 bg-black/40 overflow-auto max-h-[716px] custom-scrollbar">
          <pre className="font-mono text-[13px] leading-relaxed text-cosmic-accent/80 select-all whitespace-pre-wrap">
            <code>{JSON.stringify(podcasts ?? [], null, 2)}</code>
          </pre>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-black/20 border-t border-cosmic-border flex justify-between items-center">
          <span className="text-xs font-semibold uppercase tracking-wider text-cosmic-muted flex items-center gap-2">
            <span className="material-symbols-outlined text-[16px]">
              history
            </span>
            Page {page} of {totalPages}
          </span>
          <div className="flex gap-4">
            <button className="text-sm font-semibold text-cosmic-accent hover:text-white transition-colors">
              Copy to clipboard
            </button>
            <button className="text-sm font-semibold text-cosmic-muted hover:text-white transition-colors">
              Format Data
            </button>
          </div>
        </div>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between mb-10">
        <div className="text-xs font-semibold uppercase tracking-wider text-cosmic-muted">
          Showing page <span className="text-white font-bold">{page}</span> of {totalPages} ({totalCount ?? 0} total records)
        </div>
        <div className="flex gap-2">
          {page > 1 ? (
            <a
              href={`?page=${page - 1}`}
              className="flex items-center gap-2 px-4 py-2 border border-cosmic-border rounded-xl text-sm font-semibold text-cosmic-muted hover:text-white hover:bg-white/5 transition-all"
            >
              <span className="material-symbols-outlined text-[18px]">
                chevron_left
              </span>
              Previous
            </a>
          ) : (
            <button
              disabled
              className="flex items-center gap-2 px-4 py-2 border border-cosmic-border rounded-xl text-sm font-semibold text-cosmic-muted opacity-30 cursor-not-allowed"
            >
              <span className="material-symbols-outlined text-[18px]">
                chevron_left
              </span>
              Previous
            </button>
          )}
          {page < totalPages ? (
            <a
              href={`?page=${page + 1}`}
              className="flex items-center gap-2 px-4 py-2 border border-cosmic-border rounded-xl text-sm font-semibold text-cosmic-muted hover:text-white hover:bg-white/5 transition-all"
            >
              Next
              <span className="material-symbols-outlined text-[18px]">
                chevron_right
              </span>
            </a>
          ) : (
            <button
              disabled
              className="flex items-center gap-2 px-4 py-2 border border-cosmic-border rounded-xl text-sm font-semibold text-cosmic-muted opacity-30 cursor-not-allowed"
            >
              Next
              <span className="material-symbols-outlined text-[18px]">
                chevron_right
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-cosmic-accent/5 rounded-full blur-[30px] -mr-10 -mt-10 transition-colors duration-500 group-hover:bg-cosmic-accent/10" />
          <h4 className="text-xs font-bold uppercase tracking-widest text-cosmic-muted mb-4 relative z-10">
            Ingestion Statistics
          </h4>
          <div className="flex items-end justify-between relative z-10">
            <span className="font-heading text-4xl font-bold text-white">
              99.8%
            </span>
            <span className="text-cosmic-accent font-semibold text-xs uppercase tracking-wider bg-cosmic-accent/10 px-2 py-1 rounded-md mb-1">+0.2% vs yesterday</span>
          </div>
          <div className="mt-4 w-full bg-white/5 h-1.5 rounded-full overflow-hidden relative z-10">
            <div
              className="bg-cosmic-accent h-full shadow-[0_0_10px_rgba(255,255,255,0.5)]"
              style={{ width: "99.8%" }}
            />
          </div>
        </div>
        <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-[30px] -mr-10 -mt-10 transition-colors duration-500 group-hover:bg-blue-500/10" />
          <h4 className="text-xs font-bold uppercase tracking-widest text-cosmic-muted mb-4 relative z-10">
            Active Workers
          </h4>
          <div className="flex items-end justify-between relative z-10">
            <span className="font-heading text-4xl font-bold text-white">12</span>
            <span className="text-cosmic-muted font-semibold text-xs uppercase tracking-wider mb-1">
              4 idle / 8 busy
            </span>
          </div>
          <div className="mt-4 flex gap-1 relative z-10">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="h-1.5 flex-1 bg-blue-400 rounded-full shadow-[0_0_8px_rgba(96,165,250,0.5)]"
              />
            ))}
            {[...Array(4)].map((_, i) => (
              <div
                key={i + 8}
                className="h-1.5 flex-1 bg-white/10 rounded-full"
              />
            ))}
          </div>
        </div>
        <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-[30px] -mr-10 -mt-10 transition-colors duration-500 group-hover:bg-purple-500/10" />
          <h4 className="text-xs font-bold uppercase tracking-widest text-cosmic-muted mb-4 relative z-10">
            System Identity
          </h4>
          <div className="space-y-3 relative z-10">
            <div className="flex justify-between items-center bg-black/20 p-2 rounded-lg border border-cosmic-border">
              <span className="text-xs font-semibold uppercase tracking-wider text-cosmic-muted">Node ID:</span>
              <span className="text-white font-mono text-xs">
                US-EAST-1_VS04
              </span>
            </div>
            <div className="flex justify-between items-center bg-black/20 p-2 rounded-lg border border-cosmic-border">
              <span className="text-xs font-semibold uppercase tracking-wider text-cosmic-muted">API Version:</span>
              <span className="text-white font-mono text-xs">
                v2.4.0-stable
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
