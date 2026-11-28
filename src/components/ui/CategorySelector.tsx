"use client";

import { useState } from "react";
import { Category } from "@/types";
import { Tag, ChevronDown, Check } from "lucide-react";

interface CategorySelectorProps {
  categories: Category[];
  selectedCategoryId: string;
  onSelect: (id: string) => void;
  label?: string;
}

export function CategorySelector({
  categories,
  selectedCategoryId,
  onSelect,
  label = "Categoría",
}: CategorySelectorProps) {
  const [isOpen, setIsOpen] = useState(false);

  const selectedCategory = categories.find((c) => c.id === selectedCategoryId);

  return (
    <div className="relative">
      {label && (
        <label className="text-[11px] text-zinc-400 font-medium ml-1 mb-1 block">
          {label}
        </label>
      )}

      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between bg-zinc-950/70 border border-zinc-800 hover:border-zinc-700 rounded-xl px-3.5 py-2.5 text-left text-sm text-zinc-100 transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
      >
        <div className="flex items-center gap-2 truncate">
          <Tag className="w-4 h-4 text-zinc-500 shrink-0" />
          <span className="text-sm font-medium truncate">
            {selectedCategory ? selectedCategory.name : "Seleccionar categoría"}
          </span>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-zinc-500 shrink-0 transition-transform ${
            isOpen ? "rotate-180 text-zinc-300" : ""
          }`}
        />
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute left-0 right-0 top-full mt-2 bg-zinc-900 border border-zinc-800 rounded-2xl p-1.5 shadow-2xl z-50 max-h-52 overflow-y-auto overscroll-contain animate-in fade-in duration-150">
            {categories.length === 0 ? (
              <div className="p-3 text-center text-xs text-zinc-500">
                No hay categorías disponibles
              </div>
            ) : (
              categories.map((cat) => {
                const isSelected = cat.id === selectedCategoryId;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      onSelect(cat.id);
                      setIsOpen(false);
                    }}
                    className={`w-full flex items-center justify-between p-2 rounded-xl text-left transition-all cursor-pointer ${
                      isSelected
                        ? "bg-indigo-600/20 text-indigo-300 font-semibold"
                        : "hover:bg-zinc-800/60 text-zinc-300"
                    }`}
                  >
                    <span className="text-xs truncate">{cat.name}</span>
                    {isSelected && (
                      <Check className="w-4 h-4 text-indigo-400 shrink-0" />
                    )}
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
