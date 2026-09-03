"use client";

import { useActionState, useEffect, useState } from "react";
import { useTranslations } from "next-intl";

import { useRouter } from "@/i18n/navigation";
import {
  createCollectionDraft,
  type CollectionDraftActionState,
  type ContentActionState,
} from "@/lib/content/actions";
import type { ContentField } from "@/lib/content/config";
import type { RelationOption } from "@/lib/content/queries";
import type { CollectionWizardStepId } from "@/lib/content/wizard-steps";

import {
  FieldSection,
  slugify,
  stringValue,
  type FormRecord,
} from "./ContentFields";
import { CollectionCoverUploader } from "./CollectionCoverUploader";
import { useCollectionWizardAutosave } from "./useCollectionWizardAutosave";
import { WizardStepNav } from "./WizardStepNav";

type FieldsProps = Readonly<{
  collectionId: string;
  fields: readonly ContentField[];
  legend: string;
  locale: "en" | "ar";
  step: CollectionWizardStepId;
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
const idleCollectionDraftState: CollectionDraftActionState = {
  status: "idle",
  messageKey: null,
  fieldErrors: {},
  collectionId: null,
};

export function CollectionDraftForm({ fields, locale }: DraftProps) {
  const t = useTranslations("Admin");
  const router = useRouter();
  const [state, formAction, pending] = useActionState(
    createCollectionDraft,
    idleCollectionDraftState,
  );
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);

  useEffect(() => {
    if (state.collectionId) {
      router.replace(
        `/admin/content/collections/${state.collectionId}/wizard/projects`,
      );
    }
  }, [router, state.collectionId]);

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
        fields={fields.filter((field) => !isCollectionCoverField(field.name))}
        legend={t("content.wizard.steps.story.name")}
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
  state: CollectionDraftActionState,
): ContentActionState {
  return {
    status: state.status === "error" ? "error" : "idle",
    messageKey: state.messageKey,
    fieldErrors: state.fieldErrors,
  };
}

export function CollectionWizardFields({
  collectionId,
  fields,
  legend,
  locale,
  step,
  values,
}: FieldsProps) {
  const t = useTranslations("Admin");
  const wizardT = useTranslations("Admin.content.wizard");
  const router = useRouter();
  const initialSlug = stringValue(values.slug);
  const [slug, setSlug] = useState(initialSlug);
  const [slugEdited, setSlugEdited] = useState(Boolean(initialSlug));
  const {
    isSafeToLeave,
    queueTextFieldChange,
    saveBeforeLeaving,
    status,
  } = useCollectionWizardAutosave(collectionId);

  function updateTitle(nextTitle: string) {
    if (!slugEdited) setSlug(slugify(nextTitle));
  }

  return (
    <div
      className="project-wizard-fields"
      dir={locale === "ar" ? "rtl" : "ltr"}
    >
      <FieldSection
        fields={fields.filter((field) => !isCollectionCoverField(field.name))}
        legend={legend}
        locale={locale}
        onFieldChange={queueTextFieldChange}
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
      {fields.some((field) => field.name === "cover_url") ? (
        <CollectionCoverUploader
          collectionId={collectionId}
          coverAltAr={stringValue(values.cover_alt_ar)}
          coverAltEn={stringValue(values.cover_alt_en)}
          coverUrl={stringValue(values.cover_url)}
          locale={locale}
        />
      ) : null}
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
              if (isSafeToLeave()) router.push("/admin/content/collections");
            }}
            type="button"
          >
            {wizardT("finishLater")}
          </button>
          <WizardStepNav
            beforeLeave={saveBeforeLeaving}
            currentStep={step}
            entity="collections"
            entityId={collectionId}
          />
        </div>
      </footer>
    </div>
  );
}

function isCollectionCoverField(fieldName: string) {
  return ["cover_url", "cover_alt_en", "cover_alt_ar"].includes(fieldName);
}
