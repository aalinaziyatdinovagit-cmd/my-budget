import { useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";

export interface Rule {
  id: number;
  title: string;
  content: string;
}

export function useRules() {
  const [rules, setRules] = useState<Rule[]>([]);

  const refreshRules = useCallback(async () => {
    const { data } = await supabase
      .from("app_rules")
      .select("*")
      .order("id", { ascending: true });

    setRules(data || []);
  }, []);

  const saveRule = async (
    payload: Omit<Rule, "id">,
    editingId: number | null
  ) => {
    let error;

    if (editingId) {
      const { error: err } = await supabase
        .from("app_rules")
        .update(payload)
        .eq("id", editingId);
      error = err;
    } else {
      const { error: err } = await supabase
        .from("app_rules")
        .insert([payload]);
      error = err;
    }

    if (error) {
      console.error("Ошибка базы:", error.message);
    }

    refreshRules();
  };

  const deleteRule = async (id: number) => {
    await supabase.from("app_rules").delete().eq("id", id);
    refreshRules();
  };

  return {
    rules,
    refreshRules,
    saveRule,
    deleteRule,
  };
}