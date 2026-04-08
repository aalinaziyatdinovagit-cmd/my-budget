"use client";

import React, { useState } from "react";

interface Rule {
  id: number;
  title: string;
  content: string;
}

interface RuleModalProps {
  editingId: number | null;
  rules: Rule[];
  saveRule: (payload: Omit<Rule, "id">, editingId: number | null) => Promise<void>;
  close: () => void;
}

export default function RuleModal({
  editingId,
  rules,
  saveRule,
  close,
}: RuleModalProps) {
  const editing = editingId ? rules.find((r) => r.id === editingId) : null;

  const [title, setTitle] = useState(editing?.title || "");
  const [content, setContent] = useState(editing?.content || "");

  const handleSave = async () => {
    if (!title.trim()) {
      alert("Введите название правила");
      return;
    }

    await saveRule({ title, content }, editingId);
    close();
  };

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-md flex items-center justify-center p-6 z-50">

      {/* iOS Card */}
      <div className="bg-white w-full max-w-sm rounded-3xl shadow-[0_8px_30px_rgba(0,0,0,0.12)] p-6 text-slate-900">

        {/* Title */}
        <h3 className="text-center text-[17px] font-semibold mb-6">
          {editingId ? "Редактировать правило" : "Новое правило"}
        </h3>

        {/* Inputs */}
        <div className="space-y-4">

          {/* Title input */}
          <div className="bg-slate-100 rounded-2xl px-4 py-3">
            <input
              type="text"
              placeholder="Название"
              className="w-full bg-transparent text-[15px] outline-none text-slate-900 placeholder:text-slate-400"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          {/* Content input */}
          <div className="bg-slate-100 rounded-2xl px-4 py-3">
            <textarea
              placeholder="Описание (необязательно)"
              className="w-full bg-transparent text-[15px] outline-none text-slate-900 placeholder:text-slate-400 resize-none h-28 leading-snug"
              value={content}
              onChange={(e) => setContent(e.target.value)}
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
