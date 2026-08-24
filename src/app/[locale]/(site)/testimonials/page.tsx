import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { Editable } from "@/components/admin-edit/Editable";
import { InlineContentTools } from "@/components/admin-edit/InlineContentTools";
import { buildAlternates } from "@/i18n/metadata";
import { Link } from "@/i18n/navigation";
import { updateTestimonialInline } from "@/lib/content/actions";
import { pickLocalized } from "@/lib/public/i18n-content";
import {
  getPublishedTestimonials,
  type PublishedTestimonial,
} from "@/lib/public/queries";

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
  const [t, tFields, tInline, publishedTestimonials] = await Promise.all([
    getTranslations("Testimonials"),
    getTranslations("Admin.content.fields"),
    getTranslations("Admin.inlineEdit.content"),
    getPublishedTestimonials(),
  ]);
  const companies = Array.from(new Set(
    publishedTestimonials.map((testimonial) => testimonial.company_name?.trim()).filter(Boolean),
  )) as string[];
  const ratings = publishedTestimonials
    .map((testimonial) => testimonial.rating)
    .filter((rating): rating is number => rating !== null);
  const averageRating = ratings.length
    ? ratings.reduce((total, rating) => total + rating, 0) / ratings.length
    : 0;
  const metrics = [
    { value: publishedTestimonials.length.toString(), suffix: "", label: t("stats.dynamic.reviews") },
    { value: companies.length.toString(), suffix: "", label: t("stats.dynamic.companies") },
    // Clients are not asked for a star rating, so `rating` is usually null. Showing
    // the average anyway published a literal "0.0/5" on the page - drop the stat
    // entirely unless at least one testimonial actually carries a rating.
    ...(ratings.length
      ? [{ value: averageRating.toFixed(1), suffix: "/5", label: t("stats.dynamic.rating") }]
      : []),
    { value: publishedTestimonials.filter((testimonial) => testimonial.featured).length.toString(), suffix: "", label: t("stats.dynamic.featured") },
  ];

  async function saveTestimonialDetails(
    testimonialId: string,
    values: Record<string, string>,
  ) {
    "use server";
    return updateTestimonialInline(testimonialId, values);
  }

  return (
    <>
      <header className="page-hero" data-screen-label="Testimonials Hero">
        <div className="wrap">
          <div className="crumbs">
            <Link href="/">{t("crumbs.home")}</Link>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 6l6 6-6 6" /></svg>
            <span>{t("crumbs.current")}</span>
          </div>
          <span className="eyebrow">{t("hero.eyebrow")}</span>
          <h1>{t.rich("hero.title", { accent: (chunks) => <span className="it or">{chunks}</span> })}</h1>
          <p>{t("hero.description")}</p>
        </div>
      </header>

      {companies.length ? (
        <section className="pad-sm bg-white">
          <div className="wrap">
            <p className="testimonial-brand-label reveal">{t("brands")}</p>
            <div className="logo-strip reveal">
              {companies.map((company) => <div className="logo-chip" key={company}>{company}</div>)}
            </div>
          </div>
        </section>
      ) : null}

      {publishedTestimonials.length ? (
        <section className="stats pad-sm">
          <div className="wrap"><div className="stats-grid">
            {metrics.map((metric, index) => (
              <div className={`stat reveal d${index + 1}`} key={metric.label}>
                <div className="num">{metric.value}<span className="or">{metric.suffix}</span></div>
                <div className="lbl">{metric.label}</div>
              </div>
            ))}
          </div></div>
        </section>
      ) : null}

      <section className="pad bg-off">
        <div className="wrap">
          <div className="sec-head center reveal">
            <span className="eyebrow">{t("quotes.eyebrow")}</span>
            <h2>{t.rich("quotes.title", { accent: (chunks) => <span className="it or">{chunks}</span> })}</h2>
          </div>
          <InlineContentTools entity="testimonials" />
          {publishedTestimonials.length ? (
            <div className="tst-mason reveal">
              {publishedTestimonials.map((testimonial) => (
                <Editable
                  capability="content"
                  fields={[
                    { name: "quote_en", label: tFields("quote_en"), value: testimonial.quote_en, dir: "ltr", multiline: true },
                    { name: "quote_ar", label: tFields("quote_ar"), value: testimonial.quote_ar || "", dir: "rtl", multiline: true },
                    { name: "client_name", label: tFields("client_name"), value: testimonial.client_name },
                    { name: "client_title_en", label: tFields("client_title_en"), value: testimonial.client_title_en || "", dir: "ltr" },
                    { name: "client_title_ar", label: tFields("client_title_ar"), value: testimonial.client_title_ar || "", dir: "rtl" },
                    { name: "company_name", label: tFields("company_name"), value: testimonial.company_name || "" },
                    { name: "rating", label: tFields("rating"), value: testimonial.rating?.toString() || "", dir: "ltr" },
                    { name: "avatar_url", label: tFields("avatar_url"), value: testimonial.avatar_url || "", dir: "ltr" },
                  ]}
                  key={testimonial.id}
                  label={`${tInline("edit")} ${testimonial.client_name}`}
                  onSave={saveTestimonialDetails.bind(null, testimonial.id)}
                  render={<MasonryTestimonial testimonial={testimonial} locale={locale} avatarLabel={t("quotes.avatar")} />}
                />
              ))}
            </div>
          ) : <div className="content-empty"><p>{t("quotes.empty")}</p></div>}
        </div>
      </section>

      <section className="contact pad">
        <div className="wrap testimonial-cta">
          <div className="reveal">
            <h2>{t("cta.title")}</h2>
            <Link href="/contact" className="btn btn-primary btn-arrow">
              {t("cta.button")} <span className="circ"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M7 17L17 7M17 7H8M17 7v9" /></svg></span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

function MasonryTestimonial({
  testimonial,
  locale,
  avatarLabel,
}: {
  testimonial: PublishedTestimonial;
  locale: string;
  avatarLabel: string;
}) {
  return (
    <div className="tst-card">
      <div className="tst-stars">{"★".repeat(Math.max(1, Math.min(5, testimonial.rating ?? 5)))}</div>
      <p className="tst-quote">{pickLocalized(locale, testimonial.quote_en, testimonial.quote_ar)}</p>
      <div className="tst-by">
        {testimonial.avatar_url ? (
          // eslint-disable-next-line @next/next/no-img-element -- Testimonial avatars are CMS-managed media.
          <img alt={testimonial.client_name} className="tst-av" src={testimonial.avatar_url} />
        ) : <div className="tst-av ph"><div className="ph-label">{avatarLabel}</div></div>}
        <div><b>{testimonial.client_name}</b><span>{pickLocalized(locale, testimonial.client_title_en, testimonial.client_title_ar)}</span></div>
        <span className="brand">{testimonial.company_name}</span>
      </div>
    </div>
  );
}
