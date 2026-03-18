import { supabase } from "./supabase";
import { Session, User } from "@supabase/supabase-js";

/**
 * Get the current session
 */
export async function getSession(): Promise<Session | null> {

  const { data, error } = await supabase.auth.getSession();

  if (error) {
    console.error("Error getting session:", error.message);
    return null;
  }

  return data.session;
}


/**
 * Get the currently authenticated user
 */
export async function getCurrentUser(): Promise<User | null> {

  const { data, error } = await supabase.auth.getUser();

  if (error) {
    console.error("Error getting current user:", error.message);
    return null;
  }

  return data.user;
}