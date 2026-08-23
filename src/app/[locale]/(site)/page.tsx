import type { Metadata } from "next";
import { buildAlternates } from "@/i18n/metadata";
import { Link } from "@/i18n/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { ReactNode } from "react";
import "./home.css";
import { Testimonials, type TestimonialCarouselItem } from "@/components/Testimonials";
import { FullContactForm } from "@/components/FullContactForm";
import AddProjectSlot from "@/components/admin-edit/AddProjectSlot";
import { Editable } from "@/components/admin-edit/Editable";
import { InlineContentTools } from "@/components/admin-edit/InlineContentTools";
import { PricingCards } from "@/components/PricingCards";
import { pickLocalized } from "@/lib/public/i18n-content";
import { safeCounter } from "@/lib/public/counters";
import { localizedPricingPackages } from "@/lib/public/pricing";
import { serviceCategoryToPortfolioFilter } from "@/lib/public/service-filter";
import {
  getPublishedCollections,
  getPublishedPackages,
  getPublishedProjects,
  getPublishedServices,
  getPublishedTestimonials,
  type PublishedCollection,
  type PublishedProject,
  type PublishedService,
} from "@/lib/public/queries";
import { getPublicContact, getPublicMarketing } from "@/lib/public/settings";
import {
  updateMarqueeInline,
  updateHomeStatInline,
} from "@/lib/settings/actions";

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
  const tAdmin = await getTranslations("Admin.inlineEdit");
  const publishedProjects = await getPublishedProjects();
  const featuredProjects = publishedProjects.slice(0, 3);
  const clientStories = await getPublishedCollections();
  const featuredServices = (await getPublishedServices()).slice(0, 4);
  const pricingPackages = localizedPricingPackages(
    locale,
    await getPublishedPackages(),
  );
  const testimonials = (await getPublishedTestimonials()).map((item): TestimonialCarouselItem => ({
    id: item.id,
    quote: pickLocalized(locale, item.quote_en, item.quote_ar),
    clientName: item.client_name,
    clientTitle: pickLocalized(locale, item.client_title_en, item.client_title_ar),
    companyName: item.company_name ?? "",
    rating: item.rating,
    avatarUrl: item.avatar_url,
  }));
  const [marketing, contact] = await Promise.all([
    getPublicMarketing(),
    getPublicContact(),
  ]);

  async function saveMarquee(v: Record<string, string>) {
    "use server";
    return updateMarqueeInline({
      marquee_en: v.marquee_en,
      marquee_ar: v.marquee_ar,
    });
  }

  async function saveHomeStat(
    group: "stats" | "heroMeta",
    index: number,
    v: Record<string, string>,
  ) {
    "use server";
    return updateHomeStatInline(group, index, {
      value: v.value,
      suffix: v.suffix,
      label_en: v.label_en,
      label_ar: v.label_ar,
    });
  }

  // ── Marquee ──────────────────────────────────────────────────────────────
  const i18nMarqueeItems = [
    t("marquee.appDesign"),
    t("marquee.webDesign"),
    t("marquee.socialMedia"),
    t("marquee.marketingStrategy"),
    t("marquee.branding"),
    t("marquee.uiUx"),
  ];
  const marqueeList: string[] = marketing.marquee.length
    ? marketing.marquee.map((m) => (locale === "ar" ? m.ar : m.en))
    : i18nMarqueeItems;
  const marqueeEnValue = marketing.marquee.length
    ? marketing.marquee.map((m) => m.en).join("\n")
    : i18nMarqueeItems.join("\n");
  const marqueeArValue = marketing.marquee.length
    ? marketing.marquee.map((m) => m.ar).join("\n")
    : i18nMarqueeItems.join("\n");

  // ── Stats section ─────────────────────────────────────────────────────────
  // Derived from what is actually published. These previously shipped as
  // hardcoded "120+ projects / 60+ brands / 8+ years / 98% retention" for a
  // studio with seven published projects - claims a visitor can disprove by
  // opening /portfolio. An admin can still override each counter.
  const industriesShipped = new Set(
    publishedProjects
      .map((project) => project.industry_en?.trim().toLocaleLowerCase())
      .filter((industry): industry is string => Boolean(industry)),
  ).size;
  const shippingSince = publishedProjects
    .map((project) => project.year)
    .filter((year): year is number => typeof year === "number" && year > 0)
    .reduce((earliest, year) => Math.min(earliest, year), new Date().getFullYear());

  const statDefaults = [
    { value: String(publishedProjects.length), suffix: "", labelKey: "stats.projects" as const },
    { value: String(industriesShipped),        suffix: "", labelKey: "stats.industries" as const },
    // Bilingual EN/AR with a real RTL layout ships in every build, not as an add-on.
    { value: "2",                              suffix: "", labelKey: "stats.languages" as const },
  ];

  // ── Hero meta (3 items, not animated) ────────────────────────────────────
  const heroMetaDefaults = [
    { value: String(publishedProjects.length), suffix: "", labelKey: "hero.meta.projects"  as const },
    { value: "2",                              suffix: "", labelKey: "hero.meta.languages" as const },
    { value: String(shippingSince),            suffix: "", labelKey: "hero.meta.since"     as const },
  ];

  const heroBadge = marketing.hero[`badge_${locale}` as "badge_en" | "badge_ar"] ?? t("hero.availability");
  const heroSubtitle = marketing.hero[`subtitle_${locale}` as "subtitle_en" | "subtitle_ar"] ?? t("hero.subtitle");
  const heroCtaLabel = marketing.hero[`cta_label_${locale}` as "cta_label_en" | "cta_label_ar"] ?? t("hero.cta.primary");
  const heroTitle = marketing.hero[`title_${locale}` as "title_en" | "title_ar"];

  return (
    <main data-page="home">
      {/* ===== HERO ===== */}
      <section className="hero" id="home" data-screen-label="Hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <span className="hero-tag reveal">
              <span className="dot"></span> {heroBadge}
            </span>
            <h1 className="reveal d1">
              {heroTitle ? heroTitle : t.rich("hero.title", {
                br: () => <br />,
                remember: orangeUnderline,
              })}
            </h1>
            <p className="lead reveal d2">
              {heroSubtitle}
            </p>
            <div className="hero-cta reveal d3">
              <Link href="/contact" className="btn btn-primary btn-arrow">
                {heroCtaLabel}
                <span className="circ">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                    <path d="M7 17L17 7M17 7H8M17 7v9" />
                  </svg>
                </span>
              </Link>
              <Link href="/portfolio" className="btn btn-ghost">
                {t("hero.cta.secondary")}
              </Link>
            </div>
            <div className="hero-meta reveal d4">
              {heroMetaDefaults.map((def, i) => {
                const s = marketing.stats.heroMeta[i];
                const counter = safeCounter(s?.value, s?.suffix, def.value, def.suffix);
                const val = counter.value;
                const suf = counter.suffix;
                const lbl  = (locale === "ar" ? s?.label_ar : s?.label_en) || t(def.labelKey);
                return (
                  <Editable
                    key={i}
                    capability="settings"
                    label={lbl}
                    fields={[
                      { name: "value",    label: tAdmin("stat.value"),   value: val,              dir: "ltr" },
                      { name: "suffix",   label: tAdmin("stat.suffix"),  value: suf,              dir: "ltr" },
                      { name: "label_en", label: tAdmin("stat.labelEn"), value: s?.label_en ?? "", dir: "ltr" },
                      { name: "label_ar", label: tAdmin("stat.labelAr"), value: s?.label_ar ?? "", dir: "rtl" },
                    ]}
                    onSave={saveHomeStat.bind(null, "heroMeta", i)}
                    render={
                      <div className="m">
                        <b>{val}{suf}</b>
                        <span>{lbl}</span>
                      </div>
                    }
                  />
                );
              })}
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
      <Editable
        capability="settings"
        label={tAdmin("editMarquee")}
        fields={[
          {
            name: "marquee_en",
            label: tAdmin("stat.marqueeEn"),
            value: marqueeEnValue,
            dir: "ltr",
            multiline: true,
          },
          {
            name: "marquee_ar",
            label: tAdmin("stat.marqueeAr"),
            value: marqueeArValue,
            dir: "rtl",
            multiline: true,
          },
        ]}
        onSave={saveMarquee}
        render={
          <div className="marquee" aria-hidden="true">
            <div className="marquee-track" id="marquee">
              {Array(2).fill(0).map((_, i) => (
                <div key={i} style={{ display: 'contents' }}>
                  {marqueeList.map((item, j) => (
                    <span key={j}>
                      {item}{" "}
                      <span className="sep">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" />
                        </svg>
                      </span>
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        }
      />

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
          {featuredServices.length ? (
            <div className="svc-grid">
              {featuredServices.map((service, index) => (
                <HomeServiceCard
                  delay={index + 1}
                  key={service.id}
                  viewProjects={t("common.viewProjects")}
                  locale={locale}
                  service={service}
                />
              ))}
            </div>
          ) : null}
        </div>
      </section>

      {/* ===== STATS ===== */}
      <section className="stats pad" data-screen-label="Stats">
        <div className="wrap">
          <div className="stats-grid">
            {statDefaults.map((def, i) => {
              const s   = marketing.stats.stats[i];
              const counter = safeCounter(s?.value, s?.suffix, def.value, def.suffix);
              const val = counter.value;
              const suf = counter.suffix;
              const lbl = (locale === "ar" ? s?.label_ar : s?.label_en) || t(def.labelKey);
              return (
                <Editable
                  key={i}
                  capability="settings"
                  label={lbl}
                  fields={[
                    { name: "value",    label: tAdmin("stat.value"),   value: val,              dir: "ltr" },
                    { name: "suffix",   label: tAdmin("stat.suffix"),  value: suf,              dir: "ltr" },
                    { name: "label_en", label: tAdmin("stat.labelEn"), value: s?.label_en ?? "", dir: "ltr" },
                    { name: "label_ar", label: tAdmin("stat.labelAr"), value: s?.label_ar ?? "", dir: "rtl" },
                  ]}
                  onSave={saveHomeStat.bind(null, "stats", i)}
                  render={
                    <div className={`stat reveal d${i + 1}`}>
                      <div className="num" data-count={val} data-suffix={suf}>{val}{suf}</div>
                      <div className="lbl">{lbl}</div>
                    </div>
                  }
                />
              );
            })}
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
            {featuredProjects.map((project, index) => (
              <FeaturedProjectCard
                key={project.id}
                locale={locale}
                project={project}
                reveal={`d${index + 1}`}
              />
            ))}
            {Array.from({ length: 3 - featuredProjects.length }, (_, index) => (
              <AddProjectSlot
                key={`add-project-${index}`}
                reveal={`d${featuredProjects.length + index + 1}`}
              />
            ))}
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

      {clientStories.length > 0 && (
        <section className="pad client-stories bg-off" data-screen-label="Client Stories">
          <div className="wrap">
            <div className="sec-head reveal">
              <div>
                <span className="eyebrow">{t("stories.eyebrow")}</span>
                <h2>
                  {t.rich("stories.title", {
                    accent: orangeItalic,
                  })}
                </h2>
              </div>
              <p style={{ maxWidth: "38ch" }}>{t("stories.description")}</p>
            </div>
            <div className="client-story-grid">
              {clientStories.map((story, index) => (
                <ClientStoryCard
                  key={story.id}
                  locale={locale}
                  story={story}
                  index={index}
                  projectLabel={t("stories.projectCount", {
                    count: story.linkedProjects.length,
                  })}
                  viewLabel={t("stories.view")}
                />
              ))}
            </div>
          </div>
        </section>
      )}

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
          <InlineContentTools entity="packages" />
          <div className="sec-head center reveal">
            <span className="eyebrow">{t("pricing.eyebrow")}</span>
            <h2>
              {t.rich("pricing.title", {
                accent: orangeItalic,
              })}
            </h2>
          </div>
          {pricingPackages.length > 0 ? (
            <PricingCards
              ctaLabel={t("pricing.viewPlan")}
              featureLimit={3}
              packages={pricingPackages}
              scopeLabel={t("pricing.scopeLabel")}
            />
          ) : (
            <div className="content-empty reveal">
              <p>{t("pricing.empty")}</p>
              <Link className="btn btn-ghost btn-sm" href="/contact">
                {t("pricing.custom.link")}
              </Link>
            </div>
          )}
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
              {contact.phone ? <a href={`tel:${contact.phone}`} className="cc-chip">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3 19.5 19.5 0 01-6-6 19.8 19.8 0 01-3.1-8.7A2 2 0 014.1 2h3a2 2 0 012 1.7c.1 1 .4 1.9.7 2.8a2 2 0 01-.5 2.1L8.1 9.9a16 16 0 006 6l1.3-1.2a2 2 0 012.1-.5c.9.3 1.8.6 2.8.7a2 2 0 011.7 2z" />
                </svg>{" "}
                {t("cta.channels.call")}
              </a> : null}
              {contact.whatsapp ? <a href={whatsAppHref(contact.whatsapp)} className="cc-chip wa" rel="noreferrer noopener" target="_blank">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M.1 24l1.7-6.2A11.9 11.9 0 1112 24a11.8 11.8 0 01-5.7-1.5L.1 24zM6.6 20l.4.2a9.9 9.9 0 005 1.4 9.9 9.9 0 10-9.9-9.9 9.9 9.9 0 001.5 5.2l.3.4-1 3.6 3.6-.9zm11.4-5.5c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.5.2-.6.8-.8 1-.3.2-.5 0a8 8 0 01-2.4-1.5 9 9 0 01-1.6-2c-.2-.3 0-.4.1-.6l.4-.4.3-.5a.5.5 0 000-.5l-.8-1.9c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 00-.7.3 2.8 2.8 0 00-.9 2.1A4.9 4.9 0 009 12.3a11 11 0 004.2 3.7c2 .9 2 .6 2.4.5a2.5 2.5 0 001.6-1.1 2 2 0 00.2-1.1c-.1-.2-.3-.2-.5-.3z" />
                </svg>{" "}
                {t("cta.channels.whatsapp")}
              </a> : null}
              <a href={`mailto:${contact.email || "hello@qatra.agency"}`} className="cc-chip">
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

function HomeServiceCard({
  delay,
  viewProjects,
  locale,
  service,
}: Readonly<{
  delay: number;
  viewProjects: string;
  locale: string;
  service: PublishedService;
}>) {
  const title = pickLocalized(locale, service.title_en, service.title_ar);
  const summary = pickLocalized(locale, service.summary_en, service.summary_ar);

  return (
    <Link
      className={`svc-card reveal d${Math.min(delay, 4)}`}
      href={`/portfolio?service=${serviceCategoryToPortfolioFilter(service.category) ?? "all"}`}
    >
      <span className="svc-num">{String(delay).padStart(2, "0")}</span>
      <div className="svc-ico">
        <ServiceGlyph category={service.category} />
      </div>
      <h3>{title}</h3>
      <p>{summary}</p>
      <span className="svc-more">
        {viewProjects}{" "}
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </span>
    </Link>
  );
}

function ServiceGlyph({ category }: Readonly<{ category: PublishedService["category"] }>) {
  if (category === "mobile") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="6" y="2" width="12" height="20" rx="3" />
        <path d="M10 18h4" />
      </svg>
    );
  }

  if (["web", "ecommerce", "landing_page", "redesign"].includes(category)) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="2" y="4" width="20" height="16" rx="2" />
        <path d="M2 9h20M6 6.5h.01M9 6.5h.01" />
      </svg>
    );
  }

  if (category === "social") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="18" cy="5" r="3" />
        <circle cx="6" cy="12" r="3" />
        <circle cx="18" cy="19" r="3" />
        <path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M12 2c-3.8 5.2-6.8 9-6.8 13.1A6.8 6.8 0 0 0 12 22a6.8 6.8 0 0 0 6.8-6.9C18.8 11 15.8 7.2 12 2Z" />
      <path d="M8.5 17c1.2 1.1 2.4 1.6 3.8 1.6" />
    </svg>
  );
}

function FeaturedProjectCard({
  locale,
  project,
  reveal,
}: {
  locale: string;
  project: PublishedProject;
  reveal: string;
}) {
  const title = pickLocalized(locale, project.title_en, project.title_ar);
  const category =
    pickLocalized(locale, project.type_en, project.type_ar) ||
    pickLocalized(locale, project.industry_en, project.industry_ar) ||
    pickLocalized(locale, project.subtitle_en, project.subtitle_ar);
  const tags = project.serviceTitles
    .filter((service) => isPortfolioCategory(service.category))
    .map((service) => pickLocalized(locale, service.title_en, service.title_ar))
    .filter(Boolean)
    .slice(0, 3);
  const coverAlt = project.cover
    ? pickLocalized(locale, project.cover.alt_en, project.cover.alt_ar)
    : "";

  return (
    <Link href={`/work/${project.slug}`} className={`pf-card reveal ${reveal}`}>
      <div className="pf-media">
        {project.cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={project.cover.url}
            alt={coverAlt || title}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              aspectRatio: "4/3",
              display: "block",
            }}
            loading="lazy"
          />
        ) : (
          <div className="ph" style={{ aspectRatio: "4/3" }}>
            <div className="ph-label">
              <b>{title}</b>
            </div>
          </div>
        )}
      </div>
      <div className="pf-rest">
        <span className="pt">{title}</span>
        <span className="ct">{category}</span>
      </div>
      <div className="pf-overlay">
        <div className="tags">
          {tags.map((tag) => (
            <span className="tag" key={tag}>{tag}</span>
          ))}
        </div>
        <h3>
          {title}{" "}
          <span className="arr">
            <svg viewBox="0 0 24 24" width="20" fill="none" stroke="currentColor" strokeWidth="2.4">
              <path d="M7 17L17 7M17 7H8M17 7v9" />
            </svg>
          </span>
        </h3>
      </div>
    </Link>
  );
}

