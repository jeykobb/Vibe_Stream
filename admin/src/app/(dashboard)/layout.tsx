import { Sidebar } from "@/components/Sidebar";
import { LogoutButton } from "@/components/LogoutButton";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-cosmic-bg text-cosmic-text relative overflow-hidden">
      {/* Background visual effects */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.03] mix-blend-overlay" />
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-cosmic-accent/10 rounded-full blur-[120px] mix-blend-screen" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-[120px] mix-blend-screen" />
      </div>

      <Sidebar />

      <div className="flex-1 ml-[260px] relative z-10 flex flex-col">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-40 glass-header h-16 px-8 flex justify-between items-center shadow-md">
          <div className="flex items-center gap-8 flex-1">
            {/* Search */}
            <div className="relative hidden lg:block max-w-md w-full">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-cosmic-muted text-[18px]">
                search
              </span>
              <input
                className="pl-10 pr-4 py-2 bg-black/20 border border-cosmic-border rounded-full text-sm focus:ring-2 focus:ring-cosmic-accent/50 focus:border-transparent outline-none w-full transition-all text-white placeholder-cosmic-muted"
                placeholder="Search system resources..."
                type="text"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Notifications */}
            <button className="relative p-2 text-cosmic-muted hover:text-white hover:bg-white/5 rounded-full transition-all cursor-pointer">
              <span className="material-symbols-outlined text-[20px]">notifications</span>
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full shadow-[0_0_8px_rgba(239,68,68,0.8)]" />
            </button>

            {/* Settings */}
            <button className="p-2 text-cosmic-muted hover:text-white hover:bg-white/5 rounded-full transition-all cursor-pointer">
              <span className="material-symbols-outlined text-[20px]">settings</span>
            </button>

            {/* Logout */}
            <LogoutButton />
          </div>
        </header>

        {/* Page content */}
        <main className="p-8 mx-auto w-full max-w-7xl flex-1">{children}</main>
      </div>
    </div>
  );
}
