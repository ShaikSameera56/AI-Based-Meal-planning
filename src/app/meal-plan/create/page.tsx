"use client";

import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import IngredientsUploader from "@/components/meal-plan/ingredients-uploader";
import DietaryPreferences from "@/components/meal-plan/dietary-preferences";
import ProteinTarget from "@/components/meal-plan/protein-target";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowLeft, Check } from "lucide-react";
import { useUserId } from "@/hooks/use-user-id";

interface MealPlanData {
  ingredients: string[];
  dietaryPreferences: string[];
  allergies: string[];
  proteinTarget: number;
}

const STEPS = [
  { title: "Upload Ingredients", description: "Upload an image or add ingredients manually" },
  { title: "Dietary & Allergy Info", description: "Select dietary preferences and allergies" },
  { title: "Protein Target", description: "Set your daily protein goal" },
  { title: "Review & Generate", description: "" },
];

export default function CreateMealPlanPage() {

  const router = useRouter();
  const { userId } = useUserId();

  const [currentStep, setCurrentStep] = useState(0);

  const [ingredients, setIngredients] = useState<string[]>([]);
  const [manualIngredients, setManualIngredients] = useState<string[]>([]);

  const [dietaryPreferences, setDietaryPreferences] = useState<string[]>([]);
  const [allergies, setAllergies] = useState<string[]>([]);

  const [proteinTarget, setProteinTarget] = useState(100);

  const [validationError, setValidationError] = useState("");

  // Merge ingredients safely
  const allIngredients = [
    ...new Set(
      [...ingredients, ...manualIngredients]
        .map((i) => i.trim().toLowerCase())
        .filter(Boolean)
    ),
  ];

  const handleDietaryPreferencesChange = useCallback(
    (prefs: string[], allergyList: string[]) => {
      setDietaryPreferences(prefs);
      setAllergies(allergyList);
    },
    []
  );

  const goToStep = (stepIndex: number) => {

    if (stepIndex > 0 && allIngredients.length === 0) {
      const error = "Please add at least one ingredient.";
      setValidationError(error);
      toast.error(error);
      return;
    }

    setValidationError("");
    setCurrentStep(stepIndex);
  };

  const handleNext = () => {

    if (currentStep === 0 && allIngredients.length === 0) {
      const error = "Please add at least one ingredient.";
      setValidationError(error);
      toast.error(error);
      return;
    }

    setValidationError("");
    setCurrentStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setValidationError("");
    setCurrentStep((prev) => prev - 1);
  };

  const handleGenerateMealPlan = () => {

    if (allIngredients.length === 0) {
      const error = "Please add at least one ingredient.";
      setValidationError(error);
      toast.error(error);
      return;
    }

    const mealPlanData: MealPlanData = {
      ingredients: allIngredients,
      dietaryPreferences,
      allergies,
      proteinTarget,
    };

    localStorage.setItem("mealPlanData", JSON.stringify(mealPlanData));

    const params = new URLSearchParams();

    params.set("ingredients", allIngredients.join(","));

    if (dietaryPreferences.length)
      params.set("dietaryRestrictions", dietaryPreferences.join(","));

    if (allergies.length)
      params.set("allergies", allergies.join(","));

    params.set("proteinTarget", proteinTarget.toString());

    if (userId)
      params.set("userId", userId);

    router.push(`/meal-plan/chat?${params.toString()}`);
  };

  const renderStepContent = () => {

    switch (currentStep) {

      case 0:
        return (
          <>
            <IngredientsUploader
              existingIngredients={ingredients}
              onIngredientsChange={setIngredients}
              manualIngredients={manualIngredients}
              onManualIngredientsChange={setManualIngredients}
            />
            {validationError && <p className="text-red-500 mt-2">{validationError}</p>}
          </>
        );

      case 1:
        return (
          <DietaryPreferences
            existingData={{
              preferences: dietaryPreferences,
              allergies,
            }}
            onPreferencesChange={handleDietaryPreferencesChange}
          />
        );

      case 2:
        return (
          <ProteinTarget
            initialTarget={proteinTarget}
            onTargetChange={setProteinTarget}
          />
        );

      case 3:
        return (
          <div className="space-y-4 text-white">

            <div>
              <h4 className="font-semibold">Ingredients</h4>
              <p>{allIngredients.join(", ")}</p>
            </div>

            <div>
              <h4 className="font-semibold">Dietary Preferences</h4>
              <p>{dietaryPreferences.join(", ") || "None"}</p>
            </div>

            <div>
              <h4 className="font-semibold">Allergies</h4>
              <p>{allergies.join(", ") || "None"}</p>
            </div>

            <div>
              <h4 className="font-semibold">Protein Target</h4>
              <p>{proteinTarget} g</p>
            </div>

          </div>
        );

      default:
        return null;
    }
  };

  const progress = (currentStep / (STEPS.length - 1)) * 100;

  return (

    <div className="min-h-screen bg-linear-to-b from-gray-900 to-slate-800 text-white">

      <div className="container mx-auto px-4 py-8">

        <div className="flex items-center mb-8 border-b border-gray-700 pb-4">

          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="bg-linear-to-r from-blue-600 to-emerald-600 p-1 rounded">
              <ArrowLeft size={20} />
            </div>
            <span className="text-3xl font-bold">Create Meal Plan</span>
          </Link>

        </div>

        {/* Step indicator */}

        <div className="max-w-3xl mx-auto mb-8">

          <div className="flex justify-between mb-4">

            {STEPS.map((step, index) => (

              <div
                key={index}
                onClick={() => goToStep(index)}
                className="flex flex-col items-center cursor-pointer"
              >

                <div className={`w-10 h-10 flex items-center justify-center rounded-full
                  ${index < currentStep ? "bg-green-500"
                    : index === currentStep ? "bg-blue-500 border border-white"
                    : "bg-gray-700"}`}>

                  {index < currentStep ? <Check size={16} /> : index + 1}

                </div>

                <span className="text-sm mt-1">{step.title}</span>

              </div>

            ))}

          </div>

          <div className="h-2 bg-gray-700 rounded">
            <div
              className="h-2 bg-linear-to-r from-blue-600 to-emerald-600"
              style={{ width: `${progress}%` }}
            />
          </div>

        </div>

        {/* Card */}

        <Card className="max-w-3xl mx-auto bg-gray-800/80 border-gray-700">

          <CardHeader>
            <CardTitle>{STEPS[currentStep].title}</CardTitle>
            <p className="text-gray-300">{STEPS[currentStep].description}</p>
          </CardHeader>

          <CardContent>

            {renderStepContent()}

            <div className="flex justify-between mt-8">

              <Button onClick={handleBack} disabled={currentStep === 0}>
                Back
              </Button>

              {currentStep === STEPS.length - 1 ? (
                <Button onClick={handleGenerateMealPlan}>
                  Generate Meal Plan
                </Button>
              ) : (
                <Button onClick={handleNext}>
                  Next
                </Button>
              )}

            </div>

          </CardContent>

        </Card>

      </div>

    </div>

  );
}