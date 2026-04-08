import React from "react";

interface HeaderProps {
  currentDate: Date;
  setCurrentDate: (d: Date) => void;
  budget: {
    dailyLimit: number;
  };
}

export default function Header({ currentDate, setCurrentDate, budget }: HeaderProps) {
  const prevDay = () => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() - 1);
    setCurrentDate(d);
  };

  const nextDay = () => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() + 1);
    setCurrentDate(d);
  };

  const isToday = currentDate.toDateString() === new Date().toDateString();

  return (
    <div className="bg-white px-6 pt-12 pb-8 rounded-b-[3rem] shadow-sm mb-6 text-center">
      <div className="flex justify-between items-center mb-8">
        <button
          onClick={prevDay}
          className="w-10 h-10 flex items-center justify-center bg-slate-50 rounded-full text-xl"
        >
          ‹
        </button>

        <div className="text-center">
          <h1 className="text-lg font-black capitalize">
            {currentDate.toLocaleDateString("ru-RU", {
              weekday: "long",
              day: "numeric",
              month: "short",
            })}
          </h1>

          {!isToday && (
            <button
              onClick={() => setCurrentDate(new Date())}
              className="mt-1 text-[10px] font-black uppercase tracking-widest text-indigo-500 bg-indigo-50 px-3 py-1 rounded-full"
            >
              Перейти на сегодня
            </button>
          )}
        </div>

        <button
          onClick={nextDay}
          className="w-10 h-10 flex items-center justify-center bg-slate-50 rounded-full text-xl"
        >
          ›
        </button>
      </div>

      <div
        className={`p-8 rounded-[2.5rem] text-white shadow-2xl transition-all duration-500 ${
          budget.dailyLimit < 0
            ? "bg-rose-500 shadow-rose-200"
            : "bg-indigo-600 shadow-indigo-200"
        }`}
      >
        <p className="text-white/70 text-xs font-bold uppercase tracking-wider mb-2">
          Бюджет на день
        </p>
        <div className="text-6xl font-black">
          {budget.dailyLimit} <span className="text-2xl opacity-50">₽</span>
        </div>
      </div>
    </div>
  );
}
