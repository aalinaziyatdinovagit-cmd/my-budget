import React from "react";

interface Rule {
  id: number;
  title: string;
  content: string;
}

interface RulesListProps {
  rules: Rule[];
  onAdd: () => void;
  onEdit: (rule: Rule) => void;
  onDelete: (id: number) => void;
}

export default function RulesList({
  rules,
  onAdd,
  onEdit,
  onDelete,
}: RulesListProps) {
  return (
    <div className="mt-12 pb-20 px-4 space-y-6">

      {/* Заголовок */}
      <div className="flex justify-between items-center">
        <h3 className="text-[17px] font-semibold text-slate-900">
          Мои правила
        </h3>

        <button
          onClick={onAdd}
          className="text-indigo-600 text-[15px] font-medium active:opacity-60 transition"
        >
          Добавить
        </button>
      </div>

      {/* Если пусто */}
      {rules.length === 0 && (
        <p className="text-center text-slate-400 text-sm py-6">
          Правил пока нет
        </p>
      )}

      {/* iOS‑карточка */}
      <div className="bg-white rounded-3xl shadow-[0_4px_20px_rgba(0,0,0,0.06)] border border-slate-100 overflow-hidden">
        {rules.map((rule, index) => (
          <div key={rule.id} className="relative">

            {/* Контент строки */}
            <div
              onClick={() => onEdit(rule)}
              className="px-5 py-4 active:bg-slate-50 transition flex justify-between items-start"
            >
              <div className="pr-4">
                <p className="text-[15px] font-medium text-slate-900">
                  {rule.title}
                </p>

                {rule.content && (
                  <p className="text-[13px] text-slate-500 mt-1 leading-snug">
                    {rule.content}
                  </p>
                )}
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(rule.id);
                }}
                className="text-rose-500 text-[20px] font-light active:opacity-60"
              >
                ×
              </button>
            </div>

            {/* Разделитель как в iOS */}
            {index !== rules.length - 1 && (
              <div className="absolute left-5 right-5 bottom-0 h-px bg-slate-200"></div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
