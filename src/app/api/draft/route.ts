import { draftMode } from "next/headers";
import { NextResponse } from "next/server";

import { routing } from "@/i18n/routing";
import { getCurrentProfileWithCapabilities } from "@/lib/auth/capabilities";

const PREVIEW_PATHS = {
  project: "work",
  story: "stories",
} as const;

type PreviewKind = keyof typeof PREVIEW_PATHS;
type Locale = (typeof routing.locales)[number];

export async function GET(request: Request) {
  // Authentication and authorization must happen before Draft Mode is enabled.
  const { capabilities } = await getCurrentProfileWithCapabilities();
  if (!capabilities.canManageContent) {
    return new Response(null, { status: 401 });
  }

  const searchParams = new URL(request.url).searchParams;
  const kind = searchParams.get("kind");
  const locale = searchParams.get("locale");
  const slug = searchParams.get("slug");

  if (!isPreviewKind(kind) || !isLocale(locale) || !isSlug(slug)) {
    return new Response(null, { status: 400 });
  }

  const draft = await draftMode();
  draft.enable();

  const pathname = `/${locale}/${PREVIEW_PATHS[kind]}/${slug}`;
  return NextResponse.redirect(new URL(pathname, request.url));
}

function isPreviewKind(value: string | null): value is PreviewKind {
  return value !== null && Object.hasOwn(PREVIEW_PATHS, value);
}

function isLocale(value: string | null): value is Locale {
  return value !== null && routing.locales.some((locale) => locale === value);
}

function isSlug(value: string | null): value is string {
  return value !== null && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}
