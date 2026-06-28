"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";

import { useRouter } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/client";

type LoginErrorKey = "generic" | "invalidCredentials" | "noAccess";

type Props = Readonly<{
  initialError?: "no_access";
}>;

function authErrorKey(message: string): LoginErrorKey {
  return message.toLowerCase().includes("invalid login credentials")
    ? "invalidCredentials"
    : "generic";
}

export function LoginForm({ initialError }: Props) {
  const locale = useLocale();
  const router = useRouter();
  const t = useTranslations("Admin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorKey, setErrorKey] = useState<LoginErrorKey | null>(
    initialError === "no_access" ? "noAccess" : null,
  );
  const [signingIn, setSigningIn] = useState(false);

  async function submitLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSigningIn(true);
    setErrorKey(null);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setErrorKey(authErrorKey(error.message));
      setSigningIn(false);
      return;
    }

    router.refresh();
    router.replace("/admin");
  }

  return (
    <form className="admin-form" dir={locale === "ar" ? "rtl" : "ltr"} onSubmit={submitLogin}>
      {errorKey && (
        <p className="admin-alert" role="alert">
          {t(`errors.${errorKey}`)}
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
          value={email}
          onChange={(event) => setEmail(event.target.value)}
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
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </div>
      <button className="btn btn-primary" type="submit" disabled={signingIn}>
        {signingIn ? t("login.signingIn") : t("login.signIn")}
      </button>
    </form>
  );
}
