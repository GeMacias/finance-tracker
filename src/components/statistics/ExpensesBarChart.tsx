"use client";

import { useState } from "react";
import { DailyPoint } from "@/types";
import { formatCLP } from "@/lib/formatters";
import { BarChart3 } from "lucide-react";

interface ExpensesBarChartProps {
  data: DailyPoint[];
}

export function ExpensesBarChart({ data }: ExpensesBarChartProps) {
  const [activePoint, setActivePoint] = useState<DailyPoint | null>(null);

  if (!data || data.length === 0) {
    return (
      <div className="p-8 text-center text-zinc-500 text-xs rounded-2xl bg-zinc-950/40 border border-dashed border-zinc-800">
        <BarChart3 className="w-5 h-5 mx-auto mb-2 text-zinc-600" />
        No hay gastos registrados en este período para graficar.
      </div>
    );
  }

  // Filtrar o considerar solo días con gasto o puntos relevantes
  const maxExpense = Math.max(...data.map((d) => d.expense), 1000);
  const chartHeight = 160;

  return (
    <div className="flex flex-col gap-2">
      {/* Tooltip superior dinámico */}
      <div className="h-7 flex items-center justify-between text-xs px-1">
        {activePoint ? (
          <div className="flex items-center gap-2 animate-in fade-in duration-150">
            <span className="font-semibold text-zinc-300">
              {activePoint.date}:
            </span>
            <span className="font-bold font-mono text-rose-400">
              {formatCLP(activePoint.expense)}
            </span>
            {activePoint.income > 0 && (
              <span className="font-mono text-emerald-400 text-[11px]">
                (Ingreso: {formatCLP(activePoint.income)})
              </span>
            )}
          </div>
        ) : (
          <span className="text-[11px] text-zinc-500">
            Toca una barra para ver el detalle diario
          </span>
        )}
      </div>

      {/* Contenedor del Gráfico de Barras */}
      <div className="relative w-full bg-zinc-950/40 border border-zinc-800/80 rounded-2xl p-4 pt-6">
        {/* Líneas guía de fondo */}
        <div className="absolute inset-x-4 top-6 bottom-8 flex flex-col justify-between pointer-events-none opacity-20">
          <div className="border-b border-zinc-700 w-full" />
          <div className="border-b border-zinc-700 w-full" />
          <div className="border-b border-zinc-700 w-full" />
        </div>

        {/* Barras scrollables si hay muchos días */}
        <div className="flex items-end gap-2 overflow-x-auto no-scrollbar min-h-[160px] pb-1 pt-2">
          {data.map((point) => {
            const heightPercent = Math.max(
              (point.expense / maxExpense) * 100,
              point.expense > 0 ? 6 : 2
            );
            const isSelected = activePoint?.date === point.date;

            return (
              <div
                key={point.date}
                onClick={() => setActivePoint(point)}
                onMouseEnter={() => setActivePoint(point)}
                className="flex flex-col items-center flex-1 min-w-[28px] max-w-[48px] group cursor-pointer"
              >
                <div
                  className="w-full relative flex items-end justify-center"
                  style={{ height: `${chartHeight}px` }}
                >
                  <div
                    className={`w-full max-w-[22px] rounded-t-lg transition-all duration-200 ${
                      isSelected
                        ? "bg-rose-500 shadow-lg shadow-rose-500/30 scale-105"
                        : point.expense > 0
                        ? "bg-rose-500/70 group-hover:bg-rose-400"
                        : "bg-zinc-800/40"
                    }`}
                    style={{ height: `${heightPercent}%` }}
                  />
                </div>
                <span
                  className={`text-[10px] font-mono mt-2 truncate transition-colors ${
                    isSelected ? "text-white font-bold" : "text-zinc-500"
                  }`}
                >
                  {point.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
