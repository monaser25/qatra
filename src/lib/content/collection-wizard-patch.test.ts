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
      heldBack: [],
    });
  });

  // Regression coverage for GitHub issue #61's ordinary typing cases.
  it("holds back an emptied title while composing the valid fields", () => {
    expect(
      composeCollectionWizardPatch({
        title_en: "",
        approach_en: "Build the new experience in stages.",
      }),
    ).toEqual({
      ok: true,
      payload: { approach_en: "Build the new experience in stages." },
      heldBack: ["title_en"],
    });
  });

  it("reports success with an empty payload when every field is held back", () => {
    expect(
      composeCollectionWizardPatch({
        slug: "my-",
        summary_en: "",
      }),
    ).toEqual({
      ok: true,
      payload: {},
      heldBack: ["slug", "summary_en"],
    });
  });

  it.each([
    { request: "a non-object partial", partial: null },
    { request: "a non-string value", partial: { summary_en: false } },
    {
      request: "a non-whitelisted column",
      partial: { title_en: "Northstar", state: "published" },
    },
  ])("refuses $request", ({ partial }) => {
    expect(composeCollectionWizardPatch(partial)).toEqual({ ok: false });
  });

  it.each([
    {
      field: "required title",
      patch: { title_en: "  " },
      heldColumn: "title_en",
    },
    {
      field: "required summary",
      patch: { summary_en: "" },
      heldColumn: "summary_en",
    },
    { field: "slug", patch: { slug: "northstar-" }, heldColumn: "slug" },
    { field: "year", patch: { year: "2026.5" }, heldColumn: "year" },
    {
      field: "cover URL",
      patch: { cover_url: "http://example.com/cover.jpg" },
      heldColumn: "cover_url",
    },
    {
      field: "overlong prose",
      patch: { outcome_en: "x".repeat(12_001) },
      heldColumn: "outcome_en",
    },
  ])("holds back an invalid $field", ({ patch, heldColumn }) => {
    expect(composeCollectionWizardPatch(patch)).toEqual({
      ok: true,
      payload: {},
      heldBack: [heldColumn],
    });
  });
});
