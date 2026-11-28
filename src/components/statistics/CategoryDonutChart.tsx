"use client";

import { useState } from "react";
import { CategoryExpense } from "@/types";
import { formatCLP } from "@/lib/formatters";
import { PieChart as PieChartIcon } from "lucide-react";

interface CategoryDonutChartProps {
  categories: CategoryExpense[];
  totalExpense: number;
}

export function CategoryDonutChart({
  categories,
  totalExpense,
}: CategoryDonutChartProps) {
  const [hoveredCategory, setHoveredCategory] = useState<CategoryExpense | null>(
    null
  );

  if (!categories || categories.length === 0 || totalExpense === 0) {
    return (
      <div className="p-8 text-center text-zinc-500 text-xs rounded-2xl bg-zinc-950/40 border border-dashed border-zinc-800">
        <PieChartIcon className="w-5 h-5 mx-auto mb-2 text-zinc-600" />
        No hay gastos por categoría registrados en este período.
      </div>
    );
  }

  const radius = 54;
  const circumference = 2 * Math.PI * radius;

  const slices = categories.reduce<
    Array<
      CategoryExpense & {
        strokeDasharray: string;
        strokeDashoffset: number;
      }
    >
  >((acc, cat) => {
    const prevOffset =
      acc.length > 0
        ? -acc[acc.length - 1].strokeDashoffset +
          (acc[acc.length - 1].percentage / 100) * circumference
        : 0;

    acc.push({
      ...cat,
      strokeDasharray: `${(cat.percentage / 100) * circumference} ${circumference}`,
      strokeDashoffset: -prevOffset,
    });
    return acc;
  }, []);

  const active = hoveredCategory || categories[0];

  return (
    <div className="flex flex-col gap-4 bg-zinc-950/40 border border-zinc-800/80 rounded-2xl p-4 sm:p-5">
      {/* Contenedor Dona SVG */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
        <div className="relative w-44 h-44 flex items-center justify-center shrink-0">
          <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 140 140">
            {/* Círculo base de fondo */}
            <circle
              cx="70"
              cy="70"
              r={radius}
              className="stroke-zinc-800/40"
              strokeWidth="16"
              fill="transparent"
            />

            {/* Arcos de categorías */}
            {slices.map((slice) => {
              const isSelected = active?.categoryId === slice.categoryId;
              return (
                <circle
                  key={slice.categoryId}
                  cx="70"
                  cy="70"
                  r={radius}
                  stroke={slice.color}
                  strokeWidth={isSelected ? 18 : 15}
                  strokeDasharray={slice.strokeDasharray}
                  strokeDashoffset={slice.strokeDashoffset}
                  fill="transparent"
                  strokeLinecap="round"
                  className="transition-all duration-200 cursor-pointer"
                  onClick={() => setHoveredCategory(slice)}
                  onMouseEnter={() => setHoveredCategory(slice)}
                />
              );
            })}
          </svg>

          {/* Centro de la Dona */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-4">
            <span className="text-[10px] uppercase font-semibold tracking-wider text-zinc-400 truncate max-w-[90px]">
              {active ? active.name : "Total"}
            </span>
            <span className="text-sm font-bold font-mono text-white tracking-tight">
              {formatCLP(active ? active.amount : totalExpense)}
            </span>
            {active && (
              <span className="text-[10px] font-mono text-zinc-400">
                {active.percentage}%
              </span>
            )}
          </div>
        </div>

        {/* Leyenda de Categorías */}
        <div className="flex-1 w-full flex flex-col gap-2 max-h-48 overflow-y-auto no-scrollbar">
          {categories.map((cat) => {
            const isSelected = active?.categoryId === cat.categoryId;
            return (
              <button
                key={cat.categoryId}
                type="button"
                onClick={() => setHoveredCategory(cat)}
                onMouseEnter={() => setHoveredCategory(cat)}
                className={`flex items-center justify-between p-2 rounded-xl text-left transition-all cursor-pointer ${
                  isSelected
                    ? "bg-zinc-800/80 ring-1 ring-zinc-700"
                    : "hover:bg-zinc-900/60"
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0 shadow-sm"
                    style={{ backgroundColor: cat.color }}
                  />
                  <span className="text-xs font-medium text-zinc-200 truncate">
                    {cat.name}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0 ml-2">
                  <span className="text-xs font-semibold font-mono text-zinc-100">
                    {formatCLP(cat.amount)}
                  </span>
                  <span className="text-[10px] font-mono font-medium text-zinc-400 bg-zinc-800 px-1.5 py-0.5 rounded">
                    {cat.percentage}%
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
