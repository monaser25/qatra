import { describe, expect, it } from "vitest";

import { composeProjectWizardPatch } from "@/lib/content/project-wizard-patch";

describe("composeProjectWizardPatch", () => {
  it("composes the wizard's scalar, list, and JSON values", () => {
    const patchOutcome = composeProjectWizardPatch({
      slug: "north-star",
      subtitle_en: "  A partial sentence  ",
      year: "2026",
      tags_en: "brand, launch\nArabic",
      result_metrics: '{"conversion":"25%"}',
      seo_description_en: "  A useful search description.  ",
    });

    expect(patchOutcome).toEqual({
      ok: true,
      payload: {
        slug: "north-star",
        subtitle_en: "A partial sentence",
        year: 2026,
        tags_en: ["brand", "launch", "Arabic"],
        result_metrics: { conversion: "25%" },
        seo_description_en: "A useful search description.",
      },
      heldBack: [],
    });
  });

  // Regression coverage for GitHub issue #61's ordinary typing cases.
  it("holds back a half-typed slug while composing the valid fields", () => {
    expect(
      composeProjectWizardPatch({
        slug: "my-",
        goal_en: "Explain the work clearly.",
      }),
    ).toEqual({
      ok: true,
      payload: { goal_en: "Explain the work clearly." },
      heldBack: ["slug"],
    });
  });

  it("reports success with an empty payload when every field is held back", () => {
    expect(
      composeProjectWizardPatch({
        slug: "my-",
        title_en: "",
      }),
    ).toEqual({
      ok: true,
      payload: {},
      heldBack: ["slug", "title_en"],
    });
  });

  it.each([
    { request: "a non-object partial", partial: null },
    { request: "a non-string value", partial: { year: 2026 } },
    {
      request: "a non-whitelisted column",
      partial: { title_en: "Northstar", state: "published" },
    },
  ])("refuses $request", ({ partial }) => {
    expect(composeProjectWizardPatch(partial)).toEqual({ ok: false });
  });

  it.each([
    { field: "slug", patch: { slug: "north-star-" }, heldColumn: "slug" },
    {
      field: "result metrics",
      patch: { result_metrics: '{"lift":' },
      heldColumn: "result_metrics",
    },
    { field: "year", patch: { year: "2025.5" }, heldColumn: "year" },
    {
      field: "overlong prose",
      patch: { goal_en: "x".repeat(12_001) },
      heldColumn: "goal_en",
    },
  ])("holds back an invalid $field", ({ patch, heldColumn }) => {
    expect(composeProjectWizardPatch(patch)).toEqual({
      ok: true,
      payload: {},
      heldBack: [heldColumn],
    });
  });
});
