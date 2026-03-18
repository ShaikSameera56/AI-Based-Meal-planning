"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { X, Plus } from "lucide-react";

const COMMON_RESTRICTIONS = [
  "Vegetarian",
  "Vegan",
  "Diabetic",
  "Gluten Free",
  "Dairy Free",
  "Keto",
  "Low Carb",
  "Low Fat",
];

const COMMON_ALLERGIES = [
  "Peanuts",
  "Tree Nuts",
  "Dairy",
  "Eggs",
  "Fish",
  "Shellfish",
  "Soy",
  "Wheat",
];

type DietaryPreferencesProps = {
  existingData: {
    preferences: string[];
    allergies: string[];
  };
  onPreferencesChange: (preferences: string[], allergies: string[]) => void;
};

export default function DietaryPreferences({
  existingData,
  onPreferencesChange,
}: DietaryPreferencesProps) {
  const [dietaryRestrictions, setDietaryRestrictions] = useState<string[]>(
    existingData?.preferences || []
  );

  const [allergies, setAllergies] = useState<string[]>(
    existingData?.allergies || []
  );

  const [newRestriction, setNewRestriction] = useState("");
  const [newAllergy, setNewAllergy] = useState("");

  useEffect(() => {
    setDietaryRestrictions(existingData.preferences || []);
    setAllergies(existingData.allergies || []);
  }, [existingData]);

  useEffect(() => {
    onPreferencesChange(dietaryRestrictions, allergies);
  }, [dietaryRestrictions, allergies, onPreferencesChange]);

  const toggleRestriction = (value: string) => {
    setDietaryRestrictions((prev) =>
      prev.includes(value)
        ? prev.filter((r) => r !== value)
        : [...prev, value]
    );
  };

  const toggleAllergy = (value: string) => {
    setAllergies((prev) =>
      prev.includes(value)
        ? prev.filter((a) => a !== value)
        : [...prev, value]
    );
  };

  const addRestriction = () => {
    const value = newRestriction.trim();
    if (!value) return;

    if (!dietaryRestrictions.some((r) => r.toLowerCase() === value.toLowerCase())) {
      setDietaryRestrictions((prev) => [...prev, value]);
    }

    setNewRestriction("");
  };

  const addAllergy = () => {
    const value = newAllergy.trim();
    if (!value) return;

    if (!allergies.some((a) => a.toLowerCase() === value.toLowerCase())) {
      setAllergies((prev) => [...prev, value]);
    }

    setNewAllergy("");
  };

  const removeRestriction = (value: string) => {
    setDietaryRestrictions((prev) => prev.filter((r) => r !== value));
  };

  const removeAllergy = (value: string) => {
    setAllergies((prev) => prev.filter((a) => a !== value));
  };

  const customRestrictions = dietaryRestrictions.filter(
    (r) => !COMMON_RESTRICTIONS.includes(r)
  );

  const customAllergies = allergies.filter(
    (a) => !COMMON_ALLERGIES.includes(a)
  );

  return (
    <div className="space-y-8 text-white">
      {/* Restrictions */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium">Dietary Restrictions</h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {COMMON_RESTRICTIONS.map((restriction) => (
            <div key={restriction} className="flex items-center space-x-2">
              <Checkbox
                checked={dietaryRestrictions.includes(restriction)}
                onCheckedChange={() => toggleRestriction(restriction)}
              />
              <Label className="text-sm cursor-pointer">{restriction}</Label>
            </div>
          ))}
        </div>

        <div className="flex gap-2">
          <Input
            placeholder="Add restriction"
            value={newRestriction}
            onChange={(e) => setNewRestriction(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addRestriction()}
          />

          <Button onClick={addRestriction}>
            <Plus className="h-4 w-4 mr-2" />
            Add
          </Button>
        </div>

        {customRestrictions.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {customRestrictions.map((item) => (
              <div
                key={item}
                className="bg-gray-600 px-2 py-1 rounded flex items-center gap-1 text-xs"
              >
                {item}
                <X
                  className="h-3 w-3 cursor-pointer"
                  onClick={() => removeRestriction(item)}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Allergies */}
      <div className="space-y-4">
        <h3 className="text-lg font-medium">Allergies</h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {COMMON_ALLERGIES.map((allergy) => (
            <div key={allergy} className="flex items-center space-x-2">
              <Checkbox
                checked={allergies.includes(allergy)}
                onCheckedChange={() => toggleAllergy(allergy)}
              />
              <Label className="text-sm cursor-pointer">{allergy}</Label>
            </div>
          ))}
        </div>

        <div className="flex gap-2">
          <Input
            placeholder="Add allergy"
            value={newAllergy}
            onChange={(e) => setNewAllergy(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addAllergy()}
          />

          <Button onClick={addAllergy}>
            <Plus className="h-4 w-4 mr-2" />
            Add
          </Button>
        </div>

        {customAllergies.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {customAllergies.map((item) => (
              <div
                key={item}
                className="bg-gray-600 px-2 py-1 rounded flex items-center gap-1 text-xs"
              >
                {item}
                <X
                  className="h-3 w-3 cursor-pointer"
                  onClick={() => removeAllergy(item)}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}