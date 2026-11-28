import {
  Account,
  Transaction,
  FinancialStats,
  CategoryExpense,
  DailyPoint,
  PeriodFilter,
} from "@/types";
import { getChileCurrentDate, getPeriodDateRange } from "./dateFilters";

/**
 * Calcula con precisión matemática el saldo actual de cada cuenta a partir de su saldo inicial
 * y todos los movimientos asociados (ingresos, gastos y transferencias origen/destino).
 */
export function calculateAccountBalances(
  accounts: Account[],
  allTransactions: Transaction[]
): Account[] {
  return accounts.map((acc) => {
    let balance = Number(acc.initial_balance || 0);

    for (const tx of allTransactions) {
      const amount = Number(tx.amount || 0);
      if (tx.type === "income" && tx.account_id === acc.id) {
        balance += amount;
      } else if (tx.type === "expense" && tx.account_id === acc.id) {
        balance -= amount;
      } else if (tx.type === "transfer") {
        if (tx.account_id === acc.id) {
          // Cuenta origen: resta
          balance -= amount;
        }
        if (tx.to_account_id === acc.id) {
          // Cuenta destino: suma
          balance += amount;
        }
      }
    }

    return {
      ...acc,
      current_balance: balance,
    };
  });
}

/**
 * Obtiene el Balance General Disponible: la suma de los saldos actuales de todas las cuentas activas (no archivadas).
 */
export function getTotalAvailableBalance(accountsWithBalances: Account[]): number {
  return accountsWithBalances
    .filter((acc) => !acc.is_archived)
    .reduce((sum, acc) => sum + (acc.current_balance ?? acc.initial_balance ?? 0), 0);
}

/**
 * Calcula estadísticas financieras del período seleccionado y comparaciones temporales.
 */
export function calculateFinancialStats(
  allTransactions: Transaction[],
  periodTransactions: Transaction[],
  filter: PeriodFilter
): FinancialStats {
  const current = getChileCurrentDate();

  // 1. Gasto de Hoy (siempre actual)
  const todayStartStr = `${current.year}-${String(current.month + 1).padStart(2, "0")}-${String(current.day).padStart(2, "0")}T00:00:00.000-03:00`;
  const todayEndStr = `${current.year}-${String(current.month + 1).padStart(2, "0")}-${String(current.day).padStart(2, "0")}T23:59:59.999-03:00`;
  const todayStart = new Date(todayStartStr).getTime();
  const todayEnd = new Date(todayEndStr).getTime();

  const todayExpense = allTransactions
    .filter((t) => {
      const time = new Date(t.created_at).getTime();
      return t.type === "expense" && time >= todayStart && time <= todayEnd;
    })
    .reduce((acc, t) => acc + Number(t.amount || 0), 0);

  // 2. Gasto de Esta Semana (lunes a domingo)
  const diffToMonday = current.dayOfWeek === 0 ? 6 : current.dayOfWeek - 1;
  const monday = new Date(current.year, current.month, current.day - diffToMonday);
  const sunday = new Date(current.year, current.month, current.day - diffToMonday + 6);
  const weekStart = new Date(
    `${monday.getFullYear()}-${String(monday.getMonth() + 1).padStart(2, "0")}-${String(monday.getDate()).padStart(2, "0")}T00:00:00.000-03:00`
  ).getTime();
  const weekEnd = new Date(
    `${sunday.getFullYear()}-${String(sunday.getMonth() + 1).padStart(2, "0")}-${String(sunday.getDate()).padStart(2, "0")}T23:59:59.999-03:00`
  ).getTime();

  const weekExpense = allTransactions
    .filter((t) => {
      const time = new Date(t.created_at).getTime();
      return t.type === "expense" && time >= weekStart && time <= weekEnd;
    })
    .reduce((acc, t) => acc + Number(t.amount || 0), 0);

  // 3. Gasto de Este Mes
  const monthLastDay = new Date(current.year, current.month + 1, 0).getDate();
  const monthStart = new Date(
    `${current.year}-${String(current.month + 1).padStart(2, "0")}-01T00:00:00.000-03:00`
  ).getTime();
  const monthEnd = new Date(
    `${current.year}-${String(current.month + 1).padStart(2, "0")}-${String(monthLastDay).padStart(2, "0")}T23:59:59.999-03:00`
  ).getTime();

  const monthExpense = allTransactions
    .filter((t) => {
      const time = new Date(t.created_at).getTime();
      return t.type === "expense" && time >= monthStart && time <= monthEnd;
    })
    .reduce((acc, t) => acc + Number(t.amount || 0), 0);

  // 4. Totales del Período Seleccionado
  const periodIncome = periodTransactions
    .filter((t) => t.type === "income")
    .reduce((acc, t) => acc + Number(t.amount || 0), 0);

  const periodExpense = periodTransactions
    .filter((t) => t.type === "expense")
    .reduce((acc, t) => acc + Number(t.amount || 0), 0);

  const periodBalance = periodIncome - periodExpense;

  // 5. Promedio de Gasto Diario en el Período
  const { start, end, previousStart, previousEnd } = getPeriodDateRange(filter);
  let daysInPeriod = 1;

  if (start && end) {
    const diffMs = Math.abs(end.getTime() - start.getTime());
    daysInPeriod = Math.max(1, Math.round(diffMs / (1000 * 60 * 60 * 24)));
  } else if (periodTransactions.length > 0) {
    const dates = periodTransactions.map((t) => new Date(t.created_at).getTime());
    const minDate = Math.min(...dates);
    const maxDate = Math.max(...dates);
    daysInPeriod = Math.max(1, Math.round((maxDate - minDate) / (1000 * 60 * 60 * 24)) + 1);
  }

  const dailyAverageExpense = Math.round(periodExpense / daysInPeriod);

  // 6. Categoría con Mayor Gasto
  const categoryTotals: Record<string, { name: string; amount: number }> = {};
  for (const tx of periodTransactions) {
    if (tx.type === "expense") {
      const catId = tx.category_id || "sin-categoria";
      const catName = tx.categories?.name || "Sin Categoría";
      if (!categoryTotals[catId]) {
        categoryTotals[catId] = { name: catName, amount: 0 };
      }
      categoryTotals[catId].amount += Number(tx.amount || 0);
    }
  }

  let topCategory: FinancialStats["topCategory"] = null;
  const sortedCategories = Object.values(categoryTotals).sort((a, b) => b.amount - a.amount);
  if (sortedCategories.length > 0 && periodExpense > 0) {
    const top = sortedCategories[0];
    topCategory = {
      name: top.name,
      amount: top.amount,
      percentage: Math.round((top.amount / periodExpense) * 100),
    };
  }

  // 7. Comparación con el Período Anterior Equivalente
  let previousExpense = 0;
  if (previousStart && previousEnd) {
    const prevStartMs = previousStart.getTime();
    const prevEndMs = previousEnd.getTime();
    previousExpense = allTransactions
      .filter((t) => {
        const time = new Date(t.created_at).getTime();
        return t.type === "expense" && time >= prevStartMs && time <= prevEndMs;
      })
      .reduce((acc, t) => acc + Number(t.amount || 0), 0);
  }

  const diffExpense = periodExpense - previousExpense;
  const percentageChange =
    previousExpense > 0
      ? Math.round(((periodExpense - previousExpense) / previousExpense) * 100)
      : null;

  return {
    todayExpense,
    weekExpense,
    monthExpense,
    periodIncome,
    periodExpense,
    periodBalance,
    dailyAverageExpense,
    topCategory,
    previousPeriodComparison: {
      previousExpense,
      difference: diffExpense,
      percentageChange,
    },
  };
}

