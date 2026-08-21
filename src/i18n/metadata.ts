import type { Metadata } from "next";

/** Production origin used for absolute canonical / Open Graph / hreflang URLs. */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://qatra.agency";

/**
 * Self-referencing canonical + reciprocal hreflang alternates.
 *
 * Per docs/ARCHITECTURE.md (SEO rules): every locale page canonicalizes to
 * itself, and emits hreflang for `en` + `ar`, with English as `x-default`.
 *
 * `path` is the locale-agnostic route: "" (or "/") for home, "/about",
 * "/work/project-slug", etc. URLs are returned relative and resolved against the
 * `metadataBase` set in the root layout.
 */
export function buildAlternates(
  locale: string,
  path: string,
): Metadata["alternates"] {
  const p = path === "/" ? "" : path;
  return {
    canonical: `/${locale}${p}`,
    languages: {
      en: `/en${p}`,
      ar: `/ar${p}`,
      "x-default": `/en${p}`,
    },
  };
}
