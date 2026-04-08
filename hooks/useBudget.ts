import { useState, useCallback, useEffect } from "react";
import { getCalculatedBudget } from "@/lib/budget-logic";

export interface Budget {
  dailyLimit: number;
  daysLeft: number;
  totalAvailable: number;
  savings: number;
  rentProgress: number;
  rentTarget: number;
  rentPercent: number;
  debts: number;
}

export function useBudget(currentDate: Date) {
  const [budget, setBudget] = useState<Budget>({
    dailyLimit: 0,
    daysLeft: 0,
    totalAvailable: 0,
    savings: 0,
    rentProgress: 0,
    rentTarget: 0,
    rentPercent: 0,
    debts: 0,
  });

  const refreshBudget = useCallback(async () => {
    const data = await getCalculatedBudget(currentDate);
    setBudget(data);
  }, [currentDate]);

  // 🔥 ВАЖНО: пересчитываем бюджет при смене даты
useEffect(() => {
  const load = async () => {
    await refreshBudget();
  };

  load();
}, [refreshBudget]);


  return {
    budget,
    refreshBudget,
  };
}
