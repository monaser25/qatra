"use server";

import { redirect } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

import { createClient } from "./server";

type Locale = (typeof routing.locales)[number];

/** Sign the current user out and clear the Supabase auth cookies. */
export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
}

export async function signOutAndRedirect(locale: Locale) {
  await signOut();
  redirect({ href: "/admin/login", locale });
}
