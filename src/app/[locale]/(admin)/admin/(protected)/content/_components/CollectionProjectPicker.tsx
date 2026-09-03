"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";

import { useRouter } from "@/i18n/navigation";
import { updateCollectionWizardProjects } from "@/lib/content/actions";
import {
  collectionProjectGroups,
  movedProjectIds,
  type CollectionWizardProject,
} from "@/lib/content/collection-project-order";

import { useCollectionWizardState } from "./ProjectWizardRail";
import { WizardStepNav } from "./WizardStepNav";

type SaveStatus = "saving" | "saved" | "failed";

type Props = Readonly<{
  collectionId: string;
  locale: "en" | "ar";
  projects: readonly CollectionWizardProject[];
}>;

export function CollectionProjectPicker({
  collectionId,
  locale,
  projects,
}: Props) {
  const adminT = useTranslations("Admin");
  const t = useTranslations("Admin.content.wizard.projectsPicker");
  const wizardT = useTranslations("Admin.content.wizard");
  const router = useRouter();
  const {
    firstGateMessageKey,
    linkedProjects,
    replaceLinkedProjects,
  } = useCollectionWizardState();
  const [status, setStatus] = useState<SaveStatus>("saved");
  const groups = useMemo(
    () => collectionProjectGroups(
      projects,
      linkedProjects.map((project) => project.id),
    ),
    [linkedProjects, projects],
  );
  const chosenIds = groups.chosen.map((project) => project.id);
  const hasUnpublishedProject = groups.chosen.some(
    (project) => project.state !== "published",
  );

  async function saveProjectOrder(nextProjectIds: string[]) {
    if (status === "saving") return;
    setStatus("saving");

    try {
      const saveOutcome = await updateCollectionWizardProjects(
        collectionId,
        nextProjectIds,
      );
      if (!saveOutcome.ok) {
        setStatus("failed");
        return;
      }
    } catch {
      // A rejected transport call leaves the saved selection visible and retryable.
      setStatus("failed");
      return;
    }

    replaceLinkedProjects(
      collectionProjectGroups(projects, nextProjectIds).chosen,
    );
    setStatus("saved");
  }

  function moveProject(projectId: string, offset: -1 | 1) {
    const nextProjectIds = movedProjectIds(chosenIds, projectId, offset);
    if (nextProjectIds) void saveProjectOrder(nextProjectIds);
  }

  return (
    <div
      className="collection-project-picker"
      dir={locale === "ar" ? "rtl" : "ltr"}
      id="collection-project-picker"
    >
      <header className="collection-project-picker-header">
        <h2>{t("heading")}</h2>
        <p>{t("intro")}</p>
      </header>

      {firstGateMessageKey ? (
        <div
          className="project-review-issue is-gate"
          role="alert"
        >
          <span aria-hidden="true" className="project-review-issue-mark">!</span>
          <span className="project-review-issue-copy">
            <strong>{adminT(firstGateMessageKey)}</strong>
          </span>
        </div>
      ) : null}

      <div className="collection-project-picker-groups">
        {groups.chosen.length ? (
          <section aria-labelledby="chosen-projects-heading">
            <h3
              className="collection-project-picker-divider"
              id="chosen-projects-heading"
            >
              {t("chosen")}
            </h3>
            <ol className="collection-project-picker-list">
              {groups.chosen.map((project, index) => (
                <ChosenProjectRow
                  index={index}
                  key={project.id}
                  locale={locale}
                  moveDown={() => moveProject(project.id, 1)}
                  moveUp={() => moveProject(project.id, -1)}
                  pending={status === "saving"}
                  project={project}
                  remove={() => void saveProjectOrder(
                    chosenIds.filter((projectId) => projectId !== project.id),
                  )}
                  total={groups.chosen.length}
                />
              ))}
            </ol>
          </section>
        ) : null}

        {hasUnpublishedProject ? (
          <div className="project-review-issue is-warning">
            <span aria-hidden="true" className="project-review-issue-mark">i</span>
            <span className="project-review-issue-copy">
              <strong>{t("unpublishedNote")}</strong>
            </span>
          </div>
        ) : null}

        <section aria-labelledby="available-projects-heading">
          <h3
            className="collection-project-picker-divider"
            id="available-projects-heading"
          >
            {t("available")}
          </h3>
          {groups.available.length ? (
            <ul className="collection-project-picker-list">
              {groups.available.map((project) => (
                <AvailableProjectRow
                  add={() => void saveProjectOrder([...chosenIds, project.id])}
                  key={project.id}
                  locale={locale}
                  pending={status === "saving"}
                  project={project}
                />
              ))}
            </ul>
          ) : (
            <p className="collection-project-picker-empty">
              {t(projects.length ? "allChosen" : "noProjects")}
            </p>
          )}
        </section>
      </div>

      <footer className="project-wizard-footer">
        <span
          aria-live="polite"
          className={`project-wizard-save-status is-${status}`}
          role={status === "failed" ? "alert" : "status"}
        >
          <span aria-hidden="true" className="project-wizard-save-dot" />
          {wizardT(
            status === "failed"
              ? "saveStates.notSaved"
              : `saveStates.${status}`,
          )}
        </span>
        <div className="project-wizard-footer-actions">
          <button
            className="btn btn-ghost btn-sm"
            disabled={status !== "saved"}
            onClick={() => router.push("/admin/content/collections")}
            type="button"
          >
            {wizardT("finishLater")}
          </button>
          <WizardStepNav
            beforeLeave={async () => status !== "saving"}
            currentStep="projects"
            entity="collections"
            entityId={collectionId}
          />
        </div>
      </footer>
    </div>
  );
}

