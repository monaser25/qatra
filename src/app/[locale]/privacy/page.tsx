import { buildAlternates } from "@/i18n/metadata";
import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { setRequestLocale, getTranslations } from "next-intl/server";

import { SolidNavFlag } from "@/components/SolidNavFlag";



const emailLink = (
  <a href="mailto:privacy@sanadproduction.com" style={{ color: "var(--orange-d)", fontWeight: 700 }}>
    privacy@sanadproduction.com
  </a>
);

export async function generateMetadata(
  { params }: { params: Promise<{ locale: string }> },
): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Meta.privacy" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: buildAlternates(locale, "/privacy"),
  };
}

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Privacy");

  return (
    <>
      <SolidNavFlag />
      <header className="page-hero" style={{ padding: "150px 0 70px" }}>
        <div className="wrap">
          <div className="crumbs">
            <Link href="/">{t("crumbs.home")}</Link>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 6l6 6-6 6" />
            </svg>
            <span>{t("crumbs.privacy")}</span>
          </div>
          <h1>{t("title")}</h1>
        </div>
      </header>

      <section className="pad-sm bg-white">
        <div className="wrap-sm legal">
          <p className="updated">{t("updated")}</p>
          <p>{t("intro")}</p>
          <h2>{t("h2_1")}</h2>
          <p>{t("p1")}</p>
          <ul>
            <li>{t.rich("li1_1", { strong: (chunks) => <strong>{chunks}</strong> })}</li>
            <li>{t.rich("li1_2", { strong: (chunks) => <strong>{chunks}</strong> })}</li>
            <li>{t.rich("li1_3", { strong: (chunks) => <strong>{chunks}</strong> })}</li>
          </ul>
          <h2>{t("h2_2")}</h2>
          <p>{t("p2")}</p>
          <h2>{t("h2_3")}</h2>
          <p>{t.rich("p3", { link: (chunks) => <Link href="/cookies" style={{ color: "var(--orange-d)", fontWeight: 700 }}>{chunks}</Link> })}</p>
          <h2>{t("h2_4")}</h2>
          <p>{t("p4")}</p>
          <h2>{t("h2_5")}</h2>
          <p>{t("p5")}{emailLink}.</p>
          <h2>{t("h2_6")}</h2>
          <p>{t("p6")}</p>
          <h2>{t("h2_7")}</h2>
          <p>{t("p7")}</p>
          <h2>{t("h2_8")}</h2>
          <p>{t("p8")}{emailLink}.</p>
        </div>
      </section>
    </>
  );
}
