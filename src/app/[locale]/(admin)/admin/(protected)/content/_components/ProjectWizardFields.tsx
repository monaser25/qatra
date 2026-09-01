"use client";

import { useActionState, useEffect, useState } from "react";
import { useTranslations } from "next-intl";

import { useRouter } from "@/i18n/navigation";
import {
  createProjectDraft,
  type ContentActionState,
  type ProjectDraftActionState,
} from "@/lib/content/actions";
import type { ContentField } from "@/lib/content/config";
import type { RelationOption } from "@/lib/content/queries";

import {
  FieldSection,
  slugify,
  stringValue,
  type FormRecord,
} from "./ContentFields";

type FieldsProps = Readonly<{
  fields: readonly ContentField[];
  legend: string;
  locale: "en" | "ar";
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
  values,
}: FieldsProps) {
  const t = useTranslations("Admin");
  const initialSlug = stringValue(values.slug);
  const [slug, setSlug] = useState(initialSlug);
  const [slugEdited, setSlugEdited] = useState(Boolean(initialSlug));

  function updateTitle(nextTitle: string) {
    if (!slugEdited) setSlug(slugify(nextTitle));
  }

  return (
    <div dir={locale === "ar" ? "rtl" : "ltr"}>
      <FieldSection
        fields={fields}
        legend={legend}
        locale={locale}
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
    </div>
  );
}
