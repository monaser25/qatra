import { describe, expect, it } from "vitest";

import {
  composeProjectIntakeDraft,
  parseProjectIntake,
} from "@/lib/content/project-ai-intake";

describe("parseProjectIntake", () => {
  it("normalises the project fields used by the form and wizard", () => {
    const parsed = parseProjectIntake(JSON.stringify({
      project: {
        title_en: "Northstar",
        title_ar: "نورث ستار",
        year: "2026",
        tags_en: ["brand", 2026],
        result_metrics: { conversion: "25%" },
        seo_title_en: "Northstar case study",
        theme_primary: "#071a2c",
        featured: "true",
        service_ids: ["service-1", "service-2"],
      },
    }));

    expect(parsed).toEqual({
      ok: true,
      project: {
        title_en: "Northstar",
        title_ar: "نورث ستار",
        year: 2026,
        tags_en: ["brand", "2026"],
        result_metrics: { conversion: "25%" },
        seo_title_en: "Northstar case study",
        theme_primary: "#071a2c",
        featured: true,
        service_ids: ["service-1", "service-2"],
      },
    });
  });

  it.each([
    ["stray prose", 'Here is the project:\n{"project":{"title_en":"Northstar"}}\nPlease review it.'],
    ["a code fence", '```json\n{"project":{"title_en":"Northstar"}}\n```'],
  ])("parses JSON wrapped in %s", (_wrapper, response) => {
    expect(parseProjectIntake(response)).toEqual({
      ok: true,
      project: { title_en: "Northstar" },
    });
  });

  it("never yields a publish state from a pasted record", () => {
    const parsed = parseProjectIntake(
      '{"project":{"title_en":"Northstar","state":"published"}}',
    );

    expect(parsed).toEqual({
      ok: true,
      project: { title_en: "Northstar" },
    });
    expect(
      composeProjectIntakeDraft({
        title_en: "Northstar",
        state: "published",
      }),
    ).toEqual({
      ok: true,
      payload: { title_en: "Northstar", slug: "northstar" },
      serviceIds: [],
    });
  });

  it("rejects malformed JSON instead of returning a partial record", () => {
    expect(
      parseProjectIntake('{"project":{"title_en":"Northstar"'),
    ).toEqual({ ok: false });
  });
});
