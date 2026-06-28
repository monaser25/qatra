import { buildAlternates } from "@/i18n/metadata";
import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";



export async function generateMetadata(
  { params }: { params: Promise<{ locale: string }> },
): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Meta.process" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: buildAlternates(locale, "/process"),
  };
}

export default async function ProcessPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Process");

  return (
    <main>
      <header className="page-hero" data-screen-label="Process Hero">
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
          <div className="proc-vert">
            <div className="pv-step reveal"><div className="pv-num">01</div><div className="pv-body"><h3>{t("steps.consultation.title")}</h3><p>{t("steps.consultation.description")}</p></div></div>
            <div className="pv-step reveal"><div className="pv-num">02</div><div className="pv-body"><h3>{t("steps.requirements.title")}</h3><p>{t("steps.requirements.description")}</p></div></div>
            <div className="pv-step reveal"><div className="pv-num">03</div><div className="pv-body"><h3>{t("steps.strategy.title")}</h3><p>{t("steps.strategy.description")}</p></div></div>
            <div className="pv-step reveal"><div className="pv-num">04</div><div className="pv-body"><h3>{t("steps.design.title")}</h3><p>{t("steps.design.description")}</p></div></div>
            <div className="pv-step reveal"><div className="pv-num">05</div><div className="pv-body"><h3>{t("steps.development.title")}</h3><p>{t("steps.development.description")}</p></div></div>
            <div className="pv-step reveal"><div className="pv-num">06</div><div className="pv-body"><h3>{t("steps.review.title")}</h3><p>{t("steps.review.description")}</p></div></div>
            <div className="pv-step reveal"><div className="pv-num">07</div><div className="pv-body"><h3>{t("steps.launch.title")}</h3><p>{t("steps.launch.description")}</p></div></div>
            <div className="pv-step reveal"><div className="pv-num">08</div><div className="pv-body"><h3>{t("steps.support.title")}</h3><p>{t("steps.support.description")}</p></div></div>
          </div>
        </div>
      </section>

      {/* principles */}
      <section className="pad bg-off">
        <div className="wrap">
          <div className="sec-head center reveal">
            <span className="eyebrow">{t("principles.eyebrow")}</span>
            <h2>{t.rich("principles.title", { accent: (chunks) => <span className="it or">{chunks}</span> })}</h2>
          </div>
          <div className="val-grid">
            <div className="val-card reveal d1">
              <div className="vi">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M12 2a10 10 0 100 20 10 10 0 000-20z" />
                  <path d="M12 6v6l4 2" />
                </svg>
              </div>
              <h3>{t("principles.items.onTime.title")}</h3>
              <p>{t("principles.items.onTime.description")}</p>
            </div>
            <div className="val-card reveal d2">
              <div className="vi">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
                </svg>
              </div>
              <h3>{t("principles.items.senior.title")}</h3>
              <p>{t("principles.items.senior.description")}</p>
            </div>
            <div className="val-card reveal d3">
              <div className="vi">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M3 12l4-4 4 4 4-6 6 8" />
                  <path d="M3 20h18" />
                </svg>
              </div>
              <h3>{t("principles.items.perform.title")}</h3>
              <p>{t("principles.items.perform.description")}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="contact pad">
        <div className="wrap" style={{ textAlign: "center", position: "relative", zIndex: 2 }}>
          <div className="reveal">
            <h2 style={{ color: "#fff", fontSize: "clamp(2rem,4vw,3rem)", maxWidth: "20ch", margin: "0 auto 18px" }}>{t("cta.title")}</h2>
            <p style={{ color: "rgba(255,255,255,.75)", maxWidth: "44ch", margin: "0 auto 30px" }}>{t("cta.description")}</p>
            <Link href="/contact" className="btn btn-primary btn-arrow" style={{ margin: "0 auto" }}>
              {t("cta.button")} <span className="circ"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M7 17L17 7M17 7H8M17 7v9" /></svg></span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
