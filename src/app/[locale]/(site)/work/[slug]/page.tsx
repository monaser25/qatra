import type { Metadata } from "next";
import { draftMode } from "next/headers";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { buildAlternates } from "@/i18n/metadata";
import { Link } from "@/i18n/navigation";
import { Editable, EditableGroup, type EditableField } from "@/components/admin-edit/Editable";
import { InlineCover, InlineGallery } from "@/components/admin-edit/InlineMedia";
import { JsonLd } from "@/components/JsonLd";
import { RelatedProjects } from "@/components/RelatedProjects";
import { SolidNavFlag } from "@/components/SolidNavFlag";
import { updateProjectInline } from "@/lib/content/actions";
import { getDraftProjectBySlug } from "@/lib/public/draft-queries";
import { pickLocalized, pickLocalizedList } from "@/lib/public/i18n-content";
import { projectThemeStyle } from "@/lib/public/project-theme";
import {
  getPublishedProjectBySlug,
  getPublishedProjects,
  getPublishedTestimonialByProjectId,
} from "@/lib/public/queries";
import { redirectOldSlugOrNotFound } from "@/lib/public/slug-redirect-navigation";
import { creativeWorkJsonLd } from "@/lib/seo/jsonLd";

export const revalidate = 600;
export const dynamicParams = true;

type Props = {
  params: Promise<{ locale: string; slug: string }>;
};

type LocalizedFieldConfig = {
  enName: string;
  arName: string;
  enText: string | null;
  arText: string | null;
  multiline?: boolean;
};

