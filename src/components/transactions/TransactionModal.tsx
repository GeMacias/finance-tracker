"use client";

import { useState } from "react";
import { Transaction, TransactionType, Category, Account } from "@/types";
import { Modal } from "@/components/ui/Modal";
import { AccountSelector } from "@/components/ui/AccountSelector";
import { CategorySelector } from "@/components/ui/CategorySelector";
import { getISODateInChile } from "@/lib/formatters";
import {
  ArrowDownRight,
  ArrowUpRight,
  ArrowLeftRight,
  AlertTriangle,
} from "lucide-react";

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
  accounts: Account[];
  onSave: (data: {
    id?: string;
    description: string;
    amount: number;
    type: TransactionType;
    category_id: string | null;
    account_id: string | null;
    to_account_id: string | null;
    created_at: string;
  }) => Promise<void>;
  transactionToEdit?: Transaction | null;
}

export function TransactionModal({
  isOpen,
  onClose,
  categories,
  accounts,
  onSave,
  transactionToEdit,
}: TransactionModalProps) {
  if (!isOpen) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={transactionToEdit ? "Editar Operación" : "Registrar Operación"}
      subtitle={
        transactionToEdit
          ? "Actualiza los detalles del movimiento"
          : "Añade un ingreso, gasto o transferencia entre cuentas"
      }
    >
      <TransactionForm
        key={transactionToEdit ? transactionToEdit.id : "new"}
        onClose={onClose}
        categories={categories}
        accounts={accounts}
        onSave={onSave}
        transactionToEdit={transactionToEdit}
      />
    </Modal>
  );
}

