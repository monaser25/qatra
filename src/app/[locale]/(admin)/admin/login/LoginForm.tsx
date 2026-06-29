"use client";

import { useActionState } from "react";
import { useLocale, useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";

type LoginMessageKey =
  | "errors.invalidCredentials"
  | "errors.rateLimited"
  | "errors.generic"
  | "errors.noAccess";

type LoginActionState = Readonly<{
  status: "idle" | "error";
  messageKey: LoginMessageKey | null;
}>;

type LoginAction = (
  prevState: LoginActionState,
  formData: FormData,
) => Promise<LoginActionState>;

type Props = Readonly<{
  action: LoginAction;
  initialError?: "no_access";
  nextPath?: string;
}>;

export function LoginForm({ action, initialError, nextPath }: Props) {
  const locale = useLocale();
  const t = useTranslations("Admin");

  const initialState: LoginActionState = {
    status: initialError === "no_access" ? "error" : "idle",
    messageKey: initialError === "no_access" ? "errors.noAccess" : null,
  };
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form
      action={formAction}
      className="admin-form"
      dir={locale === "ar" ? "rtl" : "ltr"}
    >
      <input name="next" type="hidden" value={nextPath ?? ""} />
      {state.messageKey && (
        <p className="admin-alert" role="alert" aria-live="polite">
          {t(state.messageKey)}
        </p>
      )}
      <div className="admin-field">
        <label htmlFor="admin-email">{t("login.email.label")}</label>
        <input
          id="admin-email"
          name="email"
          type="email"
          autoComplete="email"
          dir="ltr"
          placeholder={t("login.email.placeholder")}
          required
        />
      </div>
      <div className="admin-field">
        <label htmlFor="admin-password">{t("login.password.label")}</label>
        <input
          id="admin-password"
          name="password"
          type="password"
          autoComplete="current-password"
          dir="ltr"
          placeholder={t("login.password.placeholder")}
          required
        />
      </div>
      <div className="admin-form-row">
        <Link className="admin-link" href="/admin/forgot-password">
          {t("login.forgotPasswordLink")}
        </Link>
      </div>
      <button className="btn btn-primary" type="submit" disabled={pending}>
        {pending ? t("login.signingIn") : t("login.signIn")}
      </button>
    </form>
  );
}
