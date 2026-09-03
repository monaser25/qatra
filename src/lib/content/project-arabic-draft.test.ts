import { describe, expect, it } from "vitest";

import {
  buildProjectArabicDraftPrompt,
  parseProjectArabicDraft,
} from "@/lib/content/project-arabic-draft";

describe("project Arabic draft", () => {
  it("carries the current English project copy in the translation prompt", () => {
    const prompt = buildProjectArabicDraftPrompt({
      title_en: "Northstar",
      goal_en: "Help new customers find the right plan.",
      tags_en: ["strategy", "web"],
    });

    expect(prompt).toContain('"title_en": "Northstar"');
    expect(prompt).toContain('"goal_en": "Help new customers find the right plan."');
    expect(prompt).toContain('"tags_en": [\n    "strategy",\n    "web"\n  ]');
  });

  it("keeps only Arabic-step fields from a pasted reply", () => {
    expect(
      parseProjectArabicDraft(
        '{"project":{"title_ar":"نورث ستار","goal_ar":"ساعد العملاء","tags_ar":["استراتيجية"],"title_en":"Northstar","seo_title_ar":"عنوان البحث"}}',
      ),
    ).toEqual({
      ok: true,
      project: {
        title_ar: "نورث ستار",
        goal_ar: "ساعد العملاء",
        tags_ar: ["استراتيجية"],
      },
    });
  });

  it("does not yield non-Arabic or non-allowlisted pasted columns", () => {
    expect(
      parseProjectArabicDraft(
        '{"project":{"title_en":"Northstar","state":"published","unknown_ar":"مجهول"}}',
      ),
    ).toEqual({ ok: true, project: {} });
  });
});
