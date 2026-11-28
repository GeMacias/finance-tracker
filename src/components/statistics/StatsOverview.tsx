"use client";

import {
  FinancialStats,
  CategoryExpense,
  DailyPoint,
  PeriodFilter,
} from "@/types";
import { formatCLP } from "@/lib/formatters";
import { TransactionFilters } from "@/components/transactions/TransactionFilters";
import { ExpensesBarChart } from "./ExpensesBarChart";
import { CategoryDonutChart } from "./CategoryDonutChart";
import { EvolutionChart } from "./EvolutionChart";
import {
  TrendingUp,
  TrendingDown,
  Calendar,
  Layers,
  Award,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
} from "lucide-react";

interface StatsOverviewProps {
  stats: FinancialStats;
  categoriesBreakdown: CategoryExpense[];
  dailyTimeline: DailyPoint[];
  periodFilter: PeriodFilter;
  onFilterChange: (newFilter: PeriodFilter) => void;
}

export function StatsOverview({
  stats,
  categoriesBreakdown,
  dailyTimeline,
  periodFilter,
  onFilterChange,
}: StatsOverviewProps) {
  const comparison = stats.previousPeriodComparison;
  const hasPrevData = comparison.previousExpense > 0;
  const isSpendingMore = comparison.difference > 0;

  return (
    <div className="flex flex-col gap-6">
      {/* Filtro temporal de estadísticas */}
      <section className="bg-zinc-900/40 p-3 rounded-2xl border border-zinc-800/60">
        <TransactionFilters
          filter={periodFilter}
          onFilterChange={onFilterChange}
        />
      </section>

      {/* Resumen del Período Seleccionado */}
      <section className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {/* Ingresos Período */}
        <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 flex flex-col justify-between">
          <div className="flex items-center gap-2 text-zinc-400 text-xs font-medium mb-1">
            <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
              <TrendingUp className="w-3.5 h-3.5" />
            </div>
            <span>Ingresos</span>
          </div>
          <div>
            <p className="text-lg font-bold font-mono text-emerald-400">
              +{formatCLP(stats.periodIncome)}
            </p>
          </div>
        </div>

        {/* Gastos Período */}
        <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 flex flex-col justify-between">
          <div className="flex items-center gap-2 text-zinc-400 text-xs font-medium mb-1">
            <div className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400">
              <TrendingDown className="w-3.5 h-3.5" />
            </div>
            <span>Gastos</span>
          </div>
          <div>
            <p className="text-lg font-bold font-mono text-rose-400">
              -{formatCLP(stats.periodExpense)}
            </p>
          </div>
        </div>

        {/* Diferencia / Balance del Período */}
        <div className="col-span-2 sm:col-span-1 p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 flex flex-col justify-between">
          <div className="flex items-center gap-2 text-zinc-400 text-xs font-medium mb-1">
            <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
              <Layers className="w-3.5 h-3.5" />
            </div>
            <span>Diferencia Neta</span>
          </div>
          <div>
            <p
              className={`text-lg font-bold font-mono ${
                stats.periodBalance >= 0 ? "text-indigo-300" : "text-rose-400"
              }`}
            >
              {stats.periodBalance >= 0 ? "+" : ""}
              {formatCLP(stats.periodBalance)}
            </p>
          </div>
        </div>
      </section>

      {/* Métricas fijas de contexto: Hoy, Semana, Mes y Promedio Diario */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="p-3 rounded-2xl bg-zinc-950/40 border border-zinc-800/60">
          <div className="flex items-center gap-1.5 text-zinc-500 text-[11px] mb-1">
            <Clock className="w-3 h-3 text-zinc-400" />
            <span>Gasto Hoy</span>
          </div>
          <p className="text-sm font-bold font-mono text-zinc-200">
            {formatCLP(stats.todayExpense)}
          </p>
        </div>

        <div className="p-3 rounded-2xl bg-zinc-950/40 border border-zinc-800/60">
          <div className="flex items-center gap-1.5 text-zinc-500 text-[11px] mb-1">
            <Calendar className="w-3 h-3 text-zinc-400" />
            <span>Gasto Semana</span>
          </div>
          <p className="text-sm font-bold font-mono text-zinc-200">
            {formatCLP(stats.weekExpense)}
          </p>
        </div>

        <div className="p-3 rounded-2xl bg-zinc-950/40 border border-zinc-800/60">
          <div className="flex items-center gap-1.5 text-zinc-500 text-[11px] mb-1">
            <Calendar className="w-3 h-3 text-zinc-400" />
            <span>Gasto Mes</span>
          </div>
          <p className="text-sm font-bold font-mono text-zinc-200">
            {formatCLP(stats.monthExpense)}
          </p>
        </div>

        <div className="p-3 rounded-2xl bg-zinc-950/40 border border-zinc-800/60">
          <div className="flex items-center gap-1.5 text-zinc-500 text-[11px] mb-1">
            <TrendingDown className="w-3 h-3 text-zinc-400" />
            <span>Promedio Diario</span>
          </div>
          <p className="text-sm font-bold font-mono text-zinc-200">
            {formatCLP(stats.dailyAverageExpense)}
          </p>
        </div>
      </section>

      {/* Categoría con Mayor Gasto & Comparativa Período Anterior */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Categoría Top */}
        <div className="p-4 rounded-2xl bg-zinc-900/50 border border-zinc-800/80 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] text-zinc-400 font-medium mb-1">
              <Award className="w-3.5 h-3.5 text-amber-400" />
              <span>Mayor Categoría de Gasto</span>
            </div>
            {stats.topCategory ? (
              <div>
                <p className="text-sm font-bold text-white">
                  {stats.topCategory.name}
                </p>
                <p className="text-xs text-zinc-400 font-mono mt-0.5">
                  {formatCLP(stats.topCategory.amount)} ({stats.topCategory.percentage}% del total)
                </p>
              </div>
            ) : (
              <p className="text-xs text-zinc-500">Sin gastos registrados</p>
            )}
          </div>
        </div>

        {/* Comparativa vs período anterior */}
        <div className="p-4 rounded-2xl bg-zinc-900/50 border border-zinc-800/80 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] text-zinc-400 font-medium mb-1">
              {isSpendingMore ? (
                <ArrowUpRight className="w-3.5 h-3.5 text-rose-400" />
              ) : (
                <ArrowDownRight className="w-3.5 h-3.5 text-emerald-400" />
              )}
              <span>Comparación Período Previo</span>
            </div>
            {hasPrevData ? (
              <div>
                <p
                  className={`text-sm font-bold font-mono ${
                    isSpendingMore ? "text-rose-400" : "text-emerald-400"
                  }`}
                >
                  {isSpendingMore ? "+" : ""}
                  {formatCLP(comparison.difference)}
                  {comparison.percentageChange !== null && (
                    <span className="text-xs ml-1.5">
                      ({comparison.percentageChange > 0 ? "+" : ""}
                      {comparison.percentageChange}%)
                    </span>
                  )}
                </p>
                <p className="text-xs text-zinc-500 font-mono mt-0.5">
                  Gasto anterior: {formatCLP(comparison.previousExpense)}
                </p>
              </div>
            ) : (
              <p className="text-xs text-zinc-500">
                {stats.periodExpense > 0
                  ? `Gasto actual: ${formatCLP(stats.periodExpense)} (Sin datos previos)`
                  : "Sin gastos previos para comparar"}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Gráfico 1: Gastos Diarios (Barras) */}
      <section className="flex flex-col gap-2">
        <h3 className="text-xs font-semibold text-zinc-300 uppercase tracking-wider px-1">
          Distribución Temporal de Gastos
        </h3>
        <ExpensesBarChart data={dailyTimeline} />
      </section>

      {/* Gráfico 2: Gastos por Categoría (Dona) */}
      <section className="flex flex-col gap-2">
        <h3 className="text-xs font-semibold text-zinc-300 uppercase tracking-wider px-1">
          Gastos por Categoría
        </h3>
        <CategoryDonutChart
          categories={categoriesBreakdown}
          totalExpense={stats.periodExpense}
        />
      </section>

      {/* Gráfico 3: Evolución Ingresos vs Gastos */}
      <section className="flex flex-col gap-2">
        <h3 className="text-xs font-semibold text-zinc-300 uppercase tracking-wider px-1">
          Evolución Financiera (Ingresos vs Gastos)
        </h3>
        <EvolutionChart data={dailyTimeline} />
      </section>
    </div>
  );
}
