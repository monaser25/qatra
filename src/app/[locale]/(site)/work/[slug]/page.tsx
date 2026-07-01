import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { buildAlternates } from "@/i18n/metadata";
import { Link } from "@/i18n/navigation";
import { pickLocalized, pickLocalizedList } from "@/lib/public/i18n-content";
import { getPublishedProjectBySlug, getPublishedProjects } from "@/lib/public/queries";
import { JsonLd } from "@/components/JsonLd";
import { creativeWorkJsonLd } from "@/lib/seo/jsonLd";

export const revalidate = 600;
export const dynamicParams = true;

type Props = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateStaticParams() {
  const projects = await getPublishedProjects();
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const project = await getPublishedProjectBySlug(slug);

  if (!project) {
    return {};
  }

  const title = pickLocalized(
    locale,
    project.seo_title_en ?? project.title_en,
    project.seo_title_ar ?? project.title_ar,
  );
  const description = pickLocalized(
    locale,
    project.seo_description_en ?? project.subtitle_en,
    project.seo_description_ar ?? project.subtitle_ar,
  );

  return {
    title,
    description,
    alternates: buildAlternates(locale, `/work/${project.slug}`),
    openGraph: {
      title,
      description,
      type: "article",
      ...(project.cover ? { images: [project.cover.url] } : {}),
    },
  };
}

