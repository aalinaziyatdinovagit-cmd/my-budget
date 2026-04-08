export type FlowType =
  | "income_main"
  | "income_extra"
  | "expense_daily"
  | "expense_rent"
  | "expense_savings"
  | "savings_add"
  | "savings_spend"
  | "rent_add"
  | "rent_spend"
  | "debt_borrow"
  | "debt_return";

export const FLOW_AMOUNT_MAP: Record<string, (n: number) => number> = {
  income_main: (n) => n,
  income_extra: (n) => n,

  expense_daily: (n) => -n,
  expense_rent: (n) => -n,
  expense_savings: (n) => -n,

  savings_add: (n) => n,
  savings_spend: (n) => -n,

  rent_add: (n) => n,
  rent_spend: (n) => -n,

  debt_borrow: (n) => n,
  debt_return: (n) => -n,
};

export const DEFAULT_DESCRIPTIONS: Record<string, string> = {
  debt_borrow: "Взял в долг",
  debt_return: "Отдал долг",

  rent_add: "Отложено на аренду",
  rent_spend: "Снято с аренды",

  savings_add: "В копилку",
  savings_spend: "Из копилки",
};
