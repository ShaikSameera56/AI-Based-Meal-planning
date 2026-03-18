import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();

    const apiUrl =
      process.env.NEXT_PUBLIC_FASTAPI_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      "http://localhost:8000";

    const response = await fetch(`${apiUrl}/analyze-food-macros`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`FastAPI error ${response.status}:`, errorText);
      return NextResponse.json(
        { success: false, error: `Analysis failed: ${errorText}` },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);

  } catch (error) {
    console.error("Route error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to connect to analysis service" },
      { status: 502 }
    );
  }
}