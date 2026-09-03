import { describe, expect, it } from "vitest";

import { slugRedirectDestination } from "@/lib/public/slug-redirects";

describe("slugRedirectDestination", () => {
  it.each([
    ["projects", "en", "/en/work/current-slug"],
    ["projects", "ar", "/ar/work/current-slug"],
    ["collections", "en", "/en/stories/current-slug"],
    ["collections", "ar", "/ar/stories/current-slug"],
    ["blog", "en", "/en/blog/current-slug"],
    ["blog", "ar", "/ar/blog/current-slug"],
    ["packages", "en", "/en/packages/current-slug"],
    ["packages", "ar", "/ar/packages/current-slug"],
  ] as const)(
    "maps %s redirects to a locale-preserving %s path",
    (entity, locale, expectedPath) => {
      expect(slugRedirectDestination(entity, locale, "current-slug")).toBe(
        expectedPath,
      );
    },
  );
});
