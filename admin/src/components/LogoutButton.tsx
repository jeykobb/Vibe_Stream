"use client";

import { logoutAction } from "@/app/actions";

export function LogoutButton() {
  return (
    <form action={logoutAction}>
      <button 
        type="submit" 
        className="p-2 text-cosmic-muted hover:text-white hover:bg-red-500/10 hover:text-red-400 rounded-full transition-all cursor-pointer flex items-center justify-center"
        title="Log Out"
      >
        <span className="material-symbols-outlined text-[20px]">logout</span>
      </button>
    </form>
  );
}
