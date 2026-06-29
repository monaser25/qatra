import { getTranslations, setRequestLocale } from "next-intl/server";

import { redirect } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { getCurrentProfileWithCapabilities } from "@/lib/auth/capabilities";

type Locale = (typeof routing.locales)[number];

type Props = Readonly<{
  params: Promise<{ locale: string }>;
}>;

export default async function AdminInquiriesPage({ params }: Props) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);

  const { capabilities } = await getCurrentProfileWithCapabilities();
  if (!capabilities.canManageInquiries) {
    redirect({ href: "/admin", locale });
    return null;
  }

  const t = await getTranslations({ locale, namespace: "Admin" });

  return (
    <section className="admin-card" aria-labelledby="admin-inquiries-title">
      <span className="admin-badge">{t("nav.inquiries")}</span>
      <h1 id="admin-inquiries-title">{t("sections.inquiries.title")}</h1>
      <p>{t("sections.inquiries.body")}</p>
    </section>
  );
}
