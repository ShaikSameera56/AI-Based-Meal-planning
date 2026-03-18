import { NextRequest, NextResponse } from "next/server";

const FASTAPI_URL =
  process.env.NEXT_PUBLIC_FASTAPI_URL ||
  process.env.FASTAPI_URL ||
  "http://127.0.0.1:8000";

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }  // ✅ Promise in Next.js 15
) {
  try {
    const { id } = await params;  // ✅ must be awaited

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Macro ID is required" },
        { status: 400 }
      );
    }

    const response = await fetch(`${FASTAPI_URL}/delete-macro/${id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("FastAPI delete error:", errorText);
      return NextResponse.json(
        { success: false, error: errorText },
        { status: response.status }
      );
    }

    const result = await response.json();
    return NextResponse.json(result);

  } catch (error) {
    console.error("Delete macro route error:", error);
    return NextResponse.json(
      { success: false, error: "Server error while deleting macro" },
      { status: 500 }
    );
  }
}