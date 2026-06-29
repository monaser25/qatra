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
