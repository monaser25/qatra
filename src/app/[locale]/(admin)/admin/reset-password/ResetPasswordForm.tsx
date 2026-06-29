"use client";

import { useActionState } from "react";
import { useLocale, useTranslations } from "next-intl";

type UpdatePasswordMessageKey =
  | "errors.passwordMismatch"
  | "errors.passwordTooShort"
  | "errors.generic"
  | "reset.success";

type UpdatePasswordActionState = Readonly<{
  status: "idle" | "error" | "success";
  messageKey: UpdatePasswordMessageKey | null;
}>;

type UpdatePasswordAction = (
  prevState: UpdatePasswordActionState,
  formData: FormData,
) => Promise<UpdatePasswordActionState>;

type Props = Readonly<{
  action: UpdatePasswordAction;
}>;

const initialState: UpdatePasswordActionState = {
  status: "idle",
  messageKey: null,
};

export function ResetPasswordForm({ action }: Props) {
  const locale = useLocale();
  const t = useTranslations("Admin");
  const [state, formAction, pending] = useActionState(action, initialState);
  const isSuccess = state.status === "success";

  return (
    <form
      action={formAction}
      className="admin-form"
      dir={locale === "ar" ? "rtl" : "ltr"}
    >
      {state.messageKey && (
        <p
          className={isSuccess ? "admin-success" : "admin-alert"}
          role={isSuccess ? "status" : "alert"}
          aria-live="polite"
        >
          {t(state.messageKey)}
        </p>
      )}
      <div className="admin-field">
        <label htmlFor="admin-new-password">{t("reset.password.label")}</label>
        <input
          id="admin-new-password"
          name="password"
          type="password"
          autoComplete="new-password"
          dir="ltr"
          minLength={8}
          placeholder={t("reset.password.placeholder")}
          required
        />
      </div>
      <div className="admin-field">
        <label htmlFor="admin-confirm-password">{t("reset.confirm.label")}</label>
        <input
          id="admin-confirm-password"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          dir="ltr"
          minLength={8}
          placeholder={t("reset.confirm.placeholder")}
          required
        />
      </div>
      <button className="btn btn-primary" type="submit" disabled={pending}>
        {pending ? t("reset.submitting") : t("reset.submit")}
      </button>
    </form>
  );
}
