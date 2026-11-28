export type AccountType =
  | "corriente"
  | "vista"
  | "ahorro"
  | "digital"
  | "efectivo"
  | "otra";

export interface Account {
  id: string;
  user_id: string;
  name: string;
  bank_name: string;
  type: AccountType;
  initial_balance: number;
  current_balance?: number; // Calculado o sincronizado
  color: string;
  icon: string;
  is_archived: boolean;
  created_at: string;
  updated_at?: string;
}

export interface Category {
  id: string;
  name: string;
  type: "income" | "expense";
}

export type TransactionType = "income" | "expense" | "transfer";

export interface Transaction {
  id: string;
  user_id: string;
  description: string;
  amount: number;
  type: TransactionType;
  created_at: string;
  category_id: string | null;
  account_id: string | null;
  to_account_id: string | null;
  categories?: {
    name: string;
  } | null;
  account?: Account | null;
  to_account?: Account | null;
}

export type PeriodType =
  | "today"
  | "this_week"
  | "this_month"
  | "last_month"
  | "month_year"
  | "custom"
  | "all";

export interface PeriodFilter {
  type: PeriodType;
  year?: number; // Para month_year
  month?: number; // 0-11 para month_year
  startDate?: string; // YYYY-MM-DD para custom
  endDate?: string; // YYYY-MM-DD para custom
}

export interface FinancialStats {
  todayExpense: number;
  weekExpense: number;
  monthExpense: number;
  periodIncome: number;
  periodExpense: number;
  periodBalance: number;
  dailyAverageExpense: number;
  topCategory: {
    name: string;
    amount: number;
    percentage: number;
  } | null;
  previousPeriodComparison: {
    previousExpense: number;
    difference: number;
    percentageChange: number | null; // null si previo fue 0
  };
}

export interface CategoryExpense {
  categoryId: string;
  name: string;
  amount: number;
  percentage: number;
  color: string;
}

export interface DailyPoint {
  date: string;
  label: string;
  expense: number;
  income: number;
}
