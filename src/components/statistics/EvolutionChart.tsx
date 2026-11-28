"use client";

import { useState } from "react";
import { DailyPoint } from "@/types";
import { formatCLP } from "@/lib/formatters";
import { TrendingUp } from "lucide-react";

interface EvolutionChartProps {
  data: DailyPoint[];
}

export function EvolutionChart({ data }: EvolutionChartProps) {
  const [activePoint, setActivePoint] = useState<DailyPoint | null>(null);

  if (!data || data.length === 0) {
    return (
      <div className="p-8 text-center text-zinc-500 text-xs rounded-2xl bg-zinc-950/40 border border-dashed border-zinc-800">
        <TrendingUp className="w-5 h-5 mx-auto mb-2 text-zinc-600" />
        No hay datos de evolución suficientes en este período.
      </div>
    );
  }

  // Puntos del gráfico
  const maxVal = Math.max(
    ...data.map((d) => Math.max(d.income, d.expense)),
    1000
  );

  const width = 500;
  const height = 180;
  const paddingX = 20;
  const paddingY = 20;
  const usableWidth = width - paddingX * 2;
  const usableHeight = height - paddingY * 2;

  const pointsCount = data.length;
  const stepX = pointsCount > 1 ? usableWidth / (pointsCount - 1) : usableWidth;

  // Coordenadas para Ingresos y Gastos
  const incomeCoords = data.map((d, i) => {
    const x = paddingX + i * stepX;
    const y = height - paddingY - (d.income / maxVal) * usableHeight;
    return { x, y, point: d };
  });

  const expenseCoords = data.map((d, i) => {
    const x = paddingX + i * stepX;
    const y = height - paddingY - (d.expense / maxVal) * usableHeight;
    return { x, y, point: d };
  });

  // Generar path SVG suave
  function generatePath(coords: { x: number; y: number }[]) {
    if (coords.length === 0) return "";
    return coords.reduce(
      (acc, c, i) => (i === 0 ? `M ${c.x} ${c.y}` : `${acc} L ${c.x} ${c.y}`),
      ""
    );
  }

  const incomePath = generatePath(incomeCoords);
  const expensePath = generatePath(expenseCoords);

  const incomeArea =
    incomeCoords.length > 0
      ? `${incomePath} L ${incomeCoords[incomeCoords.length - 1].x} ${height - paddingY} L ${incomeCoords[0].x} ${height - paddingY} Z`
      : "";

  const expenseArea =
    expenseCoords.length > 0
      ? `${expensePath} L ${expenseCoords[expenseCoords.length - 1].x} ${height - paddingY} L ${expenseCoords[0].x} ${height - paddingY} Z`
      : "";

  return (
    <div className="flex flex-col gap-2">
      {/* Cabecera / Tooltip */}
      <div className="flex items-center justify-between text-xs px-1 h-7">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-[11px]">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
            <span className="text-zinc-300">Ingresos</span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px]">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
            <span className="text-zinc-300">Gastos</span>
          </div>
        </div>

        {activePoint ? (
          <div className="flex items-center gap-2 text-[11px] font-mono animate-in fade-in duration-150">
            <span className="text-zinc-400">{activePoint.date}:</span>
            <span className="text-emerald-400">
              +{formatCLP(activePoint.income)}
            </span>
            <span className="text-rose-400">
              -{formatCLP(activePoint.expense)}
            </span>
          </div>
        ) : (
          <span className="text-[11px] text-zinc-500">
            Toca un punto para comparar
          </span>
        )}
      </div>

      {/* SVG Canvas */}
      <div className="relative w-full bg-zinc-950/40 border border-zinc-800/80 rounded-2xl p-2 sm:p-4 overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto overflow-visible"
        >
          <defs>
            <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Guías horizontales */}
          <line
            x1={paddingX}
            y1={paddingY}
            x2={width - paddingX}
            y2={paddingY}
            stroke="#27272a"
            strokeDasharray="4 4"
          />
          <line
            x1={paddingX}
            y1={height / 2}
            x2={width - paddingX}
            y2={height / 2}
            stroke="#27272a"
            strokeDasharray="4 4"
          />
          <line
            x1={paddingX}
            y1={height - paddingY}
            x2={width - paddingX}
            y2={height - paddingY}
            stroke="#3f3f46"
          />

          {/* Áreas rellenas con degradado */}
          <path d={incomeArea} fill="url(#incomeGrad)" />
          <path d={expenseArea} fill="url(#expenseGrad)" />

          {/* Líneas principales */}
          <path
            d={incomePath}
            fill="none"
            stroke="#10b981"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d={expensePath}
            fill="none"
            stroke="#f43f5e"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Puntos interactivos */}
          {incomeCoords.map((c, i) => (
            <g key={`point-${i}`}>
              <circle
                cx={c.x}
                cy={c.y}
                r={activePoint?.date === c.point.date ? "5" : "3.5"}
                className="fill-emerald-400 stroke-zinc-950 cursor-pointer transition-all"
                strokeWidth="2"
                onClick={() => setActivePoint(c.point)}
                onMouseEnter={() => setActivePoint(c.point)}
              />
              <circle
                cx={expenseCoords[i]?.x}
                cy={expenseCoords[i]?.y}
                r={activePoint?.date === c.point.date ? "5" : "3.5"}
                className="fill-rose-400 stroke-zinc-950 cursor-pointer transition-all"
                strokeWidth="2"
                onClick={() => setActivePoint(c.point)}
                onMouseEnter={() => setActivePoint(c.point)}
              />
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}
