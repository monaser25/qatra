import { setRequestLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { getCurrentProfileWithCapabilities } from "@/lib/auth/capabilities";
import { createClient } from "@/lib/supabase/server";
import { ContactSettingsForm } from "./_components/ContactSettingsForm";
import type { PublicContact } from "@/lib/public/settings";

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
  const { data: settingsRow } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", "public_contact")
    .maybeSingle();

  const initialValues = (settingsRow?.value || {}) as Partial<PublicContact>;

  return (
    <div className="content-stack">
      <ContactSettingsForm initialValues={initialValues} locale={locale} />
    </div>
  );
}
