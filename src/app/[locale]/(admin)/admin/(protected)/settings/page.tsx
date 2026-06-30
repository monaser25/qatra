import { setRequestLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { getCurrentProfileWithCapabilities } from "@/lib/auth/capabilities";
import { createClient } from "@/lib/supabase/server";
import { ContactSettingsForm } from "./_components/ContactSettingsForm";
import { MarketingSettingsForm } from "./_components/MarketingSettingsForm";
import type { PublicContact, PublicHero, MarqueeItem } from "@/lib/public/settings";

type Locale = (typeof routing.locales)[number];

type Props = Readonly<{
  params: Promise<{ locale: string }>;
}>;

export const dynamic = "force-dynamic";

export default async function SettingsPage({ params }: Props) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;

  setRequestLocale(locale);

  const { capabilities } = await getCurrentProfileWithCapabilities();
  if (!capabilities.isAdmin) {
    redirect({ href: "/admin", locale });
    return null;
  }

  const supabase = await createClient();
  const { data: contactRow } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", "public_contact")
    .maybeSingle();
    
  const { data: heroRow } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", "public_hero")
    .maybeSingle();
    
  const { data: marqueeRow } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", "public_marquee")
    .maybeSingle();

  const initialValues = (contactRow?.value || {}) as Partial<PublicContact>;
  const initialHero = (heroRow?.value || {}) as Partial<PublicHero>;
  const initialMarquee = (marqueeRow?.value || []) as MarqueeItem[];

  return (
    <div className="content-stack">
      <ContactSettingsForm initialValues={initialValues} locale={locale} />
      <MarketingSettingsForm initialHero={initialHero} initialMarquee={initialMarquee} locale={locale} />
    </div>
  );
}
