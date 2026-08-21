"use client";

import {
  useEffect,
  useId,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";

import { useEditMode } from "./EditModeProvider";

type EditableCapability = "settings" | "content";

export type EditableField = {
  name: string;
  label: string;
  value: string;
  dir?: "ltr" | "rtl";
  multiline?: boolean;
  type?: "text" | "checkbox";
};

export type EditableSaveResult =
  | { ok: true }
  | { ok: false; error: string };

type EditableProps = {
  capability: EditableCapability;
  render: ReactNode;
  label: string;
  fields: EditableField[];
  onSave: (values: Record<string, string>) => Promise<EditableSaveResult>;
  isEmpty?: boolean;
  emptyLabel?: string;
};

type EditableGroupProps = {
  capability: EditableCapability;
  visible: boolean;
  children: ReactNode;
};

function valuesFromFields(fields: EditableField[]) {
  return fields.reduce<Record<string, string>>((values, field) => {
    values[field.name] = field.value;
    return values;
  }, {});
}

export function Editable({
  capability,
  render,
  label,
  fields,
  onSave,
  isEmpty = false,
  emptyLabel,
}: EditableProps) {
  const {
    editMode,
    canEditSettings,
    canEditContent,
  } = useEditMode();
  const router = useRouter();
  const id = useId();
  const t = useTranslations("Admin.inlineEdit");
  const tRoot = useTranslations();
  const [isOpen, setIsOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [values, setValues] = useState<Record<string, string>>(() =>
    valuesFromFields(fields),
  );
  const [error, setError] = useState<string | null>(null);

  const canEdit =
    editMode && (capability === "settings" ? canEditSettings : canEditContent);
  const isPanelOpen = canEdit && isOpen;

  useEffect(() => {
    if (!isPanelOpen) return;

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && !isSaving) {
        setIsOpen(false);
        setError(null);
      }
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isPanelOpen, isSaving]);

  const openEditor = () => {
    setValues(valuesFromFields(fields));
    setError(null);
    setIsOpen(true);
  };

  const closeEditor = () => {
    if (isSaving) return;
    setIsOpen(false);
    setError(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    setError(null);

    try {
      const result = await onSave(values);
      if (result.ok) {
        setIsOpen(false);
        router.refresh();
        return;
      }

      setError(result.error || "Admin.inlineEdit.error");
    } catch {
      setError("Admin.inlineEdit.error");
    } finally {
      setIsSaving(false);
    }
  };

  const errorMessage = error
    ? error.startsWith("Admin.")
      ? tRoot(error)
      : error
    : null;

  const panel = isPanelOpen ? (
    <form
      className="admin-edit-panel"
      onSubmit={handleSubmit}
      role="dialog"
      aria-label={label}
    >
      <div className="admin-edit-panel-head">
        <h3>{label}</h3>
        <button type="button" onClick={closeEditor} aria-label={t("cancel")}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      <div className="admin-edit-fields">
        {fields.map((field) => {
          const fieldId = `${id}-${field.name}`;
          return (
            <label className="admin-edit-field" key={field.name} htmlFor={fieldId}>
              <span>{field.label}</span>
              {field.type === "checkbox" ? (
                <input
                  id={fieldId}
                  name={field.name}
                  checked={(values[field.name] ?? "") === "true"}
                  type="checkbox"
                  onChange={(event) =>
                    setValues((currentValues) => ({
                      ...currentValues,
                      [field.name]: event.target.checked ? "true" : "false",
                    }))
                  }
                />
              ) : field.multiline ? (
                <textarea
                  id={fieldId}
                  name={field.name}
                  dir={field.dir}
                  value={values[field.name] ?? ""}
                  rows={5}
                  onChange={(event) =>
                    setValues((currentValues) => ({
                      ...currentValues,
                      [field.name]: event.target.value,
                    }))
                  }
                />
              ) : (
                <input
                  id={fieldId}
                  name={field.name}
                  dir={field.dir}
                  type="text"
                  value={values[field.name] ?? ""}
                  onChange={(event) =>
                    setValues((currentValues) => ({
                      ...currentValues,
                      [field.name]: event.target.value,
                    }))
                  }
                />
              )}
            </label>
          );
        })}
      </div>

      {errorMessage ? (
        <p className="admin-edit-error" role="alert" aria-live="polite">
          {errorMessage}
        </p>
      ) : null}

      <div className="admin-edit-actions">
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          disabled={isSaving}
          onClick={closeEditor}
        >
          {t("cancel")}
        </button>
        <button className="btn btn-primary btn-sm" type="submit" disabled={isSaving}>
          {isSaving ? t("saving") : t("save")}
        </button>
      </div>
    </form>
  ) : null;

  if (!canEdit) {
    return isEmpty ? null : <>{render}</>;
  }

  if (isEmpty) {
    const addLabel = emptyLabel ?? label;

    return (
      <div
        className={`admin-editable admin-editable-empty${
          isPanelOpen ? " is-open" : ""
        }`}
      >
        <button
          type="button"
          className="admin-edit-add"
          aria-label={addLabel}
          title={addLabel}
          onClick={openEditor}
        >
          <span aria-hidden="true">+</span>
          {addLabel}
        </button>
        {panel}
      </div>
    );
  }

  return (
    <div className={`admin-editable${isPanelOpen ? " is-open" : ""}`}>
      {render}
      <button
        type="button"
        className="admin-edit-pencil"
        aria-label={`${t("edit")} ${label}`}
        title={`${t("edit")} ${label}`}
        onClick={openEditor}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 20h4.4L19.7 8.7a2.1 2.1 0 0 0 0-3L18.3 4.3a2.1 2.1 0 0 0-3 0L4 15.6V20z" />
          <path d="M13.9 5.7l4.4 4.4" />
        </svg>
      </button>
      {panel}
    </div>
  );
}

export function EditableGroup({
  capability,
  visible,
  children,
}: EditableGroupProps) {
  const {
    editMode,
    canEditSettings,
    canEditContent,
  } = useEditMode();
  const canEdit =
    editMode && (capability === "settings" ? canEditSettings : canEditContent);

  if (!visible && !canEdit) {
    return null;
  }

  return <>{children}</>;
}
