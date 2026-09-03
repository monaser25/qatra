import { describe, expect, it } from "vitest";

import {
  collectionProjectGroups,
  movedProjectIds,
  type CollectionWizardProject,
} from "@/lib/content/collection-project-order";

const projects: CollectionWizardProject[] = [
  project("alpha"),
  project("bravo"),
  project("charlie"),
];

describe("collectionProjectGroups", () => {
  it("promotes chosen projects in position order and preserves available order", () => {
    const groups = collectionProjectGroups(projects, ["charlie", "alpha"]);

    expect(groups.chosen.map(({ id }) => id)).toEqual(["charlie", "alpha"]);
    expect(groups.available.map(({ id }) => id)).toEqual(["bravo"]);
  });

  it("ignores a stale chosen id without hiding an available project", () => {
    const groups = collectionProjectGroups(projects, ["missing"]);

    expect(groups.chosen).toEqual([]);
    expect(groups.available).toEqual(projects);
  });
});

describe("movedProjectIds", () => {
  it.each([
    {
      scenario: "moves a middle project up",
      ids: ["alpha", "bravo", "charlie"],
      projectId: "bravo",
      offset: -1 as const,
      expected: ["bravo", "alpha", "charlie"],
    },
    {
      scenario: "moves a middle project down",
      ids: ["alpha", "bravo", "charlie"],
      projectId: "bravo",
      offset: 1 as const,
      expected: ["alpha", "charlie", "bravo"],
    },
    {
      scenario: "does not move the first project up",
      ids: ["alpha", "bravo"],
      projectId: "alpha",
      offset: -1 as const,
      expected: null,
    },
    {
      scenario: "does not move the last project down",
      ids: ["alpha", "bravo"],
      projectId: "bravo",
      offset: 1 as const,
      expected: null,
    },
  ])("$scenario", ({ expected, ids, offset, projectId }) => {
    expect(movedProjectIds(ids, projectId, offset)).toEqual(expected);
  });
});

function project(id: string): CollectionWizardProject {
  return {
    client_name: null,
    id,
    state: "draft",
    title_ar: null,
    title_en: id,
    year: null,
  };
}
