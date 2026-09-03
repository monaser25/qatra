import { describe, expect, it } from "vitest";

import { evaluatePublishability } from "@/lib/content/publishability";
import {
  collectionPublishIssueHref,
  projectPublishIssueHref,
} from "@/lib/content/project-publish-navigation";
import type { Database } from "@/lib/supabase/database.types";

type ProjectFields = Partial<Database["public"]["Tables"]["projects"]["Row"]>;

const completeProjectFields = {
  title_en: "Northstar",
  slug: "northstar",
  subtitle_en: "A product launch",
  client_name: "Acme",
  project_kind: "Branding",
  industry_en: "Technology",
  type_en: "Website",
  role_en: "Design",
  duration_en: "Six weeks",
  year: 2025,
  tags_en: ["branding"],
  goal_en: "Grow awareness",
  problem_en: "Low recognition",
  solution_en: "A new visual identity",
  result_summary_en: "A successful launch",
  result_metrics: { conversion: "25%" },
  tech_stack: ["Next.js"],
  live_url: "https://example.com",
  github_url: "https://github.com/example/northstar",
  app_store_url: "https://apps.apple.com/example",
  play_store_url: "https://play.google.com/example",
  title_ar: "نورث ستار",
  subtitle_ar: "إطلاق منتج",
  type_ar: "موقع إلكتروني",
  industry_ar: "تقنية",
  role_ar: "تصميم",
  duration_ar: "ستة أسابيع",
  goal_ar: "زيادة الوعي",
  problem_ar: "ضعف المعرفة",
  solution_ar: "هوية بصرية جديدة",
  result_summary_ar: "إطلاق ناجح",
  tags_ar: ["هوية"],
  seo_title_en: "Northstar case study",
  seo_description_en: "How Northstar launched successfully.",
  seo_title_ar: "قصة نورث ستار",
  seo_description_ar: "كيف نجح إطلاق نورث ستار.",
};

const completeCollectionFields = {
  title_en: "Northstar story",
  slug: "northstar-story",
  eyebrow_en: "Case study",
  summary_en: "A successful partnership.",
  challenge_en: "Low recognition",
  approach_en: "Rebuild the identity",
  outcome_en: "A stronger brand",
  client_name: "Acme",
  year: 2025,
  cover_url: "https://example.com/cover.jpg",
  cover_alt_en: "Northstar brand artwork",
  title_ar: "قصة نورث ستار",
  eyebrow_ar: "دراسة حالة",
  summary_ar: "شراكة ناجحة.",
  challenge_ar: "ضعف المعرفة",
  approach_ar: "إعادة بناء الهوية",
  outcome_ar: "علامة أقوى",
  cover_alt_ar: "صورة هوية نورث ستار",
  seo_title_en: "Northstar story",
  seo_description_en: "The Northstar partnership story.",
  seo_title_ar: "قصة نورث ستار",
  seo_description_ar: "قصة شراكة نورث ستار.",
};

function cover(overrides = {}) {
  return {
    type: "image" as const,
    is_cover: true,
    width: 1600,
    height: 1200,
    alt_en: "Northstar homepage",
    ...overrides,
  };
}

function project(
  fields: ProjectFields = completeProjectFields,
  media: ReadonlyArray<{
    type: "image";
    is_cover: boolean;
    width: number | null;
    height: number | null;
    alt_en: string | null;
  }> = [cover()],
) {
  return evaluatePublishability({ entity: "projects", fields, media });
}

function collection(
  fields = completeCollectionFields,
  linkedProjects: ReadonlyArray<{
    id: string;
    state: "draft" | "published" | "hidden" | "archived";
  }> = [{ id: "project-1", state: "published" }],
) {
  return evaluatePublishability({ entity: "collections", fields, linkedProjects });
}

function stateFor(
  evaluation: ReturnType<typeof evaluatePublishability>,
  step: string,
) {
  return evaluation.steps.find((entry) => entry.step === step)?.state;
}

