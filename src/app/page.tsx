"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { supabase } from "@/lib/supabaseClient";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import {
  Account,
  Category,
  Transaction,
  TransactionType,
  PeriodFilter,
  AccountType,
} from "@/types";
import {
  calculateAccountBalances,
  getTotalAvailableBalance,
  calculateFinancialStats,
  calculateCategoriesBreakdown,
  calculateDailyTimeline,
} from "@/lib/financialCalculations";
import {
  filterTransactionsByPeriod,
  getPeriodDateRange,
} from "@/lib/dateFilters";
import { formatCLP } from "@/lib/formatters";
import { Header } from "@/components/navigation/Header";
import { BottomNavBar, NavTab } from "@/components/navigation/BottomNavBar";
import { BalanceCard } from "@/components/dashboard/BalanceCard";
import { TransactionFilters } from "@/components/transactions/TransactionFilters";
import { TransactionList } from "@/components/transactions/TransactionList";
import { TransactionModal } from "@/components/transactions/TransactionModal";
import { StatsOverview } from "@/components/statistics/StatsOverview";
import { AccountsView } from "@/components/accounts/AccountsView";
import { getAccountIconComponent } from "@/components/ui/AccountSelector";
import {
  Wallet,
  Lock,
  Mail,
  ChevronRight,
  Plus,
  Receipt,
} from "lucide-react";