/**
 * Desglose de gastos por categoría con colores y porcentajes.
 */
const CATEGORY_COLORS = [
  "#6366f1", // Indigo
  "#ec4899", // Pink
  "#f59e0b", // Amber
  "#10b981", // Emerald
  "#06b6d4", // Cyan
  "#8b5cf6", // Violet
  "#f43f5e", // Rose
  "#3b82f6", // Blue
  "#84cc16", // Lime
  "#a855f7", // Purple
];

export function calculateCategoriesBreakdown(
  periodTransactions: Transaction[]
): CategoryExpense[] {
  const categoryMap: Record<string, { name: string; amount: number }> = {};
  let totalExpense = 0;

  for (const tx of periodTransactions) {
    if (tx.type === "expense") {
      const amount = Number(tx.amount || 0);
      const catId = tx.category_id || "sin-categoria";
      const catName = tx.categories?.name || "Sin Categoría";

      if (!categoryMap[catId]) {
        categoryMap[catId] = { name: catName, amount: 0 };
      }
      categoryMap[catId].amount += amount;
      totalExpense += amount;
    }
  }

  if (totalExpense === 0) return [];

  const list = Object.entries(categoryMap).map(([id, item], index) => {
    return {
      categoryId: id,
      name: item.name,
      amount: item.amount,
      percentage: Math.round((item.amount / totalExpense) * 100),
      color: CATEGORY_COLORS[index % CATEGORY_COLORS.length],
    };
  });

  return list.sort((a, b) => b.amount - a.amount);
}

/**
 * Agrupa transacciones por día para los gráficos de barras y evolución temporal.
 */
export function calculateDailyTimeline(
  periodTransactions: Transaction[]
): DailyPoint[] {
  const map: Record<string, { expense: number; income: number; date: string; label: string }> =
    {};

  for (const tx of periodTransactions) {
    if (tx.type === "transfer") continue; // Las transferencias no son ingresos ni gastos

    const dateObj = new Date(tx.created_at);
    // YYYY-MM-DD en Chile
    const parts = new Intl.DateTimeFormat("es-CL", {
      timeZone: "America/Santiago",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(dateObj);

    const year = parts.find((p) => p.type === "year")?.value;
    const month = parts.find((p) => p.type === "month")?.value;
    const day = parts.find((p) => p.type === "day")?.value;
    const key = `${year}-${month}-${day}`;
    const label = `${day}/${month}`;

    if (!map[key]) {
      map[key] = { expense: 0, income: 0, date: key, label };
    }

    const amount = Number(tx.amount || 0);
    if (tx.type === "expense") {
      map[key].expense += amount;
    } else if (tx.type === "income") {
      map[key].income += amount;
    }
  }

  const sortedKeys = Object.keys(map).sort();
  return sortedKeys.map((k) => map[k]);
}
