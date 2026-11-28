"use client";

import { useState } from "react";
import { Account, AccountType } from "@/types";
import { Modal } from "@/components/ui/Modal";
import {
  ACCOUNT_COLORS,
  POPULAR_BANKS,
  ACCOUNT_TYPE_LABELS,
} from "@/lib/formatters";
import {
  getAccountIconComponent,
} from "@/components/ui/AccountSelector";
import { Archive, ArchiveRestore } from "lucide-react";

interface AccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (accountData: {
    id?: string;
    name: string;
    bank_name: string;
    type: AccountType;
    initial_balance: number;
    color: string;
    icon: string;
    is_archived?: boolean;
  }) => Promise<void>;
  accountToEdit?: Account | null;
}

const AVAILABLE_ICONS = [
  "wallet",
  "building",
  "credit-card",
  "banknote",
  "smartphone",
];

export function AccountModal({
  isOpen,
  onClose,
  onSave,
  accountToEdit,
}: AccountModalProps) {
  if (!isOpen) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={accountToEdit ? "Editar Cuenta" : "Nueva Cuenta"}
      subtitle={
        accountToEdit
          ? "Modifica los datos de tu cuenta o archívala"
          : "Registra una cuenta bancaria, billetera o efectivo"
      }
    >
      <AccountForm
        key={accountToEdit ? accountToEdit.id : "new"}
        onClose={onClose}
        onSave={onSave}
        accountToEdit={accountToEdit}
      />
    </Modal>
  );
}

