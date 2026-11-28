"use client";

import { Wallet, LogOut } from "lucide-react";

interface HeaderProps {
  userEmail?: string | null;
  onSignOut: () => void;
}

export function Header({ userEmail, onSignOut }: HeaderProps) {
  return (
    <header className="flex justify-between items-center py-2">
      <div className="flex items-center gap-2.5">
        <div className="p-2.5 bg-gradient-to-tr from-indigo-600 to-violet-500 rounded-2xl shadow-lg shadow-indigo-500/20 ring-1 ring-white/10">
          <Wallet className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-base font-semibold tracking-tight text-white">
            Mi Billetera
          </h1>
          <p className="text-xs text-zinc-400 truncate max-w-[180px] sm:max-w-xs">
            {userEmail || "Usuario"}
          </p>
        </div>
      </div>

      <button
        onClick={onSignOut}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-rose-400 hover:border-rose-500/30 text-xs font-medium transition-all cursor-pointer"
        title="Cerrar sesión"
      >
        <LogOut className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Salir</span>
      </button>
    </header>
  );
}
