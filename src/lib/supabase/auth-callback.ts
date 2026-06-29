import "server-only";

import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { createClient } from "./server";

type AuthCallbackPaths = Readonly<{
  fallbackAdminPath: string;
  fallbackLoginPath: string;
}>;

export function safeRelativePath(path: string | null) {
  if (!path || !path.startsWith("/") || path.startsWith("//")) {
    return null;
  }

  return path;
}

export async function exchangeCodeAndRedirect(
  request: NextRequest,
  paths: AuthCallbackPaths,
) {
  const code = request.nextUrl.searchParams.get("code");
  const nextPath = safeRelativePath(request.nextUrl.searchParams.get("next"));

  if (!code) {
    return NextResponse.redirect(new URL(paths.fallbackLoginPath, request.url));
  }

  const supabase = await createClient();
  await supabase.auth.exchangeCodeForSession(code);

  return NextResponse.redirect(
    new URL(nextPath ?? paths.fallbackAdminPath, request.url),
  );
}
