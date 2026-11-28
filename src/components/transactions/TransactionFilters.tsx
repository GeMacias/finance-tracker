"use client";

import { PeriodFilter, PeriodType } from "@/types";
import { MONTH_NAMES_ES, getChileCurrentDate } from "@/lib/dateFilters";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Filter,
} from "lucide-react";

interface TransactionFiltersProps {
  filter: PeriodFilter;
  onFilterChange: (newFilter: PeriodFilter) => void;
  totalFilteredCount?: number;
}

export function TransactionFilters({
  filter,
  onFilterChange,
  totalFilteredCount,
}: TransactionFiltersProps) {
  const current = getChileCurrentDate();
  const activeYear = filter.year ?? current.year;
  const activeMonth = filter.month ?? current.month;

  function handlePeriodTypeChange(type: PeriodType) {
    if (type === "month_year") {
      onFilterChange({
        type: "month_year",
        year: activeYear,
        month: activeMonth,
      });
    } else if (type === "custom") {
      const todayISO = `${current.year}-${String(current.month + 1).padStart(2, "0")}-${String(current.day).padStart(2, "0")}`;
      onFilterChange({
        type: "custom",
        startDate: filter.startDate || todayISO,
        endDate: filter.endDate || todayISO,
      });
    } else {
      onFilterChange({ type });
    }
  }

  function handlePrevMonth() {
    let nextMonth = activeMonth - 1;
    let nextYear = activeYear;
    if (nextMonth < 0) {
      nextMonth = 11;
      nextYear -= 1;
    }
    onFilterChange({
      type: "month_year",
      year: nextYear,
      month: nextMonth,
    });
  }

  function handleNextMonth() {
    let nextMonth = activeMonth + 1;
    let nextYear = activeYear;
    if (nextMonth > 11) {
      nextMonth = 0;
      nextYear += 1;
    }
    onFilterChange({
      type: "month_year",
      year: nextYear,
      month: nextMonth,
    });
  }

  const periodOptions: { type: PeriodType; label: string }[] = [
    { type: "this_month", label: "Este mes" },
    { type: "this_week", label: "Esta semana" },
    { type: "today", label: "Hoy" },
    { type: "last_month", label: "Mes anterior" },
    { type: "month_year", label: "Por mes" },
    { type: "custom", label: "Rango fechas" },
    { type: "all", label: "Todos" },
  ];

  return (
    <div className="flex flex-col gap-3">
      {/* Scroll horizontal de píldoras de filtro */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
        <div className="flex items-center gap-1 px-2 text-zinc-500 shrink-0">
          <Filter className="w-3.5 h-3.5" />
          <span className="text-[11px] font-medium">Filtrar:</span>
        </div>

        {periodOptions.map((opt) => {
          const isActive = filter.type === opt.type;
          return (
            <button
              key={opt.type}
              type="button"
              onClick={() => handlePeriodTypeChange(opt.type)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/30"
                  : "bg-zinc-900/60 text-zinc-400 hover:text-zinc-200 border border-zinc-800/80 hover:border-zinc-700"
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Navegador de Mes y Año con Flechas */}
      {filter.type === "month_year" && (
        <div className="flex items-center justify-between p-2 rounded-2xl bg-zinc-900/80 border border-zinc-800 animate-in fade-in duration-200">
          <button
            type="button"
            onClick={handlePrevMonth}
            className="p-1.5 rounded-xl hover:bg-zinc-800 text-zinc-300 hover:text-white transition-colors cursor-pointer"
            title="Mes anterior"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-indigo-400" />
            <span className="text-xs font-semibold text-zinc-100">
              {MONTH_NAMES_ES[activeMonth]} {activeYear}
            </span>
          </div>

          <button
            type="button"
            onClick={handleNextMonth}
            className="p-1.5 rounded-xl hover:bg-zinc-800 text-zinc-300 hover:text-white transition-colors cursor-pointer"
            title="Mes siguiente"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Selector de Rango Personalizado */}
      {filter.type === "custom" && (
        <div className="grid grid-cols-2 gap-2 p-3 rounded-2xl bg-zinc-900/80 border border-zinc-800 animate-in fade-in duration-200">
          <div>
            <label className="text-[10px] text-zinc-400 font-medium ml-1 block mb-1">
              Desde
            </label>
            <input
              type="date"
              value={filter.startDate || ""}
              onChange={(e) =>
                onFilterChange({
                  ...filter,
                  startDate: e.target.value,
                })
              }
              className="w-full bg-zinc-950/70 border border-zinc-800 rounded-xl px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
            />
          </div>
          <div>
            <label className="text-[10px] text-zinc-400 font-medium ml-1 block mb-1">
              Hasta
            </label>
            <input
              type="date"
              value={filter.endDate || ""}
              onChange={(e) =>
                onFilterChange({
                  ...filter,
                  endDate: e.target.value,
                })
              }
              className="w-full bg-zinc-950/70 border border-zinc-800 rounded-xl px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
            />
          </div>
        </div>
      )}

      {typeof totalFilteredCount === "number" && (
        <div className="flex items-center justify-between text-[11px] text-zinc-400 px-1">
          <span>Mostrando resultados del período</span>
          <span className="font-mono text-zinc-400">{totalFilteredCount} movimientos</span>
        </div>
      )}
    </div>
  );
}
