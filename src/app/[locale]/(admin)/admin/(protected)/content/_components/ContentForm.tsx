"use client";

import { useActionState, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import {
  contentConfigs,
  type ContentEntity,
  type ContentField,
} from "@/lib/content/config";
import type { ContentActionState } from "@/lib/content/actions";
import type {
  PackageRelationLinks,
  ProjectServiceLink,
  RelationOption,
} from "@/lib/content/queries";

import {
  FieldSection,
  slugify,
  stringValue,
  type FormRecord,
  type Translator,
} from "./ContentFields";
import { CollectionCoverUploader } from "./CollectionCoverUploader";
import { ProjectAiIntake } from "./ProjectAiIntake";

type ContentFormAction = (
  prevState: ContentActionState,
  formData: FormData,
) => Promise<ContentActionState>;

type Props = Readonly<{
  action: ContentFormAction;
  archiveAction?: () => Promise<ContentActionState>;
  deleteAction?: (formData: FormData) => Promise<ContentActionState>;
  currentId?: string;
  collectionProjects?: ReadonlyArray<{ projectId: string; sortOrder: number }>;
  entity: ContentEntity;
  initialValues: FormRecord;
  isAdmin: boolean;
  linkedServices?: ProjectServiceLink[];
  packageRelations?: PackageRelationLinks;
  locale: "en" | "ar";
  mode: "create" | "edit";
  projectOptions: RelationOption[];
  serviceOptions: RelationOption[];
}>;

const FIELD_SECTIONS = ["english", "arabic", "details", "seo", "theme"] as const;

export function ContentForm({
  action,
  archiveAction,
  collectionProjects = [],
  currentId,
  deleteAction,
  entity,
  initialValues,
  isAdmin,
  linkedServices = [],
  packageRelations = { projectIds: [], serviceIds: [] },
  locale,
  mode,
  projectOptions,
  serviceOptions,
}: Props) {
  const t = useTranslations("Admin");
  const [state, formAction, pending] = useActionState(
    action,
    initialContentState(),
  );
  const initialSlug = stringValue(initialValues.slug);
  const [slug, setSlug] = useState(initialSlug);
  const [slugEdited, setSlugEdited] = useState(Boolean(initialSlug));
  const formRef = useRef<HTMLFormElement>(null);
  const fields = contentConfigs[entity].fields;
  const linkedServiceMap = useMemo(
    () => new Map(linkedServices.map((link) => [link.serviceId, link.sortOrder])),
    [linkedServices],
  );
  const archiveFormAction = archiveAction
    ? async () => {
        await archiveAction();
      }
    : undefined;
  const deleteFormAction = deleteAction
    ? async (formData: FormData) => {
        await deleteAction(formData);
      }
    : undefined;

  function updateTitle(nextTitle: string) {
    if (!slugEdited && hasSlugField(fields)) {
      setSlug(slugify(nextTitle));
    }
  }

  return (
    <div className="content-edit-stack">
      <form
        action={formAction}
        className="admin-form content-form"
        dir={locale === "ar" ? "rtl" : "ltr"}
        ref={formRef}
      >
        {state.messageKey && (
          <p className="admin-alert" role="alert" aria-live="polite">
            {t(state.messageKey)}
          </p>
        )}
        {entity === "projects" && (
          <ProjectAiIntake
            formRef={formRef}
            locale={locale}
            onSlugImported={(nextSlug) => {
              setSlugEdited(true);
              setSlug(nextSlug);
            }}
            serviceOptions={serviceOptions}
          />
        )}
        {FIELD_SECTIONS.map((section) => (
          <FieldSection
            currentId={currentId}
            fields={fields.filter(
              (fieldConfig) =>
                fieldConfig.section === section &&
                !(entity === "collections" && isCollectionCoverField(fieldConfig.name)),
            )}
            key={section}
            legend={t(`content.sections.${section}`)}
            locale={locale}
            projectOptions={projectOptions}
            serviceOptions={serviceOptions}
            slug={slug}
            state={state}
            t={t}
            values={initialValues}
            onSlugChange={(nextSlug) => {
              setSlugEdited(true);
              setSlug(nextSlug);
            }}
            onTitleChange={updateTitle}
          />
        ))}
        {entity === "collections" && currentId ? (
          <CollectionCoverUploader
            collectionId={currentId}
            coverAltAr={stringValue(initialValues.cover_alt_ar)}
            coverAltEn={stringValue(initialValues.cover_alt_en)}
            coverUrl={stringValue(initialValues.cover_url)}
            locale={locale}
          />
        ) : null}
        {entity === "projects" && (
          <ProjectServicesEditor
            linkedServiceMap={linkedServiceMap}
            serviceOptions={serviceOptions}
            t={t}
          />
        )}
        {entity === "collections" && (
          <CollectionProjectsEditor
            linkedProjects={collectionProjects}
            projectOptions={projectOptions}
            t={t}
          />
        )}
        {entity === "packages" && (
          <PackageRelationsEditor
            packageRelations={packageRelations}
            projectOptions={projectOptions}
            serviceOptions={serviceOptions}
            t={t}
          />
        )}
        <div className="content-form-actions">
          <Link className="btn btn-ghost" href={contentConfigs[entity].href}>
            {t("content.common.cancel")}
          </Link>
          <button className="btn btn-primary" type="submit" disabled={pending}>
            {pending
              ? t("content.common.saving")
              : mode === "create"
                ? t("content.common.create")
                : t("content.common.save")}
          </button>
        </div>
      </form>
      {mode === "edit" && archiveFormAction && (
        <form action={archiveFormAction} className="content-danger-row">
          <div>
            <strong>{t("content.common.archive")}</strong>
            <p>{t("content.common.archiveHelp")}</p>
          </div>
          <button className="btn btn-ghost btn-sm" type="submit">
            {t("content.common.archive")}
          </button>
        </form>
      )}
      {mode === "edit" && isAdmin && deleteFormAction && (
        <form action={deleteFormAction} className="content-danger-row">
          <div className="admin-field">
            <label htmlFor="confirm-delete">
              {t("content.common.confirmDelete")}
            </label>
            <input
              id="confirm-delete"
              name="confirmDelete"
              pattern="DELETE"
              placeholder="DELETE"
              required
            />
          </div>
          <button className="btn btn-ghost btn-sm" type="submit">
            {t("content.common.delete")}
          </button>
        </form>
      )}
    </div>
  );
}

function ProjectServicesEditor({
  linkedServiceMap,
  serviceOptions,
  t,
}: Readonly<{
  linkedServiceMap: Map<string, number>;
  serviceOptions: RelationOption[];
  t: Translator;
}>) {
  return (
    <fieldset className="content-fieldset">
      <legend>{t("content.projectServices.title")}</legend>
      <p className="admin-muted" style={{ margin: "0 0 10px" }}>
        {t("content.projectServices.helper")}
      </p>
      <div className="content-link-list">
        {serviceOptions.length === 0 ? (
          <p className="admin-muted">{t("content.projectServices.empty")}</p>
        ) : (
          serviceOptions.map((serviceOption) => (
            <div className="content-link-row" key={serviceOption.id}>
              <label className="content-checkbox">
                <input
                  defaultChecked={linkedServiceMap.has(serviceOption.id)}
                  name="serviceIds"
                  type="checkbox"
                  value={serviceOption.id}
                />
                {serviceOption.label}
              </label>
              <div className="admin-field">
                <label htmlFor={`service-sort-${serviceOption.id}`}>
                  {t("content.projectServices.displayOrder")}
                </label>
                <input
                  defaultValue={linkedServiceMap.get(serviceOption.id) ?? 0}
                  id={`service-sort-${serviceOption.id}`}
                  name={`serviceSort_${serviceOption.id}`}
                  type="number"
                />
              </div>
            </div>
          ))
        )}
      </div>
    </fieldset>
  );
}

function PackageRelationsEditor({
  packageRelations,
  projectOptions,
  serviceOptions,
  t,
}: Readonly<{
  packageRelations: PackageRelationLinks;
  projectOptions: RelationOption[];
  serviceOptions: RelationOption[];
  t: Translator;
}>) {
  return (
    <fieldset className="content-fieldset">
      <legend>{t("content.packageRelations.title")}</legend>
      <p className="admin-muted" style={{ margin: "0 0 16px" }}>
        {t("content.packageRelations.helper")}
      </p>
      <RelationChecklist
        checkedIds={packageRelations.serviceIds}
        emptyLabel={t("content.packageRelations.noServices")}
        label={t("content.packageRelations.services")}
        name="packageServiceIds"
        options={serviceOptions}
      />
      <RelationChecklist
        checkedIds={packageRelations.projectIds}
        emptyLabel={t("content.packageRelations.noProjects")}
        label={t("content.packageRelations.projects")}
        name="packageProjectIds"
        options={projectOptions}
      />
    </fieldset>
  );
}

function CollectionProjectsEditor({
  linkedProjects,
  projectOptions,
  t,
}: Readonly<{
  linkedProjects: ReadonlyArray<{ projectId: string; sortOrder: number }>;
  projectOptions: RelationOption[];
  t: Translator;
}>) {
  const linkedProjectMap = new Map(
    linkedProjects.map((project) => [project.projectId, project.sortOrder]),
  );
  return (
    <fieldset className="content-fieldset">
      <legend>{t("content.collectionRelations.title")}</legend>
      <p className="admin-muted" style={{ margin: "0 0 16px" }}>
        {t("content.collectionRelations.helper")}
      </p>
      <strong>{t("content.collectionRelations.projects")}</strong>
      {projectOptions.length ? (
        <div className="content-link-list">
          {projectOptions.map((project) => (
            <div className="content-link-row" key={project.id}>
              <label className="content-checkbox">
                <input
                  defaultChecked={linkedProjectMap.has(project.id)}
                  name="collectionProjectIds"
                  type="checkbox"
                  value={project.id}
                />
                {project.label}
              </label>
              <div className="admin-field">
                <label htmlFor={`collection-sort-${project.id}`}>
                  {t("content.common.sortOrder")}
                </label>
                <input
                  defaultValue={linkedProjectMap.get(project.id) ?? 0}
                  id={`collection-sort-${project.id}`}
                  name={`collectionSort_${project.id}`}
                  type="number"
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="admin-muted">{t("content.collectionRelations.noProjects")}</p>
      )}
    </fieldset>
  );
}

function RelationChecklist({
  checkedIds,
  emptyLabel,
  label,
  name,
  options,
}: Readonly<{
  checkedIds: string[];
  emptyLabel: string;
  label: string;
  name: string;
  options: RelationOption[];
}>) {
  const selected = new Set(checkedIds);
  return (
    <div className="admin-field admin-field-full">
      <strong>{label}</strong>
      {options.length ? (
        <div className="content-link-list">
          {options.map((option) => (
            <label className="content-checkbox" key={option.id}>
              <input defaultChecked={selected.has(option.id)} name={name} type="checkbox" value={option.id} />
              {option.label}
            </label>
          ))}
        </div>
      ) : <p className="admin-muted">{emptyLabel}</p>}
    </div>
  );
}

function hasSlugField(fields: readonly ContentField[]) {
  return fields.some((fieldConfig) => fieldConfig.name === "slug");
}

function isCollectionCoverField(fieldName: string) {
  return ["cover_url", "cover_alt_en", "cover_alt_ar"].includes(fieldName);
}

function initialContentState(): ContentActionState {
  return {
    status: "idle",
    messageKey: null,
    fieldErrors: {},
  };
}
