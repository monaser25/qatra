import { buildAlternates } from "@/i18n/metadata";
import { Link } from "@/i18n/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { FaqAccordion } from "@/components/FaqAccordion";
import { Metadata } from "next";



export async function generateMetadata(
  { params }: { params: Promise<{ locale: string }> },
): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Meta.pricing" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: buildAlternates(locale, "/pricing"),
  };
}

export default async function PricingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Pricing");

  const faqItems = [
    {
      q: t("faq.items.q1.q"),
      a: t("faq.items.q1.a"),
    },
    {
      q: t("faq.items.q2.q"),
      a: t("faq.items.q2.a"),
    },
    {
      q: t("faq.items.q3.q"),
      a: t("faq.items.q3.a"),
    },
  ];

  return (
    <>
      <header className="page-hero" data-screen-label="Pricing Hero">
        <div className="wrap">
          <div className="crumbs">
            <Link href="/">{t("crumbs.home")}</Link>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 6l6 6-6 6" />
            </svg>
            <span>{t("crumbs.current")}</span>
          </div>
          <span className="eyebrow">{t("hero.eyebrow")}</span>
          <h1>
            {t.rich("hero.title", { accent: (chunks) => <span className="it or">{chunks}</span> })}
          </h1>
          <p>{t("hero.description")}</p>
        </div>
      </header>

      <section className="pad bg-white">
        <div className="wrap">
          <div className="price-grid">
            <div className="price-card reveal d1">
              <h3>{t("plans.starter.name")}</h3>
              <p className="desc">{t("plans.starter.desc")}</p>
              <div className="price-amt">
                <span className="v" style={{ fontSize: "1.8rem", letterSpacing: "normal" }}>{t("plans.starter.price")}</span>
                <span className="per">{t("plans.starter.period")}</span>
              </div>
              <ul className="price-feats">
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {t("plans.starter.features.logo")}
                </li>
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {t("plans.starter.features.color")}
                </li>
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {t("plans.starter.features.website")}
                </li>
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {t("plans.starter.features.social")}
                </li>
                <li className="off">
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {t("plans.starter.features.socialOngoing")}
                </li>
                <li className="off">
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {t("plans.starter.features.strategist")}
                </li>
              </ul>
              <Link href="/contact" className="btn btn-ghost">
                {t("cta")}
              </Link>
            </div>

            <div className="price-card pop reveal d2">
              <span className="price-badge">{t("plans.growth.badge")}</span>
              <h3>{t("plans.growth.name")}</h3>
              <p className="desc">{t("plans.growth.desc")}</p>
              <div className="price-amt">
                <span className="v" style={{ fontSize: "1.8rem", letterSpacing: "normal" }}>{t("plans.growth.price")}</span>
                <span className="per">{t("plans.growth.period")}</span>
              </div>
              <ul className="price-feats">
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {t("plans.growth.features.starter")}
                </li>
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {t("plans.growth.features.multi")}
                </li>
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {t("plans.growth.features.guidelines")}
                </li>
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {t("plans.growth.features.social")}
                </li>
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {t("plans.growth.features.launch")}
                </li>
                <li className="off">
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {t("plans.growth.features.strategist")}
                </li>
              </ul>
              <Link href="/contact" className="btn btn-primary">
                {t("cta")}
              </Link>
            </div>

            <div className="price-card reveal d3">
              <h3>{t("plans.scale.name")}</h3>
              <p className="desc">{t("plans.scale.desc")}</p>
              <div className="price-amt">
                <span className="v" style={{ fontSize: "1.8rem", letterSpacing: "normal" }}>{t("plans.scale.price")}</span>
                <span className="per">{t("plans.scale.period")}</span>
              </div>
              <ul className="price-feats">
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {t("plans.scale.features.growth")}
                </li>
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {t("plans.scale.features.team")}
                </li>
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {t("plans.scale.features.content")}
                </li>
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {t("plans.scale.features.roadmaps")}
                </li>
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {t("plans.scale.features.priority")}
                </li>
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {t("plans.scale.features.strategist")}
                </li>
              </ul>
              <Link href="/contact" className="btn btn-ghost">
                {t("cta")}
              </Link>
            </div>
          </div>
          <p className="price-note reveal">
            {t.rich("plans.note", { link: (chunks) => <Link href="/contact">{chunks}</Link> })}
          </p>
        </div>
      </section>

      <section className="pad-sm bg-off">
        <div className="wrap">
          <div className="sec-head center reveal">
            <span className="eyebrow">{t("faq.eyebrow")}</span>
            <h2>
              {t.rich("faq.title", { accent: (chunks) => <span className="it or">{chunks}</span> })}
            </h2>
          </div>
          <FaqAccordion items={faqItems} />
          <p className="price-note reveal">
            {t.rich("faq.note", { link: (chunks) => <Link href="/faq">{chunks}</Link> })}
          </p>
        </div>
      </section>
    </>
  );
}
