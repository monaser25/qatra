import { getTranslations, setRequestLocale } from "next-intl/server";

import { Link, redirect } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { getCurrentProfileWithCapabilities } from "@/lib/auth/capabilities";
import { CONTENT_ENTITIES, contentConfigs } from "@/lib/content/config";
import { getContentCounts } from "@/lib/content/queries";

type Locale = (typeof routing.locales)[number];

type Props = Readonly<{
  params: Promise<{ locale: string }>;
}>;

export const dynamic = "force-dynamic";

export default async function AdminContentPage({ params }: Props) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  setRequestLocale(locale);

  const { capabilities } = await getCurrentProfileWithCapabilities();
  if (!capabilities.canManageContent) {
    redirect({ href: "/admin", locale });
    return null;
  }

  const t = await getTranslations({ locale, namespace: "Admin" });
  const counts = await getContentCounts();

  return (
    <div className="content-stack">
      <section className="admin-card" aria-labelledby="admin-content-title">
        <span className="admin-badge">{t("nav.content")}</span>
        <h1 id="admin-content-title">{t("content.hub.title")}</h1>
        <p className="admin-muted">{t("content.hub.description")}</p>
      </section>
      <section className="content-hub-grid" aria-label={t("content.hub.title")}>
        {CONTENT_ENTITIES.map((entity) => {
          const config = contentConfigs[entity];
          return (
            <Link className="admin-card content-hub-card" href={config.href} key={entity}>
              <span className="admin-badge">
                {t("content.hub.count", { count: counts[entity] })}
              </span>
              <h2>{t(config.labelKey)}</h2>
              <p>{t(config.hubDescriptionKey)}</p>
            </Link>
          );
        })}
      </section>
    </div>
  );
}
