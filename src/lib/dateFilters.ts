import { PeriodFilter, Transaction } from "@/types";

export const MONTH_NAMES_ES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

/**
 * Obtiene la fecha/hora actual desglosada en la zona horaria America/Santiago.
 */
export function getChileCurrentDate(): {
  year: number;
  month: number; // 0-11
  day: number;
  dayOfWeek: number; // 0=domingo, 1=lunes...
} {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Santiago",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    weekday: "short",
  });

  const parts = formatter.formatToParts(now);
  const year = parseInt(parts.find((p) => p.type === "year")?.value || "2026", 10);
  const month = parseInt(parts.find((p) => p.type === "month")?.value || "1", 10) - 1;
  const day = parseInt(parts.find((p) => p.type === "day")?.value || "1", 10);

  // Determinar día de la semana (Lunes=1 ... Domingo=7 o 0)
  const weekdayStr = parts.find((p) => p.type === "weekday")?.value || "Mon";
  const weekdayMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };
  const dayOfWeek = weekdayMap[weekdayStr] ?? 1;

  return { year, month, day, dayOfWeek };
}

/**
 * Calcula los límites [start, end] en UTC a partir de fechas locales de Santiago.
 */
export function getPeriodDateRange(filter: PeriodFilter): {
  start: Date | null;
  end: Date | null;
  previousStart: Date | null;
  previousEnd: Date | null;
  label: string;
} {
  const current = getChileCurrentDate();

  if (filter.type === "all") {
    return {
      start: null,
      end: null,
      previousStart: null,
      previousEnd: null,
      label: "Todos los movimientos",
    };
  }

  if (filter.type === "today") {
    // Inicio y fin del día en Chile
    const startStr = `${current.year}-${String(current.month + 1).padStart(2, "0")}-${String(current.day).padStart(2, "0")}T00:00:00.000-03:00`;
    const endStr = `${current.year}-${String(current.month + 1).padStart(2, "0")}-${String(current.day).padStart(2, "0")}T23:59:59.999-03:00`;
    const startDate = new Date(startStr);
    const endDate = new Date(endStr);

    // Día anterior
    const prevDateObj = new Date(startDate.getTime() - 24 * 60 * 60 * 1000);
    const prevStartDate = new Date(prevDateObj.getTime());
    const prevEndDate = new Date(prevStartDate.getTime() + 24 * 60 * 60 * 1000 - 1);

    return {
      start: startDate,
      end: endDate,
      previousStart: prevStartDate,
      previousEnd: prevEndDate,
      label: "Hoy",
    };
  }

  if (filter.type === "this_week") {
    // Lunes como primer día de la semana
    // dayOfWeek: 0(Dom), 1(Lun), 2(Mar), 3(Mie), 4(Jue), 5(Vie), 6(Sab)
    const diffToMonday = current.dayOfWeek === 0 ? 6 : current.dayOfWeek - 1;
    const monday = new Date(current.year, current.month, current.day - diffToMonday);
    const sunday = new Date(current.year, current.month, current.day - diffToMonday + 6);

    const startStr = `${monday.getFullYear()}-${String(monday.getMonth() + 1).padStart(2, "0")}-${String(monday.getDate()).padStart(2, "0")}T00:00:00.000-03:00`;
    const endStr = `${sunday.getFullYear()}-${String(sunday.getMonth() + 1).padStart(2, "0")}-${String(sunday.getDate()).padStart(2, "0")}T23:59:59.999-03:00`;

    const startDate = new Date(startStr);
    const endDate = new Date(endStr);

    // Semana anterior (7 días antes)
    const prevStartDate = new Date(startDate.getTime() - 7 * 24 * 60 * 60 * 1000);
    const prevEndDate = new Date(endDate.getTime() - 7 * 24 * 60 * 60 * 1000);

    return {
      start: startDate,
      end: endDate,
      previousStart: prevStartDate,
      previousEnd: prevEndDate,
      label: "Esta semana",
    };
  }

  if (filter.type === "this_month") {
    const year = current.year;
    const month = current.month;
    const lastDay = new Date(year, month + 1, 0).getDate();

    const startStr = `${year}-${String(month + 1).padStart(2, "0")}-01T00:00:00.000-03:00`;
    const endStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}T23:59:59.999-03:00`;

    // Mes anterior
    const prevMonth = month === 0 ? 11 : month - 1;
    const prevYear = month === 0 ? year - 1 : year;
    const prevLastDay = new Date(prevYear, prevMonth + 1, 0).getDate();
    const prevStartStr = `${prevYear}-${String(prevMonth + 1).padStart(2, "0")}-01T00:00:00.000-03:00`;
    const prevEndStr = `${prevYear}-${String(prevMonth + 1).padStart(2, "0")}-${String(prevLastDay).padStart(2, "0")}T23:59:59.999-03:00`;

    return {
      start: new Date(startStr),
      end: new Date(endStr),
      previousStart: new Date(prevStartStr),
      previousEnd: new Date(prevEndStr),
      label: `Este mes (${MONTH_NAMES_ES[month]})`,
    };
  }

  if (filter.type === "last_month") {
    const month = current.month === 0 ? 11 : current.month - 1;
    const year = current.month === 0 ? current.year - 1 : current.year;
    const lastDay = new Date(year, month + 1, 0).getDate();

    const startStr = `${year}-${String(month + 1).padStart(2, "0")}-01T00:00:00.000-03:00`;
    const endStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}T23:59:59.999-03:00`;

    // Mes previo al mes anterior
    const prevMonth = month === 0 ? 11 : month - 1;
    const prevYear = month === 0 ? year - 1 : year;
    const prevLastDay = new Date(prevYear, prevMonth + 1, 0).getDate();
    const prevStartStr = `${prevYear}-${String(prevMonth + 1).padStart(2, "0")}-01T00:00:00.000-03:00`;
    const prevEndStr = `${prevYear}-${String(prevMonth + 1).padStart(2, "0")}-${String(prevLastDay).padStart(2, "0")}T23:59:59.999-03:00`;

    return {
      start: new Date(startStr),
      end: new Date(endStr),
      previousStart: new Date(prevStartStr),
      previousEnd: new Date(prevEndStr),
      label: `Mes anterior (${MONTH_NAMES_ES[month]})`,
    };
  }

  if (filter.type === "month_year") {
    const year = filter.year ?? current.year;
    const month = filter.month ?? current.month;
    const lastDay = new Date(year, month + 1, 0).getDate();

    const startStr = `${year}-${String(month + 1).padStart(2, "0")}-01T00:00:00.000-03:00`;
    const endStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}T23:59:59.999-03:00`;

    const prevMonth = month === 0 ? 11 : month - 1;
    const prevYear = month === 0 ? year - 1 : year;
    const prevLastDay = new Date(prevYear, prevMonth + 1, 0).getDate();
    const prevStartStr = `${prevYear}-${String(prevMonth + 1).padStart(2, "0")}-01T00:00:00.000-03:00`;
    const prevEndStr = `${prevYear}-${String(prevMonth + 1).padStart(2, "0")}-${String(prevLastDay).padStart(2, "0")}T23:59:59.999-03:00`;

    return {
      start: new Date(startStr),
      end: new Date(endStr),
      previousStart: new Date(prevStartStr),
      previousEnd: new Date(prevEndStr),
      label: `${MONTH_NAMES_ES[month]} ${year}`,
    };
  }

  if (filter.type === "custom") {
    if (!filter.startDate) {
      return {
        start: null,
        end: null,
        previousStart: null,
        previousEnd: null,
        label: "Rango personalizado",
      };
    }

    const startStr = `${filter.startDate}T00:00:00.000-03:00`;
    const endDateStr = filter.endDate ? `${filter.endDate}T23:59:59.999-03:00` : `${filter.startDate}T23:59:59.999-03:00`;

    const startDate = new Date(startStr);
    const endDate = new Date(endDateStr);

    const diffDays = Math.max(1, Math.round((endDate.getTime() - startDate.getTime()) / (24 * 60 * 60 * 1000)));
    const prevStartDate = new Date(startDate.getTime() - diffDays * 24 * 60 * 60 * 1000);
    const prevEndDate = new Date(endDate.getTime() - diffDays * 24 * 60 * 60 * 1000);

    return {
      start: startDate,
      end: endDate,
      previousStart: prevStartDate,
      previousEnd: prevEndDate,
      label: `${filter.startDate} al ${filter.endDate || filter.startDate}`,
    };
  }

  return {
    start: null,
    end: null,
    previousStart: null,
    previousEnd: null,
    label: "Período",
  };
}

/**
 * Filtra las transacciones según el período seleccionado.
 */
export function filterTransactionsByPeriod(
  transactions: Transaction[],
  filter: PeriodFilter
): Transaction[] {
  if (filter.type === "all") return transactions;

  const { start, end } = getPeriodDateRange(filter);
  if (!start || !end) return transactions;

  const startTime = start.getTime();
  const endTime = end.getTime();

  return transactions.filter((tx) => {
    const txTime = new Date(tx.created_at).getTime();
    return txTime >= startTime && txTime <= endTime;
  });
}
