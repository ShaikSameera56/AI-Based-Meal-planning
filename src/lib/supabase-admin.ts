import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL as string;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY as string;

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error("Missing Supabase admin environment variables");
}

/**
 * Supabase Admin Client
 * WARNING: Server-side use only
 */
export const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey);

/**
 * Create a user record in the database
 */
export async function createUser(
  userId: string,
  username: string,
  email: string
) {

  const { error } = await supabaseAdmin
    .from("users")
    .insert([{ id: userId, username, email }]);

  if (error) {
    console.error("Error creating user:", error.message);
    throw error;
  }

  return { success: true };
}


/**
 * Find user by username
 */
export async function findUserByUsername(username: string) {

  const { data, error } = await supabaseAdmin
    .from("users")
    .select("id, email")
    .eq("username", username)
    .single();

  if (error) {

    if (error.code === "PGRST116") {
      return null;
    }

    throw error;
  }

  return data;
}