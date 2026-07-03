import type { Metadata } from "next";
import { buildAlternates } from "@/i18n/metadata";
import { Link } from "@/i18n/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { ReactNode } from "react";
import "./home.css";
import { Testimonials, type TestimonialCarouselItem } from "@/components/Testimonials";
import { FullContactForm } from "@/components/FullContactForm";
import { Editable } from "@/components/admin-edit/Editable";
import { pickLocalized } from "@/lib/public/i18n-content";
import { getPublishedTestimonials } from "@/lib/public/queries";
import { getPublicMarketing } from "@/lib/public/settings";
import { saveHeroInline } from "@/lib/settings/actions";

export const revalidate = 600;

const orangeItalic = (chunks: ReactNode) => (
  <span className="it or">{chunks}</span>
);

const orangeUnderline = (chunks: ReactNode) => (
  <span className="uline or">{chunks}</span>
);

export async function generateMetadata(
  { params }: { params: Promise<{ locale: string }> },
): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Meta.home" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: buildAlternates(locale, ""),
  };
}

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Home");
  const tAdmin = await getTranslations("Admin");
  const testimonials = (await getPublishedTestimonials()).map((item): TestimonialCarouselItem => ({
    quote: pickLocalized(locale, item.quote_en, item.quote_ar),
    clientName: item.client_name,
    clientTitle: pickLocalized(locale, item.client_title_en, item.client_title_ar),
    companyName: item.company_name ?? "",
    rating: item.rating,
  }));
  const marketing = await getPublicMarketing();
  
  const heroBadge = marketing.hero[`badge_${locale}` as "badge_en" | "badge_ar"] ?? t("hero.availability");
  const heroSubtitle = marketing.hero[`subtitle_${locale}` as "subtitle_en" | "subtitle_ar"] ?? t("hero.subtitle");
  const heroCtaLabel = marketing.hero[`cta_label_${locale}` as "cta_label_en" | "cta_label_ar"] ?? t("hero.cta.primary");
  const heroTitle = marketing.hero[`title_${locale}` as "title_en" | "title_ar"];
  const heroTitleRender = heroTitle ? heroTitle : t.rich("hero.title", {
    br: () => <br />,
    remember: orangeUnderline,
  });

  return (
    <main data-page="home">
      {/* ===== HERO ===== */}
      <section className="hero" id="home" data-screen-label="Hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <Editable
              capability="settings"
              label={tAdmin("settings.marketing.badge")}
              fields={[
                {
                  name: "badge_en",
                  label: `${tAdmin("settings.marketing.badge")} (EN)`,
                  value: marketing.hero.badge_en ?? "",
                  dir: "ltr",
                },
                {
                  name: "badge_ar",
                  label: `${tAdmin("settings.marketing.badge")} (AR)`,
                  value: marketing.hero.badge_ar ?? "",
                  dir: "rtl",
                },
              ]}
              onSave={saveHeroInline}
              render={(
                <span className="hero-tag reveal">
                  <span className="dot"></span> {heroBadge}
                </span>
              )}
            />
            <Editable
              capability="settings"
              label={tAdmin("settings.marketing.heroTitle")}
              fields={[
                {
                  name: "title_en",
                  label: `${tAdmin("settings.marketing.heroTitle")} (EN)`,
                  value: marketing.hero.title_en ?? "",
                  dir: "ltr",
                },
                {
                  name: "title_ar",
                  label: `${tAdmin("settings.marketing.heroTitle")} (AR)`,
                  value: marketing.hero.title_ar ?? "",
                  dir: "rtl",
                },
              ]}
              onSave={saveHeroInline}
              render={<h1 className="reveal d1">{heroTitleRender}</h1>}
            />
            <Editable
              capability="settings"
              label={tAdmin("settings.marketing.subtitle")}
              fields={[
                {
                  name: "subtitle_en",
                  label: `${tAdmin("settings.marketing.subtitle")} (EN)`,
                  value: marketing.hero.subtitle_en ?? "",
                  dir: "ltr",
                  multiline: true,
                },
                {
                  name: "subtitle_ar",
                  label: `${tAdmin("settings.marketing.subtitle")} (AR)`,
                  value: marketing.hero.subtitle_ar ?? "",
                  dir: "rtl",
                  multiline: true,
                },
              ]}
              onSave={saveHeroInline}
              render={<p className="lead reveal d2">{heroSubtitle}</p>}
            />
            <div className="hero-cta reveal d3">
              <Editable
                capability="settings"
                label={tAdmin("settings.marketing.ctaLabel")}
                fields={[
                  {
                    name: "cta_label_en",
                    label: `${tAdmin("settings.marketing.ctaLabel")} (EN)`,
                    value: marketing.hero.cta_label_en ?? "",
                    dir: "ltr",
                  },
                  {
                    name: "cta_label_ar",
                    label: `${tAdmin("settings.marketing.ctaLabel")} (AR)`,
                    value: marketing.hero.cta_label_ar ?? "",
                    dir: "rtl",
                  },
                ]}
                onSave={saveHeroInline}
                render={(
                  <Link href="/contact" className="btn btn-primary btn-arrow">
                    {heroCtaLabel}
                    <span className="circ">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                        <path d="M7 17L17 7M17 7H8M17 7v9" />
                      </svg>
                    </span>
                  </Link>
                )}
              />
              <Link href="/portfolio" className="btn btn-ghost">
                {t("hero.cta.secondary")}
              </Link>
            </div>
            <div className="hero-meta reveal d4">
              <div className="m">
                <b>120+</b>
                <span>{t("hero.meta.projects")}</span>
              </div>
              <div className="m">
                <b>98%</b>
                <span>{t("hero.meta.retention")}</span>
              </div>
              <div className="m">
                <b>8 {t("hero.meta.yearsSuffix")}</b>
                <span>{t("hero.meta.craft")}</span>
              </div>
            </div>
          </div>
          <div className="hero-visual reveal d2">
            <div className="blob b1"></div>
            <div className="blob b2"></div>
            <span className="shape-dot" style={{ top: "6%", left: "18%" }}></span>
            <span className="shape-dot" style={{ bottom: "10%", right: "24%", background: "#fff" }}></span>
            <div className="hv-card hv-1">
              <span className="pi" style={{ background: "var(--navy)" }}>
                <svg viewBox="0 0 24 24" width="18" fill="none" stroke="#fff" strokeWidth="2">
                  <rect x="6" y="2" width="12" height="20" rx="3" />
                  <path d="M11 18h2" />
                </svg>
              </span>{" "}
              {t("hero.visual.appDesign")}
            </div>
            <div className="hv-card hv-2">
              <span className="pi" style={{ background: "var(--orange)" }}>
                <svg viewBox="0 0 24 24" width="18" fill="none" stroke="#1c1205" strokeWidth="2">
                  <rect x="2" y="4" width="20" height="14" rx="2" />
                  <path d="M2 9h20" />
                </svg>
              </span>{" "}
              {t("hero.visual.webDesign")}
            </div>
            <div className="hv-card hv-3">
              <span className="pi" style={{ background: "var(--navy-3)" }}>
                <svg viewBox="0 0 24 24" width="18" fill="none" stroke="#fff" strokeWidth="2">
                  <path d="M3 12l4-4 4 4 4-6 6 8" />
                  <path d="M3 20h18" />
                </svg>
              </span>{" "}
              {t("hero.visual.strategy")}
            </div>
            <div className="hv-ring">
              <svg className="spin" viewBox="0 0 108 108">
                <defs>
                  <path
                    id="circp"
                    d="M54,54 m-40,0 a40,40 0 1,1 80,0 a40,40 0 1,1 -80,0"
                  />
                </defs>
                <text>
                  <textPath href="#circp">{t("hero.ringText")}</textPath>
                </text>
              </svg>
              <span className="arr">
                <svg viewBox="0 0 24 24" width="18" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M7 17L17 7M17 7H8M17 7v9" />
                </svg>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ===== MARQUEE ===== */}
      <div className="marquee" aria-hidden="true">
        <div className="marquee-track" id="marquee">
          {Array(2).fill(0).map((_, i) => (
            <div key={i} style={{ display: 'contents' }}>
              <span>
                {t("marquee.appDesign")}{" "}
                <span className="sep">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" />
                  </svg>
                </span>
              </span>
              <span>
                {t("marquee.webDesign")}{" "}
                <span className="sep">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" />
                  </svg>
                </span>
              </span>
              <span>
                {t("marquee.socialMedia")}{" "}
                <span className="sep">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" />
                  </svg>
                </span>
              </span>
              <span>
                {t("marquee.marketingStrategy")}{" "}
                <span className="sep">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" />
                  </svg>
                </span>
              </span>
              <span>
                {t("marquee.branding")}{" "}
                <span className="sep">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" />
                  </svg>
                </span>
              </span>
              <span>
                {t("marquee.uiUx")}{" "}
                <span className="sep">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" />
                  </svg>
                </span>
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* ===== SERVICES ===== */}
      <section className="pad bg-off" data-screen-label="Services">
        <div className="wrap">
          <div className="sec-head svc-head reveal">
            <div>
              <span className="eyebrow">{t("services.eyebrow")}</span>
              <h2>
                {t.rich("services.title", {
                  accent: orangeItalic,
                })}
              </h2>
            </div>
            <Link href="/services" className="btn btn-ghost btn-arrow">
              {t("services.cta")}{" "}
              <span className="circ">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M7 17L17 7M17 7H8M17 7v9" />
                </svg>
              </span>
            </Link>
          </div>
          <div className="svc-grid">
            <Link href="/services" className="svc-card reveal d1">
              <span className="svc-num">01</span>
              <div className="svc-ico">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="6" y="2" width="12" height="20" rx="3" />
                  <path d="M10 18h4" />
                </svg>
              </div>
              <h3>{t("services.items.appDesign.title")}</h3>
              <p>
                {t("services.items.appDesign.description")}
              </p>
              <span className="svc-more">
                {t("common.learnMore")}{" "}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </span>
            </Link>
            <Link href="/services" className="svc-card reveal d2">
              <span className="svc-num">02</span>
              <div className="svc-ico">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="M2 9h20M6 6.5h.01M9 6.5h.01" />
                </svg>
              </div>
              <h3>{t("services.items.webDesign.title")}</h3>
              <p>
                {t("services.items.webDesign.description")}
              </p>
              <span className="svc-more">
                {t("common.learnMore")}{" "}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </span>
            </Link>
            <Link href="/services" className="svc-card reveal d3">
              <span className="svc-num">03</span>
              <div className="svc-ico">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <circle cx="18" cy="5" r="3" />
                  <circle cx="6" cy="12" r="3" />
                  <circle cx="18" cy="19" r="3" />
                  <path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" />
                </svg>
              </div>
              <h3>{t("services.items.socialMedia.title")}</h3>
              <p>
                {t("services.items.socialMedia.description")}
              </p>
              <span className="svc-more">
                {t("common.learnMore")}{" "}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </span>
            </Link>
            <Link href="/services" className="svc-card reveal d4">
              <span className="svc-num">04</span>
              <div className="svc-ico">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M3 12l4-4 4 4 4-6 6 8" />
                  <path d="M3 20h18" />
                </svg>
              </div>
              <h3>{t("services.items.marketingStrategy.title")}</h3>
              <p>
                {t("services.items.marketingStrategy.description")}
              </p>
              <span className="svc-more">
                {t("common.learnMore")}{" "}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* ===== STATS ===== */}
      <section className="stats pad" data-screen-label="Stats">
        <div className="wrap">
          <div className="stats-grid">
            <div className="stat reveal d1">
              <div className="num" data-count="120" data-suffix="+">0</div>
              <div className="lbl">{t("stats.projects")}</div>
            </div>
            <div className="stat reveal d2">
              <div className="num" data-count="60" data-suffix="+">0</div>
              <div className="lbl">{t("stats.brands")}</div>
            </div>
            <div className="stat reveal d3">
              <div className="num" data-count="8" data-suffix="+">0</div>
              <div className="lbl">{t("stats.years")}</div>
            </div>
            <div className="stat reveal d4">
              <div className="num" data-count="98" data-suffix="%">0</div>
              <div className="lbl">{t("stats.retention")}</div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== PORTFOLIO ===== */}
      <section className="pad bg-white" id="work" data-screen-label="Featured Work">
        <div className="wrap">
          <div className="sec-head svc-head reveal">
            <div>
              <span className="eyebrow">{t("portfolio.eyebrow")}</span>
              <h2>
                {t.rich("portfolio.title", {
                  accent: orangeItalic,
                })}
              </h2>
            </div>
            <p style={{ maxWidth: "34ch", fontSize: "1rem" }}>
              {t("portfolio.description")}
            </p>
          </div>
          <div className="pf-grid">
            <Link href="/work/miso" className="pf-card c-sq reveal d1">
              <div className="pf-media">
                <div className="ph" style={{ aspectRatio: "1/1" }}>
                  <div className="ph-label">
                    <svg className="ph-icn" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <rect x="3" y="3" width="18" height="18" rx="2" />
                      <circle cx="9" cy="9" r="2" />
                      <path d="M21 15l-5-5L5 21" />
                    </svg>
                    <b>Miso & Morning</b>
                    1:1 square brand grid<br />
                    drop 1080 × 1080px
                  </div>
                </div>
              </div>
              <div className="pf-rest">
                <span className="pt">{t("portfolio.items.miso.title")}</span>
                <span className="ct">{t("portfolio.items.miso.category")}</span>
              </div>
              <div className="pf-overlay">
                <div className="tags">
                  <span className="tag">{t("portfolio.tags.branding")}</span>
                  <span className="tag">{t("portfolio.tags.socialMedia")}</span>
                </div>
                <h3>
                  {t("portfolio.items.miso.title")}{" "}
                  <span className="arr">
                    <svg viewBox="0 0 24 24" width="20" fill="none" stroke="currentColor" strokeWidth="2.4">
                      <path d="M7 17L17 7M17 7H8M17 7v9" />
                    </svg>
                  </span>
                </h3>
              </div>
            </Link>
            <Link href="/work/haven" className="pf-card c-wide reveal d2">
              <div className="pf-media">
                <div className="ph" style={{ aspectRatio: "16/10" }}>
                  <div className="ph-label">
                    <svg className="ph-icn" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <rect x="3" y="3" width="18" height="18" rx="2" />
                      <circle cx="9" cy="9" r="2" />
                      <path d="M21 15l-5-5L5 21" />
                    </svg>
                    <b>Haven & Hill</b>
                    wide brand-board image<br />
                    drop 1600 × 1000px
                  </div>
                </div>
              </div>
              <div className="pf-rest">
                <span className="pt">{t("portfolio.items.haven.title")}</span>
                <span className="ct">{t("portfolio.items.haven.category")}</span>
              </div>
              <div className="pf-overlay">
                <div className="tags">
                  <span className="tag">{t("portfolio.tags.branding")}</span>
                  <span className="tag">{t("portfolio.tags.marketingStrategy")}</span>
                  <span className="tag">{t("portfolio.tags.socialMedia")}</span>
                </div>
                <h3>
                  {t("portfolio.items.haven.title")}{" "}
                  <span className="arr">
                    <svg viewBox="0 0 24 24" width="20" fill="none" stroke="currentColor" strokeWidth="2.4">
                      <path d="M7 17L17 7M17 7H8M17 7v9" />
                    </svg>
                  </span>
                </h3>
              </div>
            </Link>
            <Link href="/work/signal" className="pf-card c-full reveal d1">
              <div className="pf-media">
                <div className="ph dark-ph" style={{ aspectRatio: "21/9" }}>
                  <div className="ph-label">
                    <svg className="ph-icn" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <rect x="2" y="4" width="20" height="14" rx="2" />
                      <path d="M2 10h20M7 18h10" />
                    </svg>
                    <b>Signal Vault</b>
                    dark dashboard UI — wide<br />
                    drop 2100 × 900px
                  </div>
                </div>
              </div>
              <div className="pf-rest">
                <span className="pt">{t("portfolio.items.signal.title")}</span>
                <span className="ct">{t("portfolio.items.signal.category")}</span>
              </div>
              <div className="pf-overlay">
                <div className="tags">
                  <span className="tag">{t("portfolio.tags.appDesign")}</span>
                  <span className="tag">{t("portfolio.tags.webDesign")}</span>
                  <span className="tag">{t("portfolio.tags.branding")}</span>
                </div>
                <h3>
                  {t("portfolio.items.signal.title")}{" "}
                  <span className="arr">
                    <svg viewBox="0 0 24 24" width="20" fill="none" stroke="currentColor" strokeWidth="2.4">
                      <path d="M7 17L17 7M17 7H8M17 7v9" />
                    </svg>
                  </span>
                </h3>
              </div>
            </Link>
          </div>
          <div className="pf-cta reveal">
            <Link href="/portfolio" className="btn btn-primary btn-arrow">
              {t("portfolio.cta")}{" "}
              <span className="circ">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M7 17L17 7M17 7H8M17 7v9" />
                </svg>
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* ===== PROCESS ===== */}
      <section className="pad proc bg-off" data-screen-label="Process">
        <div className="wrap">
          <div className="sec-head center reveal">
            <span className="eyebrow">{t("process.eyebrow")}</span>
            <h2>
              {t.rich("process.title", {
                accent: orangeItalic,
              })}
            </h2>
          </div>
          <div className="proc-grid">
            <div className="proc-line">
              <span className="fill"></span>
            </div>
            <div className="proc-step reveal d1">
              <div className="proc-num">01</div>
              <h3>{t("process.steps.discover.title")}</h3>
              <p>
                {t("process.steps.discover.description")}
              </p>
            </div>
            <div className="proc-step reveal d2">
              <div className="proc-num">02</div>
              <h3>{t("process.steps.strategize.title")}</h3>
              <p>
                {t("process.steps.strategize.description")}
              </p>
            </div>
            <div className="proc-step reveal d3">
              <div className="proc-num">03</div>
              <h3>{t("process.steps.design.title")}</h3>
              <p>
                {t("process.steps.design.description")}
              </p>
            </div>
            <div className="proc-step reveal d4">
              <div className="proc-num">04</div>
              <h3>{t("process.steps.launch.title")}</h3>
              <p>
                {t("process.steps.launch.description")}
              </p>
            </div>
          </div>
          <div className="pf-cta reveal">
            <Link href="/process" className="btn btn-ghost btn-arrow">
              {t("process.cta")}{" "}
              <span className="circ">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M7 17L17 7M17 7H8M17 7v9" />
                </svg>
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* ===== TESTIMONIALS ===== */}
      <section className="pad bg-white" data-screen-label="Testimonials">
        <div className="wrap">
          <div className="sec-head center reveal">
            <span className="eyebrow">{t("testimonials.eyebrow")}</span>
            <h2>
              {t.rich("testimonials.title", {
                accent: orangeItalic,
              })}
            </h2>
          </div>
          <Testimonials items={testimonials} />
        </div>
      </section>

      {/* ===== PRICING PREVIEW ===== */}
      <section className="pad bg-off" data-screen-label="Pricing">
        <div className="wrap">
          <div className="sec-head center reveal">
            <span className="eyebrow">{t("pricing.eyebrow")}</span>
            <h2>
              {t.rich("pricing.title", {
                accent: orangeItalic,
              })}
            </h2>
          </div>
          <div className="price-grid">
            <div className="price-card reveal d1">
              <h3>{t("pricing.cards.starter.name")}</h3>
              <p className="desc">
                {t("pricing.cards.starter.description")}
              </p>
              <div className="price-amt">
                <span className="v">$2.4k</span>
                <span className="per">{t("pricing.periods.project")}</span>
              </div>
              <ul className="price-feats">
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {t("pricing.cards.starter.features.logo")}
                </li>
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {t("pricing.cards.starter.features.system")}
                </li>
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {t("pricing.cards.starter.features.website")}
                </li>
              </ul>
              <Link href="/pricing" className="btn btn-ghost">
                {t("pricing.viewPlan")}
              </Link>
            </div>
            <div className="price-card pop reveal d2">
              <span className="price-badge">{t("pricing.cards.growth.badge")}</span>
              <h3>{t("pricing.cards.growth.name")}</h3>
              <p className="desc">
                {t("pricing.cards.growth.description")}
              </p>
              <div className="price-amt">
                <span className="v">$6.8k</span>
                <span className="per">{t("pricing.periods.project")}</span>
              </div>
              <ul className="price-feats">
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {t("pricing.cards.growth.features.starter")}
                </li>
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {t("pricing.cards.growth.features.siteOrApp")}
                </li>
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {t("pricing.cards.growth.features.social")}
                </li>
              </ul>
              <Link href="/pricing" className="btn btn-primary">
                {t("pricing.viewPlan")}
              </Link>
            </div>
            <div className="price-card reveal d3">
              <h3>{t("pricing.cards.scale.name")}</h3>
              <p className="desc">
                {t("pricing.cards.scale.description")}
              </p>
              <div className="price-amt">
                <span className="v">$12k</span>
                <span className="per">{t("pricing.periods.month")}</span>
              </div>
              <ul className="price-feats">
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {t("pricing.cards.scale.features.growth")}
                </li>
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {t("pricing.cards.scale.features.team")}
                </li>
                <li>
                  <span className="ck">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <path d="M5 12l5 5L20 7" />
                    </svg>
                  </span>
                  {t("pricing.cards.scale.features.content")}
                </li>
              </ul>
              <Link href="/pricing" className="btn btn-ghost">
                {t("pricing.viewPlan")}
              </Link>
            </div>
          </div>
          <p className="price-note reveal">
            {t("pricing.custom.prefix")}{" "}
            <Link href="/contact">{t("pricing.custom.link")}</Link>
          </p>
        </div>
      </section>

      {/* ===== FINAL CTA ===== */}
      <section className="contact pad" data-screen-label="CTA">
        <div className="wrap contact-grid">
          <div className="contact-copy reveal">
            <span className="eyebrow">{t("cta.eyebrow")}</span>
            <h2>
              {t.rich("cta.title", {
                accent: orangeItalic,
              })}
            </h2>
            <p>
              {t("cta.description")}
            </p>
            <div className="contact-chips">
              <Link href="/contact" className="cc-chip">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3 19.5 19.5 0 01-6-6 19.8 19.8 0 01-3.1-8.7A2 2 0 014.1 2h3a2 2 0 012 1.7c.1 1 .4 1.9.7 2.8a2 2 0 01-.5 2.1L8.1 9.9a16 16 0 006 6l1.3-1.2a2 2 0 012.1-.5c.9.3 1.8.6 2.8.7a2 2 0 011.7 2z" />
                </svg>{" "}
                {t("cta.channels.call")}
              </Link>
              <a href="https://wa.me/14155550148" className="cc-chip wa">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M.1 24l1.7-6.2A11.9 11.9 0 1112 24a11.8 11.8 0 01-5.7-1.5L.1 24zM6.6 20l.4.2a9.9 9.9 0 005 1.4 9.9 9.9 0 10-9.9-9.9 9.9 9.9 0 001.5 5.2l.3.4-1 3.6 3.6-.9zm11.4-5.5c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.5.2-.6.8-.8 1-.3.2-.5 0a8 8 0 01-2.4-1.5 9 9 0 01-1.6-2c-.2-.3 0-.4.1-.6l.4-.4.3-.5a.5.5 0 000-.5l-.8-1.9c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 00-.7.3 2.8 2.8 0 00-.9 2.1A4.9 4.9 0 009 12.3a11 11 0 004.2 3.7c2 .9 2 .6 2.4.5a2.5 2.5 0 001.6-1.1 2 2 0 00.2-1.1c-.1-.2-.3-.2-.5-.3z" />
                </svg>{" "}
                {t("cta.channels.whatsapp")}
              </a>
              <a href="mailto:hello@sanadproduction.com" className="cc-chip">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="M22 6l-10 7L2 6" />
                </svg>{" "}
                {t("cta.channels.email")}
              </a>
            </div>
          </div>
          <FullContactForm />
        </div>
      </section>
    </main>
  );
}
