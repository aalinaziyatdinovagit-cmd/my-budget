import React from "react";

interface Props {
  onIncome: () => void;
  onExpense: () => void;
}

export default function AddTransactionButtons({ onIncome, onExpense }: Props) {
  return (
    <div className="flex justify-between items-center px-2 mt-4 mb-2">
      <button
        onClick={onIncome}
        className="flex-1 mr-2 py-3 rounded-2xl bg-emerald-500 text-white font-black text-xs uppercase tracking-widest shadow-md active:scale-95 transition"
      >
        + Доход
      </button>

      <button
        onClick={onExpense}
        className="flex-1 ml-2 py-3 rounded-2xl bg-rose-500 text-white font-black text-xs uppercase tracking-widest shadow-md active:scale-95 transition"
      >
        – Расход
      </button>
    </div>
  );
}
