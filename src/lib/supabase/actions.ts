"use server";

import { headers } from "next/headers";

import { redirect } from "@/i18n/navigation";
import { stripKnownLocalePrefix } from "@/i18n/paths";
import { routing } from "@/i18n/routing";
import { checkRateLimit, rateLimitKey } from "@/lib/rate-limit";

import { safeRelativePath } from "./auth-callback";
import { createClient } from "./server";

type Locale = (typeof routing.locales)[number];

type LoginMessageKey =
  | "errors.invalidCredentials"
  | "errors.rateLimited"
  | "errors.generic"
  | "errors.noAccess";

type LoginActionState = Readonly<{
  status: "idle" | "error";
  messageKey: LoginMessageKey | null;
}>;

type PasswordResetActionState = Readonly<{
  status: "idle" | "success";
  messageKey: "forgot.success" | null;
}>;

type UpdatePasswordMessageKey =
  | "errors.passwordMismatch"
  | "errors.passwordTooShort"
  | "errors.generic"
  | "reset.success";

type UpdatePasswordActionState = Readonly<{
  status: "idle" | "error" | "success";
  messageKey: UpdatePasswordMessageKey | null;
}>;

type HeaderStore = Awaited<ReturnType<typeof headers>>;

const LOGIN_RATE_LIMIT = {
  limit: 5,
  windowMs: 15 * 60 * 1000,
};

const PASSWORD_RESET_RATE_LIMIT = {
  limit: 3,
  windowMs: 15 * 60 * 1000,
};

const MIN_PASSWORD_LENGTH = 8;

function firstHeaderValue(value: string | null) {
  return value?.split(",")[0]?.trim() || null;
}

function clientIpFromHeaders(headerStore: HeaderStore) {
  return (
    firstHeaderValue(headerStore.get("x-forwarded-for")) ??
    firstHeaderValue(headerStore.get("x-real-ip")) ??
    "unknown"
  );
}

function requestOriginFromHeaders(headerStore: HeaderStore) {
  const configuredOrigin = process.env.NEXT_PUBLIC_SITE_URL;

  if (configuredOrigin) {
    return configuredOrigin.replace(/\/+$/, "");
  }

  const host =
    firstHeaderValue(headerStore.get("x-forwarded-host")) ??
    firstHeaderValue(headerStore.get("host"));

  if (!host) {
    return null;
  }

  const protocol =
    firstHeaderValue(headerStore.get("x-forwarded-proto")) ??
    (host.startsWith("localhost") || host.startsWith("127.0.0.1")
      ? "http"
      : "https");

  return `${protocol}://${host}`;
}

function textField(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function rawTextField(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function loginErrorState(messageKey: LoginMessageKey): LoginActionState {
  return {
    status: "error",
    messageKey,
  };
}

function updatePasswordErrorState(
  messageKey: UpdatePasswordMessageKey,
): UpdatePasswordActionState {
  return {
    status: "error",
    messageKey,
  };
}

function redirectHrefForLocale(nextPath: string | null) {
  return stripKnownLocalePrefix(safeRelativePath(nextPath) ?? "/admin");
}

export async function signInWithPassword(
  locale: Locale,
  _prevState: LoginActionState,
  formData: FormData,
): Promise<LoginActionState> {
  const headerStore = await headers();
  const limit = checkRateLimit(
    rateLimitKey("admin-login", clientIpFromHeaders(headerStore)),
    LOGIN_RATE_LIMIT,
  );

  if (limit.limited) {
    return loginErrorState("errors.rateLimited");
  }

  const email = textField(formData, "email");
  const password = rawTextField(formData, "password");
  const nextPath = textField(formData, "next");

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return loginErrorState("errors.invalidCredentials");
    }
  } catch {
    return loginErrorState("errors.generic");
  }

  redirect({ href: redirectHrefForLocale(nextPath), locale });
  return { status: "idle", messageKey: null };
}

export async function requestPasswordReset(
  locale: Locale,
  _prevState: PasswordResetActionState,
  formData: FormData,
): Promise<PasswordResetActionState> {
  const headerStore = await headers();
  const limit = checkRateLimit(
    rateLimitKey("admin-password-reset", clientIpFromHeaders(headerStore)),
    PASSWORD_RESET_RATE_LIMIT,
  );

  const successState = {
    status: "success",
    messageKey: "forgot.success",
  } satisfies PasswordResetActionState;

  if (limit.limited) {
    return successState;
  }

  const email = textField(formData, "email");
  const origin = requestOriginFromHeaders(headerStore);

  if (!email || !origin) {
    return successState;
  }

  const nextPath = `/${locale}/admin/reset-password`;
  const redirectTo = `${origin}/${locale}/auth/callback?next=${encodeURIComponent(nextPath)}`;

  try {
    const supabase = await createClient();
    await supabase.auth.resetPasswordForEmail(email, { redirectTo });
  } catch {
    // Preserve the same non-enumerating response for all reset requests.
  }

  return successState;
}

export async function updatePassword(
  locale: Locale,
  _prevState: UpdatePasswordActionState,
  formData: FormData,
): Promise<UpdatePasswordActionState> {
  const password = rawTextField(formData, "password");
  const confirmPassword = rawTextField(formData, "confirmPassword");

  if (password !== confirmPassword) {
    return updatePasswordErrorState("errors.passwordMismatch");
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    return updatePasswordErrorState("errors.passwordTooShort");
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return updatePasswordErrorState("errors.generic");
    }

    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      return updatePasswordErrorState("errors.generic");
    }
  } catch {
    return updatePasswordErrorState("errors.generic");
  }

  redirect({ href: "/admin", locale });
  return { status: "success", messageKey: "reset.success" };
}

/** Sign the current user out and clear the Supabase auth cookies. */
export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
}

export async function signOutAndRedirect(locale: Locale) {
  await signOut();
  redirect({ href: "/admin/login", locale });
}
