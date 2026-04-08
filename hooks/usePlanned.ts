import { useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";

export interface PlannedExpense {
  id: number;
  title: string;
  amount: number;
  date: string; // YYYY-MM-DD
}

export function usePlanned() {
  const [plannedExpenses, setPlannedExpenses] = useState<PlannedExpense[]>([]);

  const refreshPlanned = useCallback(async () => {
    const { data } = await supabase
      .from("planned_expenses")
      .select("*")
      .order("date", { ascending: true });

    setPlannedExpenses(data || []);
  }, []);

  const addPlanned = async (payload: Omit<PlannedExpense, "id">) => {
    const { error } = await supabase
      .from("planned_expenses")
      .insert([payload]);

    if (error) console.error("Ошибка сохранения:", error.message);

    refreshPlanned();
  };

  const deletePlanned = async (id: number) => {
    await supabase.from("planned_expenses").delete().eq("id", id);
    refreshPlanned();
  };

  return {
    plannedExpenses,
    refreshPlanned,
    addPlanned,
    deletePlanned,
  };
}
