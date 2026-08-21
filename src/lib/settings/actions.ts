"use server";

import { revalidatePath } from "next/cache";
import { routing } from "@/i18n/routing";
import { getCurrentProfileWithCapabilities } from "@/lib/auth/capabilities";
import { isCounterSuffix, isCounterValue } from "@/lib/public/counters";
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
  const { profile, capabilities } = await getCurrentProfileWithCapabilities();
  if (!profile || !capabilities.isAdmin) {
    return { status: "error", messageKey: "Admin.settings.errors.notAuthorized" };
  }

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

// ─── Inline edit helpers (return Editable-compatible shape) ──────────────────

type InlineResult = { ok: true } | { ok: false; error: string };

const INLINE_ERROR = "Admin.inlineEdit.error";

const ABOUT_INLINE_FIELDS = new Set([
  "hero_eyebrow_en", "hero_eyebrow_ar", "hero_title_en", "hero_title_ar",
  "hero_description_en", "hero_description_ar", "story_eyebrow_en", "story_eyebrow_ar",
  "story_title_en", "story_title_ar", "story_p1_en", "story_p1_ar", "story_p2_en",
  "story_p2_ar", "team_size", "countries", "rating", "projects", "brands", "years",
  "retention", "team_visible",
  "studio_image_url", "team_eyebrow_en", "team_eyebrow_ar", "team_title_en",
  "team_title_ar", "member_1_name", "member_1_role_en", "member_1_role_ar",
  "member_1_avatar_url", "member_1_linkedin_url", "member_2_name", "member_2_role_en",
  "member_2_role_ar", "member_2_avatar_url", "member_2_linkedin_url", "member_3_name",
  "member_3_role_en", "member_3_role_ar", "member_3_avatar_url", "member_3_linkedin_url",
  "member_4_name", "member_4_role_en", "member_4_role_ar", "member_4_avatar_url",
  "member_4_linkedin_url",
]);

const ABOUT_URL_FIELDS = new Set([
  "studio_image_url",
  "member_1_avatar_url", "member_1_linkedin_url", "member_2_avatar_url",
  "member_2_linkedin_url", "member_3_avatar_url", "member_3_linkedin_url",
  "member_4_avatar_url", "member_4_linkedin_url",
]);

const ABOUT_INTEGER_RANGES: Record<string, readonly [number, number]> = {
  team_size: [0, 1000],
  countries: [0, 250],
  projects: [0, 10_000_000],
  brands: [0, 10_000_000],
  years: [0, 500],
  retention: [0, 100],
};

export async function updateAboutInline(
  values: Record<string, string>,
): Promise<InlineResult> {
  const { profile, capabilities } = await getCurrentProfileWithCapabilities();
  if (!profile || !capabilities.isAdmin) {
    return { ok: false, error: "Admin.settings.errors.notAuthorized" };
  }

  const entries = Object.entries(values);
  if (
    entries.length === 0 ||
    entries.some(
      ([key, fieldValue]) =>
        !ABOUT_INLINE_FIELDS.has(key) ||
        fieldValue.length > 4000 ||
        (ABOUT_URL_FIELDS.has(key) && Boolean(fieldValue) && !fieldValue.startsWith("https://")) ||
        !isValidAboutInlineValue(key, fieldValue),
    )
  ) {
    return { ok: false, error: INLINE_ERROR };
  }

  try {
    const supabase = await createClient();
    const { data: existing, error: readError } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", "public_about")
      .maybeSingle();
    if (readError) return { ok: false, error: "Admin.settings.errors.database" };

    const current =
      existing?.value && typeof existing.value === "object" && !Array.isArray(existing.value)
        ? (existing.value as Record<string, Json | undefined>)
        : {};
    const nextValue = {
      ...current,
      ...Object.fromEntries(entries.map(([key, value]) => [key, value.trim()])),
    };
    const { error: writeError } = await supabase.from("site_settings").upsert(
      {
        key: "public_about",
        value: nextValue as Json,
        updated_by: profile.id,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "key" },
    );
    if (writeError) return { ok: false, error: "Admin.settings.errors.database" };
  } catch (error) {
    console.error("[updateAboutInline] Unexpected error:", error);
    return { ok: false, error: "Admin.settings.errors.database" };
  }

  for (const locale of routing.locales) revalidatePath(`/${locale}/about`);
  return { ok: true };
}

export async function updateMarqueeInline(values: {
  marquee_en: string;
  marquee_ar: string;
}): Promise<InlineResult> {
  const { profile, capabilities } = await getCurrentProfileWithCapabilities();
  if (!profile || !capabilities.isAdmin) {
    return { ok: false, error: "Admin.settings.errors.notAuthorized" };
  }

  const enLines = values.marquee_en.split("\n").map((l) => l.trim());
  const arLines = values.marquee_ar.split("\n").map((l) => l.trim());
  const maxLen = Math.max(enLines.length, arLines.length);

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
        {
          key: "public_marquee",
          value: marqueeArr as unknown as Json,
          updated_by: profile.id,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "key" },
      );

    if (error) {
      console.error("[updateMarqueeInline] DB error:", error.code, error.message);
      return { ok: false, error: "Admin.settings.errors.database" };
    }
  } catch (err) {
    console.error("[updateMarqueeInline] Unexpected error:", err);
    return { ok: false, error: "Admin.settings.errors.database" };
  }

  for (const locale of routing.locales) {
    revalidatePath(`/${locale}`);
  }

  return { ok: true };
}

type StatItemRaw = {
  value: string;
  suffix: string;
  label_en: string | null;
  label_ar: string | null;
};

type PublicStatsRaw = {
  stats: StatItemRaw[];
  heroMeta: StatItemRaw[];
};

