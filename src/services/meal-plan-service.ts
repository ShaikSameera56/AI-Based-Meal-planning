import { supabase } from "@/lib/supabase";
import { MealPlan, toMealPlan } from "@/types/meal-plan";

export class MealPlanService {

  /**
   * Save a meal plan
   */
  static async saveMealPlan(
    userId: string,
    mealPlanContent: string,
    planName?: string
  ): Promise<MealPlan> {
    if (!userId || !mealPlanContent) {
      throw new Error("User ID and meal plan content are required");
    }

    const timestamp = new Date().toISOString().slice(0, 10);
    const mpName = planName?.trim() || `Meal Plan (${timestamp})`;
    const createdAt = new Date().toISOString();

    const { data, error } = await supabase
      .from("saved_mps")
      .insert([{ username: userId, mp_name: mpName, mp: mealPlanContent, created_at: createdAt }])
      .select()
      .single();

    if (error) {
      // Handle duplicate name constraint
      if (error.code === "23505") {
        const uniqueName = `${mpName}-${Date.now()}`;
        const { data: retryData, error: retryError } = await supabase
          .from("saved_mps")
          .insert([{ username: userId, mp_name: uniqueName, mp: mealPlanContent, created_at: createdAt }])
          .select()
          .single();

        if (retryError || !retryData) {
          throw new Error(`Failed to save meal plan: ${retryError?.message}`);
        }
        return toMealPlan(retryData);  // ✅ safe cast — guarantees numeric id
      }
      throw new Error(`Failed to save meal plan: ${error.message}`);
    }

    if (!data) throw new Error("Meal plan save returned empty response");
    return toMealPlan(data);  // ✅ safe cast
  }

  /**
   * Get meal plans for a user
   */
  static async getMealPlans(userId: string): Promise<MealPlan[]> {
    if (!userId) throw new Error("User ID is required");

    const { data, error } = await supabase
      .from("saved_mps")
      .select("*")
      .eq("username", userId)
      .order("created_at", { ascending: false });

    if (error) throw new Error(`Failed to fetch meal plans: ${error.message}`);

    // ✅ toMealPlan guarantees each plan has a real numeric id — no fake composite ids
    return (data || []).map(toMealPlan);
  }

  /**
   * Update meal plan name
   */
  static async updateMealPlanName(
    planId: number,
    newName: string,
    userId: string
  ): Promise<MealPlan> {
    if (!planId || !newName || !userId) {
      throw new Error("Plan ID, new name, and user ID are required");
    }

    const { data, error } = await supabase
      .from("saved_mps")
      .update({ mp_name: newName })
      .eq("id", planId)
      .eq("username", userId)
      .select()
      .single();

    if (error) throw new Error(`Failed to update meal plan: ${error.message}`);
    if (!data) throw new Error("Meal plan update returned empty response");
    return toMealPlan(data);  // ✅ safe cast
  }

  /**
   * Delete a meal plan
   */
  static async deleteMealPlan(planId: number, userId: string): Promise<void> {
    if (!planId || !userId) {
      throw new Error("Plan ID and user ID are required");
    }

    const { error } = await supabase
      .from("saved_mps")
      .delete()
      .eq("id", planId)
      .eq("username", userId);

    if (error) throw new Error(`Failed to delete meal plan: ${error.message}`);
  }

  /**
   * Count meal plans
   */
  static async getMealPlanCount(userId: string): Promise<number> {
    if (!userId) throw new Error("User ID is required");

    const { count, error } = await supabase
      .from("saved_mps")
      .select("*", { count: "exact", head: true })
      .eq("username", userId);

    if (error) throw new Error(`Failed to count meal plans: ${error.message}`);
    return count || 0;
  }
}