export async function generateStaticParams() {
  const projects = await getPublishedProjects();
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const project = await getProjectForRequest(slug);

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
  const inlineT = await getTranslations("Admin.inlineEdit");
  const fieldT = await getTranslations("Admin.content.fields");
  const project = await getProjectForRequest(slug);

  if (!project) {
    return redirectOldSlugOrNotFound("projects", locale, slug);
  }

  const [publishedProjects, projectTestimonial] = await Promise.all([
    getPublishedProjects(),
    getPublishedTestimonialByProjectId(project.id),
  ]);

  const projectId = project.id;
  const projectSlug = project.slug;

  async function saveProjectInline(values: Record<string, string>) {
    "use server";
    return updateProjectInline(projectId, values, projectSlug);
  }

  const localizedFields = (
    config: LocalizedFieldConfig,
  ): EditableField[] => [
    {
      name: config.enName,
      label: fieldT(config.enName),
      value: config.enText ?? "",
      dir: "ltr",
      multiline: config.multiline,
    },
    {
      name: config.arName,
      label: fieldT(config.arName),
      value: config.arText ?? "",
      dir: "rtl",
      multiline: config.multiline,
    },
  ];
  const plainField = (
    name: string,
    value: string | number | null,
    multiline = false,
  ): EditableField[] => [
    {
      name,
      label: fieldT(name),
      value: value === null ? "" : String(value),
      multiline,
    },
  ];

  const title = pickLocalized(locale, project.title_en, project.title_ar);
  const subtitle = pickLocalized(locale, project.subtitle_en, project.subtitle_ar);
  const type = pickLocalized(locale, project.type_en, project.type_ar);
  const industry = pickLocalized(locale, project.industry_en, project.industry_ar);
  const duration = pickLocalized(locale, project.duration_en, project.duration_ar);
  const problem = pickLocalized(locale, project.problem_en, project.problem_ar);
  const goal = pickLocalized(locale, project.goal_en, project.goal_ar);
  const solution = pickLocalized(locale, project.solution_en, project.solution_ar);
  const role = pickLocalized(locale, project.role_en, project.role_ar);
  const resultSummary = pickLocalized(
    locale,
    project.result_summary_en,
    project.result_summary_ar,
  );
  const tags = pickLocalizedList(locale, project.tags_en, project.tags_ar);
  const projectKind = project.project_kind;
  const techStack = project.tech_stack ?? [];
  const services = project.serviceTitles
    .map((service) => pickLocalized(locale, service.title_en, service.title_ar))
    .filter(Boolean);
  const primaryService = project.serviceTitles[0] ?? null;
  const processSteps = primaryService
    ? parseProcessSteps(
        locale === "ar" && primaryService.steps_ar
          ? primaryService.steps_ar
          : primaryService.steps_en,
      )
    : [];
  const testimonialQuote = projectTestimonial
    ? pickLocalized(
        locale,
        projectTestimonial.quote_en,
        projectTestimonial.quote_ar,
      )
    : "";
  const testimonialRole = projectTestimonial
    ? pickLocalized(
        locale,
        projectTestimonial.client_title_en,
        projectTestimonial.client_title_ar,
      )
    : "";
  const testimonialMeta = projectTestimonial
    ? [testimonialRole, projectTestimonial.company_name].filter(Boolean).join(" · ")
    : "";
  const projectLinks = [
    {
      column: "live_url",
      href: project.live_url,
      label: t("links.live"),
      fieldLabel: fieldT("live_url"),
      emptyLabel: inlineT("add.liveLink"),
    },
    {
      column: "github_url",
      href: project.github_url,
      label: t("links.github"),
      fieldLabel: fieldT("github_url"),
      emptyLabel: inlineT("add.githubLink"),
    },
    {
      column: "app_store_url",
      href: project.app_store_url,
      label: t("links.appStore"),
      fieldLabel: fieldT("app_store_url"),
      emptyLabel: inlineT("add.appStoreLink"),
    },
    {
      column: "play_store_url",
      href: project.play_store_url,
      label: t("links.playStore"),
      fieldLabel: fieldT("play_store_url"),
      emptyLabel: inlineT("add.playStoreLink"),
    },
  ] as const;
  const visibleProjectLinks = projectLinks.filter(
    (link): link is (typeof projectLinks)[number] & { href: string } =>
      Boolean(link.href),
  );
  const hasProjectScope =
    services.length > 0 || techStack.length > 0 || visibleProjectLinks.length > 0;
  const hasTwoBriefColumns =
    techStack.length > 0 && visibleProjectLinks.length > 0;
  const tagsFields: EditableField[] = [
    {
      name: "tags_en",
      label: fieldT("tags_en"),
      value: listInputValue(project.tags_en),
      dir: "ltr",
      multiline: true,
    },
    {
      name: "tags_ar",
      label: fieldT("tags_ar"),
      value: listInputValue(project.tags_ar),
      dir: "rtl",
      multiline: true,
    },
  ];
  const techStackFields = plainField("tech_stack", listInputValue(project.tech_stack), true);

  const cover = project.cover;
  const allGalleryMedia = project.gallery;
  const publicGallery = allGalleryMedia.filter((mediaItem) => !mediaItem.is_cover);
  const resultMetrics = parseResultMetrics(project.result_metrics, locale);

  return (
    <main style={projectThemeStyle(project)}>
      <JsonLd data={creativeWorkJsonLd(locale, project)} />
      {project.theme_nav_mode === "solid" ? <SolidNavFlag /> : null}
      <header className="cs-hero" data-screen-label="Case Hero">
        <div className="wrap">
          <div className="crumbs">
            <Link href="/">{t("crumbs.home")}</Link>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 6l6 6-6 6" /></svg>
            <Link href="/portfolio">{t("crumbs.work")}</Link>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 6l6 6-6 6" /></svg>
            <span>{title}</span>
          </div>
          <Editable
            capability="content"
            label={projectKind ? fieldT("project_kind") : fieldT("type_en")}
            emptyLabel={inlineT("add.projectKind")}
            fields={
              projectKind
                ? plainField("project_kind", project.project_kind)
                : localizedFields({
                    enName: "type_en",
                    arName: "type_ar",
                    enText: project.type_en,
                    arText: project.type_ar,
                  })
            }
            isEmpty={isBlank(project.project_kind) && isLocalizedEmpty(project.type_en, project.type_ar)}
            onSave={saveProjectInline}
            render={
              projectKind || type ? (
                <span className="eyebrow">
                  {projectKind ?? type}
                </span>
              ) : null
            }
          />
          <Editable
            capability="content"
            label={fieldT("title_en")}
            emptyLabel={inlineT("add.title")}
            fields={localizedFields({
              enName: "title_en",
              arName: "title_ar",
              enText: project.title_en,
              arText: project.title_ar,
            })}
            isEmpty={isLocalizedEmpty(project.title_en, project.title_ar)}
            onSave={saveProjectInline}
            render={<h1>{title}</h1>}
          />
          <Editable
            capability="content"
            label={fieldT("subtitle_en")}
            emptyLabel={inlineT("add.subtitle")}
            fields={localizedFields({
              enName: "subtitle_en",
              arName: "subtitle_ar",
              enText: project.subtitle_en,
              arText: project.subtitle_ar,
              multiline: true,
            })}
            isEmpty={isLocalizedEmpty(project.subtitle_en, project.subtitle_ar)}
            onSave={saveProjectInline}
            render={subtitle ? <p className="sub">{subtitle}</p> : null}
          />
          <div className="cs-hero-proof">
            <Editable
              capability="content"
              label={fieldT("tags_en")}
              emptyLabel={inlineT("add.tags")}
              fields={tagsFields}
              isEmpty={isListEmpty(project.tags_en) && isListEmpty(project.tags_ar)}
              onSave={saveProjectInline}
              render={
                tags.length ? (
                  <div className="cs-tags">
                    {tags.map((tag) => <span className="tag" key={tag}>{tag}</span>)}
                  </div>
                ) : null
              }
            />
            {project.live_url ? (
              <a
                className="cs-hero-live-link"
                href={project.live_url}
                rel="noreferrer noopener"
                target="_blank"
              >
                {t("links.live")}
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M7 17L17 7M17 7H8M17 7v9" />
                </svg>
              </a>
            ) : null}
          </div>
          <div className="cs-cover">
            <InlineCover
              projectId={projectId}
              slug={projectSlug}
              cover={cover}
              title={title}
            />
          </div>
        </div>
      </header>

      <section className="cs-facts-section bg-white">
        <div className="wrap">
          <div className="cs-facts reveal">
            <Editable
              capability="content"
              label={fieldT("project_kind")}
              emptyLabel={inlineT("add.projectKind")}
              fields={plainField("project_kind", project.project_kind)}
              isEmpty={isBlank(project.project_kind)}
              onSave={saveProjectInline}
              render={projectKind ? <div className="cs-fact"><b>{t("facts.kind.label")}</b><span>{projectKind}</span></div> : null}
            />
            <Editable
              capability="content"
              label={fieldT("type_en")}
              emptyLabel={inlineT("add.type")}
              fields={localizedFields({
                enName: "type_en",
                arName: "type_ar",
                enText: project.type_en,
                arText: project.type_ar,
              })}
              isEmpty={isLocalizedEmpty(project.type_en, project.type_ar)}
              onSave={saveProjectInline}
              render={type ? <div className="cs-fact"><b>{t("facts.type.label")}</b><span>{type}</span></div> : null}
            />
            <Editable
              capability="content"
              label={fieldT("industry_en")}
              emptyLabel={inlineT("add.industry")}
              fields={localizedFields({
                enName: "industry_en",
                arName: "industry_ar",
                enText: project.industry_en,
                arText: project.industry_ar,
              })}
              isEmpty={isLocalizedEmpty(project.industry_en, project.industry_ar)}
              onSave={saveProjectInline}
              render={industry ? <div className="cs-fact"><b>{t("facts.industry.label")}</b><span>{industry}</span></div> : null}
            />
            <Editable
              capability="content"
              label={fieldT("duration_en")}
              emptyLabel={inlineT("add.duration")}
              fields={localizedFields({
                enName: "duration_en",
                arName: "duration_ar",
                enText: project.duration_en,
                arText: project.duration_ar,
              })}
              isEmpty={isLocalizedEmpty(project.duration_en, project.duration_ar)}
              onSave={saveProjectInline}
              render={duration ? <div className="cs-fact"><b>{t("facts.duration.label")}</b><span>{duration}</span></div> : null}
            />
            <Editable
              capability="content"
              label={fieldT("year")}
              emptyLabel={inlineT("add.year")}
              fields={plainField("year", project.year)}
              isEmpty={project.year === null}
              onSave={saveProjectInline}
              render={project.year ? <div className="cs-fact"><b>{t("facts.year.label")}</b><span>{project.year}</span></div> : null}
            />
            {services.length ? <div className="cs-fact"><b>{t("facts.services.label")}</b><span>{services.join(", ")}</span></div> : null}
          </div>
        </div>
      </section>

      <InlineGallery
        projectId={projectId}
        slug={projectSlug}
        title={title}
        items={allGalleryMedia}
        publicItems={publicGallery}
        storyLead={
          <EditableGroup capability="content" visible={Boolean(problem || goal)}>
            <section className="cs-case-section cs-story-section bg-off">
              <div className="wrap">
                <div className={`cs-story-grid reveal${problem && goal ? "" : " is-single"}`}>
                  <Editable
                    capability="content"
                    label={fieldT("problem_en")}
                    emptyLabel={inlineT("add.problem")}
                    fields={localizedFields({
                      enName: "problem_en",
                      arName: "problem_ar",
                      enText: project.problem_en,
                      arText: project.problem_ar,
                      multiline: true,
                    })}
                    isEmpty={isLocalizedEmpty(project.problem_en, project.problem_ar)}
                    onSave={saveProjectInline}
                    render={
                      problem ? (
                        <div className="cs-story">
                          <span className="cs-section-rule" aria-hidden="true" />
                          <h2 className="cs-section-heading">{t("challenge.heading")}</h2>
                          <p>{problem}</p>
                        </div>
                      ) : null
                    }
                  />
                  <Editable
                    capability="content"
                    label={fieldT("goal_en")}
                    emptyLabel={inlineT("add.goal")}
                    fields={localizedFields({
                      enName: "goal_en",
                      arName: "goal_ar",
                      enText: project.goal_en,
                      arText: project.goal_ar,
                      multiline: true,
                    })}
                    isEmpty={isLocalizedEmpty(project.goal_en, project.goal_ar)}
                    onSave={saveProjectInline}
                    render={
                      goal ? (
                        <div className="cs-story">
                          <span className="cs-section-rule" aria-hidden="true" />
                          <h2 className="cs-section-heading">{t("objective.heading")}</h2>
                          <p>{goal}</p>
                        </div>
                      ) : null
                    }
                  />
                </div>
              </div>
            </section>
          </EditableGroup>
        }
        storyMiddle={
          <>
            <EditableGroup capability="content" visible={Boolean(solution)}>
              <section className="cs-case-section cs-solution-section bg-off">
                <div className="wrap">
                  <Editable
                    capability="content"
                    label={fieldT("solution_en")}
                    emptyLabel={inlineT("add.solution")}
                    fields={localizedFields({
                      enName: "solution_en",
                      arName: "solution_ar",
                      enText: project.solution_en,
                      arText: project.solution_ar,
                      multiline: true,
                    })}
                    isEmpty={isLocalizedEmpty(project.solution_en, project.solution_ar)}
                    onSave={saveProjectInline}
                    render={
                      solution ? (
                        <div className="cs-solution-copy reveal">
                          <span className="cs-section-rule" aria-hidden="true" />
                          <h2 className="cs-section-heading">{t("solution.heading")}</h2>
                          <p>{solution}</p>
                        </div>
                      ) : null
                    }
                  />
                </div>
              </section>
            </EditableGroup>

            {processSteps.length ? (
              <section className="cs-case-section cs-process-section bg-white">
                <div className="wrap">
                  <div className="cs-process reveal">
                    <span className="cs-section-rule" aria-hidden="true" />
                    <h2 className="cs-section-heading">{t("process.heading")}</h2>
                    <ol className="cs-process-timeline">
                      {processSteps.map((step, stepIndex) => (
                        <li className="cs-process-step" key={`${stepIndex}:${step}`}>
                          <span className="cs-process-number">
                            {String(stepIndex + 1).padStart(2, "0")}
                          </span>
                          <span className="cs-process-copy">{step}</span>
                          {stepIndex < processSteps.length - 1 ? (
                            <svg
                              aria-hidden="true"
                              className="cs-process-arrow"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                            >
                              <path d="M4 12h16M14 6l6 6-6 6" />
                            </svg>
                          ) : null}
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              </section>
            ) : null}
          </>
        }
        storyTail={
          <>
            <EditableGroup capability="content" visible={hasProjectScope}>
              <section className="cs-case-section cs-brief-section bg-white">
                <div className="wrap">
                  <div className="cs-project-brief reveal">
                    {services.length ? (
                      <div className="cs-services">
                        <span className="cs-card-kicker">{t("services.eyebrow")}</span>
                        <h2>{t("services.title")}</h2>
                        <div className="cs-pills">
                          {services.map((service) => <span className="cs-pill" key={service}>{service}</span>)}
                        </div>
                      </div>
                    ) : null}
                    <div className={`cs-brief-columns${hasTwoBriefColumns ? "" : " is-single"}`}>
                      <EditableGroup capability="content" visible={techStack.length > 0}>
                        <div className="cs-brief-panel">
                          <span className="cs-card-kicker">{t("techStack.eyebrow")}</span>
                          <h2>{t("techStack.title")}</h2>
                          <Editable
                            capability="content"
                            label={fieldT("tech_stack")}
                            emptyLabel={inlineT("add.techStack")}
                            fields={techStackFields}
                            isEmpty={isListEmpty(project.tech_stack)}
                            onSave={saveProjectInline}
                            render={
                              techStack.length ? (
                                <div className="cs-tech-list">
                                  {techStack.map((technology) => <span className="cs-tech-item" key={technology}>{technology}</span>)}
                                </div>
                              ) : null
                            }
                          />
                        </div>
                      </EditableGroup>
                      <EditableGroup capability="content" visible={visibleProjectLinks.length > 0}>
                        <div className="cs-brief-panel cs-links-panel">
                          <span className="cs-card-kicker">{t("links.eyebrow")}</span>
                          <h2>{t("links.title")}</h2>
                          <div className="cs-project-links">
                            {projectLinks.map((link) => (
                              <Editable
                                capability="content"
                                key={link.column}
                                label={link.fieldLabel}
                                emptyLabel={link.emptyLabel}
                                fields={[{ name: link.column, label: link.fieldLabel, value: link.href ?? "" }]}
                                isEmpty={isBlank(link.href)}
                                onSave={saveProjectInline}
                                render={
                                  link.href ? (
                                    <a
                                      className="cs-project-link"
                                      href={link.href}
                                      rel="noreferrer noopener"
                                      target="_blank"
                                    >
                                      <span className="cs-project-link-copy">
                                        <strong>{link.label}</strong>
                                        <small>{projectLinkHost(link.href)}</small>
                                      </span>
                                      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M7 17L17 7M17 7H8M17 7v9" /></svg>
                                    </a>
                                  ) : null
                                }
                              />
                            ))}
                          </div>
                        </div>
                      </EditableGroup>
                    </div>
                  </div>
                </div>
              </section>
            </EditableGroup>

            <EditableGroup capability="content" visible={Boolean(role || tags.length)}>
              <section className="cs-case-section cs-role-section bg-off">
                <div className="wrap">
                  <div className={`cs-role-grid reveal${role && tags.length ? "" : " is-single"}`}>
                    <Editable
                      capability="content"
                      label={fieldT("role_en")}
                      emptyLabel={inlineT("add.role")}
                      fields={localizedFields({
                        enName: "role_en",
                        arName: "role_ar",
                        enText: project.role_en,
                        arText: project.role_ar,
                        multiline: true,
                      })}
                      isEmpty={isLocalizedEmpty(project.role_en, project.role_ar)}
                      onSave={saveProjectInline}
                      render={
                        role ? (
                          <div className="cs-role-copy">
                            <span className="eyebrow">{t("role.eyebrow")}</span>
                            <h2>{t.rich("role.title", { it: (chunks) => <span className="theme-or it">{chunks}</span> })}</h2>
                            <p>{role}</p>
                          </div>
                        ) : null
                      }
                    />
                    <Editable
                      capability="content"
                      label={fieldT("tags_en")}
                      emptyLabel={inlineT("add.tags")}
                      fields={tagsFields}
                      isEmpty={isListEmpty(project.tags_en) && isListEmpty(project.tags_ar)}
                      onSave={saveProjectInline}
                      render={
                        tags.length ? (
                          <div className="cs-pills cs-role-tags">
                            {tags.map((tag) => <span className="cs-pill" key={tag}>{tag}</span>)}
                          </div>
                        ) : null
                      }
                    />
                  </div>
                </div>
              </section>
            </EditableGroup>
          </>
        }
      />

      <EditableGroup
        capability="content"
        visible={Boolean(resultSummary || resultMetrics.length)}
      >
        <section className="pad cs-results">
          <div className="wrap">
            <div className="sec-head center reveal">
              <span className="eyebrow">{t("results.eyebrow")}</span>
              <h2>{t.rich("results.title", { it: (chunks) => <span className="theme-or it">{chunks}</span> })}</h2>
            </div>
            <Editable
              capability="content"
              label={fieldT("result_summary_en")}
              emptyLabel={inlineT("add.resultSummary")}
              fields={localizedFields({
                enName: "result_summary_en",
                arName: "result_summary_ar",
                enText: project.result_summary_en,
                arText: project.result_summary_ar,
                multiline: true,
              })}
              isEmpty={isLocalizedEmpty(project.result_summary_en, project.result_summary_ar)}
              onSave={saveProjectInline}
              render={
                resultSummary ? (
                  <div className="cs-result-summary reveal">
                    <p>{resultSummary}</p>
                  </div>
                ) : null
              }
            />
            {resultMetrics.length ? (
              <div className={`cs-result reveal metrics-${Math.min(resultMetrics.length, 4)}`}>
                {resultMetrics.map((metric, metricIndex) => (
                  <div className="rc" key={`${metric.label}-${metric.value}-${metricIndex}`}>
                    <b>{metric.value}</b>
                    <span>{metric.label}</span>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </section>
      </EditableGroup>

      {projectTestimonial && testimonialQuote ? (
        <section className="cs-testimonial-section bg-white">
          <div className="wrap">
            <figure className="cs-testimonial reveal">
              <svg
                aria-hidden="true"
                className="cs-testimonial-mark"
                viewBox="0 0 48 48"
                fill="currentColor"
              >
                <path d="M7 27.5C7 17.7 12 11.2 22 8l1.6 4.3c-5.8 2.2-8.8 5.5-9 10h7.2V40H7V27.5Zm19 0C26 17.7 31 11.2 41 8l1.6 4.3c-5.8 2.2-8.8 5.5-9 10h7.2V40H26V27.5Z" />
              </svg>
              <blockquote>
                <p>{testimonialQuote}</p>
              </blockquote>
              <figcaption>
                <strong>{projectTestimonial.client_name}</strong>
                {testimonialMeta ? <span>{testimonialMeta}</span> : null}
              </figcaption>
            </figure>
          </div>
        </section>
      ) : null}

      <RelatedProjects
        currentProject={project}
        locale={locale}
        projects={publishedProjects}
      />

      <section className="pad cs-cta">
        <div className="wrap cs-cta-inner">
          <div className="reveal">
            <h2>{t("cta.title")}</h2>
            <p>{t("cta.description")}</p>
            <Link href="/contact" className="btn btn-primary btn-arrow">
              {t("cta.button")} <span className="circ"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M7 17L17 7M17 7H8M17 7v9" /></svg></span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

async function getProjectForRequest(slug: string) {
  const { isEnabled } = await draftMode();
  return isEnabled
    ? getDraftProjectBySlug(slug)
    : getPublishedProjectBySlug(slug);
}

type ResultMetric = {
  label: string;
  value: string;
};

function parseProcessSteps(stepsJson: unknown): string[] {
  const steps = Array.isArray(stepsJson)
    ? stepsJson
    : isRecord(stepsJson)
      ? stepsJson.steps ?? stepsJson.process
      : null;

  return Array.isArray(steps)
    ? steps.filter(
        (step): step is string => typeof step === "string" && Boolean(step.trim()),
      )
    : [];
}

function parseResultMetrics(metricsJson: unknown, locale: string): ResultMetric[] {
  if (Array.isArray(metricsJson)) {
    return metricsJson.flatMap((metricJson) => metricFromRecord(metricJson, locale));
  }

  if (!isRecord(metricsJson)) return [];

  return Object.entries(metricsJson).flatMap(([label, metricValue]) => {
    if (typeof metricValue === "string" || typeof metricValue === "number") {
      return [{ label: humanizeMetricLabel(label), value: String(metricValue) }];
    }

    return metricFromRecord(metricValue, locale, label);
  });
}

function metricFromRecord(
  metricJson: unknown,
  locale: string,
  fallbackLabel = "",
): ResultMetric[] {
  if (!isRecord(metricJson)) return [];

  // result_metrics has no _en/_ar sibling column, so a metric may carry its own
  // localized labels inline: { value, label_en, label_ar }.
  const localizedLabel = pickLocalized(
    locale,
    metricText(metricJson.label_en),
    metricText(metricJson.label_ar),
  );
  const label = localizedLabel
    || metricText(metricJson.label)
    || (fallbackLabel ? humanizeMetricLabel(fallbackLabel) : null);
  const metricValue = metricText(metricJson.value);

  return label && metricValue ? [{ label, value: metricValue }] : [];
}

function isRecord(candidate: unknown): candidate is Record<string, unknown> {
  return Boolean(candidate) && typeof candidate === "object" && !Array.isArray(candidate);
}

function metricText(candidate: unknown) {
  return typeof candidate === "string" || typeof candidate === "number"
    ? String(candidate)
    : null;
}

function humanizeMetricLabel(value: string) {
  return value.replaceAll("_", " ").trim();
}

function projectLinkHost(href: string) {
  try {
    return new URL(href).hostname.replace(/^www\./, "");
  } catch (urlError) {
    if (!(urlError instanceof TypeError)) throw urlError;
    return href.replace(/^https?:\/\//, "").split("/")[0];
  }
}

function isBlank(value: string | null | undefined) {
  return !value?.trim();
}

function isLocalizedEmpty(
  enValue: string | null | undefined,
  arValue: string | null | undefined,
) {
  return isBlank(enValue) && isBlank(arValue);
}

function isListEmpty(values: string[] | null | undefined) {
  return !(values ?? []).some((value) => Boolean(value.trim()));
}

function listInputValue(values: string[] | null | undefined) {
  return (values ?? []).join(", ");
}
