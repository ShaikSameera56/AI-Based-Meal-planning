"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Loader2, Plus, Search, Camera, ArrowLeft } from "lucide-react";

import { Input } from "@/components/ui/input";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

/* ---------- TYPES ---------- */

interface Macros {
  calories: number;
  proteins: number;
  fats: number;
  carbs: number;
}

interface Meal {
  id?: string;
  username: string;
  meal_name: string;
  food_name: string;
  calories: number;
  proteins: number;
  fats: number;
  carbs: number;
  date_added: string;
}

interface WeeklySummary {
  weekly_totals: Macros;
  daily_averages: Macros;
  daily_summary: Record<string, any>;
}

/* ---------- COMPONENT ---------- */

export default function NutritionTrackerPage() {
  const [userId, setUserId] = useState("");

  const [todayMeals, setTodayMeals] = useState<Meal[]>([]);
  const [weeklySummary, setWeeklySummary] = useState<WeeklySummary | null>(null);

  const [isLoading, setIsLoading] = useState(true);

  const [isAddingMeal, setIsAddingMeal] = useState(false);
  const [mealType, setMealType] = useState("");
  const [foodName, setFoodName] = useState("");

  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadPreview, setUploadPreview] = useState<string | null>(null);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // FIX: Track whether analysis has been done so Save is only enabled after
  const [macrosAnalyzed, setMacrosAnalyzed] = useState(false);

  const [editableMacros, setEditableMacros] = useState<Macros>({
    calories: 0,
    proteins: 0,
    fats: 0,
    carbs: 0,
  });

  /* ---------- USER ID ---------- */

  useEffect(() => {
    try {
      let id = localStorage.getItem("mealplan_user_id");
      if (!id) {
        id = crypto.randomUUID();
        localStorage.setItem("mealplan_user_id", id);
      }
      setUserId(id);
    } catch (err) {
      console.error("localStorage error", err);
      setUserId(`temp_${Date.now()}`);
    }
  }, []);

  /* ---------- LOAD DATA ---------- */

  useEffect(() => {
    if (userId) loadNutritionData();
  }, [userId]);

  const loadNutritionData = async () => {
    try {
      setIsLoading(true);

      const today = new Date().toISOString().split("T")[0];

      const todayRes = await fetch(`/api/get-user-macros/${userId}?date=${today}`);
      const todayData = await todayRes.json();

      console.log("RAW today meals:", JSON.stringify(todayData));
      setTodayMeals(todayData?.success ? (todayData.macros ?? []) : []);

      setTodayMeals(todayData?.success ? (todayData.macros ?? []) : []);

      const weekRes = await fetch(`/api/get-user-weekly-macros/${userId}`);
      const weekData = await weekRes.json();

      
      

      setWeeklySummary(weekData?.success ? weekData : null);
    } catch (error) {
      console.error("nutrition load error", error);
      toast.error("Failed to load nutrition data");
    } finally {
      setIsLoading(false);
    }
  };

  /* ---------- RESET DIALOG STATE ---------- */

  const resetDialog = () => {
    setMealType("");
    setFoodName("");
    setUploadedFile(null);
    setUploadPreview(null);
    setMacrosAnalyzed(false);
    setEditableMacros({ calories: 0, proteins: 0, fats: 0, carbs: 0 });
  };

  /* ---------- FILE UPLOAD ---------- */

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image");
      return;
    }

    // Reset analysis whenever a new image is picked
    setMacrosAnalyzed(false);
    setEditableMacros({ calories: 0, proteins: 0, fats: 0, carbs: 0 });

    const preview = URL.createObjectURL(file);
    setUploadedFile(file);
    setUploadPreview(preview);
  };

  /* ---------- CLEAN PREVIEW ---------- */

  useEffect(() => {
    return () => {
      if (uploadPreview) URL.revokeObjectURL(uploadPreview);
    };
  }, [uploadPreview]);

  /* ---------- ANALYZE IMAGE ---------- */

  const analyzeImage = async () => {
    if (!uploadedFile) {
      toast.error("Please upload an image first");
      return;
    }
    if (!foodName) {
      toast.error("Please enter the food name first");
      return;
    }

    try {
      setIsAnalyzing(true);

      const formData = new FormData();
      formData.append("file", uploadedFile);
      formData.append("food_name", foodName);

      const res = await fetch("/api/analyze-food-macros", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (data?.success) {
        setEditableMacros({
          calories: data.macros.calories ?? 0,
          proteins: data.macros.proteins ?? data.macros.protein ?? 0,
          fats: data.macros.fats ?? 0,
          carbs: data.macros.carbs ?? 0,
        });

        // FIX: Mark that analysis succeeded so Save button enables
        setMacrosAnalyzed(true);
        toast.success("Image analyzed — review macros below before saving");
      } else {
        toast.error("No nutrition data detected in image");
      }
    } catch (error) {
      console.error("analyze error", error);
      toast.error("Image analysis failed");
    } finally {
      setIsAnalyzing(false);
    }
  };

  /* ---------- SAVE MEAL ---------- */

  const handleAddMeal = async () => {
    if (!mealType || !foodName) {
      toast.error("Please fill in meal type and food name");
      return;
    }

    if (!macrosAnalyzed) {
      toast.error("Please analyze the image before saving");
      return;
    }

    try {
      setIsSaving(true);

      // FIX: Use YYYY-MM-DD format explicitly — never trust toISOString() split alone
      const now = new Date();
      const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

      const mealData = {
        username: userId,
        meal_name: mealType,
        food_name: foodName,
        calories: editableMacros.calories,
        proteins: editableMacros.proteins,
        carbs: editableMacros.carbs,
        fats: editableMacros.fats,
        date_added: today,
      };

      console.log("Saving meal payload:", mealData); // helpful for debugging

      const res = await fetch("/api/save-macros", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mealData),
      });

      // FIX: Don't blindly trust res.ok or data.success — log the raw response first
      const data = await res.json();
      console.log("Save meal response:", res.status, data);

      // FIX: Accept either { success: true } OR a 200 status (handles APIs returning plain strings)
      if (res.ok && (data?.success || typeof data === "string")) {
        toast.success("Meal saved!");
        resetDialog();
        setIsAddingMeal(false);
        loadNutritionData();
      } else {
        const errorMsg = data?.detail ?? data?.message ?? "Failed to save meal";
        toast.error(errorMsg);
      }
    } catch (error) {
      console.error("save meal error", error);
      toast.error("Error saving meal");
    } finally {
      setIsSaving(false);
    }
  };