function TransactionForm({
  onClose,
  categories,
  accounts,
  onSave,
  transactionToEdit,
}: {
  onClose: () => void;
  categories: Category[];
  accounts: Account[];
  onSave: TransactionModalProps["onSave"];
  transactionToEdit?: Transaction | null;
}) {
  const activeAccounts = accounts.filter((a) => !a.is_archived);
  const initialType: TransactionType = transactionToEdit?.type ?? "expense";

  const [type, setType] = useState<TransactionType>(initialType);
  const [description, setDescription] = useState(
    transactionToEdit?.description ?? ""
  );
  const [amount, setAmount] = useState(
    transactionToEdit?.amount ? String(transactionToEdit.amount) : ""
  );

  const initialCatId = () => {
    if (transactionToEdit?.category_id) return transactionToEdit.category_id;
    const available = categories.filter((c) => c.type === initialType);
    return available.length > 0 ? available[0].id : "";
  };

  const [categoryId, setCategoryId] = useState(initialCatId());
  const [accountId, setAccountId] = useState(
    transactionToEdit?.account_id ?? (activeAccounts.length > 0 ? activeAccounts[0].id : "")
  );
  const [toAccountId, setToAccountId] = useState(
    transactionToEdit?.to_account_id ?? (activeAccounts.length > 1 ? activeAccounts[1].id : "")
  );
  const [date, setDate] = useState(
    transactionToEdit?.created_at ? transactionToEdit.created_at.slice(0, 10) : getISODateInChile()
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleTypeChange(newType: TransactionType) {
    setType(newType);
    if (newType !== "transfer") {
      const available = categories.filter((c) => c.type === newType);
      if (available.length > 0) {
        setCategoryId(available[0].id);
      } else {
        setCategoryId("");
      }
    }
  }

  const originAccount = accounts.find((a) => a.id === accountId);
  const numericAmount = parseFloat(amount) || 0;
  const isTransfer = type === "transfer";

  // Alerta si el monto supera el saldo disponible de la cuenta de origen
  const originBalance = originAccount?.current_balance ?? originAccount?.initial_balance ?? 0;
  const hasInsufficientFunds =
    (type === "expense" || type === "transfer") &&
    numericAmount > 0 &&
    originBalance < numericAmount;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!description.trim() && !isTransfer) {
      setError("Ingresa un concepto o detalle para la operación");
      return;
    }
    if (!amount || numericAmount <= 0) {
      setError("Ingresa un monto válido mayor a 0");
      return;
    }
    if (!accountId) {
      setError("Debes seleccionar una cuenta");
      return;
    }
    if (isTransfer) {
      if (!toAccountId) {
        setError("Debes seleccionar la cuenta de destino para la transferencia");
        return;
      }
      if (accountId === toAccountId) {
        setError("La cuenta de origen y destino no pueden ser la misma");
        return;
      }
    }

    setLoading(true);
    setError("");

    try {
      // Si no hay descripción en transferencia, asignamos una por defecto
      const finalDescription = isTransfer
        ? description.trim() ||
          `Transferencia a ${accounts.find((a) => a.id === toAccountId)?.name || "cuenta"}`
        : description.trim();

      // Construir timestamp con la fecha seleccionada
      const timestamp = new Date(`${date}T12:00:00.000-03:00`).toISOString();

      await onSave({
        id: transactionToEdit?.id,
        description: finalDescription,
        amount: Math.round(numericAmount),
        type,
        category_id: isTransfer ? null : categoryId || null,
        account_id: accountId,
        to_account_id: isTransfer ? toAccountId : null,
        created_at: timestamp,
      });

      onClose();
    } catch (err: unknown) {
      console.error("Error al registrar transacción:", err);
      const postgrestErr = err as { code?: string; message?: string; details?: string };
      let message =
        postgrestErr?.message ||
        (err instanceof Error ? err.message : "Error al registrar la operación");

      if (
        postgrestErr?.code === "PGRST205" ||
        message.includes("schema cache")
      ) {
        message =
          "Faltan tablas o columnas en Supabase. Debes ejecutar el script 'supabase_migration.sql' en el SQL Editor de Supabase.";
      }

      setError(message);
    } finally {
      setLoading(false);
    }
  }

  const filteredCategories = categories.filter((c) => c.type === type);

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {/* Selector de tipo (3 Tabs) */}
        <div className="grid grid-cols-3 p-1 bg-zinc-950/70 border border-zinc-800/80 rounded-2xl">
          <button
            type="button"
            onClick={() => handleTypeChange("expense")}
            className={`py-2 text-xs font-semibold rounded-xl transition-all duration-200 flex items-center justify-center gap-1 cursor-pointer ${
              type === "expense"
                ? "bg-rose-500/20 text-rose-300 border border-rose-500/30 shadow-sm"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <ArrowDownRight className="w-3.5 h-3.5 text-rose-400" />
            <span>Gasto</span>
          </button>
          <button
            type="button"
            onClick={() => handleTypeChange("income")}
            className={`py-2 text-xs font-semibold rounded-xl transition-all duration-200 flex items-center justify-center gap-1 cursor-pointer ${
              type === "income"
                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shadow-sm"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <ArrowUpRight className="w-3.5 h-3.5 text-emerald-400" />
            <span>Ingreso</span>
          </button>
          <button
            type="button"
            onClick={() => handleTypeChange("transfer")}
            className={`py-2 text-xs font-semibold rounded-xl transition-all duration-200 flex items-center justify-center gap-1 cursor-pointer ${
              type === "transfer"
                ? "bg-sky-500/20 text-sky-300 border border-sky-500/30 shadow-sm"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <ArrowLeftRight className="w-3.5 h-3.5 text-sky-400" />
            <span>Transferir</span>
          </button>
        </div>

        {/* Monto */}
        <div>
          <label className="text-[11px] text-zinc-400 font-medium ml-1 mb-1 block">
            Monto (CLP)
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 font-medium text-base">
              $
            </span>
            <input
              type="number"
              step="1"
              placeholder="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full bg-zinc-950/70 border border-zinc-800 rounded-xl pl-8 pr-3.5 py-3 text-lg font-bold font-mono text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
              required
              autoFocus
            />
          </div>
        </div>

        {/* Cuentas según el tipo */}
        {isTransfer ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <AccountSelector
              accounts={activeAccounts}
              selectedAccountId={accountId}
              onSelect={setAccountId}
              label="Cuenta de Origen (Resta)"
              placeholder="Seleccionar origen"
            />
            <AccountSelector
              accounts={activeAccounts}
              selectedAccountId={toAccountId}
              onSelect={setToAccountId}
              label="Cuenta de Destino (Suma)"
              placeholder="Seleccionar destino"
              excludeAccountId={accountId}
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <AccountSelector
              accounts={activeAccounts}
              selectedAccountId={accountId}
              onSelect={setAccountId}
              label="Cuenta Asociada"
              placeholder="Seleccionar cuenta"
            />
            <CategorySelector
              categories={filteredCategories}
              selectedCategoryId={categoryId}
              onSelect={setCategoryId}
              label="Categoría"
            />
          </div>
        )}

        {/* Concepto o Detalle */}
        <div>
          <label className="text-[11px] text-zinc-400 font-medium ml-1 mb-1 block">
            {isTransfer ? "Descripción (Opcional)" : "Concepto o detalle"}
          </label>
          <input
            type="text"
            placeholder={
              isTransfer
                ? "Ej. Traspaso a ahorro, Fondos fin de mes..."
                : "Ej. Supermercado, Combustible, Sueldo..."
            }
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full bg-zinc-950/70 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
            required={!isTransfer}
          />
        </div>

        {/* Selector de Fecha */}
        <div>
          <label className="text-[11px] text-zinc-400 font-medium ml-1 mb-1 block">
            Fecha de la operación
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full bg-zinc-950/70 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/50 cursor-pointer"
            required
          />
        </div>

        {/* Advertencia de saldo insuficiente */}
        {hasInsufficientFunds && (
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>
              Aviso: El monto supera el saldo disponible actual de la cuenta seleccionada.
            </span>
          </div>
        )}

        {error && (
          <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 p-2.5 rounded-xl text-center">
            {error}
          </p>
        )}

        {/* Botones de acción */}
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-medium py-3 rounded-xl text-xs transition-colors cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={loading}
            className={`flex-1 font-medium py-3 rounded-xl text-xs transition-all shadow-lg cursor-pointer disabled:opacity-50 text-white ${
              type === "expense"
                ? "bg-rose-600 hover:bg-rose-500 shadow-rose-600/20"
                : type === "income"
                ? "bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/20"
                : "bg-sky-600 hover:bg-sky-500 shadow-sky-600/20"
            }`}
          >
            {loading
              ? "Guardando..."
              : transactionToEdit
              ? "Guardar Cambios"
              : isTransfer
              ? "Realizar Transferencia"
              : type === "expense"
              ? "Registrar Gasto"
              : "Registrar Ingreso"}
          </button>
        </div>
      </form>
  );
}