function AccountForm({
  onClose,
  onSave,
  accountToEdit,
}: {
  onClose: () => void;
  onSave: AccountModalProps["onSave"];
  accountToEdit?: Account | null;
}) {
  const [name, setName] = useState(accountToEdit?.name ?? "");
  const [bankName, setBankName] = useState(accountToEdit?.bank_name ?? "");
  const [type, setType] = useState<AccountType>(accountToEdit?.type ?? "corriente");
  const [initialBalance, setInitialBalance] = useState(
    String(accountToEdit?.initial_balance ?? "0")
  );
  const [color, setColor] = useState(accountToEdit?.color ?? ACCOUNT_COLORS[0]);
  const [icon, setIcon] = useState(accountToEdit?.icon ?? "wallet");
  const [isArchived, setIsArchived] = useState(accountToEdit?.is_archived ?? false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Por favor ingresa un nombre para la cuenta");
      return;
    }
    if (!bankName.trim()) {
      setError("Por favor indica el banco o institución");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await onSave({
        id: accountToEdit?.id,
        name: name.trim(),
        bank_name: bankName.trim(),
        type,
        initial_balance: Math.round(parseFloat(initialBalance) || 0),
        color,
        icon,
        is_archived: isArchived,
      });
      onClose();
    } catch (err: unknown) {
      console.error("Error al guardar cuenta:", err);
      const postgrestErr = err as { code?: string; message?: string; details?: string };
      let message =
        postgrestErr?.message ||
        (err instanceof Error ? err.message : "Error al guardar la cuenta");

      if (
        postgrestErr?.code === "PGRST205" ||
        (message.includes("accounts") && message.includes("schema cache"))
      ) {
        message =
          "La tabla 'accounts' aún no existe en Supabase. Debes ejecutar el script 'supabase_migration.sql' en el SQL Editor de tu panel de Supabase.";
      } else if (
        postgrestErr?.code === "42501" ||
        message.toLowerCase().includes("row-level security")
      ) {
        message =
          "Permiso denegado por políticas RLS. Verifica que tu sesión esté iniciada y las políticas de la tabla 'accounts' estén creadas.";
      }

      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {/* Nombre personalizado */}
        <div>
          <label className="text-[11px] text-zinc-400 font-medium ml-1 mb-1 block">
            Nombre personalizado
          </label>
          <input
            type="text"
            placeholder="Ej. Mi Cuenta Principal, Ahorro Viaje..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-zinc-950/70 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
            required
          />
        </div>

        {/* Institución o Banco */}
        <div>
          <label className="text-[11px] text-zinc-400 font-medium ml-1 mb-1 block">
            Banco o Institución
          </label>
          <input
            type="text"
            placeholder="Ej. BancoEstado, Santander, MACH, Efectivo..."
            value={bankName}
            onChange={(e) => setBankName(e.target.value)}
            className="w-full bg-zinc-950/70 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 mb-2"
            required
          />
          {/* Sugerencias rápidas de bancos chilenos */}
          <div className="flex flex-wrap gap-1.5">
            {POPULAR_BANKS.slice(0, 6).map((bank) => (
              <button
                key={bank}
                type="button"
                onClick={() => setBankName(bank)}
                className={`text-[10px] px-2 py-0.5 rounded-lg border transition-all cursor-pointer ${
                  bankName === bank
                    ? "bg-indigo-600/20 text-indigo-300 border-indigo-500/40"
                    : "bg-zinc-800/40 text-zinc-400 border-zinc-700/40 hover:text-zinc-200"
                }`}
              >
                {bank}
              </button>
            ))}
          </div>
        </div>

        {/* Tipo de cuenta */}
        <div>
          <label className="text-[11px] text-zinc-400 font-medium ml-1 mb-1 block">
            Tipo de cuenta
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {(
              [
                "corriente",
                "vista",
                "ahorro",
                "digital",
                "efectivo",
                "otra",
              ] as AccountType[]
            ).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={`p-2 rounded-xl text-xs font-medium border text-center transition-all cursor-pointer ${
                  type === t
                    ? "bg-indigo-600/20 text-indigo-300 border-indigo-500/50 shadow-sm"
                    : "bg-zinc-950/50 text-zinc-400 border-zinc-800 hover:text-zinc-200"
                }`}
              >
                {ACCOUNT_TYPE_LABELS[t]}
              </button>
            ))}
          </div>
        </div>

        {/* Saldo inicial */}
        <div>
          <label className="text-[11px] text-zinc-400 font-medium ml-1 mb-1 block">
            Saldo Inicial (Pesos Chilenos)
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 font-medium text-sm">
              $
            </span>
            <input
              type="number"
              step="1"
              placeholder="0"
              value={initialBalance}
              onChange={(e) => setInitialBalance(e.target.value)}
              className="w-full bg-zinc-950/70 border border-zinc-800 rounded-xl pl-8 pr-3.5 py-2.5 text-sm text-zinc-100 font-mono placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
              required
            />
          </div>
          <p className="text-[10px] text-zinc-500 mt-1 ml-1">
            Si ya tienes dinero en esta cuenta, ingrésalo aquí para comenzar con el saldo correcto.
          </p>
        </div>

        {/* Color e Icono */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-[11px] text-zinc-400 font-medium ml-1 mb-1.5 block">
              Color identificativo
            </label>
            <div className="flex flex-wrap gap-2">
              {ACCOUNT_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-6 h-6 rounded-full transition-transform cursor-pointer ${
                    color === c ? "scale-125 ring-2 ring-white ring-offset-2 ring-offset-zinc-900" : "opacity-70 hover:opacity-100"
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="text-[11px] text-zinc-400 font-medium ml-1 mb-1.5 block">
              Icono representativo
            </label>
            <div className="flex gap-2">
              {AVAILABLE_ICONS.map((ic) => (
                <button
                  key={ic}
                  type="button"
                  onClick={() => setIcon(ic)}
                  className={`p-2 rounded-xl border transition-all cursor-pointer ${
                    icon === ic
                      ? "bg-indigo-600/30 text-indigo-300 border-indigo-500/60"
                      : "bg-zinc-950/60 text-zinc-400 border-zinc-800 hover:text-zinc-200"
                  }`}
                >
                  {getAccountIconComponent(ic, "w-4 h-4")}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Archivar (si estamos editando) */}
        {accountToEdit && (
          <div className="pt-2 border-t border-zinc-800">
            <button
              type="button"
              onClick={() => setIsArchived(!isArchived)}
              className={`w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                isArchived
                  ? "bg-amber-500/10 text-amber-300 border-amber-500/30"
                  : "bg-zinc-800/40 text-zinc-400 border-zinc-700/40 hover:text-zinc-200"
              }`}
            >
              {isArchived ? (
                <>
                  <ArchiveRestore className="w-3.5 h-3.5" />
                  Cuenta Archivada (Click para desarchivar)
                </>
              ) : (
                <>
                  <Archive className="w-3.5 h-3.5" />
                  Archivar Cuenta (Ocultar sin borrar movimientos)
                </>
              )}
            </button>
          </div>
        )}

        {error && (
          <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 p-2.5 rounded-xl text-center">
            {error}
          </p>
        )}

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-medium py-2.5 rounded-xl text-xs transition-colors cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2.5 rounded-xl text-xs transition-all shadow-lg shadow-indigo-600/20 cursor-pointer disabled:opacity-50"
          >
            {loading ? "Guardando..." : accountToEdit ? "Guardar Cambios" : "Crear Cuenta"}
          </button>
        </div>
      </form>
  );
}
