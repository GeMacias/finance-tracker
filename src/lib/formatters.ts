// Formateo y utilidades regionales para Chile (CLP, zona horaria America/Santiago)

/**
 * Formatea un monto en Pesos Chilenos (CLP) sin decimales.
 * Ejemplo: 150000 -> "$150.000"
 */
export function formatCLP(amount: number | string | null | undefined): string {
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  if (num === null || num === undefined || isNaN(num)) {
    return "$0";
  }

  const rounded = Math.round(num);
  const formatted = Math.abs(rounded)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  return rounded < 0 ? `-$${formatted}` : `$${formatted}`;
}

/**
 * Formatea una fecha en formato chileno (es-CL) en la zona horaria America/Santiago.
 */
export function formatDateCL(
  dateString: string | Date,
  options?: Intl.DateTimeFormatOptions
): string {
  if (!dateString) return "";
  const date = typeof dateString === "string" ? new Date(dateString) : dateString;
  if (isNaN(date.getTime())) return "";

  const defaultOptions: Intl.DateTimeFormatOptions = {
    timeZone: "America/Santiago",
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...options,
  };

  return new Intl.DateTimeFormat("es-CL", defaultOptions).format(date);
}

/**
 * Formatea fecha y hora para visualización en tarjetas de movimiento.
 */
export function formatDateTimeCL(dateString: string | Date): string {
  return formatDateCL(dateString, {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

/**
 * Obtiene la fecha en formato YYYY-MM-DD para inputs tipo date en la zona horaria de Chile.
 */
export function getISODateInChile(date: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("es-CL", {
    timeZone: "America/Santiago",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const year = parts.find((p) => p.type === "year")?.value;
  const month = parts.find((p) => p.type === "month")?.value;
  const day = parts.find((p) => p.type === "day")?.value;

  return `${year}-${month}-${day}`;
}

/**
 * Etiquetas en español para los tipos de cuenta
 */
export const ACCOUNT_TYPE_LABELS: Record<string, string> = {
  corriente: "Cuenta Corriente",
  vista: "Cuenta Vista",
  ahorro: "Cuenta de Ahorro",
  digital: "Billetera Digital",
  efectivo: "Efectivo",
  otra: "Otra Cuenta",
};

/**
 * Opciones de bancos chilenos e instituciones comunes para autocompletar o sugerir
 */
export const POPULAR_BANKS = [
  "BancoEstado",
  "Banco Santander",
  "Banco de Chile / Edwards",
  "Banco BCI",
  "Scotiabank",
  "Banco Itaú",
  "MACH",
  "Mercado Pago",
  "Tenpo",
  "Coopeuch",
  "Efectivo",
  "Otro",
];

/**
 * Paleta de colores predefinida para cuentas
 */
export const ACCOUNT_COLORS = [
  "#6366f1", // Indigo
  "#8b5cf6", // Purple
  "#ec4899", // Pink
  "#f43f5e", // Rose
  "#f97316", // Orange
  "#eab308", // Amber
  "#10b981", // Emerald
  "#06b6d4", // Cyan
  "#3b82f6", // Blue
  "#64748b", // Slate
];

/**
 * Iconos sugeridos para cuentas
 */
export const ACCOUNT_ICONS = [
  "wallet",
  "building",
  "credit-card",
  "banknote",
  "smartphone",
  "piggy-bank",
  "shield",
  "coins",
];
