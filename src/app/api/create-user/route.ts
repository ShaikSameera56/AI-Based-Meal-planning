import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, username } = body;

    if (!email || !password || !username) {
      return NextResponse.json(
        { error: "Email, username, and password are required" },
        { status: 400 }
      );
    }

    // Create user in Supabase Auth
    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

    if (error) {
      console.error("Supabase auth error:", error);

      if (error.message.includes("already registered")) {
        return NextResponse.json(
          { error: "User already exists" },
          { status: 409 }
        );
      }

      return NextResponse.json(
        { error: "Failed to create user", details: error.message },
        { status: 500 }
      );
    }

    const userId = data.user.id;

    // Insert profile into users table
    const { error: profileError } = await supabaseAdmin
      .from("users")
      .insert([
        {
          id: userId,
          username,
          email,
        },
      ]);

    if (profileError) {
      console.error("Profile insert error:", profileError);
    }

    return NextResponse.json({
      success: true,
      userId,
    });

  } catch (error) {
    console.error("Create user route error:", error);

    return NextResponse.json(
      {
        error: "Server error",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}