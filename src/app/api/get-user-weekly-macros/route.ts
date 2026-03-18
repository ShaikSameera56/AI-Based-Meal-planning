import { NextRequest, NextResponse } from "next/server";

const FASTAPI_URL =
  process.env.NEXT_PUBLIC_FASTAPI_URL ||
  process.env.FASTAPI_URL ||
  "http://127.0.0.1:8000";

type RouteParams = {
  params: {
    username: string;
  };
};

export async function GET(
  req: NextRequest,
  { params }: RouteParams
) {
  try {
    const { username } = params;

    if (!username) {
      return NextResponse.json(
        { success: false, error: "Username is required" },
        { status: 400 }
      );
    }

    const targetUrl = `${FASTAPI_URL}/get-user-weekly-macros/${username}`;
    console.log("Forwarding weekly macros request to:", targetUrl);

    const response = await fetch(targetUrl, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });

    // ✅ Read raw text before parsing so we can debug non-JSON responses
    const rawText = await response.text();
    console.log("FastAPI weekly macros status:", response.status);

    let data: any;
    try {
      data = JSON.parse(rawText);
    } catch {
      console.error("FastAPI returned non-JSON:", rawText.slice(0, 300));
      return NextResponse.json(
        { success: false, error: `FastAPI error: ${rawText.slice(0, 100)}` },
        { status: 502 }
      );
    }

    if (!response.ok) {
      return NextResponse.json(
        { success: false, error: data?.detail || "Failed to fetch weekly macros" },
        { status: response.status }
      );
    }

    return NextResponse.json(data);

  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("get-user-weekly-macros route error:", message);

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