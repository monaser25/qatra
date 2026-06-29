"use server";

import { revalidatePath } from "next/cache";
import { routing } from "@/i18n/routing";
import { getCurrentProfileWithCapabilities } from "@/lib/auth/capabilities";
import { createClient } from "@/lib/supabase/server";
import type { Json } from "@/lib/supabase/database.types";

export type SettingsActionState = {
  status: "idle" | "success" | "error";
  messageKey: string | null;
};

export async function updateContactSettings(
  _prevState: SettingsActionState,
  formData: FormData,
): Promise<SettingsActionState> {
  // 1. Authorization check: must be admin
  const { profile, capabilities } = await getCurrentProfileWithCapabilities();
  if (!profile || !capabilities.isAdmin) {
    return { status: "error", messageKey: "Admin.settings.errors.notAuthorized" };
  }

  // 2. Assemble data fields, trim empty values to null
  const email = formData.get("email")?.toString().trim() || null;
  const phone = formData.get("phone")?.toString().trim() || null;
  const whatsapp = formData.get("whatsapp")?.toString().trim() || null;
  const address_en = formData.get("address_en")?.toString().trim() || null;
  const address_ar = formData.get("address_ar")?.toString().trim() || null;
  const hours_en = formData.get("hours_en")?.toString().trim() || null;
  const hours_ar = formData.get("hours_ar")?.toString().trim() || null;
  const instagram = formData.get("instagram")?.toString().trim() || null;
  const facebook = formData.get("facebook")?.toString().trim() || null;
  const linkedin = formData.get("linkedin")?.toString().trim() || null;
  const behance = formData.get("behance")?.toString().trim() || null;
  const tiktok = formData.get("tiktok")?.toString().trim() || null;
  const youtube = formData.get("youtube")?.toString().trim() || null;
  const cta_text_en = formData.get("cta_text_en")?.toString().trim() || null;
  const cta_text_ar = formData.get("cta_text_ar")?.toString().trim() || null;

  const value = {
    email,
    phone,
    whatsapp,
    address_en,
    address_ar,
    hours_en,
    hours_ar,
    instagram,
    facebook,
    linkedin,
    behance,
    tiktok,
    youtube,
    cta_text_en,
    cta_text_ar,
  };

  try {
    // 3. Upsert via the RLS client
    const supabase = await createClient();
    const { error } = await supabase
      .from("site_settings")
      .upsert(
        {
          key: "public_contact",
          value: value as unknown as Json,
          updated_by: profile.id,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "key" },
      );

    if (error) {
      console.error("[updateContactSettings] DB error:", error.code, error.message);
      return { status: "error", messageKey: "Admin.settings.errors.database" };
    }
  } catch (err) {
    console.error("[updateContactSettings] Unexpected error:", err);
    return { status: "error", messageKey: "Admin.settings.errors.database" };
  }

  // 4. Revalidate public pages
  for (const locale of routing.locales) {
    revalidatePath(`/${locale}`);
    revalidatePath(`/${locale}/contact`);
  }

  return { status: "success", messageKey: "Admin.settings.success" };
}
