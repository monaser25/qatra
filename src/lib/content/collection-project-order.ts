import type { Database } from "@/lib/supabase/database.types";

export type CollectionWizardProject = Readonly<
  Pick<
    Database["public"]["Tables"]["projects"]["Row"],
    | "client_name"
    | "id"
    | "state"
    | "title_ar"
    | "title_en"
    | "year"
  >
>;

export type CollectionProjectGroups = Readonly<{
  chosen: CollectionWizardProject[];
  available: CollectionWizardProject[];
}>;

export function collectionProjectGroups(
  projects: readonly CollectionWizardProject[],
  chosenProjectIds: readonly string[],
): CollectionProjectGroups {
  const projectById = new Map(projects.map((project) => [project.id, project]));
  const chosen = chosenProjectIds.flatMap((projectId) => {
    const project = projectById.get(projectId);
    return project ? [project] : [];
  });
  const chosenIds = new Set(chosen.map((project) => project.id));
  return {
    chosen,
    available: projects.filter((project) => !chosenIds.has(project.id)),
  };
}

export function movedProjectIds(
  chosenProjectIds: readonly string[],
  projectId: string,
  offset: -1 | 1,
): string[] | null {
  const currentIndex = chosenProjectIds.indexOf(projectId);
  const nextIndex = currentIndex + offset;
  if (
    currentIndex < 0 ||
    nextIndex < 0 ||
    nextIndex >= chosenProjectIds.length
  ) {
    return null;
  }

  const reorderedIds = [...chosenProjectIds];
  [reorderedIds[currentIndex], reorderedIds[nextIndex]] = [
    reorderedIds[nextIndex],
    reorderedIds[currentIndex],
  ];
  return reorderedIds;
}
