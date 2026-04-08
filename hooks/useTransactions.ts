import { useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { formatDate } from "@/lib/format";

export interface Transaction {
  id: number;
  amount: number;
  date: string;
  description: string | null;
  flow_type: string;
}

export function useTransactions(currentDate: Date) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const refreshTransactions = useCallback(async () => {
    const { data } = await supabase
      .from("transactions")
      .select("*")
      .eq("date", formatDate(currentDate))
      .order("id", { ascending: false });

    setTransactions(data || []);
  }, [currentDate]);

  const saveTransaction = async (
    payload: Omit<Transaction, "id">,
    editingId: number | null
  ) => {
    if (editingId) {
      await supabase.from("transactions").update(payload).eq("id", editingId);
    } else {
      await supabase.from("transactions").insert([payload]);
    }
    refreshTransactions();
  };

  const deleteTransaction = async (id: number) => {
    await supabase.from("transactions").delete().eq("id", id);
    refreshTransactions();
  };

  return {
    transactions,
    refreshTransactions,
    saveTransaction,
    deleteTransaction,
  };
}
