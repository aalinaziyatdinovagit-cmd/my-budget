import { useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";

export function useRent() {
  const [rentTarget, setRentTarget] = useState<number>(0);

  const refreshRent = useCallback(async () => {
    const { data } = await supabase
      .from("profiles")
      .select("rent_target_amount")
      .single();

    setRentTarget(data?.rent_target_amount || 0);
  }, []);

  const updateRentTarget = async (value: number) => {
    const { data: profile } = await supabase
      .from("profiles")
      .select("id")
      .single();

    if (profile) {
      await supabase
        .from("profiles")
        .update({ rent_target_amount: value })
        .eq("id", profile.id);
    } else {
      await supabase.from("profiles").insert([
        {
          rent_target_amount: value,
          main_income_day_1: 10,
          main_income_day_2: 25,
        },
      ]);
    }

    refreshRent();
  };

  return {
    rentTarget,
    refreshRent,
    updateRentTarget,
  };
}
