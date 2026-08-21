import "server-only";

import { unstable_cache } from "next/cache";
import { createClient } from "@/lib/supabase/public";

export type PublicContact = {
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
  address_en: string | null;
  address_ar: string | null;
  hours_en: string | null;
  hours_ar: string | null;
  instagram: string | null;
  facebook: string | null;
  linkedin: string | null;
  behance: string | null;
  tiktok: string | null;
  youtube: string | null;
  cta_text_en: string | null;
  cta_text_ar: string | null;
};

const DEFAULT_CONTACT: PublicContact = {
  email: null,
  phone: null,
  whatsapp: null,
  address_en: null,
  address_ar: null,
  hours_en: null,
  hours_ar: null,
  instagram: null,
  facebook: null,
  linkedin: null,
  behance: null,
  tiktok: null,
  youtube: null,
  cta_text_en: null,
  cta_text_ar: null,
};

export const getPublicContact = unstable_cache(
  async (): Promise<PublicContact> => {
    try {
      const supabase = createClient() as unknown as {
        rpc: (name: string) => Promise<{ data: unknown; error: unknown }>;
      };
      const { data, error } = await supabase.rpc("get_public_site_settings");
      if (error) {
        console.error("Error fetching public contact settings:", error);
        return DEFAULT_CONTACT;
      }
      if (!data || typeof data !== "object") {
        return DEFAULT_CONTACT;
      }
      
      const raw = data as Record<string, unknown>;
      return {
        email: typeof raw.email === "string" ? raw.email : null,
        phone: typeof raw.phone === "string" ? raw.phone : null,
        whatsapp: typeof raw.whatsapp === "string" ? raw.whatsapp : null,
        address_en: typeof raw.address_en === "string" ? raw.address_en : null,
        address_ar: typeof raw.address_ar === "string" ? raw.address_ar : null,
        hours_en: typeof raw.hours_en === "string" ? raw.hours_en : null,
        hours_ar: typeof raw.hours_ar === "string" ? raw.hours_ar : null,
        instagram: typeof raw.instagram === "string" ? raw.instagram : null,
        facebook: typeof raw.facebook === "string" ? raw.facebook : null,
        linkedin: typeof raw.linkedin === "string" ? raw.linkedin : null,
        behance: typeof raw.behance === "string" ? raw.behance : null,
        tiktok: typeof raw.tiktok === "string" ? raw.tiktok : null,
        youtube: typeof raw.youtube === "string" ? raw.youtube : null,
        cta_text_en: typeof raw.cta_text_en === "string" ? raw.cta_text_en : null,
        cta_text_ar: typeof raw.cta_text_ar === "string" ? raw.cta_text_ar : null,
      };
    } catch (err) {
      console.error("Unhandled error in getPublicContact:", err);
      return DEFAULT_CONTACT;
    }
  },
  ["public-contact"],
  { revalidate: 600 }
);

export type PublicHero = {
  badge_en: string | null; badge_ar: string | null;
  title_en: string | null; title_ar: string | null;
  subtitle_en: string | null; subtitle_ar: string | null;
  cta_label_en: string | null; cta_label_ar: string | null;
};
export type MarqueeItem = { en: string; ar: string };
export type StatItem = {
  value: string;
  suffix: string;
  label_en: string | null;
  label_ar: string | null;
};
export type PublicStats = { stats: StatItem[]; heroMeta: StatItem[] };
export type PublicAbout = Record<string, string>;
export type PublicMarketing = {
  hero: PublicHero;
  marquee: MarqueeItem[];
  stats: PublicStats;
  about: PublicAbout;
};

const DEFAULT_MARKETING: PublicMarketing = {
  hero: {
    badge_en: null, badge_ar: null,
    title_en: null, title_ar: null,
    subtitle_en: null, subtitle_ar: null,
    cta_label_en: null, cta_label_ar: null,
  },
  marquee: [],
  stats: { stats: [], heroMeta: [] },
  about: {},
};

export const getPublicMarketing = unstable_cache(
  async (): Promise<PublicMarketing> => {
    try {
      const supabase = createClient() as unknown as {
        rpc: (name: string) => Promise<{ data: unknown; error: unknown }>;
      };
      const { data, error } = await supabase.rpc("get_public_marketing_settings");
      
      if (error) {
        return DEFAULT_MARKETING;
      }
      
      if (!data || typeof data !== "object") {
        return DEFAULT_MARKETING;
      }
      
      const raw = data as {
        hero?: Record<string, unknown>;
        marquee?: unknown[];
        stats?: Record<string, unknown>;
        about?: Record<string, unknown>;
      };
      
      const rawHero = raw.hero || {};
      const hero: PublicHero = {
        badge_en: typeof rawHero.badge_en === "string" ? rawHero.badge_en : null,
        badge_ar: typeof rawHero.badge_ar === "string" ? rawHero.badge_ar : null,
        title_en: typeof rawHero.title_en === "string" ? rawHero.title_en : null,
        title_ar: typeof rawHero.title_ar === "string" ? rawHero.title_ar : null,
        subtitle_en: typeof rawHero.subtitle_en === "string" ? rawHero.subtitle_en : null,
        subtitle_ar: typeof rawHero.subtitle_ar === "string" ? rawHero.subtitle_ar : null,
        cta_label_en: typeof rawHero.cta_label_en === "string" ? rawHero.cta_label_en : null,
        cta_label_ar: typeof rawHero.cta_label_ar === "string" ? rawHero.cta_label_ar : null,
      };

      let marquee: MarqueeItem[] = [];
      if (Array.isArray(raw.marquee)) {
        marquee = raw.marquee
          .filter((item): item is Record<string, unknown> => typeof item === "object" && item !== null)
          .filter((item) => typeof item.en === "string" && typeof item.ar === "string")
          .map((item) => ({ en: item.en as string, ar: item.ar as string }));
      }

      const parseStatArray = (arr: unknown): StatItem[] => {
        if (!Array.isArray(arr)) return [];
        return arr
          .filter((item): item is Record<string, unknown> => typeof item === "object" && item !== null)
          .map((item) => ({
            value: typeof item.value === "string" ? item.value : "",
            suffix: typeof item.suffix === "string" ? item.suffix : "",
            label_en: typeof item.label_en === "string" ? item.label_en : null,
            label_ar: typeof item.label_ar === "string" ? item.label_ar : null,
          }));
      };

      const rawStats = raw.stats || {};
      const stats: PublicStats = {
        stats: parseStatArray(rawStats.stats),
        heroMeta: parseStatArray(rawStats.heroMeta),
      };

      const about = Object.fromEntries(
        Object.entries(raw.about || {}).filter(
          (entry): entry is [string, string] => typeof entry[1] === "string",
        ),
      );

      return { hero, marquee, stats, about };
    } catch {
      return DEFAULT_MARKETING;
    }
  },
  ["public-marketing"],
  { revalidate: 600 }
);
