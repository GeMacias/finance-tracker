"use client";

import { Transaction, Account } from "@/types";
import { formatCLP, formatDateTimeCL } from "@/lib/formatters";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  ArrowDownRight,
  ArrowUpRight,
  ArrowLeftRight,
  Tag,
  Trash2,
  Edit2,
  Receipt,
} from "lucide-react";

interface TransactionListProps {
  transactions: Transaction[];
  accounts: Account[];
  onEdit: (tx: Transaction) => void;
  onDelete: (id: string) => Promise<void>;
  onOpenNew?: () => void;
}

export function TransactionList({
  transactions,
  accounts,
  onEdit,
  onDelete,
  onOpenNew,
}: TransactionListProps) {
  const accountMap = new Map<string, Account>();
  for (const acc of accounts) {
    accountMap.set(acc.id, acc);
  }

  if (transactions.length === 0) {
    return (
      <EmptyState
        icon={<Receipt className="w-6 h-6 text-zinc-500" />}
        title="Sin movimientos en este período"
        description="No se encontraron transacciones registradas para el filtro temporal seleccionado."
        action={
          onOpenNew && (
            <button
              onClick={onOpenNew}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-xl transition-all shadow-md shadow-indigo-600/20 cursor-pointer"
            >
              Registrar Movimiento
            </button>
          )
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-2.5">
      {transactions.map((tx) => {
        const isIncome = tx.type === "income";
        const isTransfer = tx.type === "transfer";
        const originAccount = tx.account_id ? accountMap.get(tx.account_id) : null;
        const destAccount = tx.to_account_id ? accountMap.get(tx.to_account_id) : null;

        return (
          <div
            key={tx.id}
            className="group relative flex items-center justify-between p-3.5 rounded-2xl bg-zinc-900/50 hover:bg-zinc-900/90 border border-zinc-800/60 hover:border-zinc-700/80 transition-all duration-150"
          >
            {/* Contenido Izquierdo */}
            <div className="flex items-center gap-3 min-w-0 pr-2">
              <div
                className={`p-2.5 rounded-xl border shrink-0 ${
                  isIncome
                    ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                    : isTransfer
                    ? "bg-sky-500/10 border-sky-500/20 text-sky-400"
                    : "bg-rose-500/10 border-rose-500/20 text-rose-400"
                }`}
              >
                {isIncome ? (
                  <ArrowUpRight className="w-4 h-4" />
                ) : isTransfer ? (
                  <ArrowLeftRight className="w-4 h-4" />
                ) : (
                  <ArrowDownRight className="w-4 h-4" />
                )}
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-medium text-sm text-zinc-100 group-hover:text-white transition-colors truncate">
                    {tx.description}
                  </p>

                  {/* Etiqueta de Categoría */}
                  {tx.categories?.name && !isTransfer && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-medium bg-zinc-800/90 text-zinc-300 px-2 py-0.5 rounded-md border border-zinc-700/50 shrink-0">
                      <Tag className="w-2.5 h-2.5 text-zinc-400" />
                      {tx.categories.name}
                    </span>
                  )}
                </div>

                {/* Subtítulo: Cuenta y Fecha */}
                <div className="flex items-center gap-2 mt-0.5 text-[11px] text-zinc-500 flex-wrap">
                  {/* Cuenta o Transferencia */}
                  {isTransfer ? (
                    <span className="text-sky-300 font-medium">
                      {originAccount?.name || "Cuenta"} → {destAccount?.name || "Destino"}
                    </span>
                  ) : originAccount ? (
                    <span className="inline-flex items-center gap-1 text-zinc-400">
                      <span
                        className="w-1.5 h-1.5 rounded-full"
                        style={{ backgroundColor: originAccount.color || "#6366f1" }}
                      />
                      {originAccount.name}
                    </span>
                  ) : null}

                  <span>•</span>

                  <span className="font-mono">
                    {formatDateTimeCL(tx.created_at)}
                  </span>
                </div>
              </div>
            </div>

            {/* Contenido Derecho: Monto y Acciones */}
            <div className="flex items-center gap-2 shrink-0">
              <span
                className={`font-semibold text-sm font-mono tracking-tight ${
                  isIncome
                    ? "text-emerald-400"
                    : isTransfer
                    ? "text-sky-400"
                    : "text-zinc-100"
                }`}
              >
                {isIncome ? "+" : isTransfer ? "⇄ " : "-"}
                {formatCLP(tx.amount)}
              </span>

              {/* Botones de Editar y Eliminar */}
              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => onEdit(tx)}
                  className="opacity-80 sm:opacity-0 group-hover:opacity-100 hover:text-indigo-400 text-zinc-500 transition-all p-1.5 rounded-lg hover:bg-zinc-800 cursor-pointer"
                  title="Editar movimiento"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(tx.id)}
                  className="opacity-80 sm:opacity-0 group-hover:opacity-100 hover:text-rose-400 text-zinc-500 transition-all p-1.5 rounded-lg hover:bg-rose-500/10 cursor-pointer"
                  title="Eliminar movimiento"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
