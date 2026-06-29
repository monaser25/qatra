import { buildAlternates } from "@/i18n/metadata";
import { Link } from "@/i18n/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Metadata } from "next";
import type { ReactNode } from "react";
import { CountUp } from "@/components/CountUp";
import { pickLocalized } from "@/lib/public/i18n-content";
import { getPublishedTestimonials, type PublishedTestimonial } from "@/lib/public/queries";

export const revalidate = 600;

export async function generateMetadata(
  { params }: { params: Promise<{ locale: string }> },
): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Meta.testimonials" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: buildAlternates(locale, "/testimonials"),
  };
}

export default async function TestimonialsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Testimonials");
  const publishedTestimonials = await getPublishedTestimonials();

  return (
    <>
      <header className="page-hero" data-screen-label="Testimonials Hero">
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

      <section className="pad-sm bg-white">
        <div className="wrap">
          <p
            style={{
              textAlign: "center",
              fontSize: ".82rem",
              letterSpacing: ".12em",
              textTransform: "uppercase",
              color: "var(--slate-2)",
              marginBottom: "22px",
            }}
            className="reveal"
          >
            {t("brands")}
          </p>
          <div className="logo-strip reveal">
            <div className="logo-chip">MISO &amp; MORNING</div>
            <div className="logo-chip">HAVEN &amp; HILL</div>
            <div className="logo-chip">SIGNAL VAULT</div>
            <div className="logo-chip">NORTHBEAM</div>
            <div className="logo-chip">ATLAS &amp; CO</div>
            <div className="logo-chip">VERANO</div>
          </div>
        </div>
      </section>

      <section className="stats pad-sm">
        <div className="wrap">
          <div className="stats-grid">
            <div className="stat reveal d1">
              <div className="num">
                <span className="or">2×</span>
              </div>
              <div className="lbl">{t("stats.s1")}</div>
            </div>
            <div className="stat reveal d2">
              <div className="num">
                <span className="or">3×</span>
              </div>
              <div className="lbl">{t("stats.s2")}</div>
            </div>
            <div className="stat reveal d3">
              <CountUp target={41} suffix="%" />
              <div className="lbl">{t("stats.s3")}</div>
            </div>
            <div className="stat reveal d4">
              <CountUp target={98} suffix="%" />
              <div className="lbl">{t("stats.s4")}</div>
            </div>
          </div>
        </div>
      </section>

      <section className="pad bg-off">
        <div className="wrap">
          <div className="sec-head center reveal">
            <span className="eyebrow">{t("quotes.eyebrow")}</span>
            <h2>
              {t.rich("quotes.title", { accent: (chunks) => <span className="it or">{chunks}</span> })}
            </h2>
          </div>
          <div className="tst-mason reveal">
            {publishedTestimonials.length > 0 ? (
              publishedTestimonials.map((item) => (
                <MasonryTestimonial item={item} locale={locale} avatarLabel={t("quotes.items.maya.avatar")} key={item.id} />
              ))
            ) : (
              <StaticMasonryTestimonials t={t} />
            )}
          </div>
        </div>
      </section>

      <section className="contact pad">
        <div className="wrap" style={{ textAlign: "center", position: "relative", zIndex: 2 }}>
          <div className="reveal">
            <h2 style={{ color: "#fff", fontSize: "clamp(2rem,4vw,3rem)", maxWidth: "22ch", margin: "0 auto 18px" }}>
              {t("cta.title")}
            </h2>
            <Link href="/contact" className="btn btn-primary btn-arrow" style={{ margin: "18px auto 0" }}>
              {t("cta.button")}{" "}
              <span className="circ">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M7 17L17 7M17 7H8M17 7v9" />
                </svg>
              </span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

function MasonryTestimonial({
  item,
  locale,
  avatarLabel,
}: {
  item: PublishedTestimonial;
  locale: string;
  avatarLabel: string;
}) {
  return (
    <div className="tst-card">
      <div className="tst-stars">{ratingStars(item.rating)}</div>
      <p className="tst-quote">{pickLocalized(locale, item.quote_en, item.quote_ar)}</p>
      <div className="tst-by">
        <div className="tst-av ph">
          <div className="ph-label" style={{ fontSize: ".55rem" }}>
            {avatarLabel}
          </div>
        </div>
        <div>
          <b>{item.client_name}</b>
          <span>{pickLocalized(locale, item.client_title_en, item.client_title_ar)}</span>
        </div>
        <span className="brand">{item.company_name}</span>
      </div>
    </div>
  );
}

function StaticMasonryTestimonials({
  t,
}: {
  t: ((key: string) => string) & {
    rich: (
      key: string,
      values: Record<string, (chunks: ReactNode) => ReactNode>,
    ) => ReactNode;
  };
}) {
  return (
    <>
      <div className="tst-card">
        <div className="tst-stars">★★★★★</div>
        <p className="tst-quote">
          {t.rich("quotes.items.maya.quote", { mark: (chunks) => <span className="mark">{chunks}</span> })}
        </p>
        <div className="tst-by">
          <div className="tst-av ph">
            <div className="ph-label" style={{ fontSize: ".55rem" }}>
              {t("quotes.items.maya.avatar")}
            </div>
          </div>
          <div>
            <b>{t("quotes.items.maya.name")}</b>
            <span>{t("quotes.items.maya.role")}</span>
          </div>
          <span className="brand">{t("quotes.items.maya.brand")}</span>
        </div>
      </div>
      <div className="tst-card">
        <div className="tst-stars">★★★★★</div>
        <p className="tst-quote">
          {t.rich("quotes.items.daniel.quote", { mark: (chunks) => <span className="mark">{chunks}</span> })}
        </p>
        <div className="tst-by">
          <div className="tst-av ph">
            <div className="ph-label" style={{ fontSize: ".55rem" }}>
              {t("quotes.items.daniel.avatar")}
            </div>
          </div>
          <div>
            <b>{t("quotes.items.daniel.name")}</b>
            <span>{t("quotes.items.daniel.role")}</span>
          </div>
          <span className="brand">{t("quotes.items.daniel.brand")}</span>
        </div>
      </div>
      <div className="tst-card">
        <div className="tst-stars">★★★★★</div>
        <p className="tst-quote">
          {t.rich("quotes.items.priya.quote", { mark: (chunks) => <span className="mark">{chunks}</span> })}
        </p>
        <div className="tst-by">
          <div className="tst-av ph">
            <div className="ph-label" style={{ fontSize: ".55rem" }}>
              {t("quotes.items.priya.avatar")}
            </div>
          </div>
          <div>
            <b>{t("quotes.items.priya.name")}</b>
            <span>{t("quotes.items.priya.role")}</span>
          </div>
          <span className="brand">{t("quotes.items.priya.brand")}</span>
        </div>
      </div>
      <div className="tst-card">
        <div className="tst-stars">★★★★★</div>
        <p className="tst-quote">
          {t.rich("quotes.items.omar.quote", { mark: (chunks) => <span className="mark">{chunks}</span> })}
        </p>
        <div className="tst-by">
          <div className="tst-av ph">
            <div className="ph-label" style={{ fontSize: ".55rem" }}>
              {t("quotes.items.omar.avatar")}
            </div>
          </div>
          <div>
            <b>{t("quotes.items.omar.name")}</b>
            <span>{t("quotes.items.omar.role")}</span>
          </div>
          <span className="brand">{t("quotes.items.omar.brand")}</span>
        </div>
      </div>
      <div className="tst-card">
        <div className="tst-stars">★★★★★</div>
        <p className="tst-quote">
          {t.rich("quotes.items.lena.quote", { mark: (chunks) => <span className="mark">{chunks}</span> })}
        </p>
        <div className="tst-by">
          <div className="tst-av ph">
            <div className="ph-label" style={{ fontSize: ".55rem" }}>
              {t("quotes.items.lena.avatar")}
            </div>
          </div>
          <div>
            <b>{t("quotes.items.lena.name")}</b>
            <span>{t("quotes.items.lena.role")}</span>
          </div>
          <span className="brand">{t("quotes.items.lena.brand")}</span>
        </div>
      </div>
      <div className="tst-card">
        <div className="tst-stars">★★★★★</div>
        <p className="tst-quote">
          {t.rich("quotes.items.marcus.quote", { mark: (chunks) => <span className="mark">{chunks}</span> })}
        </p>
        <div className="tst-by">
          <div className="tst-av ph">
            <div className="ph-label" style={{ fontSize: ".55rem" }}>
              {t("quotes.items.marcus.avatar")}
            </div>
          </div>
          <div>
            <b>{t("quotes.items.marcus.name")}</b>
            <span>{t("quotes.items.marcus.role")}</span>
          </div>
          <span className="brand">{t("quotes.items.marcus.brand")}</span>
        </div>
      </div>
    </>
  );
}

function ratingStars(rating: number | null) {
  return "★".repeat(Math.max(1, Math.min(5, rating ?? 5)));
}
