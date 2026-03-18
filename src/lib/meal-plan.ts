/**
 * lib/meal-plan.ts
 *
 * ✅ This file now delegates entirely to MealPlanService.
 *
 * Previously this file had its own Supabase calls that OVERWROTE the real
 * numeric id from Supabase with a fake composite string like "0-Meal Plan #1".
 * That caused:
 *   - View Plan dialog to show blank content (selectedPlan was undefined)
 *   - updateMealPlanName / deleteMealPlan to silently fail (Number("0-Meal Plan #1") = NaN)
 *   - React key warnings when list order shifted after deletes
 *
 * MealPlanService already does all of this correctly using the real numeric id.
 */

import { MealPlanService } from "@/services/meal-plan-service";

export async function saveMealPlan(
  userId: string,
  mealPlanContent: string,
  planName?: string
) {
  return MealPlanService.saveMealPlan(userId, mealPlanContent, planName);
}

export async function getSavedMealPlans(userId: string) {
  // ✅ Returns real Supabase rows with real numeric ids — no fake id generation
  return MealPlanService.getMealPlans(userId);
}

export async function updateMealPlanName(id: string, newName: string) {
  // id here comes from chat-interface.tsx getSavedMealPlanCount — unused in context
  return MealPlanService.updateMealPlanName(Number(id), newName, "");
}

export async function getSavedMealPlanCount(userId: string): Promise<number> {
  return MealPlanService.getMealPlanCount(userId);
}