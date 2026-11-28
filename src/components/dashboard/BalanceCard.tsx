"use client";

import { formatCLP } from "@/lib/formatters";
import { CreditCard, TrendingUp, TrendingDown } from "lucide-react";

interface BalanceCardProps {
  totalAvailableBalance: number;
  periodIncome: number;
  periodExpense: number;
  periodBalance: number;
  periodLabel: string;
}

export function BalanceCard({
  totalAvailableBalance,
  periodIncome,
  periodExpense,
  periodBalance,
  periodLabel,
}: BalanceCardProps) {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-zinc-900 via-zinc-900/95 to-zinc-950 p-6 border border-zinc-800/80 shadow-2xl">
      <div className="absolute top-0 right-0 -mr-8 -mt-8 w-44 h-44 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Título de Balance General Disponible */}
      <div className="flex items-center justify-between text-zinc-400 text-xs uppercase font-semibold tracking-wider mb-2">
        <span>Balance General Disponible</span>
        <CreditCard className="w-4 h-4 text-indigo-400" />
      </div>

      {/* Monto Total disponible (suma de todas las cuentas activas) */}
      <div className="text-3xl sm:text-4xl font-black tracking-tight text-white mb-2 font-mono">
        {formatCLP(totalAvailableBalance)}
      </div>

      <p className="text-[11px] text-zinc-400 mb-5">
        Dinero total distribuido en todas tus cuentas activas
      </p>

      {/* Desglose del Período Seleccionado */}
      <div className="pt-4 border-t border-zinc-800/60 flex flex-col gap-2.5">
        <div className="flex items-center justify-between text-xs text-zinc-400">
          <span className="font-medium text-zinc-300">
            Flujo en {periodLabel}:
          </span>
          <span
            className={`font-semibold font-mono ${
              periodBalance >= 0 ? "text-indigo-300" : "text-rose-400"
            }`}
          >
            {periodBalance >= 0 ? "+" : ""}
            {formatCLP(periodBalance)} neto
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-zinc-950/50 border border-zinc-800/50">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <TrendingUp className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] text-zinc-400 font-medium">Ingresos</p>
              <p className="text-xs sm:text-sm font-bold text-zinc-100 font-mono truncate">
                +{formatCLP(periodIncome)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-zinc-950/50 border border-zinc-800/50">
            <div className="p-2 rounded-xl bg-rose-500/10 text-rose-400">
              <TrendingDown className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] text-zinc-400 font-medium">Gastos</p>
              <p className="text-xs sm:text-sm font-bold text-zinc-100 font-mono truncate">
                -{formatCLP(periodExpense)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
