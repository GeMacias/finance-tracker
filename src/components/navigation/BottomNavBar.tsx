"use client";

import { Home, Receipt, BarChart3, Wallet, Plus } from "lucide-react";

export type NavTab = "home" | "transactions" | "stats" | "accounts";

interface BottomNavBarProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  onOpenNewTransaction: () => void;
}

export function BottomNavBar({
  activeTab,
  onTabChange,
  onOpenNewTransaction,
}: BottomNavBarProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-zinc-950/90 backdrop-blur-xl border-t border-zinc-800/80 px-4 py-2 pb-5 sm:pb-3">
      <div className="max-w-md mx-auto flex items-center justify-between relative">
        {/* Tab 1: Inicio */}
        <button
          type="button"
          onClick={() => onTabChange("home")}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-2xl transition-all cursor-pointer ${
            activeTab === "home"
              ? "text-indigo-400 font-semibold"
              : "text-zinc-500 hover:text-zinc-300"
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px]">Inicio</span>
        </button>

        {/* Tab 2: Movimientos */}
        <button
          type="button"
          onClick={() => onTabChange("transactions")}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-2xl transition-all cursor-pointer ${
            activeTab === "transactions"
              ? "text-indigo-400 font-semibold"
              : "text-zinc-500 hover:text-zinc-300"
          }`}
        >
          <Receipt className="w-5 h-5" />
          <span className="text-[10px]">Movimientos</span>
        </button>

        {/* Botón Central Destacado: Registrar Operación */}
        <div className="relative -top-5">
          <button
            type="button"
            onClick={onOpenNewTransaction}
            className="w-13 h-13 rounded-full bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-500 text-white flex items-center justify-center shadow-lg shadow-indigo-600/40 ring-4 ring-zinc-950 hover:scale-105 active:scale-95 transition-all cursor-pointer"
            title="Registrar Operación"
          >
            <Plus className="w-6 h-6 stroke-[2.5]" />
          </button>
        </div>

        {/* Tab 3: Estadísticas */}
        <button
          type="button"
          onClick={() => onTabChange("stats")}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-2xl transition-all cursor-pointer ${
            activeTab === "stats"
              ? "text-indigo-400 font-semibold"
              : "text-zinc-500 hover:text-zinc-300"
          }`}
        >
          <BarChart3 className="w-5 h-5" />
          <span className="text-[10px]">Estadísticas</span>
        </button>

        {/* Tab 4: Cuentas */}
        <button
          type="button"
          onClick={() => onTabChange("accounts")}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-2xl transition-all cursor-pointer ${
            activeTab === "accounts"
              ? "text-indigo-400 font-semibold"
              : "text-zinc-500 hover:text-zinc-300"
          }`}
        >
          <Wallet className="w-5 h-5" />
          <span className="text-[10px]">Cuentas</span>
        </button>
      </div>
    </nav>
  );
}