export async function updateHomeStatInline(
  group: "stats" | "heroMeta",
  index: number,
  values: { value: string; suffix: string; label_en: string; label_ar: string },
): Promise<InlineResult> {
  const { profile, capabilities } = await getCurrentProfileWithCapabilities();
  if (!profile || !capabilities.isAdmin) {
    return { ok: false, error: "Admin.settings.errors.notAuthorized" };
  }

  if (group !== "stats" && group !== "heroMeta") {
    return { ok: false, error: INLINE_ERROR };
  }
  if (!Number.isInteger(index) || index < 0 || index >= 12) {
    return { ok: false, error: INLINE_ERROR };
  }
  if (
    !isCounterValue(values.value) ||
    !isCounterSuffix(values.suffix) ||
    values.label_en.length > 160 ||
    values.label_ar.length > 160
  ) {
    return { ok: false, error: INLINE_ERROR };
  }

  const emptyItem: StatItemRaw = { value: "", suffix: "", label_en: null, label_ar: null };

  try {
    const supabase = await createClient();

    const { data: existing, error: readError } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", "public_stats")
      .maybeSingle();

    if (readError) {
      console.error("[updateHomeStatInline] Read error:", readError.code, readError.message);
      return { ok: false, error: "Admin.settings.errors.database" };
    }

    const currentRaw = (existing?.value as PublicStatsRaw | null) ?? { stats: [], heroMeta: [] };
    const currentStats: StatItemRaw[] = Array.isArray(currentRaw.stats) ? currentRaw.stats : [];
    const currentHeroMeta: StatItemRaw[] = Array.isArray(currentRaw.heroMeta) ? currentRaw.heroMeta : [];

    const targetArr = group === "stats" ? [...currentStats] : [...currentHeroMeta];
    while (targetArr.length <= index) {
      targetArr.push({ ...emptyItem });
    }

    targetArr[index] = {
      value: values.value.trim(),
      suffix: values.suffix.trim(),
      label_en: values.label_en.trim() || null,
      label_ar: values.label_ar.trim() || null,
    };

    const newValue: PublicStatsRaw = {
      stats: group === "stats" ? targetArr : currentStats,
      heroMeta: group === "heroMeta" ? targetArr : currentHeroMeta,
    };

    const { error: writeError } = await supabase
      .from("site_settings")
      .upsert(
        {
          key: "public_stats",
          value: newValue as unknown as Json,
          updated_by: profile.id,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "key" },
      );

    if (writeError) {
      console.error("[updateHomeStatInline] Write error:", writeError.code, writeError.message);
      return { ok: false, error: "Admin.settings.errors.database" };
    }
  } catch (err) {
    console.error("[updateHomeStatInline] Unexpected error:", err);
    return { ok: false, error: "Admin.settings.errors.database" };
  }

  for (const locale of routing.locales) {
    revalidatePath(`/${locale}`);
  }

  return { ok: true };
}

const CONTACT_INLINE_FIELDS = new Set([
  "email",
  "phone",
  "whatsapp",
  "address_en",
  "address_ar",
  "hours_en",
  "hours_ar",
  "instagram",
  "facebook",
  "linkedin",
  "behance",
  "tiktok",
  "youtube",
]);

const CONTACT_URL_FIELDS = new Set([
  "instagram",
  "facebook",
  "linkedin",
  "behance",
  "tiktok",
  "youtube",
]);

export async function updateContactInline(
  values: Record<string, string>,
): Promise<InlineResult> {
  const { profile, capabilities } = await getCurrentProfileWithCapabilities();
  if (!profile || !capabilities.isAdmin) {
    return { ok: false, error: "Admin.settings.errors.notAuthorized" };
  }

  const entries = Object.entries(values).map(([key, value]) => [key, value.trim()] as const);
  const invalid =
    entries.length === 0 ||
    entries.some(([key, value]) => {
      if (!CONTACT_INLINE_FIELDS.has(key) || value.length > 500) return true;
      if (key === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return true;
      if (CONTACT_URL_FIELDS.has(key) && value && !value.startsWith("https://")) return true;
      if (key === "whatsapp" && value && !/^\+?[\d\s()-]{7,30}$/.test(value) && !value.startsWith("https://")) return true;
      return false;
    });

  if (invalid) return { ok: false, error: INLINE_ERROR };

  try {
    const supabase = await createClient();
    const { data: existing, error: readError } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", "public_contact")
      .maybeSingle();
    if (readError) return { ok: false, error: "Admin.settings.errors.database" };

    const current =
      existing?.value && typeof existing.value === "object" && !Array.isArray(existing.value)
        ? (existing.value as Record<string, Json | undefined>)
        : {};
    const { error: writeError } = await supabase.from("site_settings").upsert(
      {
        key: "public_contact",
        value: { ...current, ...Object.fromEntries(entries) } as Json,
        updated_by: profile.id,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "key" },
    );
    if (writeError) return { ok: false, error: "Admin.settings.errors.database" };
  } catch (error) {
    console.error("[updateContactInline] Unexpected error:", error);
    return { ok: false, error: "Admin.settings.errors.database" };
  }

  for (const locale of routing.locales) {
    revalidatePath(`/${locale}`);
    revalidatePath(`/${locale}/contact`);
  }
  return { ok: true };
}

function isValidAboutInlineValue(key: string, rawValue: string) {
  const value = rawValue.trim();
  const range = ABOUT_INTEGER_RANGES[key];
  if (range) {
    if (!isCounterValue(value)) return false;
    const parsed = Number(value);
    return parsed >= range[0] && parsed <= range[1];
  }
  if (key === "rating") {
    const parsed = Number(value);
    return /^\d(?:\.\d)?$/.test(value) && parsed >= 0 && parsed <= 5;
  }
  if (key === "team_visible") return value === "true" || value === "false";
  return true;
}
