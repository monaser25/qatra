import { getTranslations } from "next-intl/server";

import {
  RelatedProjectsClient,
  type RelatedProject,
} from "@/components/RelatedProjectsClient";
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

  if (!relatedProjects.length) return null;

  const t = await getTranslations({ locale, namespace: "WorkMiso" });

  return (
    <section className="related-projects" aria-label={t("relatedProjects.moreWork")}>
      <div className="wrap related-layout">
        <RelatedProjectsClient
          carouselLabel={t("relatedProjects.carouselLabel")}
          direction={locale === "ar" ? "rtl" : "ltr"}
          heading={t("relatedProjects.moreWork")}
          key={currentProject.id}
          nextLabel={t("relatedProjects.next")}
          nextProjectLabel={t("relatedProjects.nextProject")}
          previousLabel={t("relatedProjects.previous")}
          projects={relatedProjects.map((project) => relatedProject(locale, project))}
          viewAllLabel={t("relatedProjects.viewAll")}
        />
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

function relatedProject(locale: string, project: PublishedProject): RelatedProject {
  const title = localizedTitle(locale, project);
  const coverAlt = project.cover
    ? pickLocalized(locale, project.cover.alt_en, project.cover.alt_ar) || title
    : title;

  return {
    id: project.id,
    slug: project.slug,
    title,
    kind: projectKind(locale, project),
    description: projectDetails(locale, project),
    cover: project.cover ? { alt: coverAlt, url: project.cover.url } : null,
    style: projectThemeStyle(project),
  };
}
