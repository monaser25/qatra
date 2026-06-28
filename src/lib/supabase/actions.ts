"use server";

import { createClient } from "./server";

/**
 * Sign the current user out (clears the Supabase auth cookies). Scaffold helper
 * for the future dashboard logout control; not yet wired to any UI.
 */
export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
}
