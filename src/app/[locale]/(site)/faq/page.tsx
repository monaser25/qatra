import { buildAlternates } from "@/i18n/metadata";
import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { FaqAccordion } from "@/components/FaqAccordion";
import { getTranslations, setRequestLocale } from "next-intl/server";



export async function generateMetadata(
  { params }: { params: Promise<{ locale: string }> },
): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Meta.faq" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: buildAlternates(locale, "/faq"),
  };
}

export default async function FaqPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Faq");

  const faqs = [
    {
      q: t("questions.q1.q"),
      a: t("questions.q1.a")
    },
    {
      q: t("questions.q2.q"),
      a: t.rich("questions.q2.a", {
        pricing: (chunks) => <Link href="/pricing" style={{ color: "var(--orange-text)", fontWeight: 700 }}>{chunks}</Link>
      })
    },
    {
      q: t("questions.q3.q"),
      a: t("questions.q3.a")
    },
    {
      q: t("questions.q4.q"),
      a: t("questions.q4.a")
    },
    {
      q: t("questions.q5.q"),
      a: t("questions.q5.a")
    },
    {
      q: t("questions.q6.q"),
      a: t("questions.q6.a")
    },
    {
      q: t("questions.q7.q"),
      a: t("questions.q7.a")
    },
    {
      q: t("questions.q8.q"),
      a: t("questions.q8.a")
    },
    {
      q: t("questions.q9.q"),
      a: t("questions.q9.a")
    }
  ];

  return (
    <main>
      <header className="page-hero" data-screen-label="FAQ Hero">
        <div className="wrap">
          <div className="crumbs">
            <Link href="/">{t("crumbs.home")}</Link>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 6l6 6-6 6" />
            </svg>
            <span>{t("crumbs.current")}</span>
          </div>
          <span className="eyebrow">{t("hero.eyebrow")}</span>
          <h1>{t.rich("hero.title", { accent: (chunks) => <span className="it or">{chunks}</span> })}</h1>
          <p>{t("hero.description")}</p>
        </div>
      </header>

      <section className="pad bg-white">
        <div className="wrap">
          <FaqAccordion items={faqs} />
        </div>
      </section>

      <section className="contact pad">
        <div className="wrap" style={{ textAlign: "center", position: "relative", zIndex: 2 }}>
          <div className="reveal">
            <h2 style={{ color: "#fff", fontSize: "clamp(2rem,4vw,3rem)", maxWidth: "22ch", margin: "0 auto 18px" }}>{t("cta.title")}</h2>
            <p style={{ color: "rgba(255,255,255,.75)", maxWidth: "40ch", margin: "0 auto 30px" }}>{t("cta.description")}</p>
            <Link href="/contact" className="btn btn-primary btn-arrow" style={{ margin: "0 auto" }}>
              {t("cta.button")} <span className="circ"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M7 17L17 7M17 7H8M17 7v9" /></svg></span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
