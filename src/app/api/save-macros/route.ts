import { NextRequest, NextResponse } from "next/server";

const FASTAPI_URL =
  process.env.NEXT_PUBLIC_FASTAPI_URL ||
  process.env.FASTAPI_URL ||
  "http://127.0.0.1:8000";

export async function POST(req: NextRequest) {
  try {
    const data = await req.json();

    if (!data.username) {
      return NextResponse.json(
        { success: false, error: "Username is required" },
        { status: 400 }
      );
    }

    // ✅ Always generate a valid date — never trust what comes from frontend
    const today = new Date();
    const dateAdded = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

    const sanitizedData = {
      username: data.username,
      meal_name: data.meal_name,
      food_name: data.food_name,
      calories: Math.round(Number(data.calories) || 0),
      proteins: Math.round(Number(data.proteins) || 0),
      fats: Math.round(Number(data.fats) || 0),
      carbs: Math.round(Number(data.carbs) || 0),
      date_added: dateAdded, // ✅ always a valid YYYY-MM-DD string
    };

    console.log("Sending to FastAPI:", sanitizedData);

    const response = await fetch(`${FASTAPI_URL}/save-macros`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(sanitizedData),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("FastAPI error:", errorText);
      return NextResponse.json(
        { success: false, error: errorText },
        { status: response.status }
      );
    }

    const result = await response.json();
    return NextResponse.json(result);

  } catch (error) {
    console.error("Save macros route error:", error);
    return NextResponse.json(
      { success: false, error: "Server error while saving macros" },
      { status: 500 }
    );
  }
}