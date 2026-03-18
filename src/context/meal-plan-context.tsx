"use client";

import { createContext, useContext, useState } from "react";
import { MealPlanService } from "@/services/meal-plan-service";
import { MealPlan } from "@/types/meal-plan";
import { useUserId } from "@/hooks/use-user-id";
import { toast } from "sonner";

type MealPlanContextType = {
  mealPlans: MealPlan[];
  loading: boolean;
  mealPlanCount: number;

  refreshMealPlans: () => Promise<void>;
  saveMealPlan: (content: string, name?: string) => Promise<MealPlan>;
  updateMealPlanName: (planId: number, newName: string) => Promise<void>;  // ✅ number, not string
  deleteMealPlan: (planId: number) => Promise<void>;                        // ✅ number, not string
};

const MealPlanContext = createContext<MealPlanContextType | undefined>(
  undefined
);

export function MealPlanProvider({ children }: { children: React.ReactNode }) {
  const { userId } = useUserId();

  const [mealPlans, setMealPlans] = useState<MealPlan[]>([]);
  const [mealPlanCount, setMealPlanCount] = useState(0);
  const [loading, setLoading] = useState(false);

  // -----------------------
  // Load meal plans
  // -----------------------

  const refreshMealPlans = async () => {
    if (!userId) return;

    setLoading(true);

    try {
      // ✅ MealPlanService.getMealPlans returns real Supabase rows with real numeric ids
      const plans = await MealPlanService.getMealPlans(userId);
      setMealPlans(plans);
      setMealPlanCount(plans.length);
    } catch (error) {
      console.error("Meal plan fetch error:", error);
      toast.error("Failed to load meal plans");
    } finally {
      setLoading(false);
    }
  };

  // -----------------------
  // Save meal plan
  // -----------------------

  const saveMealPlan = async (
    content: string,
    name?: string
  ): Promise<MealPlan> => {
    if (!userId) {
      throw new Error("User not authenticated");
    }

    try {
      // ✅ Returns the full saved row including the real numeric id from Supabase
      const saved = await MealPlanService.saveMealPlan(userId, content, name);
      setMealPlans((prev) => [saved, ...prev]);
      setMealPlanCount((prev) => prev + 1);
      return saved;
    } catch (error) {
      console.error("Save meal plan error:", error);
      toast.error("Failed to save meal plan");
      throw error;
    }
  };

  // -----------------------
  // Update meal plan name
  // -----------------------

  const updateMealPlanName = async (
    planId: number,   // ✅ real numeric Supabase id
    newName: string
  ): Promise<void> => {
    if (!userId) throw new Error("User not authenticated");

    try {
      const updated = await MealPlanService.updateMealPlanName(
        planId,       // ✅ pass directly — no Number() conversion needed
        newName,
        userId
      );

      setMealPlans((prev) =>
        prev.map((plan) =>
          plan.id === planId ? { ...plan, mp_name: updated.mp_name } : plan
        )
      );
    } catch (error) {
      console.error("Update meal plan error:", error);
      toast.error("Failed to update meal plan name");
      throw error;
    }
  };

  // -----------------------
  // Delete meal plan
  // -----------------------

  const deleteMealPlan = async (planId: number): Promise<void> => {  // ✅ number
    if (!userId) throw new Error("User not authenticated");

    try {
      await MealPlanService.deleteMealPlan(planId, userId);  // ✅ pass directly
      setMealPlans((prev) => prev.filter((plan) => plan.id !== planId));
      setMealPlanCount((prev) => Math.max(prev - 1, 0));
    } catch (error) {
      console.error("Delete meal plan error:", error);
      toast.error("Failed to delete meal plan");
      throw error;
    }
  };

  return (
    <MealPlanContext.Provider
      value={{
        mealPlans,
        loading,
        mealPlanCount,
        refreshMealPlans,
        saveMealPlan,
        updateMealPlanName,
        deleteMealPlan,
      }}
    >
      {children}
    </MealPlanContext.Provider>
  );
}

export function useMealPlan() {
  const context = useContext(MealPlanContext);

  if (!context) {
    throw new Error("useMealPlan must be used within MealPlanProvider");
  }

  return context;
}