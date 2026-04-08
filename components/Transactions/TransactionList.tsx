import React from "react";
import type { Transaction } from "@/hooks/useTransactions";

interface TransactionListProps {
  transactions: Transaction[];
  onEdit: (t: Transaction) => void;
}

const FLOW_LABELS: Record<string, string> = {
  income_main: "Основной доход",
  income_extra: "Доп. доход",

  expense_daily: "Обычная трата",
  expense_rent: "Аренда (расход)",
  expense_savings: "Расход из копилки",

  savings_add: "В копилку",
  savings_spend: "Из копилки",

  rent_add: "Отложено на аренду",
  rent_spend: "Снято с аренды",

  debt_borrow: "Взял в долг",
  debt_return: "Отдал долг",
};


export default function TransactionList({ transactions, onEdit }: TransactionListProps) {
  if (transactions.length === 0) {
    return (
      <div className="text-center text-slate-400 text-sm py-6">
        Нет транзакций за этот день
      </div>
    );
  }

  return (
    <div className="space-y-6 px-4">
      <div className="bg-white rounded-3xl shadow-[0_4px_20px_rgba(0,0,0,0.06)] border border-slate-100 overflow-hidden">
        {transactions.map((t, index) => {
          const isIncome = t.flow_type.startsWith("income");

          return (
            <div key={t.id} className="relative">
              <button
                onClick={() => onEdit(t)}
                className="w-full text-left px-5 py-4 flex justify-between items-center active:bg-slate-50 transition"
              >
                <div>
                  <p className="text-[15px] font-medium text-slate-900">
                    {t.description || "Без описания"}
                  </p>
                 <p className="text-[12px] text-slate-400 mt-1 leading-snug">
  {FLOW_LABELS[t.flow_type] || "Категория"} • {t.date}
</p>
                </div>

                <p
                  className={`text-[15px] font-semibold ${
                    isIncome ? "text-emerald-600" : "text-slate-900"
                  }`}
                >
                  {isIncome ? "+" : "-"}
                  {Math.abs(t.amount)} ₽
                </p>
              </button>

              {index !== transactions.length - 1 && (
                <div className="absolute left-5 right-5 bottom-0 h-px bg-slate-200" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
