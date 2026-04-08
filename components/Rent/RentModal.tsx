import React, { useState } from "react";

interface RentModalProps {
  rentTarget: number;
  updateRentTarget: (value: number) => Promise<void>;
  close: () => void;
}

export default function RentModal({
  rentTarget,
  updateRentTarget,
  close,
}: RentModalProps) {
  const [value, setValue] = useState(rentTarget.toString());

  const handleSave = async () => {
    const num = parseFloat(value);
    if (isNaN(num)) {
      alert("Введите корректное число");
      return;
    }

    await updateRentTarget(num);
    close();
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-[2.5rem] p-6 w-full max-w-xs shadow-2xl">
        <h3 className="font-black text-slate-800 uppercase text-xs mb-6 text-center tracking-widest">
          Цель на аренду
        </h3>

        <input
          type="number"
          placeholder="Сумма ₽"
          className="w-full p-4 bg-slate-50 rounded-2xl text-xs font-bold outline-none focus:ring-2 focus:ring-orange-500"
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />

        <div className="flex gap-2 mt-6">
          <button
            onClick={close}
            className="flex-1 py-3 text-slate-400 font-black uppercase text-[10px]"
          >
            Отмена
          </button>

          <button
            onClick={handleSave}
            className="flex-1 py-3 bg-orange-500 text-white rounded-2xl font-black uppercase text-[10px] shadow-lg shadow-orange-200"
          >
            Сохранить
          </button>
        </div>
      </div>
    </div>
  );
}
