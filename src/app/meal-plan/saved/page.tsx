"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PencilIcon, X, Save, ArrowLeft, Trash2 } from "lucide-react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import KeyMarkdown from "@/components/utils/key-markdown";
import { useMealPlan } from "@/context/meal-plan-context";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

export default function SavedMealPlansPage() {
  const {
    mealPlans,
    loading,
    updateMealPlanName,
    deleteMealPlan,
    refreshMealPlans,
  } = useMealPlan();

  // ✅ Use number | null — matches the real Supabase numeric id
  const [expandedPlanId, setExpandedPlanId] = useState<number | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [newName, setNewName] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    refreshMealPlans();
  }, []);

  // ✅ Find by numeric id — always stable, never shifts with list order
  const selectedPlan = mealPlans.find((p) => p.id === expandedPlanId) ?? null;

  const handleEditName = (id: number, name: string) => {
    setEditingId(id);
    setNewName(name);
  };

  const handleSaveName = async (id: number) => {
    if (!newName.trim()) {
      toast.error("Name cannot be empty");
      return;
    }
    setIsUpdating(true);
    try {
      await updateMealPlanName(id, newName);  // ✅ passes number directly
      setEditingId(null);
      toast.success("Meal plan updated");
    } catch {
      toast.error("Failed to update meal plan");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeletePlan = async (id: number) => {
    setIsDeleting(true);
    try {
      await deleteMealPlan(id);              // ✅ passes number directly
      toast.success("Meal plan deleted");
      setDeletingId(null);
      if (expandedPlanId === id) setExpandedPlanId(null);
    } catch {
      toast.error("Delete failed");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-b from-gray-900 to-slate-800 text-white">
      <div className="container mx-auto px-4 py-8">

        {/* Header */}
        <div className="flex justify-between items-center mb-8 border-b border-gray-700 pb-4">
          <Link href="/dashboard" className="flex items-center gap-2">
            <ArrowLeft />
            <span className="text-3xl font-bold">My Saved Meal Plans</span>
          </Link>
          <Button asChild>
            <Link href="/meal-plan/create">Create Plan</Link>
          </Button>
        </div>

        {/* Content */}
        {loading && !mealPlans.length ? (
          <div className="flex justify-center py-10">Loading...</div>
        ) : mealPlans.length === 0 ? (
          <p>No saved meal plans yet.</p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {mealPlans.map((plan) => (
              // ✅ Use real numeric id as key — stable, never shifts
              <Card key={plan.id} className="bg-gray-800 border-gray-700">
                <CardHeader className="flex flex-row justify-between">
                  {editingId === plan.id ? (
                    <div className="flex gap-2 w-full">
                      <Input
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleSaveName(plan.id);
                          if (e.key === "Escape") setEditingId(null);
                        }}
                        autoFocus
                      />
                      <Button
                        size="sm"
                        disabled={isUpdating}
                        onClick={() => handleSaveName(plan.id)}
                      >
                        <Save size={16} />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setEditingId(null)}
                      >
                        <X size={16} />
                      </Button>
                    </div>
                  ) : (
                    <>
                      <CardTitle className="truncate max-w-45">
                        {plan.mp_name}
                      </CardTitle>
                      <div className="flex gap-2 shrink-0">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleEditName(plan.id, plan.mp_name)}
                        >
                          <PencilIcon size={16} />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setDeletingId(plan.id)}
                        >
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    </>
                  )}
                </CardHeader>

                <CardContent>
                  <CardDescription>
                    Created{" "}
                    {plan.created_at
                      ? new Date(plan.created_at).toLocaleDateString()
                      : "Unknown date"}
                  </CardDescription>
                  <Button
                    size="sm"
                    className="mt-4"
                    onClick={() => setExpandedPlanId(plan.id)}  // ✅ set numeric id
                  >
                    View Plan
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* View Plan Dialog */}
      <Dialog
        open={expandedPlanId !== null}
        onOpenChange={() => setExpandedPlanId(null)}
      >
        <DialogContent className="bg-gray-900 text-white max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogTitle>
            {selectedPlan?.mp_name ?? "Meal Plan"}
          </DialogTitle>
          {selectedPlan ? (
            <div className="prose prose-invert mt-4">
              {/* ✅ plan.mp is the correct field — content is always here */}
              <KeyMarkdown content={selectedPlan.mp} />
            </div>
          ) : (
            <p className="text-gray-400 mt-4">Loading...</p>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deletingId !== null}
        onOpenChange={() => setDeletingId(null)}
      >
        <DialogContent className="bg-gray-900 text-white max-w-sm">
          <DialogTitle>Delete Meal Plan</DialogTitle>
          <p className="text-gray-300 mt-2">
            Are you sure you want to delete this meal plan? This cannot be
            undone.
          </p>
          <div className="flex gap-3 mt-6 justify-end">
            <Button
              variant="ghost"
              onClick={() => setDeletingId(null)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={isDeleting}
              onClick={() => deletingId !== null && handleDeletePlan(deletingId)}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}