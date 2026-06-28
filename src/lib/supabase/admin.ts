import "server-only";

import { createClient as createSupabaseClient } from "@supabase/supabase-js";

import type { Database } from "./database.types";

/**
 * Service-role Supabase client — BYPASSES RLS. Server-only and never bundled
 * into client code (`server-only` import + the key is a non-public env var).
 *
 * Use ONLY for trusted backend operations that legitimately need to bypass RLS,
 * e.g. the validated contact-inquiry insert path (Turnstile + rate-limit +
 * server validation, then service-role insert). Do NOT use it as a shortcut for
 * normal user-scoped queries — those must go through the anon/server client so
 * RLS stays in force.
 */
export function createAdminClient() {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceRoleKey) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set (server-only secret)");
  }

  return createSupabaseClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    serviceRoleKey,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
