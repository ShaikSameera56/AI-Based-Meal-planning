import { NextRequest, NextResponse } from "next/server";
import { saveMealPlan } from "@/lib/meal-plan";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body) {
      return NextResponse.json(
        { success: false, error: "Invalid request body" },
        { status: 400 }
      );
    }

    const { userId, mealPlanContent, planName } = body;

    console.log("Save meal plan request:", {
      userId: userId ? "present" : "missing",
      contentLength: mealPlanContent?.length || 0,
      planName: planName || "not provided",
    });

    if (!userId) {
      return NextResponse.json(
        { success: false, error: "User ID is required" },
        { status: 400 }
      );
    }

    if (!mealPlanContent) {
      return NextResponse.json(
        { success: false, error: "Meal plan content is required" },
        { status: 400 }
      );
    }

    const result = await saveMealPlan(userId, mealPlanContent, planName);

    return NextResponse.json({
      success: true,
      mealPlan: result,
    });

  } catch (error) {
    console.error("Save meal plan API error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to save meal plan",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}