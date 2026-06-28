import type { NextRequest } from "next/server";

import { routing } from "@/i18n/routing";
import { exchangeCodeAndRedirect } from "@/lib/supabase/auth-callback";

type Locale = (typeof routing.locales)[number];

type Context = Readonly<{
  params: Promise<{ locale: string }>;
}>;

function supportedLocale(locale: string): Locale {
  return routing.locales.includes(locale as Locale)
    ? (locale as Locale)
    : routing.defaultLocale;
}

export async function GET(request: NextRequest, { params }: Context) {
  const { locale: rawLocale } = await params;
  const locale = supportedLocale(rawLocale);

  return exchangeCodeAndRedirect(request, {
    fallbackAdminPath: `/${locale}/admin`,
    fallbackLoginPath: `/${locale}/admin/login`,
  });
}
