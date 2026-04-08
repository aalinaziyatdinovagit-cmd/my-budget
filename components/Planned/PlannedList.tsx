import React from "react";

interface PlannedExpense {
  id: number;
  title: string;
  amount: number;
}

interface PlannedListProps {
  plannedExpenses: PlannedExpense[];
  onAdd: () => void;
  onDelete: (id: number) => void;
}

export default function PlannedList({
  plannedExpenses,
  onAdd,
  onDelete,
}: PlannedListProps) {
  return (
    <div className=" px-4  space-y-6">

      {/* Заголовок */}
      <div className="flex justify-between items-center px-1">
        <h3 className="text-[17px] font-semibold text-slate-900">
          Планируемые траты
        </h3>

        <button
          onClick={onAdd}
          className="text-indigo-600 text-[15px] font-medium active:opacity-60 transition"
        >
          Добавить
        </button>
      </div>

      {/* Если пусто */}
      {plannedExpenses.length === 0 && (
        <p className="text-center text-slate-400 text-sm py-6">
          Нет запланированных трат
        </p>
      )}

      {/* iOS‑карточка */}
      <div className="bg-white rounded-3xl shadow-[0_4px_20px_rgba(0,0,0,0.06)] border border-slate-100 overflow-hidden">
        {plannedExpenses.map((p, index) => (
          <div key={p.id} className="relative">

            {/* Строка */}
            <div className="px-5 py-4 flex justify-between items-center active:bg-slate-50 transition">

              <div>
                <p className="text-[15px] font-medium text-slate-900">
                  {p.title}
                </p>
                <p className="text-[13px] text-slate-500 mt-1 leading-snug">
                  План
                </p>
              </div>

              <div className="flex items-center gap-4">
                <p className="text-[15px] font-semibold text-slate-900">
                  {p.amount} ₽
                </p>

                <button
                  onClick={() => onDelete(p.id)}
                  className="text-rose-500 text-[20px] font-light active:opacity-60"
                >
                  ×
                </button>
              </div>
            </div>

            {/* Разделитель */}
            {index !== plannedExpenses.length - 1 && (
              <div className="absolute left-5 right-5 bottom-0 h-px bg-slate-200"></div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
