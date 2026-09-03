import type { Metadata } from "next";
import { draftMode } from "next/headers";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { buildAlternates } from "@/i18n/metadata";
import { Link } from "@/i18n/navigation";
import { JsonLd } from "@/components/JsonLd";
import { getDraftCollectionBySlug } from "@/lib/public/draft-queries";
import { pickLocalized } from "@/lib/public/i18n-content";
import {
  getPublishedCollectionBySlug,
  getPublishedCollections,
} from "@/lib/public/queries";
import { redirectOldSlugOrNotFound } from "@/lib/public/slug-redirect-navigation";
import { clientStoryJsonLd } from "@/lib/seo/jsonLd";

import "./story.css";

export const revalidate = 600;
export const dynamicParams = true;

type Props = Readonly<{ params: Promise<{ locale: string; slug: string }> }>;

export async function generateStaticParams() {
  const collections = await getPublishedCollections();
  return collections.map((collection) => ({ slug: collection.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const story = await getStoryForRequest(slug);
  if (!story) return {};
  const title = pickLocalized(
    locale,
    story.seo_title_en ?? story.title_en,
    story.seo_title_ar ?? story.title_ar,
  );
  const description = pickLocalized(
    locale,
    story.seo_description_en ?? story.summary_en,
    story.seo_description_ar ?? story.summary_ar,
  );
  const firstCover = story.linkedProjects.find((project) => project.cover)?.cover?.url;
  const image = story.cover_url || firstCover;
  return {
    title,
    description,
    alternates: buildAlternates(locale, `/stories/${story.slug}`),
    openGraph: {
      title,
      description,
      type: "article",
      ...(image ? { images: [image] } : {}),
    },
  };
}

export default async function ClientStoryPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Stories");
  const story = await getStoryForRequest(slug);
  if (!story) {
    return redirectOldSlugOrNotFound("collections", locale, slug);
  }

  const title = pickLocalized(locale, story.title_en, story.title_ar);
  const eyebrow = pickLocalized(locale, story.eyebrow_en, story.eyebrow_ar) || story.client_name;
  const summary = pickLocalized(locale, story.summary_en, story.summary_ar);
  const challenge = pickLocalized(locale, story.challenge_en, story.challenge_ar);
  const approach = pickLocalized(locale, story.approach_en, story.approach_ar);
  const outcome = pickLocalized(locale, story.outcome_en, story.outcome_ar);
  const firstProjectCover = story.linkedProjects.find((project) => project.cover)?.cover;
  const coverUrl = story.cover_url || firstProjectCover?.url;
  const coverAlt = pickLocalized(locale, story.cover_alt_en, story.cover_alt_ar) || title;

  return (
    <main className="story-page">
      <JsonLd data={clientStoryJsonLd(locale, story)} />
      <header className="story-hero">
        <div className="wrap">
          <div className="story-crumbs">
            <Link href="/">{t("crumbs.home")}</Link><span>/</span>
            <Link href="/portfolio">{t("crumbs.work")}</Link><span>/</span>
            <span>{title}</span>
          </div>
          <div className="story-hero-grid">
            <div>
              <span className="eyebrow">{eyebrow || t("eyebrow")}</span>
              <h1>{title}</h1>
            </div>
            <div className="story-intro">
              <p>{summary}</p>
              <dl>
                {story.client_name && <><dt>{t("client")}</dt><dd>{story.client_name}</dd></>}
                {story.year && <><dt>{t("year")}</dt><dd>{story.year}</dd></>}
                <dt>{t("scope")}</dt><dd>{t("projectCount", { count: story.linkedProjects.length })}</dd>
              </dl>
            </div>
          </div>
        </div>
      </header>

      {coverUrl && (
        <div className="wrap story-cover">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt={coverAlt} src={coverUrl} />
        </div>
      )}

      {(challenge || approach || outcome) && (
        <section className="pad story-narrative">
          <div className="wrap story-narrative-grid">
            {challenge && <StoryChapter index="01" label={t("challenge")} text={challenge} />}
            {approach && <StoryChapter index="02" label={t("approach")} text={approach} />}
            {outcome && <StoryChapter index="03" label={t("outcome")} text={outcome} />}
          </div>
        </section>
      )}

      <section className="pad story-projects">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <span className="eyebrow">{t("projectsEyebrow")}</span>
              <h2>{t("projectsTitle")}</h2>
            </div>
            <p>{t("projectsDescription")}</p>
          </div>
          <div className="story-project-grid">
            {story.linkedProjects.map((project) => {
              const projectTitle = pickLocalized(locale, project.title_en, project.title_ar);
              const projectType = pickLocalized(locale, project.type_en, project.type_ar);
              const alt = project.cover
                ? pickLocalized(locale, project.cover.alt_en, project.cover.alt_ar)
                : projectTitle;
              return (
                <Link className="story-project-card" href={`/work/${project.slug}`} key={project.id}>
                  <div className="story-project-image">
                    {project.cover ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img alt={alt || projectTitle} loading="lazy" src={project.cover.url} />
                    ) : <span>Q</span>}
                  </div>
                  <div><small>{projectType}</small><h3>{projectTitle}</h3><span>{t("viewProject")} ↗</span></div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="pad story-cta">
        <div className="wrap">
          <span className="eyebrow">{t("cta.eyebrow")}</span>
          <h2>{t("cta.title")}</h2>
          <Link className="btn btn-primary btn-arrow" href="/contact">{t("cta.button")} <span className="circ">↗</span></Link>
        </div>
      </section>
    </main>
  );
}

async function getStoryForRequest(slug: string) {
  const { isEnabled } = await draftMode();
  return isEnabled
    ? getDraftCollectionBySlug(slug)
    : getPublishedCollectionBySlug(slug);
}

function StoryChapter({ index, label, text }: Readonly<{ index: string; label: string; text: string }>) {
  return <article><span>{index}</span><h2>{label}</h2><p>{text}</p></article>;
}
