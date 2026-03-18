import { NextRequest, NextResponse } from "next/server";

const API_BASE_URL = "http://127.0.0.1:8000";

// Meal plan generation can take 10-30s — set a generous timeout
const FASTAPI_TIMEOUT_MS = 60_000;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (!body?.message) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    // Ensure is_initial_message is always forwarded to FastAPI.
    // The backend uses this to clear conversation history on new sessions
    // and to choose between initial vs follow-up RAG prompts.
    const payload = {
      message: body.message,
      user_id: body.user_id ?? "anonymous",
      is_initial_message: body.is_initial_message ?? false,
    };

    console.log("➡️ Forwarding request to FastAPI:", {
      ...payload,
      message: payload.message.slice(0, 120) + (payload.message.length > 120 ? "..." : ""),
    });

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), FASTAPI_TIMEOUT_MS);

    let response: Response;

    try {
      response = await fetch(`${API_BASE_URL}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
        cache: "no-store",
        signal: controller.signal,
      });
    } catch (fetchError) {
      if (fetchError instanceof Error && fetchError.name === "AbortError") {
        console.error("⏱ FastAPI request timed out after", FASTAPI_TIMEOUT_MS, "ms");
        return NextResponse.json(
          { error: "Request timed out — the meal plan is taking too long to generate. Please try again." },
          { status: 504 }
        );
      }
      // FastAPI is not running or unreachable
      console.error("🔌 Could not reach FastAPI:", fetchError);
      return NextResponse.json(
        { error: "Could not connect to the AI backend. Make sure FastAPI is running on port 8000." },
        { status: 503 }
      );
    } finally {
      clearTimeout(timeoutId);
    }

    if (!response.ok) {
      const errorText = await response.text();
      console.error("❌ FastAPI error:", errorText);
      return NextResponse.json(
        {
          error: "FastAPI request failed",
          details: errorText,
        },
        { status: response.status }
      );
    }

    const data = await response.json();

    // Log whether the backend actually used the vector DB
    console.log("✅ FastAPI response received", {
      used_vector_search: data.used_vector_search,
      recipes_found: data.recipes_found,
      response_length: data.message?.length ?? 0,
    });

    return NextResponse.json(data);

  } catch (error) {
    console.error("🔥 Chat API error:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}