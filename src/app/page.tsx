"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";
import {
  ArrowDownRight,
  ArrowUpRight,
  Wallet,
  PlusCircle,
  Trash2,
  TrendingUp,
  TrendingDown,
  CreditCard,
  Receipt,
  Tag,
  LogOut,
  User,
  Lock,
  Mail,
} from "lucide-react";
import type { User as SupabaseUser } from "@supabase/supabase-js";

interface Category {
  id: string;
  name: string;
  type: "income" | "expense";
}

interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: "income" | "expense";
  created_at: string;
  category_id: string | null;
  categories?: {
    name: string;
  } | null;
}

export default function Home() {
  const [currentUser, setCurrentUser] = useState<SupabaseUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Estados de Auth
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  // Estados de la App
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<"expense" | "income">("expense");
  const [categoryId, setCategoryId] = useState<string>("");
  const [loading, setLoading] = useState(false);

  // Escuchar sesión activa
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

  // Cargar datos cuando el usuario esté autenticado
  useEffect(() => {
    if (currentUser) {
      fetchCategories();
      fetchTransactions();
    }
  }, [currentUser]);

  useEffect(() => {
    const availableCategories = categories.filter((c) => c.type === type);
    if (availableCategories.length > 0) {
      setCategoryId(availableCategories[0].id);
    } else {
      setCategoryId("");
    }
  }, [type, categories]);

  async function fetchCategories() {
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .order("name", { ascending: true });

    if (!error && data) setCategories(data);
  }

  async function fetchTransactions() {
    const { data, error } = await supabase
      .from("transactions")
      .select("*, categories(name)")
      .order("created_at", { ascending: false });

    if (!error && data) {
      setTransactions(data as unknown as Transaction[]);
    }
  }

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    setLoading(true);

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
    setLoading(false);
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    setTransactions([]);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!description || !amount || !currentUser) return;

    setLoading(true);
    const { error } = await supabase.from("transactions").insert([
      {
        description,
        amount: parseFloat(amount),
        type,
        category_id: categoryId || null,
        user_id: currentUser.id,
      },
    ]);

    if (!error) {
      setDescription("");
      setAmount("");
      fetchTransactions();
    }
    setLoading(false);
  }

  async function handleDelete(id: string) {
    const { error } = await supabase.from("transactions").delete().eq("id", id);
    if (!error) fetchTransactions();
  }

  if (authLoading) {
    return (
      <main className="min-h-screen bg-[#0B0F17] flex items-center justify-center text-zinc-400 font-sans">
        <p className="animate-pulse text-sm">Cargando billetera...</p>
      </main>
    );
  }

  // Vista de Login / Registro si no hay sesión
  if (!currentUser) {
    return (
      <main className="min-h-screen bg-[#0B0F17] text-zinc-100 font-sans flex items-center justify-center p-4 antialiased selection:bg-indigo-500 selection:text-white">
        <div className="w-full max-w-md bg-zinc-900/70 border border-zinc-800/80 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl">
          <div className="flex flex-col items-center gap-2 mb-6">
            <div className="p-3 bg-gradient-to-tr from-indigo-600 to-violet-500 rounded-2xl shadow-lg shadow-indigo-500/20">
              <Wallet className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold text-white tracking-tight">
              Finance Tracker
            </h1>
            <p className="text-xs text-zinc-400 text-center">
              {isSignUp
                ? "Crea tu cuenta para gestionar tus gastos"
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
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-500 active:scale-[0.99] disabled:opacity-50 text-white font-medium py-2.5 rounded-xl text-sm transition-all duration-150 shadow-lg shadow-indigo-600/20 mt-2 cursor-pointer"
            >
              {loading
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
              className="text-xs text-zinc-400 hover:text-indigo-400 transition-colors"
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

  // Vista principal con usuario logueado
  const incomeTotal = transactions
    .filter((t) => t.type === "income")
    .reduce((acc, t) => acc + Number(t.amount), 0);

  const expenseTotal = transactions
    .filter((t) => t.type === "expense")
    .reduce((acc, t) => acc + Number(t.amount), 0);

  const balance = incomeTotal - expenseTotal;
  const filteredCategories = categories.filter((c) => c.type === type);

  return (
    <main className="min-h-screen bg-[#0B0F17] text-zinc-100 font-sans pb-12 antialiased selection:bg-indigo-500 selection:text-white">
      <div className="max-w-xl mx-auto px-4 sm:px-6 pt-6 flex flex-col gap-6">
        {/* Header Superior con Perfil y Logout */}
        <header className="flex justify-between items-center py-2">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 bg-gradient-to-tr from-indigo-600 to-violet-500 rounded-2xl shadow-lg shadow-indigo-500/20 ring-1 ring-white/10">
              <Wallet className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-semibold tracking-tight text-white">
                Mi Billetera
              </h1>
              <p className="text-xs text-zinc-400 truncate max-w-[180px] sm:max-w-xs">
                {currentUser.email}
              </p>
            </div>
          </div>

          <button
            onClick={handleSignOut}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-rose-400 hover:border-rose-500/30 text-xs font-medium transition-all"
            title="Cerrar sesión"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Salir</span>
          </button>
        </header>

        {/* Tarjeta de Balance */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-zinc-900 via-zinc-900/90 to-zinc-950 p-6 border border-zinc-800/80 shadow-2xl">
          <div className="absolute top-0 right-0 -mr-8 -mt-8 w-36 h-36 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="flex items-center justify-between text-zinc-400 text-xs uppercase font-semibold tracking-wider mb-2">
            <span>Balance Disponible</span>
            <CreditCard className="w-4 h-4 text-zinc-500" />
          </div>

          <div className="text-3xl sm:text-4xl font-black tracking-tight text-white mb-6">
            ${balance.toLocaleString("es-CL")}
          </div>

          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-zinc-800/60">
            <div className="flex items-center gap-3 p-3 rounded-2xl bg-zinc-950/40 border border-zinc-800/40">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
                <TrendingUp className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[11px] text-zinc-400 font-medium">
                  Ingresos
                </p>
                <p className="text-sm font-bold text-zinc-100">
                  +${incomeTotal.toLocaleString("es-CL")}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-2xl bg-zinc-950/40 border border-zinc-800/40">
              <div className="p-2 rounded-xl bg-rose-500/10 text-rose-400">
                <TrendingDown className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[11px] text-zinc-400 font-medium">Gastos</p>
                <p className="text-sm font-bold text-zinc-100">
                  -${expenseTotal.toLocaleString("es-CL")}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Formulario de Registro */}
        <section className="rounded-3xl bg-zinc-900/60 p-5 sm:p-6 border border-zinc-800/80 backdrop-blur-xl">
          <div className="flex items-center gap-2 mb-4">
            <PlusCircle className="w-4 h-4 text-indigo-400" />
            <h2 className="text-sm font-semibold text-zinc-200">
              Registrar Operación
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="grid grid-cols-2 p-1 bg-zinc-950/70 border border-zinc-800/70 rounded-2xl">
              <button
                type="button"
                onClick={() => setType("expense")}
                className={`py-2 text-xs font-semibold rounded-xl transition-all duration-200 flex items-center justify-center gap-1.5 ${
                  type === "expense"
                    ? "bg-rose-500/20 text-rose-300 border border-rose-500/30 shadow-sm"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <ArrowDownRight className="w-3.5 h-3.5 text-rose-400" />
                Gasto
              </button>
              <button
                type="button"
                onClick={() => setType("income")}
                className={`py-2 text-xs font-semibold rounded-xl transition-all duration-200 flex items-center justify-center gap-1.5 ${
                  type === "income"
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shadow-sm"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <ArrowUpRight className="w-3.5 h-3.5 text-emerald-400" />
                Ingreso
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <div>
                <label className="text-[11px] text-zinc-400 font-medium ml-1 mb-1 block">
                  Concepto o detalle
                </label>
                <input
                  type="text"
                  placeholder="Ej. Combustible, Supermercado..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-zinc-950/60 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-zinc-400 font-medium ml-1 mb-1 block">
                    Monto
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 font-medium text-sm">
                      $
                    </span>
                    <input
                      type="number"
                      step="any"
                      placeholder="0"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-full bg-zinc-950/60 border border-zinc-800 rounded-xl pl-8 pr-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all font-mono"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] text-zinc-400 font-medium ml-1 mb-1 block">
                    Categoría
                  </label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full bg-zinc-950/60 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all cursor-pointer"
                  >
                    {filteredCategories.map((cat) => (
                      <option
                        key={cat.id}
                        value={cat.id}
                        className="bg-zinc-900 text-zinc-100"
                      >
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-500 active:scale-[0.99] disabled:opacity-50 text-white font-medium py-3 rounded-xl text-sm transition-all duration-150 shadow-lg shadow-indigo-600/20 mt-1 cursor-pointer"
            >
              {loading ? "Guardando..." : "Añadir Movimiento"}
            </button>
          </form>
        </section>

        {/* Historial */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <Receipt className="w-4 h-4 text-zinc-400" />
              <h2 className="text-sm font-semibold text-zinc-200">
                Mis Movimientos
              </h2>
            </div>
            <span className="text-xs text-zinc-500">
              {transactions.length} registros
            </span>
          </div>

          {transactions.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-800/80 p-8 text-center text-zinc-500 text-xs">
              Aún no tienes transacciones registradas en tu cuenta.
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {transactions.map((tx) => {
                const isIncome = tx.type === "income";
                return (
                  <div
                    key={tx.id}
                    className="group flex items-center justify-between p-3.5 rounded-2xl bg-zinc-900/40 hover:bg-zinc-900/80 border border-zinc-800/60 hover:border-zinc-700/80 transition-all duration-150"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`p-2.5 rounded-xl border ${
                          isIncome
                            ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                            : "bg-rose-500/10 border-rose-500/20 text-rose-400"
                        }`}
                      >
                        {isIncome ? (
                          <ArrowUpRight className="w-4 h-4" />
                        ) : (
                          <ArrowDownRight className="w-4 h-4" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-sm text-zinc-200 group-hover:text-white transition-colors">
                            {tx.description}
                          </p>
                          {tx.categories?.name && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-medium bg-zinc-800 text-zinc-300 px-2 py-0.5 rounded-md border border-zinc-700/50">
                              <Tag className="w-2.5 h-2.5 text-zinc-400" />
                              {tx.categories.name}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-zinc-500 font-mono">
                          {new Date(tx.created_at).toLocaleDateString("es-CL", {
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className={`font-semibold text-sm font-mono tracking-tight ${
                          isIncome ? "text-emerald-400" : "text-zinc-200"
                        }`}
                      >
                        {isIncome ? "+" : "-"}$
                        {Number(tx.amount).toLocaleString("es-CL")}
                      </span>
                      <button
                        onClick={() => handleDelete(tx.id)}
                        className="opacity-0 group-hover:opacity-100 hover:text-rose-400 text-zinc-600 transition-all p-1.5 rounded-lg hover:bg-rose-500/10"
                        title="Eliminar registro"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
