import { describe, expect, it } from "vitest";

import { composeCollectionWizardPatch } from "@/lib/content/collection-wizard-patch";

describe("composeCollectionWizardPatch", () => {
  it("composes the collection wizard's scalar values", () => {
    expect(
      composeCollectionWizardPatch({
        title_en: "  Northstar  ",
        summary_en: "  A successful partnership.  ",
        slug: "northstar-story",
        year: "2026",
        cover_url: "https://example.com/cover.jpg",
        title_ar: "  قصة نورث ستار  ",
      }),
    ).toEqual({
      ok: true,
      payload: {
        title_en: "Northstar",
        summary_en: "A successful partnership.",
        slug: "northstar-story",
        year: 2026,
        cover_url: "https://example.com/cover.jpg",
        title_ar: "قصة نورث ستار",
      },
    });
  });

  it("rejects the entire patch when it contains publish state", () => {
    expect(
      composeCollectionWizardPatch({
        title_en: "Northstar",
        state: "published",
      }),
    ).toEqual({ ok: false });
  });

  it.each([
    { field: "required title", patch: { title_en: "  " } },
    { field: "required summary", patch: { summary_en: "" } },
    { field: "slug", patch: { slug: "northstar-" } },
    { field: "year", patch: { year: "2026.5" } },
    { field: "cover URL", patch: { cover_url: "http://example.com/cover.jpg" } },
  ])("rejects an invalid $field", ({ patch }) => {
    expect(composeCollectionWizardPatch(patch)).toEqual({ ok: false });
  });
});
