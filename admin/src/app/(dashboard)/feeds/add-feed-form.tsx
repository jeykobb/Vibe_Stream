"use client";

import { useActionState } from "react";
import { addFeedAction } from "./actions";

export function AddFeedForm() {
  const [state, formAction, pending] = useActionState(addFeedAction, {
    error: null as string | null,
  });

  return (
    <section className="glass-panel rounded-2xl p-8 mb-10 shadow-lg relative overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-cosmic-accent/5 rounded-full blur-[60px] pointer-events-none -mr-20 -mt-20" />
      
      <div className="flex items-center gap-3 mb-6 relative z-10">
        <span className="material-symbols-outlined text-cosmic-accent text-[28px]">
          add_circle
        </span>
        <h3 className="font-heading text-2xl font-bold text-white tracking-tight">Add New Stream Feed</h3>
      </div>

      <form action={formAction} className="grid grid-cols-1 md:grid-cols-12 gap-6 items-end relative z-10">
        <div className="md:col-span-6 space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-cosmic-muted px-1">
            RSS Feed URL
          </label>
          <input
            name="url"
            type="url"
            placeholder="https://example.com/feed.xml"
            required
            className="w-full p-3.5 bg-black/30 border border-cosmic-border rounded-xl focus:ring-2 focus:ring-cosmic-accent/50 outline-none transition-all text-white placeholder-cosmic-muted shadow-inner"
          />
        </div>

        <div className="md:col-span-4 space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-cosmic-muted px-1">
            Category
          </label>
          <input
            name="category"
            type="text"
            placeholder="Technology, True Crime, etc."
            required
            className="w-full p-3.5 bg-black/30 border border-cosmic-border rounded-xl focus:ring-2 focus:ring-cosmic-accent/50 outline-none transition-all text-white placeholder-cosmic-muted shadow-inner"
          />
        </div>

        <div className="md:col-span-2">
          <button
            type="submit"
            disabled={pending}
            className="w-full bg-cosmic-accent text-[#000000] font-bold py-3.5 rounded-xl hover:brightness-110 transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-[0_0_20px_rgba(255,255,255,0.2)]"
          >
            {pending ? (
              <>
                <span className="material-symbols-outlined text-[18px] animate-spin">
                  progress_activity
                </span>
                Adding...
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-[18px]">
                  add
                </span>
                Add Feed
              </>
            )}
          </button>
        </div>

        {state?.error && (
          <div className="md:col-span-12 bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-xl flex items-center gap-3">
            <span className="material-symbols-outlined text-[20px]">error</span>
            {state.error}
          </div>
        )}
      </form>
    </section>
  );
}