describe("evaluatePublishability", () => {
  it("resumes a title-and-slug-only project at its incomplete basics step", () => {
    const evaluation = project({
      title_en: "Northstar",
      slug: "northstar",
    }, []);

    expect(evaluation.resumeStep).toBe("basics");
  });

  it("resumes at the first incomplete step instead of skipping a later filled step", () => {
    const evaluation = project({
      ...completeProjectFields,
      goal_en: null,
    });

    expect(evaluation.resumeStep).toBe("story");
  });

  it("resumes a complete project at the final review step", () => {
    const evaluation = project();

    expect(evaluation.resumeStep).toBe("review");
  });

  it("blocks a project without media because it has no publishable cover", () => {
    const evaluation = project(completeProjectFields, []);

    expect(evaluation.gates).toEqual([
      { step: "images", messageKey: "content.publish.gates.projectCoverRequired" },
    ]);
    expect(stateFor(evaluation, "images")).toBe("blocking");
  });

  it("blocks a correctly sized cover with empty alt text", () => {
    const evaluation = project(completeProjectFields, [cover({ alt_en: "" })]);

    expect(evaluation.canPublish).toBe(false);
    expect(stateFor(evaluation, "images")).toBe("blocking");
  });

  it("blocks a cover with dimensions outside the cover preset", () => {
    const evaluation = project(completeProjectFields, [cover({ width: 1601 })]);

    expect(evaluation.canPublish).toBe(false);
    expect(stateFor(evaluation, "images")).toBe("blocking");
  });

  it("treats whitespace-only alt text as absent", () => {
    const evaluation = project(completeProjectFields, [cover({ alt_en: "  \n " })]);

    expect(evaluation.gates[0]?.messageKey).toBe(
      "content.publish.gates.projectCoverRequired",
    );
  });

  it("allows a project with no Arabic fields while reporting both Arabic warnings", () => {
    const evaluation = project({
      ...completeProjectFields,
      title_ar: null,
      subtitle_ar: null,
      type_ar: null,
      industry_ar: null,
      role_ar: null,
      duration_ar: null,
      goal_ar: null,
      problem_ar: null,
      solution_ar: null,
      result_summary_ar: null,
      tags_ar: [],
    });

    expect(evaluation.canPublish).toBe(true);
    expect(evaluation.warnings).toEqual([
      { step: "arabic", messageKey: "content.publish.warnings.arabicTitleEmpty" },
      {
        step: "arabic",
        messageKey: "content.publish.warnings.arabicStoryIncomplete",
      },
    ]);
    expect(stateFor(evaluation, "arabic")).toBe("open");
  });

  it("reports the count of gallery images without alt text and excludes the cover", () => {
    const evaluation = project(completeProjectFields, [
      cover({ alt_en: "" }),
      { type: "image", is_cover: false, width: 1200, height: 1200, alt_en: "" },
      { type: "image", is_cover: false, width: 1200, height: 1200, alt_en: "  " },
      { type: "image", is_cover: false, width: 1200, height: 1200, alt_en: "Gallery" },
    ]);

    expect(evaluation.warnings).toContainEqual({
      step: "images",
      messageKey: "content.publish.warnings.galleryAltMissing",
      count: 2,
    });
  });

  it("reports the nothing-chosen gate for a collection without linked projects", () => {
    const evaluation = collection(completeCollectionFields, []);

    expect(evaluation.gates).toEqual([
      {
        step: "projects",
        messageKey: "content.publish.gates.collectionProjectsRequired",
      },
    ]);
    expect(stateFor(evaluation, "projects")).toBe("blocking");
  });

  it("reports a different gate when a collection links only drafts", () => {
    const evaluation = collection(completeCollectionFields, [
      { id: "project-1", state: "draft" },
      { id: "project-2", state: "archived" },
    ]);

    expect(evaluation.gates).toEqual([
      {
        step: "projects",
        messageKey: "content.publish.gates.collectionPublishedProjectRequired",
      },
    ]);
  });

  it("allows a collection with one published project among drafts", () => {
    const evaluation = collection(completeCollectionFields, [
      { id: "project-1", state: "draft" },
      { id: "project-2", state: "published" },
    ]);

    expect(evaluation.canPublish).toBe(true);
    expect(stateFor(evaluation, "projects")).toBe("complete");
  });

  it("marks every project step complete when the project has no issues", () => {
    const evaluation = project();

    expect(evaluation.gates).toEqual([]);
    expect(evaluation.warnings).toEqual([]);
    expect(evaluation.steps.every((step) => step.state === "complete")).toBe(true);
    expect(evaluation.canPublish).toBe(true);
  });

  it("marks every collection step complete when the collection has no issues", () => {
    const evaluation = collection();

    expect(evaluation.gates).toEqual([]);
    expect(evaluation.warnings).toEqual([]);
    expect(evaluation.steps.every((step) => step.state === "complete")).toBe(true);
    expect(evaluation.canPublish).toBe(true);
  });
});

describe("projectPublishIssueHref", () => {
  it("marks the combined cover requirement when publishing is blocked", () => {
    expect(
      projectPublishIssueHref("project-1", {
        step: "images",
        messageKey: "content.publish.gates.projectCoverRequired",
      }),
    ).toBe(
      "/admin/content/projects/project-1/wizard/images#project-cover-title",
    );
  });

  it("links a review warning to its autosaved field", () => {
    expect(
      projectPublishIssueHref("project-1", {
        step: "review",
        messageKey: "content.publish.warnings.seoDescriptionMissing",
      }),
    ).toBe(
      "/admin/content/projects/project-1/wizard/review#content-seo_description_en",
    );
  });
});

describe("collectionPublishIssueHref", () => {
  it.each([
    "content.publish.gates.collectionProjectsRequired",
    "content.publish.gates.collectionPublishedProjectRequired",
  ])("links the %s gate to the project picker", (messageKey) => {
    expect(
      collectionPublishIssueHref("collection-1", {
        step: "projects",
        messageKey,
      }),
    ).toBe(
      "/admin/content/collections/collection-1/wizard/projects#collection-project-picker",
    );
  });
});
