"use client";

import { useActionState, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import {
  PUBLISH_STATES,
  SERVICE_CATEGORIES,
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
import type { Json } from "@/lib/supabase/database.types";

import { ProjectAiIntake } from "./ProjectAiIntake";

type FormRecordValue = Json | boolean | number | string | string[] | null;
type FormRecord = Record<string, FormRecordValue | undefined>;
type Translator = ReturnType<typeof useTranslations>;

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
            fields={fields.filter((fieldConfig) => fieldConfig.section === section)}
            key={section}
            locale={locale}
            projectOptions={projectOptions}
            section={section}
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

function FieldSection({
  currentId,
  fields,
  locale,
  onSlugChange,
  onTitleChange,
  projectOptions,
  section,
  serviceOptions,
  slug,
  state,
  t,
  values,
}: Readonly<{
  currentId?: string;
  fields: readonly ContentField[];
  locale: "en" | "ar";
  onSlugChange: (slug: string) => void;
  onTitleChange: (title: string) => void;
  projectOptions: RelationOption[];
  section: (typeof FIELD_SECTIONS)[number];
  serviceOptions: RelationOption[];
  slug: string;
  state: ContentActionState;
  t: Translator;
  values: FormRecord;
}>) {
  if (fields.length === 0) return null;

  return (
    <fieldset className="content-fieldset">
      <legend>{t(`content.sections.${section}`)}</legend>
      <div className="content-field-grid">
        {fields.map((fieldConfig) => (
          <FieldControl
            currentId={currentId}
            fieldConfig={fieldConfig}
            key={fieldConfig.name}
            locale={locale}
            projectOptions={projectOptions}
            serviceOptions={serviceOptions}
            slug={slug}
            state={state}
            t={t}
            values={values}
            onSlugChange={onSlugChange}
            onTitleChange={onTitleChange}
          />
        ))}
      </div>
    </fieldset>
  );
}

function FieldControl({
  currentId,
  fieldConfig,
  locale,
  onSlugChange,
  onTitleChange,
  projectOptions,
  serviceOptions,
  slug,
  state,
  t,
  values,
}: Readonly<{
  currentId?: string;
  fieldConfig: ContentField;
  locale: "en" | "ar";
  onSlugChange: (slug: string) => void;
  onTitleChange: (title: string) => void;
  projectOptions: RelationOption[];
  serviceOptions: RelationOption[];
  slug: string;
  state: ContentActionState;
  t: Translator;
  values: FormRecord;
}>) {
  const fieldId = `content-${fieldConfig.name}`;
  const errorKey = state.fieldErrors[fieldConfig.name];
  
  const isArabicField = fieldConfig.name.endsWith("_ar");
  const isLtrField =
    fieldConfig.name === "slug" ||
    fieldConfig.name === "cta_url" ||
    fieldConfig.type === "url" ||
    fieldConfig.name.startsWith("theme_");
  const fieldDirection = isLtrField ? "ltr" : isArabicField ? "rtl" : locale === "ar" ? "rtl" : "ltr";
  const isFullWidth =
    fieldConfig.type === "textarea"
    || fieldConfig.type === "json"
    || fieldConfig.type === "lines";

  return (
    <div className={`admin-field${isFullWidth ? " admin-field-full" : ""}`} dir={fieldDirection}>
      {fieldConfig.type !== "checkbox" && (
        <label htmlFor={fieldId}>
          {t(fieldConfig.labelKey)}
          {fieldConfig.required ? " *" : ""}
        </label>
      )}
      {renderFieldInput({
        currentId,
        fieldConfig,
        fieldDirection,
        fieldId,
        onSlugChange,
        onTitleChange,
        projectOptions,
        serviceOptions,
        slug,
        t,
        values,
      })}
      {errorKey && (
        <small className="content-field-error">{t(`content.errors.${errorKey}`)}</small>
      )}
    </div>
  );
}

function renderFieldInput({
  currentId,
  fieldConfig,
  fieldDirection,
  fieldId,
  onSlugChange,
  onTitleChange,
  projectOptions,
  serviceOptions,
  slug,
  t,
  values,
}: Readonly<{
  currentId?: string;
  fieldConfig: ContentField;
  fieldDirection: "ltr" | "rtl";
  fieldId: string;
  onSlugChange: (slug: string) => void;
  onTitleChange: (title: string) => void;
  projectOptions: RelationOption[];
  serviceOptions: RelationOption[];
  slug: string;
  t: Translator;
  values: FormRecord;
}>) {
  if (fieldConfig.type === "textarea" || fieldConfig.type === "json" || fieldConfig.type === "lines") {
    return (
      <textarea
        defaultValue={fieldValue(values, fieldConfig)}
        dir={fieldDirection}
        id={fieldId}
        name={fieldConfig.name}
        required={fieldConfig.required}
        rows={fieldConfig.rows ?? 4}
      />
    );
  }

  if (fieldConfig.type === "select") {
    return (
      <select
        defaultValue={stringValue(values[fieldConfig.name])}
        id={fieldId}
        name={fieldConfig.name}
        required={fieldConfig.required}
      >
        {!fieldConfig.required && <option value="">{t("content.common.none")}</option>}
        {selectOptions(fieldConfig, serviceOptions, projectOptions, t, currentId).map(
          (option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ),
        )}
      </select>
    );
  }

  if (fieldConfig.type === "checkbox") {
    return (
      <label className="content-checkbox">
        <input
          defaultChecked={Boolean(values[fieldConfig.name])}
          name={fieldConfig.name}
          type="checkbox"
        />
        {t(fieldConfig.labelKey)}
      </label>
    );
  }

  if (fieldConfig.name === "slug") {
    return (
      <input
        dir="ltr"
        id={fieldId}
        name={fieldConfig.name}
        onChange={(event) => onSlugChange(slugify(event.currentTarget.value))}
        required
        type="text"
        value={slug}
      />
    );
  }

  return (
    <input
      defaultValue={fieldValue(values, fieldConfig)}
      dir={fieldConfig.type === "url" ? "ltr" : fieldDirection}
      id={fieldId}
      name={fieldConfig.name}
      onChange={
        fieldConfig.name === "title_en"
          ? (event) => onTitleChange(event.currentTarget.value)
          : undefined
      }
      required={fieldConfig.required}
      type={inputType(fieldConfig)}
    />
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

function selectOptions(
  fieldConfig: ContentField,
  serviceOptions: RelationOption[],
  projectOptions: RelationOption[],
  t: Translator,
  currentId?: string,
) {
  if (fieldConfig.options === "states") {
    return PUBLISH_STATES.map((state) => ({
      value: state,
      label: t(`content.state.${state}`),
    }));
  }

  if (fieldConfig.options === "serviceCategories") {
    return SERVICE_CATEGORIES.map((category) => ({
      value: category,
      label: t(`content.serviceCategory.${category}`),
    }));
  }

  if (fieldConfig.options === "services") {
    return serviceOptions
      .filter((serviceOption) => serviceOption.id !== currentId)
      .map((serviceOption) => ({ value: serviceOption.id, label: serviceOption.label }));
  }

  if (fieldConfig.options === "projects") {
    return projectOptions.map((projectOption) => ({
      value: projectOption.id,
      label: projectOption.label,
    }));
  }

  return [];
}

function fieldValue(values: FormRecord, fieldConfig: ContentField) {
  const storedValue = values[fieldConfig.name];
  if (storedValue === null || storedValue === undefined) return "";
  if (fieldConfig.type === "datetime") return datetimeLocalValue(storedValue);
  if (fieldConfig.type === "tags" && Array.isArray(storedValue)) {
    return storedValue.join(", ");
  }
  // One item per line - see linesField in src/lib/content/actions.ts.
  if (fieldConfig.type === "lines" && Array.isArray(storedValue)) {
    return storedValue.join("\n");
  }
  if (fieldConfig.type === "json" && typeof storedValue !== "string") {
    return JSON.stringify(storedValue, null, 2);
  }
  return String(storedValue);
}

function stringValue(storedValue: FormRecordValue | undefined) {
  return typeof storedValue === "string" ? storedValue : "";
}

function datetimeLocalValue(storedValue: FormRecordValue) {
  if (typeof storedValue !== "string" || !storedValue) return "";
  const parsedDate = new Date(storedValue);
  if (Number.isNaN(parsedDate.getTime())) return "";
  return parsedDate.toISOString().slice(0, 16);
}

function inputType(fieldConfig: ContentField) {
  if (fieldConfig.type === "datetime") return "datetime-local";
  if (fieldConfig.type === "number") return "number";
  if (fieldConfig.type === "url") return "url";
  return "text";
}

function hasSlugField(fields: readonly ContentField[]) {
  return fields.some((fieldConfig) => fieldConfig.name === "slug");
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function initialContentState(): ContentActionState {
  return {
    status: "idle",
    messageKey: null,
    fieldErrors: {},
  };
}