export default function Home() {
  const [currentUser, setCurrentUser] = useState<SupabaseUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Estados de Auth
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Estados de la App
  const [activeTab, setActiveTab] = useState<NavTab>("home");
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [rawAccounts, setRawAccounts] = useState<Account[]>([]);
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>({
    type: "this_month",
  });

  // Modal de Transacciones (Crear / Editar)
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [txToEdit, setTxToEdit] = useState<Transaction | null>(null);

  // Escuchar sesión de Supabase
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setCurrentUser(session?.user ?? null);
      setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setCurrentUser(session?.user ?? null);
      setAuthLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Funciones de recarga puntual
  const fetchAccounts = useCallback(async (userId: string) => {
    const { data, error } = await supabase
      .from("accounts")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: true });

    if (!error && data) {
      setRawAccounts(data as Account[]);
    }
  }, []);

  const fetchTransactions = useCallback(async (userId: string) => {
    const { data, error } = await supabase
      .from("transactions")
      .select("*, categories(name)")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (!error && data) {
      setTransactions(data as unknown as Transaction[]);
    }
  }, []);

  // Cargar datos cuando el usuario inicia sesión
  useEffect(() => {
    if (!currentUser) return;
    const userId = currentUser.id;
    let ignore = false;

    async function loadAllData() {
      const [catsRes, accsRes, txsRes] = await Promise.all([
        supabase
          .from("categories")
          .select("*")
          .order("name", { ascending: true }),
        supabase
          .from("accounts")
          .select("*")
          .eq("user_id", userId)
          .order("created_at", { ascending: true }),
        supabase
          .from("transactions")
          .select("*, categories(name)")
          .eq("user_id", userId)
          .order("created_at", { ascending: false }),
      ]);

      if (!ignore) {
        if (!catsRes.error && catsRes.data) setCategories(catsRes.data);
        if (!accsRes.error && accsRes.data) setRawAccounts(accsRes.data as Account[]);
        if (!txsRes.error && txsRes.data) setTransactions(txsRes.data as unknown as Transaction[]);
      }
    }

    void loadAllData();

    return () => {
      ignore = true;
    };
  }, [currentUser]);

  // Cálculos reactivos y seguros
  const accountsWithBalances = useMemo(() => {
    return calculateAccountBalances(rawAccounts, transactions);
  }, [rawAccounts, transactions]);

  const totalAvailableBalance = useMemo(() => {
    return getTotalAvailableBalance(accountsWithBalances);
  }, [accountsWithBalances]);

  const filteredTransactions = useMemo(() => {
    return filterTransactionsByPeriod(transactions, periodFilter);
  }, [transactions, periodFilter]);

  const financialStats = useMemo(() => {
    return calculateFinancialStats(transactions, filteredTransactions, periodFilter);
  }, [transactions, filteredTransactions, periodFilter]);

  const categoriesBreakdown = useMemo(() => {
    return calculateCategoriesBreakdown(filteredTransactions);
  }, [filteredTransactions]);

  const dailyTimeline = useMemo(() => {
    return calculateDailyTimeline(filteredTransactions);
  }, [filteredTransactions]);

  const currentPeriodRange = useMemo(() => {
    return getPeriodDateRange(periodFilter);
  }, [periodFilter]);

  // Manejo de autenticación
  async function handleAuth(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    setAuthSubmitting(true);

    if (isSignUp) {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) setAuthError(error.message);
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) setAuthError(error.message);
    }
    setAuthSubmitting(false);
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    setTransactions([]);
    setRawAccounts([]);
  }

  // Guardar Transacción (Crear o Editar)
  async function handleSaveTransaction(data: {
    id?: string;
    description: string;
    amount: number;
    type: TransactionType;
    category_id: string | null;
    account_id: string | null;
    to_account_id: string | null;
    created_at: string;
  }) {
    if (!currentUser) return;

    if (data.id) {
      // Editar
      const { error } = await supabase
        .from("transactions")
        .update({
          description: data.description,
          amount: data.amount,
          type: data.type,
          category_id: data.category_id,
          account_id: data.account_id,
          to_account_id: data.to_account_id,
          created_at: data.created_at,
        })
        .eq("id", data.id);

      if (error) throw error;
    } else {
      // Crear nueva
      const { error } = await supabase.from("transactions").insert([
        {
          user_id: currentUser.id,
          description: data.description,
          amount: data.amount,
          type: data.type,
          category_id: data.category_id,
          account_id: data.account_id,
          to_account_id: data.to_account_id,
          created_at: data.created_at,
        },
      ]);

      if (error) throw error;
    }

    await fetchTransactions(currentUser.id);
  }

  // Eliminar Transacción
  async function handleDeleteTransaction(id: string) {
    if (!currentUser) return;
    const { error } = await supabase.from("transactions").delete().eq("id", id);
    if (!error) {
      await fetchTransactions(currentUser.id);
    }
  }

  // Guardar Cuenta (Crear o Editar)
  async function handleSaveAccount(accountData: {
    id?: string;
    name: string;
    bank_name: string;
    type: AccountType;
    initial_balance: number;
    color: string;
    icon: string;
    is_archived?: boolean;
  }) {
    if (!currentUser) return;

    if (accountData.id) {
      const { error } = await supabase
        .from("accounts")
        .update({
          name: accountData.name,
          bank_name: accountData.bank_name,
          type: accountData.type,
          initial_balance: accountData.initial_balance,
          color: accountData.color,
          icon: accountData.icon,
          is_archived: accountData.is_archived ?? false,
        })
        .eq("id", accountData.id);

      if (error) throw error;
    } else {
      const { error } = await supabase.from("accounts").insert([
        {
          user_id: currentUser.id,
          name: accountData.name,
          bank_name: accountData.bank_name,
          type: accountData.type,
          initial_balance: accountData.initial_balance,
          color: accountData.color,
          icon: accountData.icon,
          is_archived: false,
        },
      ]);

      if (error) throw error;
    }

    await fetchAccounts(currentUser.id);
  }

  function handleOpenNewTransaction() {
    setTxToEdit(null);
    setIsTxModalOpen(true);
  }

  function handleOpenEditTransaction(tx: Transaction) {
    setTxToEdit(tx);
    setIsTxModalOpen(true);
  }

  // Estado de carga inicial
  if (authLoading) {
    return (
      <main className="min-h-screen bg-[#0B0F17] flex items-center justify-center text-zinc-400 font-sans">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-zinc-500">Cargando Mi Billetera...</p>
        </div>
      </main>
    );
  }

  // Pantalla de Autenticación
  if (!currentUser) {
    return (
      <main className="min-h-screen bg-[#0B0F17] text-zinc-100 font-sans flex items-center justify-center p-4 antialiased">
        <div className="w-full max-w-md bg-zinc-900/70 border border-zinc-800/80 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl">
          <div className="flex flex-col items-center gap-2 mb-6">
            <div className="p-3 bg-gradient-to-tr from-indigo-600 to-violet-500 rounded-2xl shadow-lg shadow-indigo-500/20">
              <Wallet className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold text-white tracking-tight">
              Mi Billetera
            </h1>
            <p className="text-xs text-zinc-400 text-center">
              {isSignUp
                ? "Crea tu cuenta para gestionar tus finanzas"
                : "Inicia sesión con tu cuenta personal"}
            </p>
          </div>

          <form onSubmit={handleAuth} className="flex flex-col gap-4">
            <div>
              <label className="text-xs text-zinc-400 font-medium mb-1 block">
                Correo electrónico
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  placeholder="ejemplo@correo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-zinc-950/70 border border-zinc-800 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-zinc-400 font-medium mb-1 block">
                Contraseña
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-zinc-950/70 border border-zinc-800 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
                  required
                />
              </div>
            </div>

            {authError && (
              <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 p-2.5 rounded-xl text-center">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authSubmitting}
              className="w-full bg-indigo-600 hover:bg-indigo-500 active:scale-[0.99] disabled:opacity-50 text-white font-medium py-2.5 rounded-xl text-sm transition-all duration-150 shadow-lg shadow-indigo-600/20 mt-2 cursor-pointer"
            >
              {authSubmitting
                ? "Procesando..."
                : isSignUp
                ? "Registrarse"
                : "Iniciar Sesión"}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-zinc-800/80 text-center">
            <button
              onClick={() => {
                setIsSignUp(!isSignUp);
                setAuthError("");
              }}
              className="text-xs text-zinc-400 hover:text-indigo-400 transition-colors cursor-pointer"
            >
              {isSignUp
                ? "¿Ya tienes cuenta? Inicia sesión"
                : "¿No tienes cuenta? Regístrate aquí"}
            </button>
          </div>
        </div>
      </main>
    );
  }

  // Vista autenticada con navegación por pestañas y diseño mobile-first
  const activeAccounts = accountsWithBalances.filter((a) => !a.is_archived);

  return (
    <main className="min-h-screen bg-[#0B0F17] text-zinc-100 font-sans pb-28 antialiased selection:bg-indigo-500 selection:text-white">
      <div className="max-w-xl mx-auto px-4 sm:px-6 pt-4 flex flex-col gap-5">
        {/* Header Superior */}
        <Header userEmail={currentUser.email} onSignOut={handleSignOut} />

        {/* PESTAÑA 1: INICIO */}
        {activeTab === "home" && (
          <div className="flex flex-col gap-6 animate-in fade-in duration-200">
            {/* Balance General y Resumen del Período */}
            <BalanceCard
              totalAvailableBalance={totalAvailableBalance}
              periodIncome={financialStats.periodIncome}
              periodExpense={financialStats.periodExpense}
              periodBalance={financialStats.periodBalance}
              periodLabel={currentPeriodRange.label}
            />

            {/* Accesos Rápidos a Cuentas */}
            <section className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-xs font-semibold text-zinc-300 uppercase tracking-wider">
                  Mis Cuentas
                </h2>
                <button
                  onClick={() => setActiveTab("accounts")}
                  className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-0.5 cursor-pointer"
                >
                  <span>Administrar</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {activeAccounts.length === 0 ? (
                <div className="p-4 rounded-2xl bg-zinc-900/40 border border-dashed border-zinc-800 text-center flex flex-col items-center gap-2">
                  <p className="text-xs text-zinc-400">
                    Aún no has registrado ninguna cuenta bancaria o billetera.
                  </p>
                  <button
                    onClick={() => setActiveTab("accounts")}
                    className="text-xs text-indigo-400 font-medium hover:underline cursor-pointer"
                  >
                    Crear mi primera cuenta →
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {activeAccounts.slice(0, 3).map((acc) => (
                    <div
                      key={acc.id}
                      onClick={() => setActiveTab("accounts")}
                      className="p-3 rounded-2xl bg-zinc-900/50 hover:bg-zinc-900/80 border border-zinc-800/70 transition-all cursor-pointer flex flex-col justify-between"
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <div
                          className="w-6 h-6 rounded-lg flex items-center justify-center text-white shrink-0 shadow-sm"
                          style={{ backgroundColor: acc.color || "#6366f1" }}
                        >
                          {getAccountIconComponent(acc.icon, "w-3 h-3")}
                        </div>
                        <span className="text-xs font-medium text-zinc-200 truncate">
                          {acc.name}
                        </span>
                      </div>
                      <p className="text-sm font-bold font-mono text-white tracking-tight">
                        {formatCLP(acc.current_balance ?? acc.initial_balance)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Selector de Período Rápido */}
            <section className="bg-zinc-900/40 p-3 rounded-2xl border border-zinc-800/60">
              <TransactionFilters
                filter={periodFilter}
                onFilterChange={setPeriodFilter}
                totalFilteredCount={filteredTransactions.length}
              />
            </section>

            {/* Últimos Movimientos */}
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-zinc-400" />
                  <h2 className="text-sm font-semibold text-zinc-200">
                    Movimientos Recientes
                  </h2>
                </div>
                {filteredTransactions.length > 5 && (
                  <button
                    onClick={() => setActiveTab("transactions")}
                    className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-0.5 cursor-pointer"
                  >
                    <span>Ver todos ({filteredTransactions.length})</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <TransactionList
                transactions={filteredTransactions.slice(0, 5)}
                accounts={accountsWithBalances}
                onEdit={handleOpenEditTransaction}
                onDelete={handleDeleteTransaction}
                onOpenNew={handleOpenNewTransaction}
              />
            </section>
          </div>
        )}

        {/* PESTAÑA 2: MOVIMIENTOS COMPLETOS */}
        {activeTab === "transactions" && (
          <div className="flex flex-col gap-5 animate-in fade-in duration-200">
            <div className="flex items-center justify-between px-1">
              <div>
                <h2 className="text-lg font-bold text-white tracking-tight">
                  Historial de Movimientos
                </h2>
                <p className="text-xs text-zinc-400">
                  Consulta, filtra, edita o elimina tus operaciones
                </p>
              </div>

              <button
                onClick={handleOpenNewTransaction}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs transition-all shadow-md shadow-indigo-600/20 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Nuevo</span>
              </button>
            </div>

            <section className="bg-zinc-900/40 p-3 rounded-2xl border border-zinc-800/60">
              <TransactionFilters
                filter={periodFilter}
                onFilterChange={setPeriodFilter}
                totalFilteredCount={filteredTransactions.length}
              />
            </section>

            <TransactionList
              transactions={filteredTransactions}
              accounts={accountsWithBalances}
              onEdit={handleOpenEditTransaction}
              onDelete={handleDeleteTransaction}
              onOpenNew={handleOpenNewTransaction}
            />
          </div>
        )}

        {/* PESTAÑA 3: ESTADÍSTICAS */}
        {activeTab === "stats" && (
          <div className="flex flex-col gap-5 animate-in fade-in duration-200">
            <div className="px-1">
              <h2 className="text-lg font-bold text-white tracking-tight">
                Estadísticas Financieras
              </h2>
              <p className="text-xs text-zinc-400">
                Análisis de gastos, evolución y categorías por período
              </p>
            </div>

            <StatsOverview
              stats={financialStats}
              categoriesBreakdown={categoriesBreakdown}
              dailyTimeline={dailyTimeline}
              periodFilter={periodFilter}
              onFilterChange={setPeriodFilter}
            />
          </div>
        )}

        {/* PESTAÑA 4: CUENTAS */}
        {activeTab === "accounts" && (
          <div className="flex flex-col gap-5 animate-in fade-in duration-200">
            <div className="px-1">
              <h2 className="text-lg font-bold text-white tracking-tight">
                Mis Cuentas y Medios de Pago
              </h2>
              <p className="text-xs text-zinc-400">
                Administra tus cuentas bancarias, billeteras digitales y efectivo
              </p>
            </div>

            <AccountsView
              accounts={accountsWithBalances}
              onSaveAccount={handleSaveAccount}
            />
          </div>
        )}
      </div>

      {/* Modal Universal para Registrar / Editar Operación */}
      <TransactionModal
        isOpen={isTxModalOpen}
        onClose={() => {
          setIsTxModalOpen(false);
          setTxToEdit(null);
        }}
        categories={categories}
        accounts={accountsWithBalances}
        onSave={handleSaveTransaction}
        transactionToEdit={txToEdit}
      />

      {/* Barra de Navegación Inferior Fija */}
      <BottomNavBar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onOpenNewTransaction={handleOpenNewTransaction}
      />
    </main>
  );
}
