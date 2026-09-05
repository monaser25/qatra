"use client";

import {
  useActionState,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useTranslations } from "next-intl";

import { useRouter } from "@/i18n/navigation";
import {
  createProjectDraft,
  type ContentActionState,
  type ProjectDraftActionState,
} from "@/lib/content/actions";
import type { ContentField } from "@/lib/content/config";
import type { RelationOption } from "@/lib/content/queries";
import type { ProjectWizardStepId } from "@/lib/content/wizard-steps";

import {
  FieldSection,
  slugify,
  stringValue,
  type FormRecord,
} from "./ContentFields";
import { ProjectArabicDraft } from "./ProjectArabicDraft";
import { useProjectWizardAutosave } from "./useProjectWizardAutosave";
import { WizardStepNav } from "./WizardStepNav";

type FieldsProps = Readonly<{
  fields: readonly ContentField[];
  legend: string;
  locale: "en" | "ar";
  projectId: string;
  showArabicDraft: boolean;
  step: ProjectWizardStepId;
  values: FormRecord;
}>;

type DraftProps = Readonly<{
  fields: readonly ContentField[];
  locale: "en" | "ar";
}>;

const emptyOptions: RelationOption[] = [];
const emptyValues: FormRecord = {};
const idleContentState: ContentActionState = {
  status: "idle",
  messageKey: null,
  fieldErrors: {},
};
const idleProjectDraftState: ProjectDraftActionState = {
  status: "idle",
  messageKey: null,
  fieldErrors: {},
  projectId: null,
};
export function ProjectDraftForm({ fields, locale }: DraftProps) {
  const t = useTranslations("Admin");
  const router = useRouter();
  const [state, formAction, pending] = useActionState(
    createProjectDraft,
    idleProjectDraftState,
  );
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);

  useEffect(() => {
    if (state.projectId) {
      router.replace(`/admin/content/projects/${state.projectId}/wizard/story`);
    }
  }, [router, state.projectId]);

  function updateTitle(nextTitle: string) {
    if (!slugEdited) setSlug(slugify(nextTitle));
  }

  return (
    <form
      action={formAction}
      className="admin-form content-form"
      dir={locale === "ar" ? "rtl" : "ltr"}
    >
      {state.messageKey ? (
        <p className="admin-alert" role="alert" aria-live="polite">
          {t(state.messageKey)}
        </p>
      ) : null}
      <FieldSection
        fields={fields}
        legend={t("content.wizard.steps.basics.name")}
        locale={locale}
        onSlugChange={(nextSlug) => {
          setSlugEdited(true);
          setSlug(nextSlug);
        }}
        onTitleChange={updateTitle}
        projectOptions={emptyOptions}
        serviceOptions={emptyOptions}
        slug={slug}
        state={contentStateForDraft(state)}
        t={t}
        values={emptyValues}
      />
      <div className="content-form-actions">
        <button className="btn btn-primary" disabled={pending} type="submit">
          {t("content.wizard.next")}
        </button>
      </div>
    </form>
  );
}

function contentStateForDraft(
  state: ProjectDraftActionState,
): ContentActionState {
  return {
    status: state.status === "error" ? "error" : "idle",
    messageKey: state.messageKey,
    fieldErrors: state.fieldErrors,
  };
}

export function ProjectWizardFields({
  fields,
  legend,
  locale,
  projectId,
  showArabicDraft,
  step,
  values,
}: FieldsProps) {
  const t = useTranslations("Admin");
  const wizardT = useTranslations("Admin.content.wizard");
  const router = useRouter();
  const initialSlug = stringValue(values.slug);
  const [slug, setSlug] = useState(initialSlug);
  const [slugEdited, setSlugEdited] = useState(Boolean(initialSlug));
  const fieldsRootRef = useRef<HTMLDivElement>(null);
  const {
    isSafeToLeave,
    queueTextFieldChange,
    saveBeforeLeaving,
    saveDiscreteFieldChange,
    status,
  } = useProjectWizardAutosave(projectId);
  const immediateFields = useMemo(
    () =>
      new Set(
        fields
          .filter(
            (fieldConfig) =>
              fieldConfig.type === "checkbox" || fieldConfig.type === "select",
          )
          .map((fieldConfig) => fieldConfig.name),
      ),
    [fields],
  );

  function updateTitle(nextTitle: string) {
    if (!slugEdited) setSlug(slugify(nextTitle));
  }

  return (
    <div
      className="project-wizard-fields"
      dir={locale === "ar" ? "rtl" : "ltr"}
      ref={fieldsRootRef}
    >
      {showArabicDraft ? (
        <ProjectArabicDraft
          fieldsRootRef={fieldsRootRef}
          locale={locale}
          values={values}
        />
      ) : null}
      {fields.length ? (
        <FieldSection
          fields={fields}
          legend={legend}
          locale={locale}
          onFieldChange={(name, nextValue) => {
            if (immediateFields.has(name)) {
              saveDiscreteFieldChange(name, nextValue);
            } else {
              queueTextFieldChange(name, nextValue);
            }
          }}
          onSlugChange={(nextSlug) => {
            setSlugEdited(true);
            setSlug(nextSlug);
          }}
          onTitleChange={updateTitle}
          projectOptions={emptyOptions}
          serviceOptions={emptyOptions}
          slug={slug}
          state={idleContentState}
          t={t}
          values={values}
        />
      ) : (
        <h2 className="project-wizard-empty-title">{legend}</h2>
      )}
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
            onClick={() => {
              if (isSafeToLeave()) router.push("/admin/content/projects");
            }}
            type="button"
          >
            {wizardT("finishLater")}
          </button>
          <WizardStepNav
            beforeLeave={saveBeforeLeaving}
            currentStep={step}
            entity="projects"
            entityId={projectId}
          />
        </div>
      </footer>
    </div>
  );
}
