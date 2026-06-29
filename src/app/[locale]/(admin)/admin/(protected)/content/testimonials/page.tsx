import { getTranslations, setRequestLocale } from "next-intl/server";

import { Link, redirect } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { getCurrentProfileWithCapabilities } from "@/lib/auth/capabilities";
import { contentConfigs } from "@/lib/content/config";
import { getContentListRows } from "@/lib/content/queries";

import { ContentTable } from "../_components/ContentTable";

type Locale = (typeof routing.locales)[number];

type Props = Readonly<{
  params: Promise<{ locale: string }>;
}>;

export const dynamic = "force-dynamic";

export default async function TestimonialsListPage({ params }: Props) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);

  const { capabilities } = await getCurrentProfileWithCapabilities();
  if (!capabilities.canManageContent) {
    redirect({ href: "/admin", locale });
    return null;
  }

  const t = await getTranslations({ locale, namespace: "Admin" });
  const rows = await getContentListRows("testimonials");

  return (
    <section className="admin-card content-stack" aria-labelledby="content-title">
      <div className="content-toolbar">
        <div>
          <span className="admin-badge">{t("nav.content")}</span>
          <h1 id="content-title">{t(contentConfigs.testimonials.labelKey)}</h1>
        </div>
        <Link className="btn btn-primary" href="/admin/content/testimonials/new">
          {t("content.common.new")}
        </Link>
      </div>
      <ContentTable entity="testimonials" locale={locale} rows={rows} />
    </section>
  );
}
