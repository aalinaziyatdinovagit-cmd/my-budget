import React from "react";

interface Transaction {
  id: number;
  amount: number;
  date: string;
  description: string | null;
  flow_type: string;
}

interface StatsProps {
  budget: {
    totalAvailable: number;
    savings: number;
    rentProgress: number;
    rentTarget: number;
    rentPercent: number;
    daysLeft: number;
    debts: number;
  };
  transactions: Transaction[];
}

export default function Stats({ budget, transactions }: StatsProps) {
  const incomeTypes = ["income_main", "income_extra"];
  const expenseTypes = ["expense_daily", "expense_rent", "expense_savings"];

  const availableMoney =
  transactions
    .filter((t) => incomeTypes.includes(t.flow_type))
    .reduce((acc, t) => acc + t.amount, 0)
  -
  transactions
    .filter((t) => expenseTypes.includes(t.flow_type))
    .reduce((acc, t) => acc + Math.abs(t.amount), 0);

  const dailyIncome = transactions
    .filter((t) => incomeTypes.includes(t.flow_type))
    .reduce((acc, t) => acc + t.amount, 0);

  const dailyExpense = transactions
    .filter((t) => expenseTypes.includes(t.flow_type))
    .reduce((acc, t) => acc + Math.abs(t.amount), 0);

  const total = transactions.reduce((acc, t) => acc + t.amount, 0);

  const debtBg =
    budget.debts > 0 ? "bg-rose-50 border-rose-200" : "bg-slate-50 border-slate-100";
  const debtColor = budget.debts > 0 ? "text-rose-600" : "text-slate-700";

  const totalBg =
    total < 0 ? "bg-rose-50 border-rose-200" : "bg-slate-50 border-slate-100";
  const totalColor = total < 0 ? "text-rose-600" : "text-slate-700";

  const savingsColor = budget.savings === 0 ? "text-slate-400" : "text-slate-700";

  const incomeColor = dailyIncome === 0 ? "text-slate-400" : "text-emerald-600";

  const expenseColor =
    dailyExpense > dailyIncome * 2 ? "text-rose-600" : "text-slate-800";

  let rentColor = "bg-emerald-500";
  if (budget.rentPercent < 30) rentColor = "bg-rose-500";
  else if (budget.rentPercent < 60) rentColor = "bg-orange-400";
  if (budget.daysLeft <= 3) rentColor = "bg-rose-600";
  else if (budget.daysLeft <= 7) rentColor = "bg-yellow-400";

return (
  <div className="bg-white  rounded-[32px] p-6 shadow-[0_8px_30px_rgba(0,0,0,0.06)] border border-slate-300 space-y-6">

    {/* Верхняя строка: доход / расход */}
    <div className="flex justify-between items-center">
      <div className="text-center flex-1">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
          Заработано
        </p>
        <p className={`text-lg font-black ${incomeColor}`}>
          +{dailyIncome} ₽
        </p>
      </div>

      <div className="w-px h-8 bg-slate-200"></div>

      <div className="text-center flex-1">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
          Потрачено
        </p>
        <p className={`text-lg font-black ${expenseColor}`}>
          -{dailyExpense} ₽
        </p>
      </div>
    </div>

    <div className="h-px bg-slate-100"></div>

    {/* Основная сетка */}
    <div className="grid grid-cols-2">

      {/* Всего */}
      <div className={`col-span-1 p-4 rounded-2xl border ${totalBg} shadow-sm`}>
        <p className="text-[9px] uppercase font-black text-slate-400 mb-1">
          Всего
        </p>
        <p className={`text-sm font-bold ${totalColor}`}>{total} ₽</p>
      </div>

      {/* Доступные деньги */}
      <div className="col-span-1 p-4 rounded-2xl bg-slate-50 border border-slate-100 shadow-sm">
        <p className="text-[9px] uppercase font-black text-slate-400 mb-1">
          Доступные
        </p>
        <p className="text-sm font-bold text-slate-700">
          {availableMoney} ₽
        </p>
      </div>

      {/* Долги */}
      <div className={`col-span-1 p-4 rounded-2xl border ${debtBg} shadow-sm`}>
        <p className="text-[9px] uppercase font-black text-slate-400 mb-1">
          Долги
        </p>
        <p className={`text-sm font-bold ${debtColor}`}>
          {budget.debts} ₽
        </p>
      </div>

      {/* Копилка */}
      <div className="col-span-1 p-4 rounded-2xl bg-slate-50 border border-slate-100 shadow-sm">
        <p className="text-[9px] uppercase font-black text-slate-400 mb-1">
          Копилка
        </p>
        <p className={`text-sm font-bold ${savingsColor}`}>
          {budget.savings} ₽
        </p>
      </div>

      {/* Аренда — широкая карточка */}
      <div className="col-span-4 p-5 rounded-3xl bg-slate-50 border border-slate-100 shadow-sm">
        <p className="text-[9px] uppercase font-black text-slate-400 mb-1">
          Аренда
        </p>
        <p className="text-sm font-bold text-slate-700">
          {budget.rentProgress} / {budget.rentTarget} ₽
        </p>

        <div className="mt-3 w-full h-2 bg-slate-200 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-500 ${rentColor}`}
            style={{ width: `${budget.rentPercent}%` }}
          ></div>
        </div>

        <p className="text-[11px] text-slate-500 mt-3">
          Осталось:{" "}
          <span
            className={
              budget.daysLeft <= 3
                ? "text-rose-600 font-bold"
                : budget.daysLeft <= 7
                ? "text-orange-500 font-bold"
                : "text-slate-700"
            }
          >
            {budget.daysLeft} дней
          </span>
        </p>
      </div>

    </div>
  </div>
);
}