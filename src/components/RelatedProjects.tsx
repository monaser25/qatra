import { getTranslations } from "next-intl/server";

import { Link } from "@/i18n/navigation";
import { pickLocalized } from "@/lib/public/i18n-content";
import { projectThemeStyle } from "@/lib/public/project-theme";
import type { PublishedProject } from "@/lib/public/queries";

type Props = {
  currentProject: PublishedProject;
  locale: string;
  projects: PublishedProject[];
};

export async function RelatedProjects({ currentProject, locale, projects }: Props) {
  const relatedProjects = rankRelatedProjects(currentProject, projects);
  const [nextProject, ...moreProjects] = relatedProjects;

  if (!nextProject) return null;

  const t = await getTranslations({ locale, namespace: "WorkMiso" });

  return (
    <section className="related-projects" aria-label={t("relatedProjects.moreWork")}>
      <Link
        className="related-next reveal"
        href={`/work/${nextProject.slug}`}
        style={projectThemeStyle(nextProject)}
      >
        <ProjectCover className="related-next-media" locale={locale} project={nextProject} />
        <div className="related-next-copy">
          <div className="wrap">
            <span className="eyebrow">{t("relatedProjects.nextProject")}</span>
            <h2>{localizedTitle(locale, nextProject)}</h2>
            <p>{projectDetails(locale, nextProject)}</p>
          </div>
        </div>
      </Link>

      <div className="wrap">
        {moreProjects.length ? (
          <div className="related-more">
            <h2 className="related-more-heading reveal">{t("relatedProjects.moreWork")}</h2>
            <div className={`related-more-grid related-more-grid-${moreProjects.length}`}>
              {moreProjects.map((project, index) => (
                <Link
                  className={`related-card reveal d${index + 1}`}
                  href={`/work/${project.slug}`}
                  key={project.id}
                  style={projectThemeStyle(project)}
                >
                  <ProjectCover className="related-card-media" locale={locale} project={project} />
                  <div className="related-card-copy">
                    <h3>{localizedTitle(locale, project)}</h3>
                    <span>{projectKind(locale, project)}</span>
                  </div>
                </Link>
              ))}
            </div>
            <Link className="related-all reveal" href="/portfolio">
              {t("relatedProjects.viewAll")}
              <ArrowIcon />
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}

export function rankRelatedProjects(currentProject: PublishedProject, projects: PublishedProject[]) {
  const currentCategories = new Set(currentProject.serviceTitles.map((service) => service.category));
  const currentTags = normalizedValues(currentProject.tags_en);

  return projects
    .filter((project) => project.id !== currentProject.id)
    .map((project) => ({
      project,
      score: relatednessScore(project, currentCategories, currentTags, currentProject),
    }))
    .sort((first, second) => second.score - first.score || defaultProjectOrder(first.project, second.project))
    .slice(0, 3)
    .map(({ project }) => project);
}

function relatednessScore(
  project: PublishedProject,
  currentCategories: Set<PublishedProject["serviceTitles"][number]["category"]>,
  currentTags: Set<string>,
  currentProject: PublishedProject,
) {
  const projectCategories = new Set(project.serviceTitles.map((service) => service.category));
  const sharedCategories = [...projectCategories].filter((category) => currentCategories.has(category)).length;
  const sharedTags = [...normalizedValues(project.tags_en)].filter((tag) => currentTags.has(tag)).length;
  const sameKind = sameText(project.project_kind, currentProject.project_kind) ? 2 : 0;
  const sameIndustry = sameText(project.industry_en, currentProject.industry_en) ? 1 : 0;

  return sharedCategories * 3 + sharedTags * 2 + sameKind + sameIndustry;
}

function defaultProjectOrder(first: PublishedProject, second: PublishedProject) {
  return first.sort_order - second.sort_order
    || projectTimestamp(second.published_at) - projectTimestamp(first.published_at);
}

function projectTimestamp(date: string | null) {
  return date ? Date.parse(date) : 0;
}

function normalizedValues(values: string[] | null) {
  return new Set((values ?? []).map((value) => value.trim().toLocaleLowerCase()).filter(Boolean));
}

function sameText(first: string | null, second: string | null) {
  if (!first?.trim() || !second?.trim()) return false;
  return first.trim().toLocaleLowerCase() === second.trim().toLocaleLowerCase();
}

function localizedTitle(locale: string, project: PublishedProject) {
  return pickLocalized(locale, project.title_en, project.title_ar);
}

function projectKind(locale: string, project: PublishedProject) {
  return project.project_kind || pickLocalized(locale, project.type_en, project.type_ar);
}

function projectDetails(locale: string, project: PublishedProject) {
  const kind = projectKind(locale, project);
  const subtitle = pickLocalized(locale, project.subtitle_en, project.subtitle_ar);
  return [kind, subtitle].filter(Boolean).join(" · ");
}

function ProjectCover({
  className,
  locale,
  project,
}: {
  className: string;
  locale: string;
  project: PublishedProject;
}) {
  const title = localizedTitle(locale, project);
  const alt = project.cover
    ? pickLocalized(locale, project.cover.alt_en, project.cover.alt_ar)
    : title;

  return project.cover ? (
    // eslint-disable-next-line @next/next/no-img-element -- Project media is served by Supabase Storage.
    <img alt={alt} className={className} height={900} loading="lazy" src={project.cover.url} width={1600} />
  ) : (
    <div aria-label={alt} className={`${className} related-cover-placeholder`} role="img" />
  );
}

function ArrowIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
      <path d="M7 17L17 7M17 7H8M17 7v9" />
    </svg>
  );
}