export default async function WorkDetailPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("WorkMiso");
  const project = await getPublishedProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const title = pickLocalized(locale, project.title_en, project.title_ar);
  const subtitle = pickLocalized(locale, project.subtitle_en, project.subtitle_ar);
  const type = pickLocalized(locale, project.type_en, project.type_ar);
  const industry = pickLocalized(locale, project.industry_en, project.industry_ar);
  const duration = pickLocalized(locale, project.duration_en, project.duration_ar);
  const problem = pickLocalized(locale, project.problem_en, project.problem_ar);
  const goal = pickLocalized(locale, project.goal_en, project.goal_ar);
  const solution = pickLocalized(locale, project.solution_en, project.solution_ar);
  const role = pickLocalized(locale, project.role_en, project.role_ar);
  const resultSummary = pickLocalized(locale, project.result_summary_en, project.result_summary_ar);
  const tags = pickLocalizedList(locale, project.tags_en, project.tags_ar);
  const projectKind = project.project_kind;
  const techStack = project.tech_stack ?? [];
  const services = project.serviceTitles
    .map((service) => pickLocalized(locale, service.title_en, service.title_ar))
    .filter(Boolean);
  const projectLinks = [
    project.live_url ? { href: project.live_url, label: t("links.live") } : null,
    project.github_url ? { href: project.github_url, label: t("links.github") } : null,
    project.app_store_url ? { href: project.app_store_url, label: t("links.appStore") } : null,
    project.play_store_url ? { href: project.play_store_url, label: t("links.playStore") } : null,
  ].filter((link): link is { href: string; label: string } => Boolean(link));
  const hasProjectScope =
    services.length > 0 || techStack.length > 0 || projectLinks.length > 0;

  const cover = project.cover;
  const gallery = project.gallery;

  return (
    <main style={themeStyle(project)}>
      <JsonLd data={creativeWorkJsonLd(locale, project)} />
      <header className="cs-hero" data-screen-label="Case Hero">
        <div className="wrap">
          <div className="crumbs">
            <Link href="/">{t("crumbs.home")}</Link>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 6l6 6-6 6" /></svg>
            <Link href="/portfolio">{t("crumbs.work")}</Link>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 6l6 6-6 6" /></svg>
            <span>{title}</span>
          </div>
          {projectKind || type ? (
            <span className="eyebrow" style={{ color: "var(--theme)" }}>
              {projectKind ?? type}
            </span>
          ) : null}
          <h1>{title}</h1>
          {subtitle ? <p className="sub">{subtitle}</p> : null}
          {tags.length ? (
            <div className="cs-tags">
              {tags.map((tag) => <span className="tag" key={tag}>{tag}</span>)}
            </div>
          ) : null}
          <div className="cs-cover">
            {cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={cover.url}
                alt={pickLocalized(locale, cover.alt_en, cover.alt_ar) || title}
                style={{ width: "100%", borderRadius: "var(--r-lg) var(--r-lg) 0 0", display: "block", objectFit: "cover" }}
              />
            ) : (
              <div className="ph" style={{ borderRadius: "var(--r-lg) var(--r-lg) 0 0" }}>
                <div className="ph-label">
                  <b>{title}</b>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <section className="bg-off" style={{ paddingBottom: "clamp(60px,7vw,90px)" }}>
        <div className="wrap">
          <div className="cs-facts reveal">
            {projectKind ? <div className="cs-fact"><b>{t("facts.kind.label")}</b><span>{projectKind}</span></div> : null}
            {type ? <div className="cs-fact"><b>{t("facts.type.label")}</b><span>{type}</span></div> : null}
            {industry ? <div className="cs-fact"><b>{t("facts.industry.label")}</b><span>{industry}</span></div> : null}
            {duration ? <div className="cs-fact"><b>{t("facts.duration.label")}</b><span>{duration}</span></div> : null}
            {project.year ? <div className="cs-fact"><b>{t("facts.year.label")}</b><span>{project.year}</span></div> : null}
            {services.length ? <div className="cs-fact"><b>{t("facts.services.label")}</b><span>{services.join(", ")}</span></div> : null}
          </div>
        </div>
      </section>

      {hasProjectScope ? (
        <section className="pad-sm bg-off">
          <div className="wrap">
            <div className="cs-block reveal">
              {services.length ? (
                <div>
                  <span className="eyebrow">{t("services.eyebrow")}</span>
                  <h2>{t("services.title")}</h2>
                  <div className="cs-pills">
                    {services.map((service) => <span className="cs-pill" key={service}>{service}</span>)}
                  </div>
                </div>
              ) : null}
              {techStack.length ? (
                <div>
                  <span className="eyebrow">{t("techStack.eyebrow")}</span>
                  <h2>{t("techStack.title")}</h2>
                  <div className="cs-pills">
                    {techStack.map((technology) => <span className="cs-pill" key={technology}>{technology}</span>)}
                  </div>
                </div>
              ) : null}
              {projectLinks.length ? (
                <div>
                  <span className="eyebrow">{t("links.eyebrow")}</span>
                  <h2>{t("links.title")}</h2>
                  <div className="cs-project-links">
                    {projectLinks.map((link) => (
                      <a
                        className="btn btn-ghost btn-sm"
                        href={link.href}
                        key={link.href}
                        rel="noreferrer noopener"
                        target="_blank"
                      >
                        {link.label}
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M7 17L17 7M17 7H8M17 7v9" /></svg>
                      </a>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      {(problem || goal) ? (
        <section className="pad-sm bg-off">
          <div className="wrap">
            <div className="cs-block reveal">
              {problem ? (
                <div>
                  <span className="eyebrow">{t("challenge.eyebrow")}</span>
                  <h2>{t.rich("challenge.title", { it: (chunks) => <span className="theme-or it">{chunks}</span> })}</h2>
                  <p>{problem}</p>
                </div>
              ) : null}
              {goal ? (
                <div>
                  <span className="eyebrow">{t("objective.eyebrow")}</span>
                  <h2>{t("objective.title")}</h2>
                  <p>{goal}</p>
                </div>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      {solution ? (
        <section className="pad bg-white">
          <div className="wrap">
            <div className="cs-block solo reveal" style={{ marginBottom: "46px" }}>
              <span className="eyebrow">{t("solution.eyebrow")}</span>
              <h2>{t("solution.title")}</h2>
              <p className="lead-p">{solution}</p>
            </div>
            <div className="cs-gallery reveal">
              {gallery.length > 0 ? (
                gallery.map((item, i) => {
                  const alt = pickLocalized(locale, item.alt_en, item.alt_ar) || title;
                  const isFullWidth = i % 3 === 2;
                  const aspectRatio = isFullWidth ? "16/7" : "1/1";
                  const extraClass = isFullWidth ? "full" : undefined;
                  if (item.type === "video") {
                    return (
                      <video
                        key={i}
                        src={item.url}
                        style={{ width: "100%", aspectRatio, objectFit: "cover" }}
                        controls
                        preload="metadata"
                        className={extraClass}
                        aria-label={alt}
                      />
                    );
                  }
                  return (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={i}
                      src={item.url}
                      alt={alt}
                      style={{ width: "100%", aspectRatio, objectFit: "cover" }}
                      loading="lazy"
                      className={extraClass}
                    />
                  );
                })
              ) : (
                <>
                  <div className="ph" style={{ aspectRatio: "1/1" }}>
                    <div className="ph-label"><b>{title}</b></div>
                  </div>
                  <div className="ph" style={{ aspectRatio: "1/1" }}>
                    <div className="ph-label"><b>{title}</b></div>
                  </div>
                  <div className="ph full" style={{ aspectRatio: "16/7" }}>
                    <div className="ph-label"><b>{title}</b></div>
                  </div>
                </>
              )}
            </div>
          </div>
        </section>
      ) : null}

      {(role || tags.length) ? (
        <section className="pad-sm bg-off">
          <div className="wrap">
            <div className="cs-block reveal">
              {role ? (
                <div>
                  <span className="eyebrow">{t("role.eyebrow")}</span>
                  <h2>{t.rich("role.title", { it: (chunks) => <span className="theme-or it">{chunks}</span> })}</h2>
                  <p>{role}</p>
                </div>
              ) : null}
              {tags.length ? (
                <div className="cs-pills" style={{ alignContent: "flex-start" }}>
                  {tags.map((tag) => <span className="cs-pill" key={tag}>{tag}</span>)}
                </div>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      {resultSummary ? (
        <section className="pad bg-white">
          <div className="wrap">
            <div className="sec-head center reveal">
              <span className="eyebrow">{t("results.eyebrow")}</span>
              <h2>{t.rich("results.title", { it: (chunks) => <span className="theme-or it">{chunks}</span> })}</h2>
            </div>
            <div className="cs-quote reveal">
              <p>{resultSummary}</p>
            </div>
          </div>
        </section>
      ) : null}

      <section className="pad" style={{ background: "var(--theme-bg)" }}>
        <div className="wrap" style={{ textAlign: "center" }}>
          <div className="reveal">
            <h2 style={{ color: "#fff", fontSize: "clamp(2rem,4vw,3rem)", maxWidth: "20ch", margin: "0 auto 18px" }}>{t("cta.title")}</h2>
            <p style={{ color: "rgba(255,255,255,.75)", maxWidth: "46ch", margin: "0 auto 30px" }}>{t("cta.description")}</p>
            <Link href="/contact" className="btn btn-primary btn-arrow" style={{ margin: "0 auto" }}>
              {t("cta.button")} <span className="circ"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M7 17L17 7M17 7H8M17 7v9" /></svg></span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

function themeStyle(project: Awaited<ReturnType<typeof getPublishedProjectBySlug>>): CSSProperties {
  return {
    "--theme": project?.theme_primary ?? "#E0902F",
    "--theme-d": project?.theme_secondary ?? project?.theme_primary ?? "#c2761b",
    "--theme-soft": project?.theme_secondary ?? "#fbe9cf",
    "--theme-bg": project?.theme_background ?? "#36251a",
    "--theme-ink": project?.theme_text ?? "#2a1c0c",
  } as CSSProperties;
}
