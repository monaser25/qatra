"use server";

import { revalidatePath } from "next/cache";
import { routing } from "@/i18n/routing";
import { getCurrentProfileWithCapabilities } from "@/lib/auth/capabilities";
import type { Profile } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import type { Json } from "@/lib/supabase/database.types";

export type SettingsActionState = {
  status: "idle" | "success" | "error";
  messageKey: string | null;
};

export type InlineSettingsActionResult =
  | { ok: true }
  | { ok: false; error: string };

function normalizeInlinePartial(partial: Record<string, string | null>) {
  return Object.fromEntries(
    Object.entries(partial).map(([key, value]) => [
      key,
      typeof value === "string" ? value.trim() || null : null,
    ]),
  ) as Record<string, string | null>;
}

function jsonObject(value: Json | null | undefined) {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, Json | undefined>;
  }

  return {};
}

type RequireAdminProfileResult =
  | { profile: Profile }
  | { error: string };

async function requireAdminProfile(): Promise<RequireAdminProfileResult> {
  const { profile, capabilities } = await getCurrentProfileWithCapabilities();
  if (!profile || !capabilities.isAdmin) {
    return { error: "Admin.settings.errors.notAuthorized" };
  }

  return { profile };
}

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

export async function saveHeroInline(
  partial: Record<string, string | null>,
): Promise<InlineSettingsActionResult> {
  const admin = await requireAdminProfile();
  if ("error" in admin) {
    return { ok: false, error: admin.error };
  }

  try {
    const supabase = await createClient();
    const { data, error: readError } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", "public_hero")
      .maybeSingle();

    if (readError) {
      console.error("[saveHeroInline] DB read error:", readError.code, readError.message);
      return { ok: false, error: "Admin.settings.errors.database" };
    }

    const value = {
      ...jsonObject(data?.value),
      ...normalizeInlinePartial(partial),
    };

    const { error } = await supabase
      .from("site_settings")
      .upsert(
        {
          key: "public_hero",
          value: value as unknown as Json,
          updated_by: admin.profile.id,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "key" },
      );

    if (error) {
      console.error("[saveHeroInline] DB write error:", error.code, error.message);
      return { ok: false, error: "Admin.settings.errors.database" };
    }
  } catch (err) {
    console.error("[saveHeroInline] Unexpected error:", err);
    return { ok: false, error: "Admin.settings.errors.database" };
  }

  for (const locale of routing.locales) {
    revalidatePath(`/${locale}`);
  }

  return { ok: true };
}

function marqueeItemsFromInput(
  input: { en: string; ar: string }[] | Record<string, string>,
) {
  if (!Array.isArray(input)) {
    const enLines = (input.marquee_en || "").split("\n").map((line) => line.trim());
    const arLines = (input.marquee_ar || "").split("\n").map((line) => line.trim());
    const maxLen = Math.max(enLines.length, arLines.length);

    const items: { en: string; ar: string }[] = [];
    for (let index = 0; index < maxLen; index++) {
      const en = enLines[index] || "";
      const ar = arLines[index] || "";
      if (!en && !ar) continue;
      items.push({ en: en || ar, ar: ar || en });
    }

    return items;
  }

  return input
    .map((item) => {
      const en = typeof item?.en === "string" ? item.en.trim() : "";
      const ar = typeof item?.ar === "string" ? item.ar.trim() : "";
      return { en, ar };
    })
    .filter((item) => item.en || item.ar)
    .map((item) => ({
      en: item.en || item.ar,
      ar: item.ar || item.en,
    }));
}

export async function saveMarqueeInline(
  items: { en: string; ar: string }[],
): Promise<InlineSettingsActionResult>;
export async function saveMarqueeInline(
  values: Record<string, string>,
): Promise<InlineSettingsActionResult>;
export async function saveMarqueeInline(
  input: { en: string; ar: string }[] | Record<string, string>,
): Promise<InlineSettingsActionResult> {
  const admin = await requireAdminProfile();
  if ("error" in admin) {
    return { ok: false, error: admin.error };
  }

  const value = marqueeItemsFromInput(input);

  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("site_settings")
      .upsert(
        {
          key: "public_marquee",
          value: value as unknown as Json,
          updated_by: admin.profile.id,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "key" },
      );

    if (error) {
      console.error("[saveMarqueeInline] DB write error:", error.code, error.message);
      return { ok: false, error: "Admin.settings.errors.database" };
    }
  } catch (err) {
    console.error("[saveMarqueeInline] Unexpected error:", err);
    return { ok: false, error: "Admin.settings.errors.database" };
  }

  for (const locale of routing.locales) {
    revalidatePath(`/${locale}`);
    revalidatePath(`/${locale}/services`);
  }

  return { ok: true };
}

export async function saveContactInline(
  partial: Record<string, string | null>,
): Promise<InlineSettingsActionResult> {
  const admin = await requireAdminProfile();
  if ("error" in admin) {
    return { ok: false, error: admin.error };
  }

  try {
    const supabase = await createClient();
    const { data, error: readError } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", "public_contact")
      .maybeSingle();

    if (readError) {
      console.error("[saveContactInline] DB read error:", readError.code, readError.message);
      return { ok: false, error: "Admin.settings.errors.database" };
    }

    const value = {
      ...jsonObject(data?.value),
      ...normalizeInlinePartial(partial),
    };

    const { error } = await supabase
      .from("site_settings")
      .upsert(
        {
          key: "public_contact",
          value: value as unknown as Json,
          updated_by: admin.profile.id,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "key" },
      );

    if (error) {
      console.error("[saveContactInline] DB write error:", error.code, error.message);
      return { ok: false, error: "Admin.settings.errors.database" };
    }
  } catch (err) {
    console.error("[saveContactInline] Unexpected error:", err);
    return { ok: false, error: "Admin.settings.errors.database" };
  }

  for (const locale of routing.locales) {
    revalidatePath(`/${locale}`);
    revalidatePath(`/${locale}/contact`);
  }

  return { ok: true };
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
