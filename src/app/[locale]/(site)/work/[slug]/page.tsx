import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { buildAlternates } from "@/i18n/metadata";
import { Link } from "@/i18n/navigation";
import { Editable, EditableGroup, type EditableField } from "@/components/admin-edit/Editable";
import { JsonLd } from "@/components/JsonLd";
import { updateProjectInline } from "@/lib/content/actions";
import { pickLocalized, pickLocalizedList } from "@/lib/public/i18n-content";
import {
  getPublishedProjectBySlug,
  getPublishedProjects,
  type PublishedMediaItem,
} from "@/lib/public/queries";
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
  const inlineT = await getTranslations("Admin.inlineEdit");
  const fieldT = await getTranslations("Admin.content.fields");
  const project = await getPublishedProjectBySlug(slug);

  if (!project) {
    notFound();
  }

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
                <span className="eyebrow" style={{ color: "var(--theme)" }}>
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

      <EditableGroup capability="content" visible={hasProjectScope}>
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
              <EditableGroup capability="content" visible={techStack.length > 0}>
                <div>
                  <span className="eyebrow">{t("techStack.eyebrow")}</span>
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
                        <div className="cs-pills">
                          {techStack.map((technology) => <span className="cs-pill" key={technology}>{technology}</span>)}
                        </div>
                      ) : null
                    }
                  />
                </div>
              </EditableGroup>
              <EditableGroup capability="content" visible={visibleProjectLinks.length > 0}>
                <div>
                  <span className="eyebrow">{t("links.eyebrow")}</span>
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
                              className="btn btn-ghost btn-sm"
                              href={link.href}
                              rel="noreferrer noopener"
                              target="_blank"
                            >
                              {link.label}
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M7 17L17 7M17 7H8M17 7v9" /></svg>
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
        </section>
      </EditableGroup>

      <EditableGroup capability="content" visible={Boolean(problem || goal)}>
        <section className="pad-sm bg-off">
          <div className="wrap">
            <div className="cs-block reveal">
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
                    <div>
                      <span className="eyebrow">{t("challenge.eyebrow")}</span>
                      <h2>{t.rich("challenge.title", { it: (chunks) => <span className="theme-or it">{chunks}</span> })}</h2>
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
                    <div>
                      <span className="eyebrow">{t("objective.eyebrow")}</span>
                      <h2>{t("objective.title")}</h2>
                      <p>{goal}</p>
                    </div>
                  ) : null
                }
              />
            </div>
          </div>
        </section>
      </EditableGroup>

      <EditableGroup capability="content" visible={Boolean(solution)}>
        <section className="pad bg-white">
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
                  <div className="cs-block solo reveal" style={{ marginBottom: "46px" }}>
                    <span className="eyebrow">{t("solution.eyebrow")}</span>
                    <h2>{t("solution.title")}</h2>
                    <p className="lead-p">{solution}</p>
                  </div>
                ) : null
              }
            />
            {solution ? (
              <div className="cs-gallery reveal">
                {gallery.length > 0 ? (
                  gallery.map((item, i) => {
                    const alt = pickLocalized(locale, item.alt_en, item.alt_ar) || title;
                    const isFullWidth = isWideMedia(item, i);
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
            ) : null}
          </div>
        </section>
      </EditableGroup>

      <EditableGroup capability="content" visible={Boolean(role || tags.length)}>
        <section className="pad-sm bg-off">
          <div className="wrap">
            <div className="cs-block reveal">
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
                    <div>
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
                    <div className="cs-pills" style={{ alignContent: "flex-start" }}>
                      {tags.map((tag) => <span className="cs-pill" key={tag}>{tag}</span>)}
                    </div>
                  ) : null
                }
              />
            </div>
          </div>
        </section>
      </EditableGroup>

      <EditableGroup capability="content" visible={Boolean(resultSummary)}>
        <section className="pad bg-white">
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
                  <div className="cs-quote reveal">
                    <p>{resultSummary}</p>
                  </div>
                ) : null
              }
            />
          </div>
        </section>
      </EditableGroup>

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

function isWideMedia(mediaItem: PublishedMediaItem, index: number) {
  if (mediaItem.type === "video") return true;
  if (mediaItem.width && mediaItem.height) {
    return mediaItem.width / mediaItem.height >= 1.8;
  }
  return index % 3 === 2;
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
