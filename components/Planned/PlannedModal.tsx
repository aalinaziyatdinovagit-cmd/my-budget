"use client";

import React, { useState } from "react";

interface PlannedModalProps {
  addPlanned: (payload: { title: string; amount: number; date: string }) => Promise<void>;
  close: () => void;
}

export default function PlannedModal({ addPlanned, close }: PlannedModalProps) {
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");

  const handleSave = async () => {
    if (!title || !amount || !date) {
      alert("Заполните все поля");
      return;
    }

    await addPlanned({
      title,
      amount: parseFloat(amount),
      date,
    });

    close();
  };

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-md flex items-center justify-center p-6 z-50">

      {/* iOS Card */}
      <div className="bg-white w-full max-w-sm rounded-3xl shadow-[0_8px_30px_rgba(0,0,0,0.12)] p-6 text-slate-900">

        {/* Title */}
        <h3 className="text-center text-[17px] font-semibold mb-6">
          Новая трата
        </h3>

        {/* Inputs */}
        <div className="space-y-4">

          {/* Title input */}
          <div className="bg-slate-100 rounded-2xl px-4 py-3">
            <input
              type="text"
              placeholder="На что тратим?"
              className="w-full bg-transparent text-[15px] outline-none text-slate-900 placeholder:text-slate-400"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          {/* Amount input */}
          <div className="bg-slate-100 rounded-2xl px-4 py-3">
            <input
              type="number"
              placeholder="Сумма ₽"
              className="w-full bg-transparent text-[15px] outline-none text-slate-900 placeholder:text-slate-400"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>

          {/* Date input */}
          <div className="bg-slate-100 rounded-2xl px-4 py-3">
            <input
              type="date"
              className="w-full bg-transparent text-[15px] outline-none text-slate-900 placeholder:text-slate-400"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 mt-6">

          <button
            onClick={close}
            className="flex-1 py-3 rounded-2xl bg-slate-100 text-slate-600 text-[15px] font-medium active:opacity-60 transition"
          >
            Отмена
          </button>

          <button
            onClick={handleSave}
            className="flex-1 py-3 rounded-2xl bg-indigo-600 text-white text-[15px] font-medium active:opacity-80 transition shadow-md shadow-indigo-200"
          >
            Сохранить
          </button>

        </div>
      </div>
    </div>
  );
}