function ChosenProjectRow({
  index,
  locale,
  moveDown,
  moveUp,
  pending,
  project,
  remove,
  total,
}: Readonly<{
  index: number;
  locale: "en" | "ar";
  moveDown: () => void;
  moveUp: () => void;
  pending: boolean;
  project: CollectionWizardProject;
  remove: () => void;
  total: number;
}>) {
  const adminT = useTranslations("Admin");
  const t = useTranslations("Admin.content.wizard.projectsPicker");
  const title = localizedProjectTitle(project, locale);

  return (
    <li className="collection-project-picker-row is-chosen">
      <span className="collection-project-picker-position" aria-hidden="true">
        {index + 1}
      </span>
      <ProjectCopy locale={locale} project={project} />
      <ProjectState project={project} />
      <div className="collection-project-picker-actions">
        <button
          className="btn btn-ghost btn-sm collection-project-order-button"
          disabled={pending || index === 0}
          onClick={moveUp}
          title={adminT("content.media.moveUp")}
          type="button"
        >
          <span aria-hidden="true">↑</span>
          <span className="admin-visually-hidden">
            {adminT("content.media.moveUp")}: {title}
          </span>
        </button>
        <button
          className="btn btn-ghost btn-sm collection-project-order-button"
          disabled={pending || index === total - 1}
          onClick={moveDown}
          title={adminT("content.media.moveDown")}
          type="button"
        >
          <span aria-hidden="true">↓</span>
          <span className="admin-visually-hidden">
            {adminT("content.media.moveDown")}: {title}
          </span>
        </button>
        <button
          aria-label={`${t("remove")}: ${title}`}
          className="btn btn-ghost btn-sm"
          disabled={pending}
          onClick={remove}
          type="button"
        >
          {t("remove")}
        </button>
      </div>
    </li>
  );
}

function AvailableProjectRow({
  add,
  locale,
  pending,
  project,
}: Readonly<{
  add: () => void;
  locale: "en" | "ar";
  pending: boolean;
  project: CollectionWizardProject;
}>) {
  const t = useTranslations("Admin.content.wizard.projectsPicker");
  const title = localizedProjectTitle(project, locale);

  return (
    <li className="collection-project-picker-row is-available">
      <ProjectCopy locale={locale} project={project} />
      <ProjectState project={project} />
      <div className="collection-project-picker-actions">
        <button
          aria-label={`${t("add")}: ${title}`}
          className="btn btn-ghost btn-sm"
          disabled={pending}
          onClick={add}
          type="button"
        >
          {t("add")}
        </button>
      </div>
    </li>
  );
}

function ProjectCopy({
  locale,
  project,
}: Readonly<{
  locale: "en" | "ar";
  project: CollectionWizardProject;
}>) {
  const metadata = [project.client_name, project.year]
    .filter((metadataPart) => metadataPart !== null && metadataPart !== "")
    .join(" · ");

  return (
    <span className="collection-project-picker-copy">
      <strong>{localizedProjectTitle(project, locale)}</strong>
      {metadata ? <span>{metadata}</span> : null}
    </span>
  );
}

function ProjectState({ project }: Readonly<{ project: CollectionWizardProject }>) {
  const t = useTranslations("Admin");
  return (
    <span
      className={`admin-badge collection-project-state content-state-${project.state}`}
    >
      {t(`content.state.${project.state}`)}
    </span>
  );
}

function localizedProjectTitle(
  project: CollectionWizardProject,
  locale: "en" | "ar",
) {
  return locale === "ar" && project.title_ar?.trim()
    ? project.title_ar
    : project.title_en;
}