const handleDeleteMeal = async (mealId: string) => {
  try {
    const res = await fetch(`/api/delete-macro/${mealId}`, {
      method: "DELETE",
    });

    const data = await res.json();

    if (res.ok && data.success) {
      toast.success("Meal deleted");
      loadNutritionData(); // refresh the list
    } else {
      toast.error(data.error ?? "Failed to delete meal");
    }
  } catch (error) {
    console.error("delete error", error);
    toast.error("Error deleting meal");
  }
};


  /* ---------- DAILY TOTALS ---------- */

  const dailyTotals = {
    calories: todayMeals.reduce((s, m) => s + m.calories, 0),
    proteins: todayMeals.reduce((s, m) => s + m.proteins, 0),
    carbs: todayMeals.reduce((s, m) => s + m.carbs, 0),
    fats: todayMeals.reduce((s, m) => s + m.fats, 0),
  };

  /* ---------- UI ---------- */

  return (
    <div className="min-h-screen bg-linear-to-b from-gray-900 to-slate-800 text-white">
      <div className="container mx-auto px-4 py-8">

        {/* HEADER */}
        <div className="flex justify-between items-center mb-8 border-b border-gray-700 pb-4">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="p-1 bg-linear-to-r from-blue-600 to-emerald-600 rounded">
              <ArrowLeft size={22} />
            </div>
            <span className="text-3xl font-bold">Nutrition Tracker</span>
          </Link>

          <Dialog
            open={isAddingMeal}
            onOpenChange={(open) => {
              if (!open) resetDialog();
              setIsAddingMeal(open);
            }}
          >
            <DialogTrigger asChild>
              <Button className="bg-linear-to-r from-blue-600 to-emerald-600">
                <Plus className="mr-2 h-4 w-4" />
                Add Meal
              </Button>
            </DialogTrigger>

            <DialogContent className="bg-gray-800 border-gray-700 overflow-y-auto max-h-[90vh]">
              <DialogHeader>
                <DialogTitle>Add Meal</DialogTitle>
              </DialogHeader>

              <div className="space-y-4">

                {/* Step 1: Meal type */}
                <Select value={mealType} onValueChange={setMealType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Meal Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="breakfast">Breakfast</SelectItem>
                    <SelectItem value="lunch">Lunch</SelectItem>
                    <SelectItem value="dinner">Dinner</SelectItem>
                    <SelectItem value="snack">Snack</SelectItem>
                  </SelectContent>
                </Select>

                {/* Step 2: Food name */}
                <Input
                  placeholder="Food name (e.g. Grilled Chicken)"
                  value={foodName}
                  onChange={(e) => setFoodName(e.target.value)}
                />

                {/* Step 3: Upload image */}
                <Button
                  variant="outline"
                  onClick={() => document.getElementById("food-upload")?.click()}
                >
                  <Camera className="mr-2 h-4 w-4" />
                  {uploadedFile ? "Change Image" : "Upload Image"}
                </Button>

                <input
                  id="food-upload"
                  type="file"
                  className="hidden"
                  accept="image/*"
                  onChange={handleFileChange}
                />

                {uploadPreview && (
                  <img src={uploadPreview} className="w-full rounded" alt="food preview" />
                )}

                {/* Step 4: Analyze */}
                <Button
                  onClick={analyzeImage}
                  disabled={isAnalyzing || !uploadedFile || !foodName}
                  className="w-full"
                >
                  {isAnalyzing ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Search className="mr-2 h-4 w-4" />
                  )}
                  {isAnalyzing ? "Analyzing..." : "Analyze Image"}
                </Button>

                {/* FIX: Show editable macros after analysis so user can verify */}
                {macrosAnalyzed && (
                  <div className="bg-gray-700 rounded p-3 space-y-2">
                    <p className="text-sm font-semibold text-gray-300">
                      Detected Macros (tap to edit)
                    </p>
                    {(["calories", "proteins", "carbs", "fats"] as (keyof Macros)[]).map((key) => (
                      <div key={key} className="flex items-center gap-2">
                        <label className="text-sm w-20 capitalize text-gray-400">{key}</label>
                        <Input
                          type="number"
                          value={editableMacros[key]}
                          onChange={(e) =>
                            setEditableMacros((prev) => ({
                              ...prev,
                              [key]: parseFloat(e.target.value) || 0,
                            }))
                          }
                          className="h-8 text-sm"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {/* Step 5: Save — only enabled after analysis */}
                <Button
                  onClick={handleAddMeal}
                  disabled={isSaving || !macrosAnalyzed || !mealType || !foodName}
                  className="w-full bg-emerald-600 hover:bg-emerald-700"
                >
                  {isSaving ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  {isSaving ? "Saving..." : "Save Meal"}
                </Button>

              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* LOADING */}
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="animate-spin" />
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
  <CardHeader>
    <CardTitle>Today's Nutrition</CardTitle>
  </CardHeader>
  <CardContent className="space-y-3">
    <div className="space-y-1 mb-3">
      <p>🔥 Calories: <strong>{dailyTotals.calories}</strong></p>
      <p>🥩 Protein: <strong>{dailyTotals.proteins}g</strong></p>
      <p>🍞 Carbs: <strong>{dailyTotals.carbs}g</strong></p>
      <p>🥑 Fat: <strong>{dailyTotals.fats}g</strong></p>
    </div>

    {/* Meal list with delete buttons */}
    <div className="space-y-2 border-t border-gray-700 pt-3">
      {todayMeals.length === 0 ? (
        <p className="text-gray-400 text-sm">No meals logged today</p>
      ) : (
        todayMeals.map((meal) => (
          <div
            key={meal.id}
            className="flex items-center justify-between bg-gray-700 rounded px-3 py-2"
          >
            <div>
              <p className="text-sm font-medium capitalize">{meal.meal_name} — {meal.food_name}</p>
              <p className="text-xs text-gray-400">
                {meal.calories} kcal · {meal.proteins}g P · {meal.carbs}g C · {meal.fats}g F
              </p>
            </div>
            <button
              onClick={() => handleDeleteMeal(meal.id!)}
              className="text-red-400 hover:text-red-300 ml-3"
              title="Delete meal"
            >
              🗑️
            </button>
          </div>
        ))
      )}
    </div>
  </CardContent>
</Card>

            <Card>
              <CardHeader>
                <CardTitle>Weekly Nutrition</CardTitle>
              </CardHeader>
              <CardContent className="space-y-1">
                <p>🔥 Calories: <strong>{weeklySummary?.weekly_totals?.calories ?? 0}</strong></p>
                <p>🥩 Protein: <strong>{weeklySummary?.weekly_totals?.proteins ?? 0}g</strong></p>
                <p>🍞 Carbs: <strong>{weeklySummary?.weekly_totals?.carbs ?? 0}g</strong></p>
                <p>🥑 Fat: <strong>{weeklySummary?.weekly_totals?.fats ?? 0}g</strong></p>
              </CardContent>
            </Card>
          </div>
        )}

      </div>
    </div>
  );
}