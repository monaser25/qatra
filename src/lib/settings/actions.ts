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

export async function updateMarketingSettings(
  _prevState: SettingsActionState,
  formData: FormData,
): Promise<SettingsActionState> {
  const { profile, capabilities } = await getCurrentProfileWithCapabilities();
  if (!profile || !capabilities.isAdmin) {
    return { status: "error", messageKey: "Admin.settings.errors.notAuthorized" };
  }

  const heroObj = {
    badge_en: formData.get("badge_en")?.toString().trim() || null,
    badge_ar: formData.get("badge_ar")?.toString().trim() || null,
    title_en: formData.get("title_en")?.toString().trim() || null,
    title_ar: formData.get("title_ar")?.toString().trim() || null,
    subtitle_en: formData.get("subtitle_en")?.toString().trim() || null,
    subtitle_ar: formData.get("subtitle_ar")?.toString().trim() || null,
    cta_label_en: formData.get("cta_label_en")?.toString().trim() || null,
    cta_label_ar: formData.get("cta_label_ar")?.toString().trim() || null,
  };

  const marqueeEnRaw = formData.get("marquee_en")?.toString() || "";
  const marqueeArRaw = formData.get("marquee_ar")?.toString() || "";

  const enLines = marqueeEnRaw.split("\n").map(l => l.trim());
  const arLines = marqueeArRaw.split("\n").map(l => l.trim());
  const maxLen = Math.max(enLines.length, arLines.length);

  // Zip the two textareas by line index: skip a row only when both sides are
  // blank, and fall back to the other language when one side is missing.
  const marqueeArr: { en: string; ar: string }[] = [];
  for (let i = 0; i < maxLen; i++) {
    const en = enLines[i] || "";
    const ar = arLines[i] || "";
    if (!en && !ar) continue;
    marqueeArr.push({ en: en || ar, ar: ar || en });
  }


  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("site_settings")
      .upsert(
        [
          {
            key: "public_hero",
            value: heroObj as unknown as Json,
            updated_by: profile.id,
            updated_at: new Date().toISOString(),
          },
          {
            key: "public_marquee",
            value: marqueeArr as unknown as Json,
            updated_by: profile.id,
            updated_at: new Date().toISOString(),
          }
        ],
        { onConflict: "key" },
      );

    if (error) {
      console.error("[updateMarketingSettings] DB error:", error.code, error.message);
      return { status: "error", messageKey: "Admin.settings.errors.database" };
    }
  } catch (err) {
    console.error("[updateMarketingSettings] Unexpected error:", err);
    return { status: "error", messageKey: "Admin.settings.errors.database" };
  }

  for (const locale of routing.locales) {
    revalidatePath(`/${locale}`);
    revalidatePath(`/${locale}/services`);
  }

  return { status: "success", messageKey: "Admin.settings.success" };
}
