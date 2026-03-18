export interface MealPlan {
  id: number            // ✅ strict number — never string, never undefined
  username: string
  mp_name: string
  mp: string
  created_at?: string
}

// Helper to safely extract a numeric id from a Supabase row
// Use this anywhere you receive `data as MealPlan` from Supabase
export function toMealPlan(row: Record<string, unknown>): MealPlan {
  const id = Number(row.id);
  if (!id || isNaN(id)) throw new Error(`Invalid meal plan id: ${row.id}`);
  return {
    id,
    username: String(row.username ?? ""),
    mp_name: String(row.mp_name ?? ""),
    mp: String(row.mp ?? ""),
    created_at: row.created_at ? String(row.created_at) : undefined,
  };
}

export interface MealPlanDay {
  date: string
  meals: {
    [meal: string]: {
      recipe: string
      ingredients: string[]
    }
  }
}