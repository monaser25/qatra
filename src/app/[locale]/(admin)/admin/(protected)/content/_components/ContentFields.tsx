"use client";

import { useTranslations } from "next-intl";

import {
  PUBLISH_STATES,
  SERVICE_CATEGORIES,
  type ContentField,
} from "@/lib/content/config";
import type { ContentActionState } from "@/lib/content/actions";
import type { RelationOption } from "@/lib/content/queries";
import type { Json } from "@/lib/supabase/database.types";

export type FormRecordValue = Json | boolean | number | string | string[] | null;
export type FormRecord = Record<string, FormRecordValue | undefined>;
export type Translator = ReturnType<typeof useTranslations>;

export function FieldSection({
  currentId,
  fields,
  legend,
  locale,
  onFieldChange,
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
  fields: readonly ContentField[];
  legend: string;
  locale: "en" | "ar";
  onFieldChange?: (name: string, fieldValue: string) => void;
  onSlugChange: (slug: string) => void;
  onTitleChange: (title: string) => void;
  projectOptions: RelationOption[];
  serviceOptions: RelationOption[];
  slug: string;
  state: ContentActionState;
  t: Translator;
  values: FormRecord;
}>) {
  if (fields.length === 0) return null;

  return (
    <fieldset className="content-fieldset">
      <legend>{legend}</legend>
      <div className="content-field-grid">
        {fields.map((fieldConfig) => (
          <FieldControl
            currentId={currentId}
            fieldConfig={fieldConfig}
            key={fieldConfig.name}
            locale={locale}
            onFieldChange={onFieldChange}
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
  onFieldChange,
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
  onFieldChange?: (name: string, fieldValue: string) => void;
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
        onFieldChange,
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
  onFieldChange,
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
  onFieldChange?: (name: string, fieldValue: string) => void;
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
        onChange={
          onFieldChange
            ? (event) =>
                onFieldChange(fieldConfig.name, event.currentTarget.value)
            : undefined
        }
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
        onChange={
          onFieldChange
            ? (event) =>
                onFieldChange(fieldConfig.name, event.currentTarget.value)
            : undefined
        }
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
          onChange={
            onFieldChange
              ? (event) =>
                  onFieldChange(
                    fieldConfig.name,
                    event.currentTarget.checked ? "true" : "",
                  )
              : undefined
          }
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
        onChange={(event) => {
          const nextSlug = slugify(event.currentTarget.value);
          onSlugChange(nextSlug);
          onFieldChange?.(fieldConfig.name, nextSlug);
        }}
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
          ? (event) => {
              onTitleChange(event.currentTarget.value);
              onFieldChange?.(fieldConfig.name, event.currentTarget.value);
            }
          : onFieldChange
            ? (event) =>
                onFieldChange(fieldConfig.name, event.currentTarget.value)
            : undefined
      }
      required={fieldConfig.required}
      type={inputType(fieldConfig)}
    />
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

export function stringValue(storedValue: FormRecordValue | undefined) {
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

export function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
