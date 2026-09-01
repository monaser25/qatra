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
    });
  });

  it("rejects the entire patch when it contains publish state", () => {
    expect(
      composeProjectWizardPatch({ title_en: "Northstar", state: "published" }),
    ).toEqual({ ok: false });
  });

  it("rejects a patch whose field value did not cross the action boundary as text", () => {
    expect(composeProjectWizardPatch({ year: 2026 })).toEqual({ ok: false });
  });

  it.each([
    { field: "slug", patch: { slug: "north-star-" } },
    { field: "result metrics", patch: { result_metrics: '{"lift":' } },
  ])("rejects an invalid in-progress $field", ({ patch }) => {
    expect(composeProjectWizardPatch(patch)).toEqual({ ok: false });
  });
});
