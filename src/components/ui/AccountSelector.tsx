"use client";

import { useState } from "react";
import { Account } from "@/types";
import { formatCLP, ACCOUNT_TYPE_LABELS } from "@/lib/formatters";
import {
  Wallet,
  Building2,
  CreditCard,
  Banknote,
  Smartphone,
  ChevronDown,
  Check,
} from "lucide-react";

interface AccountSelectorProps {
  accounts: Account[];
  selectedAccountId: string;
  onSelect: (id: string) => void;
  label?: string;
  placeholder?: string;
  excludeAccountId?: string; // Para excluir cuenta origen en destino de transferencia
}

export function getAccountIconComponent(iconName?: string, className = "w-4 h-4") {
  switch (iconName) {
    case "building":
      return <Building2 className={className} />;
    case "credit-card":
      return <CreditCard className={className} />;
    case "banknote":
      return <Banknote className={className} />;
    case "smartphone":
      return <Smartphone className={className} />;
    case "wallet":
    default:
      return <Wallet className={className} />;
  }
}

export function AccountSelector({
  accounts,
  selectedAccountId,
  onSelect,
  label,
  placeholder = "Seleccionar cuenta",
  excludeAccountId,
}: AccountSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);

  const availableAccounts = accounts.filter(
    (acc) => !acc.is_archived && acc.id !== excludeAccountId
  );

  const selectedAccount = accounts.find((acc) => acc.id === selectedAccountId);

  return (
    <div className="relative">
      {label && (
        <label className="text-[11px] text-zinc-400 font-medium ml-1 mb-1 block">
          {label}
        </label>
      )}

      {/* Botón Trigger personalizado */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between bg-zinc-950/70 border border-zinc-800 hover:border-zinc-700 rounded-xl px-3.5 py-2.5 text-left text-sm text-zinc-100 transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
      >
        {selectedAccount ? (
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-white"
              style={{ backgroundColor: selectedAccount.color || "#6366f1" }}
            >
              {getAccountIconComponent(selectedAccount.icon, "w-4 h-4")}
            </div>
            <div className="truncate">
              <span className="font-medium text-zinc-100 text-sm">
                {selectedAccount.name}
              </span>
              <span className="text-[11px] text-zinc-400 ml-1.5 font-mono">
                ({formatCLP(selectedAccount.current_balance ?? selectedAccount.initial_balance)})
              </span>
            </div>
          </div>
        ) : (
          <span className="text-zinc-500 text-sm">{placeholder}</span>
        )}
        <ChevronDown
          className={`w-4 h-4 text-zinc-500 shrink-0 transition-transform ${
            isOpen ? "rotate-180 text-zinc-300" : ""
          }`}
        />
      </button>

      {/* Dropdown Options */}
      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute left-0 right-0 top-full mt-2 bg-zinc-900 border border-zinc-800 rounded-2xl p-1.5 shadow-2xl z-50 max-h-56 overflow-y-auto overscroll-contain animate-in fade-in duration-150">
            {availableAccounts.length === 0 ? (
              <div className="p-3 text-center text-xs text-zinc-500">
                No hay cuentas disponibles
              </div>
            ) : (
              availableAccounts.map((acc) => {
                const isSelected = acc.id === selectedAccountId;
                return (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => {
                      onSelect(acc.id);
                      setIsOpen(false);
                    }}
                    className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left transition-all cursor-pointer ${
                      isSelected
                        ? "bg-indigo-600/20 text-white"
                        : "hover:bg-zinc-800/60 text-zinc-300"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-white shadow-sm"
                        style={{ backgroundColor: acc.color || "#6366f1" }}
                      >
                        {getAccountIconComponent(acc.icon, "w-3.5 h-3.5")}
                      </div>
                      <div className="truncate">
                        <p className="text-xs font-medium text-zinc-100 truncate">
                          {acc.name}
                        </p>
                        <p className="text-[10px] text-zinc-400 truncate">
                          {acc.bank_name} • {ACCOUNT_TYPE_LABELS[acc.type] || acc.type}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 ml-2">
                      <span className="text-xs font-mono font-semibold text-zinc-200">
                        {formatCLP(acc.current_balance ?? acc.initial_balance)}
                      </span>
                      {isSelected && (
                        <Check className="w-4 h-4 text-indigo-400" />
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </>
      )}
    </div>
  );
}
