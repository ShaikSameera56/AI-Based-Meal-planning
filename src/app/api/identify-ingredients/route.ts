import { NextRequest, NextResponse } from "next/server";

const FASTAPI_URL =
  process.env.NEXT_PUBLIC_FASTAPI_URL ||
  process.env.FASTAPI_URL ||
  "http://127.0.0.1:8000";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: "No image provided" },
        { status: 400 }
      );
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { success: false, error: "File must be an image" },
        { status: 400 }
      );
    }

    console.log("🔀 Proxying to FastAPI:", `${FASTAPI_URL}/identify-ingredients`);
    console.log("   File name :", file.name);
    console.log("   File type :", file.type);
    console.log("   File size :", file.size, "bytes");

    const apiFormData = new FormData();
    apiFormData.append("file", file);

    // ✅ Do NOT set Content-Type header — fetch sets multipart boundary automatically
    const response = await fetch(`${FASTAPI_URL}/identify-ingredients`, {
      method: "POST",
      body: apiFormData,
    });

    // ✅ Always read raw text before parsing so we can debug FastAPI errors
    const rawText = await response.text();
    console.log("📥 FastAPI status:", response.status);
    console.log("📥 FastAPI response:", rawText.slice(0, 500));

    // ✅ Safely parse JSON from FastAPI
    let data: any;
    try {
      data = JSON.parse(rawText);
    } catch {
      console.error("❌ FastAPI returned non-JSON:", rawText.slice(0, 300));
      return NextResponse.json(
        {
          success: false,
          error: `FastAPI returned an unexpected response: ${rawText.slice(0, 100)}`,
        },
        { status: 502 }
      );
    }

    if (!response.ok) {
      // ✅ Forward the real FastAPI error message to the frontend
      const errorMsg = data?.detail || data?.error || `FastAPI error (${response.status})`;
      console.error("❌ FastAPI error:", errorMsg);
      return NextResponse.json(
        { success: false, error: errorMsg },
        { status: response.status }
      );
    }

    return NextResponse.json(data);

  } catch (error) {
    // ✅ Network error — FastAPI is likely not running
    const message = error instanceof Error ? error.message : String(error);
    console.error("❌ Proxy route error:", message);

    return NextResponse.json(
      {
        success: false,
        error: message.includes("ECONNREFUSED")
          ? `Cannot connect to backend at ${FASTAPI_URL}. Is FastAPI running?`
          : `Server error: ${message}`,
      },
      { status: 500 }
    );
  }
}