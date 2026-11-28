"use client";

import { useState } from "react";
import { Account, AccountType } from "@/types";
import { formatCLP, ACCOUNT_TYPE_LABELS } from "@/lib/formatters";
import { getTotalAvailableBalance } from "@/lib/financialCalculations";
import { getAccountIconComponent } from "@/components/ui/AccountSelector";
import { AccountModal } from "./AccountModal";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  Plus,
  Edit2,
  Archive,
  ArchiveRestore,
  Wallet,
  ChevronRight,
} from "lucide-react";

interface AccountsViewProps {
  accounts: Account[];
  onSaveAccount: (accountData: {
    id?: string;
    name: string;
    bank_name: string;
    type: AccountType;
    initial_balance: number;
    color: string;
    icon: string;
    is_archived?: boolean;
  }) => Promise<void>;
}

export function AccountsView({ accounts, onSaveAccount }: AccountsViewProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [accountToEdit, setAccountToEdit] = useState<Account | null>(null);
  const [showArchived, setShowArchived] = useState(false);

  const activeAccounts = accounts.filter((acc) => !acc.is_archived);
  const archivedAccounts = accounts.filter((acc) => acc.is_archived);

  const totalBalance = getTotalAvailableBalance(accounts);

  function handleOpenCreate() {
    setAccountToEdit(null);
    setIsModalOpen(true);
  }

  function handleOpenEdit(account: Account) {
    setAccountToEdit(account);
    setIsModalOpen(true);
  }

  async function handleToggleArchive(account: Account) {
    await onSaveAccount({
      ...account,
      is_archived: !account.is_archived,
    });
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Tarjeta de Patrimonio Total */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950/40 via-zinc-900 to-zinc-950 p-6 border border-zinc-800/80 shadow-xl">
        <div className="absolute top-0 right-0 -mr-10 -mt-10 w-40 h-40 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center justify-between text-zinc-400 text-xs uppercase font-semibold tracking-wider mb-2">
          <span>Balance Total en Cuentas</span>
          <Wallet className="w-4 h-4 text-indigo-400" />
        </div>

        <div className="text-3xl sm:text-4xl font-black tracking-tight text-white mb-4">
          {formatCLP(totalBalance)}
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-zinc-800/60 text-xs text-zinc-400">
          <span>{activeAccounts.length} cuentas activas</span>
          <button
            onClick={handleOpenCreate}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs transition-all shadow-md shadow-indigo-600/20 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Nueva Cuenta</span>
          </button>
        </div>
      </section>

      {/* Lista de Cuentas Activas */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-sm font-semibold text-zinc-200">
            Mis Cuentas y Billeteras
          </h2>
          <span className="text-xs text-zinc-500">
            {activeAccounts.length} disponibles
          </span>
        </div>

        {activeAccounts.length === 0 ? (
          <EmptyState
            icon={<Wallet className="w-6 h-6 text-indigo-400" />}
            title="No tienes cuentas activas"
            description="Registra tus cuentas bancarias, billeteras electrónicas o efectivo para administrar tus saldos."
            action={
              <button
                onClick={handleOpenCreate}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-xl transition-all shadow-md shadow-indigo-600/20 cursor-pointer"
              >
                Añadir Primera Cuenta
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {activeAccounts.map((acc) => {
              const currentBal = acc.current_balance ?? acc.initial_balance ?? 0;
              return (
                <div
                  key={acc.id}
                  className="group relative overflow-hidden rounded-2xl bg-zinc-900/60 border border-zinc-800/80 hover:border-zinc-700/90 p-4 transition-all duration-200 flex flex-col justify-between"
                >
                  {/* Barra de color de la cuenta */}
                  <div
                    className="absolute top-0 left-0 right-0 h-1"
                    style={{ backgroundColor: acc.color || "#6366f1" }}
                  />

                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-white shadow-md"
                          style={{ backgroundColor: acc.color || "#6366f1" }}
                        >
                          {getAccountIconComponent(acc.icon, "w-4 h-4")}
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold text-zinc-100 truncate group-hover:text-white">
                            {acc.name}
                          </h3>
                          <p className="text-[11px] text-zinc-400 truncate">
                            {acc.bank_name}
                          </p>
                        </div>
                      </div>

                      <span className="text-[10px] font-medium bg-zinc-800/80 text-zinc-300 px-2 py-0.5 rounded-md border border-zinc-700/50 shrink-0">
                        {ACCOUNT_TYPE_LABELS[acc.type] || acc.type}
                      </span>
                    </div>

                    <div className="mt-2">
                      <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-semibold">
                        Saldo actual
                      </p>
                      <p className="text-xl font-bold font-mono tracking-tight text-white">
                        {formatCLP(currentBal)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 mt-3 border-t border-zinc-800/50">
                    <span className="text-[10px] text-zinc-500 font-mono">
                      Inicial: {formatCLP(acc.initial_balance)}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleToggleArchive(acc)}
                        className="p-1.5 text-zinc-500 hover:text-amber-400 hover:bg-amber-500/10 rounded-lg transition-colors cursor-pointer"
                        title="Archivar cuenta"
                      >
                        <Archive className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleOpenEdit(acc)}
                        className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-zinc-300 hover:text-white bg-zinc-800/60 hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
                      >
                        <Edit2 className="w-3 h-3" />
                        <span>Editar</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Cuentas Archivadas */}
      {archivedAccounts.length > 0 && (
        <section className="pt-2">
          <button
            onClick={() => setShowArchived(!showArchived)}
            className="flex items-center justify-between w-full p-3 rounded-2xl bg-zinc-950/50 border border-zinc-800/60 text-xs text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
          >
            <span>Cuentas Archivadas ({archivedAccounts.length})</span>
            <ChevronRight
              className={`w-4 h-4 transition-transform ${
                showArchived ? "rotate-90 text-zinc-200" : ""
              }`}
            />
          </button>

          {showArchived && (
            <div className="flex flex-col gap-2 mt-2">
              {archivedAccounts.map((acc) => (
                <div
                  key={acc.id}
                  className="flex items-center justify-between p-3 rounded-2xl bg-zinc-900/40 border border-zinc-800/40 opacity-70"
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-white"
                      style={{ backgroundColor: acc.color || "#64748b" }}
                    >
                      {getAccountIconComponent(acc.icon, "w-3.5 h-3.5")}
                    </div>
                    <div>
                      <p className="text-xs font-medium text-zinc-200 line-through">
                        {acc.name}
                      </p>
                      <p className="text-[10px] text-zinc-500">
                        {acc.bank_name} • Saldo: {formatCLP(acc.current_balance ?? acc.initial_balance)}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleToggleArchive(acc)}
                    className="flex items-center gap-1 px-2.5 py-1 text-xs text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-lg hover:bg-amber-500/20 transition-colors cursor-pointer"
                  >
                    <ArchiveRestore className="w-3.5 h-3.5" />
                    <span>Reactivar</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Modal para Crear / Editar */}
      <AccountModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setAccountToEdit(null);
        }}
        onSave={onSaveAccount}
        accountToEdit={accountToEdit}
      />
    </div>
  );
}
