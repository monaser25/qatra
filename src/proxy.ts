import createMiddleware from "next-intl/middleware";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

import { routing } from "./i18n/routing";
import type { Database } from "./lib/supabase/database.types";

const intlMiddleware = createMiddleware(routing);

function protectedAdminLocale(pathname: string) {
  const match = pathname.match(/^\/(en|ar)\/admin(?:\/|$)/);
  return match?.[1] ?? null;
}

function withoutTrailingSlash(pathname: string) {
  return pathname !== "/" && pathname.endsWith("/")
    ? pathname.slice(0, -1)
    : pathname;
}

function isPublicAdminAuthPath(pathname: string, locale: string) {
  const normalizedPathname = withoutTrailingSlash(pathname);

  return new Set([
    `/${locale}/admin/login`,
    `/${locale}/admin/forgot-password`,
    `/${locale}/admin/reset-password`,
  ]).has(normalizedPathname);
}

export default async function proxy(request: NextRequest) {
  const response = intlMiddleware(request);
  const refreshedCookies: Array<{
    name: string;
    value: string;
    options?: Parameters<typeof response.cookies.set>[2];
  }> = [];
  const refreshedHeaders = new Map<string, string>();

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headersToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            refreshedCookies.push({ name, value, options });
            response.cookies.set(name, value, options);
          });

          Object.entries(headersToSet).forEach(([name, value]) => {
            refreshedHeaders.set(name, value);
            response.headers.set(name, value);
          });
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;
  const locale = protectedAdminLocale(pathname);

  if (locale && !user && !isPublicAdminAuthPath(pathname, locale)) {
    const loginUrl = new URL(`/${locale}/admin/login`, request.url);
    loginUrl.searchParams.set(
      "next",
      `${pathname}${request.nextUrl.search}`,
    );

    const redirectResponse = NextResponse.redirect(loginUrl);

    refreshedCookies.forEach(({ name, value, options }) => {
      redirectResponse.cookies.set(name, value, options);
    });
    refreshedHeaders.forEach((value, name) => {
      redirectResponse.headers.set(name, value);
    });

    return redirectResponse;
  }

  return response;
}

export const config = {
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