function ClientStoryCard({
  index,
  locale,
  projectLabel,
  story,
  viewLabel,
}: Readonly<{
  index: number;
  locale: string;
  projectLabel: string;
  story: PublishedCollection;
  viewLabel: string;
}>) {
  const title = pickLocalized(locale, story.title_en, story.title_ar);
  const summary = pickLocalized(locale, story.summary_en, story.summary_ar);
  const eyebrow = pickLocalized(locale, story.eyebrow_en, story.eyebrow_ar) || story.client_name || "Qatra";
  const firstProjectCover = story.linkedProjects.find((project) => project.cover)?.cover;
  const coverUrl = story.cover_url || firstProjectCover?.url;
  const coverAlt =
    pickLocalized(locale, story.cover_alt_en, story.cover_alt_ar) ||
    (firstProjectCover
      ? pickLocalized(locale, firstProjectCover.alt_en, firstProjectCover.alt_ar)
      : "") ||
    title;
  const disciplines = [
    ...new Set(
      story.linkedProjects.flatMap((project) =>
        project.serviceTitles.map((service) =>
          pickLocalized(locale, service.title_en, service.title_ar),
        ),
      ),
    ),
  ].filter(Boolean).slice(0, 5);

  return (
    <Link className={`client-story-card reveal d${Math.min(index + 1, 4)}`} href={`/stories/${story.slug}`}>
      <div className="client-story-media">
        {coverUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img alt={coverAlt} loading="lazy" src={coverUrl} />
        ) : (
          <div className="client-story-placeholder" aria-hidden="true">
            <span>Q</span>
          </div>
        )}
      </div>
      <div className="client-story-copy">
        <div className="client-story-meta">
          <span>{eyebrow}</span>
          <span>{story.year || projectLabel}</span>
        </div>
        <h3>{title}</h3>
        <p>{summary}</p>
        <div className="client-story-disciplines">
          {disciplines.map((discipline) => <span key={discipline}>{discipline}</span>)}
        </div>
        <div className="client-story-action">
          <span>{projectLabel}</span>
          <strong>{viewLabel} ↗</strong>
        </div>
      </div>
    </Link>
  );
}

const portfolioCategories = new Set([
  "branding",
  "web",
  "mobile",
  "uiux",
  "social",
  "strategy",
  "graphic",
]);

function isPortfolioCategory(category: string) {
  return portfolioCategories.has(category);
}

function whatsAppHref(value: string) {
  if (value.startsWith("https://")) return value;
  return `https://wa.me/${value.replace(/[^\d]/g, "")}`;
}
