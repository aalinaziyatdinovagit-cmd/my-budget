import React, { useState } from "react";
import type { Transaction } from "@/hooks/useTransactions";
import { Budget } from "@/hooks/useBudget";

const FLOW_AMOUNT_MAP: Record<string, (n: number) => number> = {
  income_main: (n) => n,
  income_extra: (n) => n,

  expense_daily: (n) => -n,
  expense_rent: (n) => -n,
  expense_savings: (n) => -n,

  savings_add: (n) => n,
  savings_spend: (n) => -n,

  rent_add: (n) => n,
  rent_spend: (n) => -n,

  debt_borrow: (n) => n,
  debt_return: (n) => -n,
};

const DEFAULT_DESCRIPTIONS: Record<string, string> = {
  debt_borrow: "Взял в долг",
  debt_return: "Отдал долг",
  rent_add: "Отложено на аренду",
  rent_spend: "Снято с аренды",
  savings_add: "В копилку",
  savings_spend: "Из копилки",
};

interface TransactionModalProps {
  editingId: number | null;
  transactions: Transaction[];
  saveTransaction: (
    payload: Omit<Transaction, "id">,
    editingId: number | null
  ) => Promise<void>;
  deleteTransaction: (id: number) => Promise<void>;
  close: () => void;
  currentDate: Date;
  budget: Budget;
  type: "income" | "expense" | null;
}

export default function TransactionModal({
  editingId,
  transactions,
  saveTransaction,
  deleteTransaction,
  close,
  currentDate,
  type,
}: TransactionModalProps) {
  const editing = editingId
    ? transactions.find((t) => t.id === editingId)
    : null;

  const [amount, setAmount] = useState(
    editing ? Math.abs(editing.amount).toString() : ""
  );

  const [flowType, setFlowType] = useState<string>(
    editing
      ? editing.flow_type
      : type === "income"
      ? "income_main"
      : "expense_daily"
  );

  const [description, setDescription] = useState(
    editing?.description || ""
  );

  const modalType =
    editing?.flow_type.startsWith("income")
      ? "income"
      : editing?.flow_type.startsWith("expense")
      ? "expense"
      : type || "expense";

  const handleSave = async () => {
    if (!amount) return alert("Введите сумму");

    const numeric = Math.abs(parseFloat(amount));
    if (isNaN(numeric)) return alert("Некорректная сумма");

    const date = currentDate.toISOString().split("T")[0];

    const mapper = FLOW_AMOUNT_MAP[flowType];
    const finalAmount = mapper ? mapper(numeric) : numeric;

    await saveTransaction(
      {
        amount: finalAmount,
        flow_type: flowType,
        description: description || DEFAULT_DESCRIPTIONS[flowType] || "",
        date,
      },
      editingId
    );

    close();
  };

  const handleDelete = async () => {
    if (!editingId) return;
    if (!confirm("Удалить запись?")) return;

    await deleteTransaction(editingId);
    close();
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-end justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-[3rem] p-8 shadow-2xl animate-in slide-in-from-bottom duration-300">

        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-black text-slate-800">
            {editingId
              ? "Изменить"
              : modalType === "expense"
              ? "Расход"
              : "Доход"}
          </h2>

          <button
            onClick={close}
            className="w-8 h-8 bg-slate-100 text-slate-600 rounded-full flex items-center justify-center font-bold"
          >
            ×
          </button>
        </div>

        <div className="space-y-6">
          <input
            type="number"
            autoFocus
            placeholder="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full text-5xl font-black text-slate-900 outline-none border-b-2 border-slate-100 pb-4 focus:border-slate-400"
          />

          <select
            value={flowType}
            onChange={(e) => setFlowType(e.target.value)}
            className="w-full p-4 bg-slate-100 rounded-2xl font-bold outline-none text-slate-700"
          >
            {modalType === "expense" ? (
              <>
                <option value="expense_daily">💳 Обычная трата</option>
                <option value="expense_rent">🏠 Аренда (расход)</option>
                <option value="expense_savings">📉 Расход из накоплений</option>

                <option value="rent_add">🏠 На квартиру (отложить)</option>
                <option value="rent_spend">💸 Снять с аренды</option>

                <option value="savings_add">📥 В копилку</option>
                <option value="savings_spend">📤 Из копилки</option>

                <option value="debt_borrow">🔴 Взял в долг</option>
                <option value="debt_return">🟢 Отдал долг</option>
              </>
            ) : (
              <>
                <option value="income_main">💰 Зарплата/аванс</option>
                <option value="income_extra">💸 Доп. доход</option>
              </>
            )}
          </select>

          <input
            type="text"
            placeholder="Описание..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full py-2 border-b border-slate-100 outline-none text-slate-700"
          />

          <div className="space-y-2">
            <button
              onClick={handleSave}
              className={`w-full py-5 rounded-[2rem] font-bold text-lg text-white shadow-xl ${
                modalType === "expense"
                  ? "bg-slate-900 shadow-slate-300"
                  : "bg-emerald-600 shadow-emerald-200"
              }`}
            >
              {editingId ? "Сохранить изменения" : "Готово"}
            </button>

            {editingId && (
              <button
                onClick={handleDelete}
                className="w-full py-3 text-rose-500 font-bold text-sm uppercase tracking-widest hover:bg-rose-50 rounded-xl transition-colors"
              >
                Удалить запись
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
