"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navLinks = [
  { href: "/", label: "Dashboard", icon: "dashboard" },
  { href: "/feeds", label: "RSS Feeds", icon: "rss_feed" },
  { href: "/jobs", label: "Job Logs", icon: "list_alt" },
  { href: "/raw-data", label: "Raw Data", icon: "database" },
  { href: "/failed-jobs", label: "Failed Jobs", icon: "report_problem" },
];

const bottomLinks = [
  { href: "#", label: "Settings", icon: "settings" },
  { href: "#", label: "Support", icon: "help" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 h-screen w-[260px] bg-black border-r border-cosmic-border flex flex-col py-lg px-md z-50">
      {/* Logo */}
      <div className="mb-xl px-sm flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-cosmic-accent/10 flex items-center justify-center border border-cosmic-accent/20">
          <span className="material-symbols-outlined text-cosmic-accent text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>
            graphic_eq
          </span>
        </div>
        <div>
          <h1 className="font-heading text-lg font-bold text-white tracking-tight">
            VibeStream
          </h1>
          <p className="text-[10px] uppercase tracking-widest text-cosmic-accent font-semibold mt-0.5">
            Admin Console
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1">
        {navLinks.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 text-sm font-medium ${
                isActive
                  ? "text-cosmic-accent bg-cosmic-accent/10"
                  : "text-cosmic-muted hover:text-white hover:bg-white/5"
              }`}
            >
              <span
                className={`material-symbols-outlined text-[20px] ${
                  isActive ? "text-cosmic-accent" : "text-cosmic-muted"
                }`}
                style={{
                  fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0",
                }}
              >
                {link.icon}
              </span>
              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom links */}
      <div className="mt-auto border-t border-cosmic-border pt-4 space-y-1">
        {bottomLinks.map((link) => (
          <Link
            key={link.label}
            href={link.href}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-cosmic-muted hover:text-white hover:bg-white/5 transition-all duration-200"
          >
            <span className="material-symbols-outlined text-[20px]">{link.icon}</span>
            <span>{link.label}</span>
          </Link>
        ))}

        {/* User profile */}
        <div className="flex items-center gap-3 px-3 py-3 mt-4 rounded-xl bg-white/5 border border-white/5">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-cosmic-accent to-blue-500 flex items-center justify-center text-black font-bold text-sm shadow-lg shadow-cosmic-accent/20">
            A
          </div>
          <div>
            <p className="text-sm font-semibold text-white">
              Admin User
            </p>
            <p className="text-[11px] text-cosmic-muted uppercase tracking-wider mt-0.5">
              System Architect
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
