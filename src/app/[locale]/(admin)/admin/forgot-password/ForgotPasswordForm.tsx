"use client";

import { useActionState } from "react";
import { useLocale, useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";

type PasswordResetActionState = Readonly<{
  status: "idle" | "success";
  messageKey: "forgot.success" | null;
}>;

type PasswordResetAction = (
  prevState: PasswordResetActionState,
  formData: FormData,
) => Promise<PasswordResetActionState>;

type Props = Readonly<{
  action: PasswordResetAction;
}>;

const initialState: PasswordResetActionState = {
  status: "idle",
  messageKey: null,
};

export function ForgotPasswordForm({ action }: Props) {
  const locale = useLocale();
  const t = useTranslations("Admin");
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form
      action={formAction}
      className="admin-form"
      dir={locale === "ar" ? "rtl" : "ltr"}
    >
      {state.messageKey && (
        <p className="admin-success" role="status" aria-live="polite">
          {t(state.messageKey)}
        </p>
      )}
      <div className="admin-field">
        <label htmlFor="admin-reset-email">{t("forgot.email.label")}</label>
        <input
          id="admin-reset-email"
          name="email"
          type="email"
          autoComplete="email"
          dir="ltr"
          placeholder={t("forgot.email.placeholder")}
          required
        />
      </div>
      <button className="btn btn-primary" type="submit" disabled={pending}>
        {pending ? t("forgot.submitting") : t("forgot.submit")}
      </button>
      <Link className="admin-link admin-link-center" href="/admin/login">
        {t("forgot.backToLogin")}
      </Link>
    </form>
  );
}
