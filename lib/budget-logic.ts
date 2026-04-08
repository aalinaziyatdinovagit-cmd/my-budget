import { supabase } from "./supabase";

export async function getCalculatedBudget(currentDate: Date) {
  // Форматируем дату
  const today = new Date(currentDate);
  const dateStr = today.toLocaleDateString("en-CA"); // YYYY-MM-DD

  // 1. Загружаем профиль
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .single();

  if (!profile) {
    return {
      dailyLimit: 0,
      daysLeft: 0,
      totalAvailable: 0,
      savings: 0,
      rentProgress: 0,
      rentTarget: 0,
      rentPercent: 0,
      debts: 0,
    };
  }

  // 2. Загружаем ВСЕ транзакции ДО выбранной даты
  const { data: allTransactions } = await supabase
    .from("transactions")
    .select("*")
    .lte("date", dateStr);

  // 3. Загружаем транзакции ТОЛЬКО за выбранный день
  const { data: todayTransactions } = await supabase
    .from("transactions")
    .select("*")
    .eq("date", dateStr);

  // 4. Считаем дни до следующей зарплаты
  const dayOfMonth = today.getDate();
  let nextIncomeDate: Date;

  if (dayOfMonth < profile.main_income_day_1) {
    nextIncomeDate = new Date(
      today.getFullYear(),
      today.getMonth(),
      profile.main_income_day_1
    );
  } else if (dayOfMonth < profile.main_income_day_2) {
    nextIncomeDate = new Date(
      today.getFullYear(),
      today.getMonth(),
      profile.main_income_day_2
    );
  } else {
    nextIncomeDate = new Date(
      today.getFullYear(),
      today.getMonth() + 1,
      profile.main_income_day_1
    );
  }

  const diffTime = nextIncomeDate.getTime() - today.getTime();
  const daysLeft = Math.max(
    1,
    Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  );

  // 5. Основные переменные
  let walletBalance = 0;
  let savingsTotal = 0;
  let rentAccumulated = 0;
  let totalDebts = 0;

  // 6. Считаем общий бюджет по всем транзакциям ДО даты
  allTransactions?.forEach((t) => {
    const amt = Number(t.amount);

    // ДОХОДЫ
    if (t.flow_type.startsWith("income")) {
      walletBalance += amt;
    }

    // ДОЛГИ
    if (t.flow_type === "debt_borrow") {
      walletBalance += amt;
      totalDebts += amt;
    }
    if (t.flow_type === "debt_return") {
      walletBalance -= amt;
      totalDebts -= amt;
    }

    // РАСХОДЫ
    if (t.flow_type === "expense_daily") {
      walletBalance -= amt;
    }

    // КОПИЛКА
    if (t.flow_type === "savings_add") {
      walletBalance -= amt;
      savingsTotal += amt;
    }
    if (t.flow_type === "savings_spend") {
      savingsTotal -= amt;
    }

    // АРЕНДА
    if (t.flow_type === "rent_add") {
      walletBalance -= amt;
      rentAccumulated += amt;
    }
    if (t.flow_type === "rent_spend") {
      walletBalance += amt;
      rentAccumulated -= amt;
    }
  });

  // 7. Считаем дневные траты
  let spentToday = 0;

  todayTransactions?.forEach((t) => {
    if (t.flow_type === "expense_daily") {
      spentToday += Number(t.amount);
    }
  });

  // 8. Дневной лимит
  const availableBeforeToday = walletBalance + spentToday;
  const baseBudgetToday = availableBeforeToday / daysLeft;
  const dailyLimit = baseBudgetToday - spentToday;

  // 9. Аренда
  const rentTarget = profile.rent_target_amount || 0;
  const rentPercent =
    rentTarget > 0 ? (rentAccumulated / rentTarget) * 100 : 0;

  // 10. Возвращаем итоговый бюджет
  return {
    dailyLimit: Number(dailyLimit.toFixed(2)),
    daysLeft,
    totalAvailable: Number(walletBalance.toFixed(2)),
    savings: Number(savingsTotal.toFixed(2)),
    rentProgress: Number(rentAccumulated.toFixed(2)),
    rentTarget: Number(rentTarget.toFixed(2)),
    rentPercent: Math.min(100, Math.floor(rentPercent)),
    debts: Number(totalDebts.toFixed(2)),
  };
}
