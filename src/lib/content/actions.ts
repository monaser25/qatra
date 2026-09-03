"use server";

import { revalidatePath, revalidateTag } from "next/cache";

import { redirect } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import {
  PUBLISH_STATES,
  PUBLIC_CONTENT_CACHE_TAGS,
  SERVICE_CATEGORIES,
  type ContentEntity,
  type PublishState,
  type ServiceCategory,
} from "@/lib/content/config";
import { getCurrentProfileWithCapabilities } from "@/lib/auth/capabilities";
import {
  composeCollectionWizardPatch,
  type CollectionWizardColumn,
  type CollectionWizardPatch,
} from "@/lib/content/collection-wizard-patch";
import { PROJECT_MEDIA_PRESETS } from "@/lib/content/media-rules";
import { composeProjectIntakeDraft } from "@/lib/content/project-ai-intake";
import {
  composeProjectWizardPatch,
  type ProjectWizardColumn,
  type ProjectWizardPatch,
} from "@/lib/content/project-wizard-patch";
import {
  collectionPublishIssueHref,
  projectPublishIssueHref,
} from "@/lib/content/project-publish-navigation";
import { evaluatePublishability } from "@/lib/content/publishability";
import type { Database, Json } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";

type Locale = "en" | "ar";
type FieldErrors = Record<string, string>;

export type ContentActionState = Readonly<{
  status: "idle" | "error";
  messageKey: string | null;
  fieldErrors: FieldErrors;
}>;

export type ProjectDraftActionState = Readonly<{
  status: "idle" | "error" | "success";
  messageKey: string | null;
  fieldErrors: FieldErrors;
  projectId: string | null;
}>;

export type CollectionDraftActionState = Readonly<{
  status: "idle" | "error" | "success";
  messageKey: string | null;
  fieldErrors: FieldErrors;
  collectionId: string | null;
}>;

type ProjectsInsert = Database["public"]["Tables"]["projects"]["Insert"];
type ProjectsUpdate = Database["public"]["Tables"]["projects"]["Update"];
type CollectionsInsert = Database["public"]["Tables"]["project_collections"]["Insert"];
type CollectionsUpdate = Database["public"]["Tables"]["project_collections"]["Update"];
type ServicesInsert = Database["public"]["Tables"]["services"]["Insert"];
type ServicesUpdate = Database["public"]["Tables"]["services"]["Update"];
type PackagesInsert = Database["public"]["Tables"]["service_packages"]["Insert"];
type PackagesUpdate = Database["public"]["Tables"]["service_packages"]["Update"];
type BlogInsert = Database["public"]["Tables"]["blog_posts"]["Insert"];
type BlogUpdate = Database["public"]["Tables"]["blog_posts"]["Update"];
type TestimonialsInsert = Database["public"]["Tables"]["testimonials"]["Insert"];
type TestimonialsUpdate = Database["public"]["Tables"]["testimonials"]["Update"];
type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;
type ProjectInlineValue = string | string[] | number | null;
type ProjectInlinePayloadResult =
  | { ok: true; payload: ProjectsUpdate }
  | { ok: false };

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const PROJECT_MEDIA_BUCKET = "project-media";
const WIZARD_SAVE_ERROR =
  "Admin.content.wizard.saveStates.notSaved";
const PROJECT_INLINE_COLUMNS = [
  "title_en",
  "title_ar",
  "subtitle_en",
  "subtitle_ar",
  "client_name",
  "industry_en",
  "industry_ar",
  "type_en",
  "type_ar",
  "duration_en",
  "duration_ar",
  "year",
  "problem_en",
  "problem_ar",
  "goal_en",
  "goal_ar",
  "solution_en",
  "solution_ar",
  "role_en",
  "role_ar",
  "result_summary_en",
  "result_summary_ar",
  "project_kind",
  "live_url",
  "github_url",
  "app_store_url",
  "play_store_url",
  "tech_stack",
  "tags_en",
  "tags_ar",
] as const satisfies readonly (keyof ProjectsUpdate)[];
const PROJECT_INLINE_COLUMN_SET = new Set<string>(PROJECT_INLINE_COLUMNS);
const PROJECT_INLINE_ARRAY_COLUMNS = new Set<ProjectInlineColumn>([
  "tech_stack",
  "tags_en",
  "tags_ar",
]);
type ProjectInlineColumn = (typeof PROJECT_INLINE_COLUMNS)[number];

const initialContentActionState: ContentActionState = {
  status: "idle",
  messageKey: null,
  fieldErrors: {},
};

export async function createProjectDraft(
  _prevState: ProjectDraftActionState,
  formData: FormData,
): Promise<ProjectDraftActionState> {
  const authorization = await contentAuthorization();
  if (!authorization.canManageContent) {
    return projectDraftError("content.errors.notAuthorized");
  }

  const fieldErrors: FieldErrors = {};
  const title = requiredText(formData, "title_en", fieldErrors);
  const slug = slugField(formData, fieldErrors);
  if (hasErrors(fieldErrors)) return projectDraftValidationError(fieldErrors);

  const supabase = await createClient();
  const { data: createdProject, error } = await supabase
    .from("projects")
    .insert({ slug, title_en: title })
    .select("id")
    .single();
  if (error) return projectDraftDatabaseError(error);

  return {
    status: "success",
    messageKey: null,
    fieldErrors: {},
    projectId: createdProject.id,
  };
}

export async function createProjectIntakeDraft(
  untrustedProject: unknown,
): Promise<ProjectDraftActionState> {
  const authorization = await contentAuthorization();
  if (!authorization.canManageContent) {
    return projectDraftError("content.errors.notAuthorized");
  }

  const intakeDraft = composeProjectIntakeDraft(untrustedProject);
  if (!intakeDraft.ok) {
    return projectDraftError("content.aiIntake.invalid");
  }

  const supabase = await createClient();
  const { data: createdProject, error } = await supabase
    .from("projects")
    .insert(intakeDraft.payload)
    .select("id")
    .single();
  if (error) return projectDraftDatabaseError(error);

  const relationError = await insertProjectIntakeServices(
    createdProject.id,
    intakeDraft.serviceIds,
    supabase,
  );
  if (relationError) {
    await supabase.from("projects").delete().eq("id", createdProject.id);
    return projectDraftDatabaseError(relationError);
  }

  return {
    status: "success",
    messageKey: null,
    fieldErrors: {},
    projectId: createdProject.id,
  };
}

export async function createCollectionDraft(
  _prevState: CollectionDraftActionState,
  formData: FormData,
): Promise<CollectionDraftActionState> {
  const authorization = await contentAuthorization();
  if (!authorization.canManageContent) {
    return collectionDraftError("content.errors.notAuthorized");
  }

  const fieldErrors: FieldErrors = {};
  const title = requiredText(formData, "title_en", fieldErrors);
  const slug = slugField(formData, fieldErrors);
  const summary = requiredText(formData, "summary_en", fieldErrors);
  if (hasErrors(fieldErrors)) {
    return collectionDraftValidationError(fieldErrors);
  }

  const supabase = await createClient();
  const { data: createdCollection, error } = await supabase
    .from("project_collections")
    .insert({ slug, summary_en: summary, title_en: title })
    .select("id")
    .single();
  if (error) return collectionDraftDatabaseError(error);

  return {
    status: "success",
    messageKey: null,
    fieldErrors: {},
    collectionId: createdCollection.id,
  };
}

export async function createContentEntity(
  entity: ContentEntity,
  locale: Locale,
  _prevState: ContentActionState,
  formData: FormData,
): Promise<ContentActionState> {
  const authorization = await contentAuthorization();
  if (!authorization.canManageContent) {
    return actionError("content.errors.notAuthorized");
  }

  const formErrors: FieldErrors = {};
  const supabase = await createClient();

  if (entity === "projects") {
    const payload = projectPayload(formData, formErrors);
    if (payload.state === "published") {
      formErrors.state = "projectCoverRequired";
    }
    if (hasErrors(formErrors)) return validationError(formErrors);
    const { data: createdProject, error } = await supabase
      .from("projects")
      .insert(payload)
      .select("id")
      .single();
    if (error) return databaseError(error);
    const linkError = await syncProjectServices(createdProject.id, formData);
    if (linkError) {
      await supabase.from("projects").delete().eq("id", createdProject.id);
      return databaseError(linkError);
    }
  } else if (entity === "collections") {
    const payload = collectionPayload(formData, formErrors);
    if (payload.state === "published" && !(await collectionHasPublishedProject(formData, supabase))) {
      formErrors.state = "collectionProjectsRequired";
    }
    if (hasErrors(formErrors)) return validationError(formErrors);
    const { data: createdCollection, error } = await supabase
      .from("project_collections")
      .insert(payload)
      .select("id")
      .single();
    if (error) return databaseError(error);
    const relationError = await syncCollectionProjects(createdCollection.id, formData);
    if (relationError) {
      await supabase.from("project_collections").delete().eq("id", createdCollection.id);
      return databaseError(relationError);
    }
  } else if (entity === "services") {
    const payload = servicePayload(formData, formErrors);
    if (hasErrors(formErrors)) return validationError(formErrors);
    const { error } = await supabase.from("services").insert(payload);
    if (error) return databaseError(error);
  } else if (entity === "packages") {
    const payload = packagePayload(formData, formErrors);
    if (hasErrors(formErrors)) return validationError(formErrors);
    const { data: createdPackage, error } = await supabase
      .from("service_packages")
      .insert(payload)
      .select("id")
      .single();
    if (error) return databaseError(error);
    const relationError = await syncPackageRelations(createdPackage.id, formData);
    if (relationError) {
      await supabase.from("service_packages").delete().eq("id", createdPackage.id);
      return databaseError(relationError);
    }
  } else if (entity === "blog") {
    const payload = blogPayload(formData, formErrors, authorization.profileId);
    if (hasErrors(formErrors)) return validationError(formErrors);
    const { error } = await supabase.from("blog_posts").insert(payload);
    if (error) return databaseError(error);
  } else {
    const payload = testimonialPayload(formData, formErrors);
    if (hasErrors(formErrors)) return validationError(formErrors);
    const { error } = await supabase.from("testimonials").insert(payload);
    if (error) return databaseError(error);
  }

  revalidateContentEntityPaths(entity);
  redirect({ href: listHref(entity), locale });
  return initialContentActionState;
}

export async function updateContentEntity(
  entity: ContentEntity,
  id: string,
  locale: Locale,
  _prevState: ContentActionState,
  formData: FormData,
): Promise<ContentActionState> {
  const authorization = await contentAuthorization();
  if (!authorization.canManageContent) {
    return actionError("content.errors.notAuthorized");
  }

  const formErrors: FieldErrors = {};
  const supabase = await createClient();
  const updatedAt = new Date().toISOString();

  if (entity === "projects") {
    const currentPublishedAt = await projectPublishedAt(id);
    const payload = {
      ...projectPayload(formData, formErrors, currentPublishedAt),
      updated_at: updatedAt,
    } satisfies ProjectsUpdate;
    if (
      payload.state === "published" &&
      !(await projectHasPublishableCover(id, supabase))
    ) {
      formErrors.state = "projectCoverRequired";
    }
    if (hasErrors(formErrors)) return validationError(formErrors);
    const { error } = await supabase.from("projects").update(payload).eq("id", id);
    if (error) return databaseError(error);
    const linkError = await syncProjectServices(id, formData);
    if (linkError) return databaseError(linkError);
  } else if (entity === "collections") {
    const currentPublishedAt = await collectionPublishedAt(id);
    const payload = {
      ...collectionPayload(formData, formErrors, currentPublishedAt),
      updated_at: updatedAt,
    } satisfies CollectionsUpdate;
    if (payload.state === "published" && !(await collectionHasPublishedProject(formData, supabase))) {
      formErrors.state = "collectionProjectsRequired";
    }
    if (hasErrors(formErrors)) return validationError(formErrors);
    const { error } = await supabase.from("project_collections").update(payload).eq("id", id);
    if (error) return databaseError(error);
    const relationError = await syncCollectionProjects(id, formData);
    if (relationError) return databaseError(relationError);
  } else if (entity === "services") {
    const payload = {
      ...servicePayload(formData, formErrors),
      updated_at: updatedAt,
    } satisfies ServicesUpdate;
    if (hasErrors(formErrors)) return validationError(formErrors);
    const { error } = await supabase.from("services").update(payload).eq("id", id);
    if (error) return databaseError(error);
  } else if (entity === "packages") {
    const payload = {
      ...packagePayload(formData, formErrors),
      updated_at: updatedAt,
    } satisfies PackagesUpdate;
    if (hasErrors(formErrors)) return validationError(formErrors);
    const { error } = await supabase
      .from("service_packages")
      .update(payload)
      .eq("id", id);
    if (error) return databaseError(error);
    const relationError = await syncPackageRelations(id, formData);
    if (relationError) return databaseError(relationError);
  } else if (entity === "blog") {
    const currentPublishedAt = await blogPublishedAt(id);
    const payload = {
      ...blogPayload(formData, formErrors, authorization.profileId, currentPublishedAt),
      updated_at: updatedAt,
    } satisfies BlogUpdate;
    if (hasErrors(formErrors)) return validationError(formErrors);
    const { error } = await supabase.from("blog_posts").update(payload).eq("id", id);
    if (error) return databaseError(error);
  } else {
    const payload = {
      ...testimonialPayload(formData, formErrors),
      updated_at: updatedAt,
    } satisfies TestimonialsUpdate;
    if (hasErrors(formErrors)) return validationError(formErrors);
    const { error } = await supabase
      .from("testimonials")
      .update(payload)
      .eq("id", id);
    if (error) return databaseError(error);
  }

  revalidateContentEntityPaths(entity);
  redirect({ href: listHref(entity), locale });
  return initialContentActionState;
}

export async function updateProjectInline(
  projectId: string,
  partial: Record<string, string>,
  slug: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const { capabilities } = await getCurrentProfileWithCapabilities();
  if (!capabilities.canManageContent) {
    return { ok: false, error: "Admin.inlineEdit.error" };
  }

  const payloadResult = projectInlinePayload(partial);
  if (!payloadResult.ok) return { ok: false, error: "Admin.inlineEdit.error" };

  if (Object.keys(payloadResult.payload).length === 0) {
    return { ok: true };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("projects")
    .update(payloadResult.payload)
    .eq("id", projectId);
  if (error) {
    console.error("[updateProjectInline] DB error:", error.code, error.message);
    return { ok: false, error: "Admin.inlineEdit.error" };
  }

  revalidateProjectInlinePaths(slug);

  return { ok: true };
}

export async function updateProjectWizardDraft(
  projectId: string,
  partial: ProjectWizardPatch,
): Promise<
  | { ok: true; heldBack: ProjectWizardColumn[] }
  | { ok: false; error: string }
> {
  const { capabilities } = await getCurrentProfileWithCapabilities();
  if (!capabilities.canManageContent || !projectId) {
    return { ok: false, error: WIZARD_SAVE_ERROR };
  }

  const payloadResult = composeProjectWizardPatch(partial);
  if (!payloadResult.ok) {
    return { ok: false, error: WIZARD_SAVE_ERROR };
  }

  if (Object.keys(payloadResult.payload).length === 0) {
    return { ok: true, heldBack: payloadResult.heldBack };
  }

  const supabase = await createClient();
  const { data: updatedProject, error } = await supabase
    .from("projects")
    .update(payloadResult.payload)
    .eq("id", projectId)
    .eq("state", "draft")
    .select("id")
    .maybeSingle();
  if (error || !updatedProject) {
    if (error) {
      console.error(
        "[updateProjectWizardDraft] DB error:",
        error.code,
        error.message,
      );
    }
    return { ok: false, error: WIZARD_SAVE_ERROR };
  }

  return { ok: true, heldBack: payloadResult.heldBack };
}

export async function updateCollectionWizardDraft(
  collectionId: string,
  partial: CollectionWizardPatch,
): Promise<
  | { ok: true; heldBack: CollectionWizardColumn[] }
  | { ok: false; error: string }
> {
  const { capabilities } = await getCurrentProfileWithCapabilities();
  if (!capabilities.canManageContent || !collectionId) {
    return { ok: false, error: WIZARD_SAVE_ERROR };
  }

  const payloadResult = composeCollectionWizardPatch(partial);
  if (!payloadResult.ok) {
    return { ok: false, error: WIZARD_SAVE_ERROR };
  }
  if (Object.keys(payloadResult.payload).length === 0) {
    return { ok: true, heldBack: payloadResult.heldBack };
  }

  const supabase = await createClient();
  const { data: updatedCollection, error } = await supabase
    .from("project_collections")
    .update(payloadResult.payload)
    .eq("id", collectionId)
    .eq("state", "draft")
    .select("id")
    .maybeSingle();
  if (error || !updatedCollection) {
    if (error) {
      console.error(
        "[updateCollectionWizardDraft] DB error:",
        error.code,
        error.message,
      );
    }
    return { ok: false, error: WIZARD_SAVE_ERROR };
  }

  return { ok: true, heldBack: payloadResult.heldBack };
}

export async function updateCollectionWizardProjects(
  collectionId: string,
  orderedProjectIds: unknown,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const { capabilities } = await getCurrentProfileWithCapabilities();
  if (
    !capabilities.canManageContent ||
    !collectionId ||
    !areValidOrderedProjectIds(orderedProjectIds)
  ) {
    return { ok: false, error: WIZARD_SAVE_ERROR };
  }

  const supabase = await createClient();
  const { data: collection, error: collectionError } = await supabase
    .from("project_collections")
    .select("id")
    .eq("id", collectionId)
    .eq("state", "draft")
    .maybeSingle();
  if (collectionError || !collection) {
    logCollectionWizardProjectError(collectionError);
    return { ok: false, error: WIZARD_SAVE_ERROR };
  }

  if (!(await projectIdsExist(orderedProjectIds, supabase))) {
    return { ok: false, error: WIZARD_SAVE_ERROR };
  }

  const relationError = await replaceCollectionWizardProjects(
    collectionId,
    orderedProjectIds,
    supabase,
  );
  if (relationError) {
    logCollectionWizardProjectError(relationError);
    return { ok: false, error: WIZARD_SAVE_ERROR };
  }
  return { ok: true };
}

export async function publishProjectFromWizard(
  projectId: string,
  locale: Locale,
): Promise<void> {
  const authorization = await contentAuthorization();
  if (!authorization.canManageContent) {
    redirect({ href: "/admin", locale });
  }

  const supabase = await createClient();
  const snapshot = await projectPublishingSnapshot(projectId, supabase);
  const project = snapshot.project;
  if (!project) {
    redirect({ href: "/admin/content/projects", locale });
    return;
  }
  if (project.state === "published") {
    redirect({
      href: `/admin/content/projects/${projectId}/wizard/published`,
      locale,
    });
    return;
  }
  if (project.state !== "draft") {
    redirect({ href: "/admin/content/projects", locale });
    return;
  }

  const publishability = evaluatePublishability({
    entity: "projects",
    fields: project,
    media: snapshot.media,
  });
  const firstGate = publishability.gates[0];
  if (firstGate) {
    redirect({
      href: projectPublishIssueHref(projectId, firstGate),
      locale,
    });
  }

  if (!(await setProjectPublished(projectId, supabase))) {
    redirect({
      href: `/admin/content/projects/${projectId}/wizard/review`,
      locale,
    });
  }

  revalidateContentEntityPaths("projects");
  redirect({
    href: `/admin/content/projects/${projectId}/wizard/published`,
    locale,
  });
}

export async function publishCollectionFromWizard(
  collectionId: string,
  locale: Locale,
): Promise<void> {
  const authorization = await contentAuthorization();
  if (!authorization.canManageContent) {
    redirect({ href: "/admin", locale });
  }

  const supabase = await createClient();
  const snapshot = await collectionPublishingSnapshot(collectionId, supabase);
  const collection = snapshot.collection;
  if (!collection) {
    redirect({ href: "/admin/content/collections", locale });
    return;
  }
  if (collection.state === "published") {
    redirect({
      href: `/admin/content/collections/${collectionId}/wizard/published`,
      locale,
    });
    return;
  }
  if (collection.state !== "draft") {
    redirect({ href: "/admin/content/collections", locale });
    return;
  }

  const publishability = evaluatePublishability({
    entity: "collections",
    fields: collection,
    linkedProjects: snapshot.linkedProjects,
  });
  const firstGate = publishability.gates[0];
  if (firstGate) {
    redirect({
      href: collectionPublishIssueHref(collectionId, firstGate),
      locale,
    });
  }

  if (!(await setCollectionPublished(collectionId, supabase))) {
    redirect({
      href: `/admin/content/collections/${collectionId}/wizard/review`,
      locale,
    });
  }

  revalidateContentEntityPaths("collections");
  redirect({
    href: `/admin/content/collections/${collectionId}/wizard/published`,
    locale,
  });
}

async function projectPublishingSnapshot(
  projectId: string,
  supabase: SupabaseServerClient,
) {
  const [projectResult, mediaResult] = await Promise.all([
    supabase.from("projects").select("*").eq("id", projectId).maybeSingle(),
    supabase
      .from("project_media")
      .select("type,is_cover,width,height,alt_en")
      .eq("project_id", projectId),
  ]);
  if (projectResult.error) throw projectResult.error;
  if (mediaResult.error) throw mediaResult.error;
  return { project: projectResult.data, media: mediaResult.data ?? [] };
}

async function setProjectPublished(
  projectId: string,
  supabase: SupabaseServerClient,
) {
  const publishedAt = new Date().toISOString();
  const { data: publishedProject, error } = await supabase
    .from("projects")
    .update({ state: "published", published_at: publishedAt })
    .eq("id", projectId)
    .eq("state", "draft")
    .select("id")
    .maybeSingle();
  if (error) throw error;
  return Boolean(publishedProject);
}

async function collectionPublishingSnapshot(
  collectionId: string,
  supabase: SupabaseServerClient,
) {
  const [collectionResult, relationResult] = await Promise.all([
    supabase
      .from("project_collections")
      .select("*")
      .eq("id", collectionId)
      .maybeSingle(),
    supabase
      .from("project_collection_items")
      .select("project_id")
      .eq("collection_id", collectionId),
  ]);
  if (collectionResult.error) throw collectionResult.error;
  if (relationResult.error) throw relationResult.error;

  const projectIds = (relationResult.data ?? []).map((row) => row.project_id);
  if (projectIds.length === 0) {
    return { collection: collectionResult.data, linkedProjects: [] };
  }

  const { data: linkedProjects, error } = await supabase
    .from("projects")
    .select("id,state")
    .in("id", projectIds);
  if (error) throw error;
  return { collection: collectionResult.data, linkedProjects: linkedProjects ?? [] };
}

async function setCollectionPublished(
  collectionId: string,
  supabase: SupabaseServerClient,
) {
  const publishedAt = new Date().toISOString();
  const { data: publishedCollection, error } = await supabase
    .from("project_collections")
    .update({ state: "published", published_at: publishedAt })
    .eq("id", collectionId)
    .eq("state", "draft")
    .select("id")
    .maybeSingle();
  if (error) throw error;
  return Boolean(publishedCollection);
}

export async function updateServiceInline(
  serviceId: string,
  partial: Record<string, string>,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const { capabilities } = await getCurrentProfileWithCapabilities();
  if (!capabilities.canManageContent) {
    return { ok: false, error: "Admin.inlineEdit.error" };
  }

  const payload = serviceInlinePayload(partial);
  if (!payload) return { ok: false, error: "Admin.inlineEdit.error" };

  const supabase = await createClient();
  const { error } = await supabase
    .from("services")
    .update({ ...payload, updated_at: new Date().toISOString() })
    .eq("id", serviceId);
  if (error) {
    console.error("[updateServiceInline] DB error:", error.code, error.message);
    return { ok: false, error: "Admin.inlineEdit.error" };
  }

  revalidateTag(PUBLIC_CONTENT_CACHE_TAGS.services, { expire: 0 });
  for (const locale of routing.locales) {
    revalidatePath(`/${locale}`);
    revalidatePath(`/${locale}/services`);
  }
  return { ok: true };
}

export async function updateTestimonialInline(
  testimonialId: string,
  partial: Record<string, string>,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const { capabilities } = await getCurrentProfileWithCapabilities();
  if (!capabilities.canManageContent) {
    return { ok: false, error: "Admin.inlineEdit.error" };
  }

  const payload = testimonialInlinePayload(partial);
  if (!payload) return { ok: false, error: "Admin.inlineEdit.error" };

  const supabase = await createClient();
  const { error } = await supabase
    .from("testimonials")
    .update({ ...payload, updated_at: new Date().toISOString() })
    .eq("id", testimonialId);
  if (error) {
    console.error("[updateTestimonialInline] DB error:", error.code, error.message);
    return { ok: false, error: "Admin.inlineEdit.error" };
  }

  revalidateTag(PUBLIC_CONTENT_CACHE_TAGS.testimonials, { expire: 0 });
  for (const locale of routing.locales) {
    revalidatePath(`/${locale}`);
    revalidatePath(`/${locale}/testimonials`);
  }
  return { ok: true };
}

export async function archiveContentEntity(
  entity: ContentEntity,
  id: string,
  locale: Locale,
): Promise<ContentActionState> {
  const authorization = await contentAuthorization();
  if (!authorization.canManageContent) {
    return actionError("content.errors.notAuthorized");
  }

  const error = await setEntityState(entity, id, "archived");
  if (error) return databaseError(error);
  revalidateContentEntityPaths(entity);
  redirect({ href: listHref(entity), locale });
  return initialContentActionState;
}

/**
 * Bring an archived record back into the editable pool as a draft.
 *
 * Restoring to `draft` (never straight to `published`) keeps re-publishing an
 * explicit, reviewed decision instead of silently putting old content live.
 */
export async function restoreContentEntity(
  entity: ContentEntity,
  id: string,
  locale: Locale,
): Promise<ContentActionState> {
  const authorization = await contentAuthorization();
  if (!authorization.canManageContent) {
    return actionError("content.errors.notAuthorized");
  }

  const error = await setEntityState(entity, id, "draft");
  if (error) return databaseError(error);
  revalidateContentEntityPaths(entity);
  redirect({ href: listHref(entity), locale });
  return initialContentActionState;
}

export async function deleteContentEntity(
  entity: ContentEntity,
  id: string,
  locale: Locale,
  formData: FormData,
): Promise<ContentActionState> {
  const authorization = await contentAuthorization();
  if (!authorization.isAdmin) {
    return actionError("content.errors.notAuthorized");
  }
  if (textField(formData, "confirmDelete") !== "DELETE") {
    return actionError("content.errors.confirmDelete");
  }

  const supabase = await createClient();
  let deleteError: { code?: string } | null = null;
  if (entity === "projects") {
    deleteError = await deleteProjectAndMedia(id, supabase);
  } else if (entity === "collections") {
    const { error } = await supabase.from("project_collections").delete().eq("id", id);
    deleteError = error;
  } else if (entity === "services") {
    const { error } = await supabase.from("services").delete().eq("id", id);
    deleteError = error;
  } else if (entity === "packages") {
    const { error } = await supabase.from("service_packages").delete().eq("id", id);
    deleteError = error;
  } else if (entity === "blog") {
    const { error } = await supabase.from("blog_posts").delete().eq("id", id);
    deleteError = error;
  } else {
    const { error } = await supabase.from("testimonials").delete().eq("id", id);
    deleteError = error;
  }

  if (deleteError) return databaseError(deleteError);
  revalidateContentEntityPaths(entity);
  redirect({ href: listHref(entity), locale });
  return initialContentActionState;
}

function projectPayload(
  formData: FormData,
  fieldErrors: FieldErrors,
  currentPublishedAt?: string | null,
): ProjectsInsert {
  const state = publishStateField(formData, fieldErrors);
  const publishedAt = publishedAtValue(formData, state, fieldErrors, currentPublishedAt);

  return {
    title_en: requiredText(formData, "title_en", fieldErrors),
    title_ar: nullableText(formData, "title_ar"),
    subtitle_en: nullableText(formData, "subtitle_en"),
    subtitle_ar: nullableText(formData, "subtitle_ar"),
    type_en: nullableText(formData, "type_en"),
    type_ar: nullableText(formData, "type_ar"),
    industry_en: nullableText(formData, "industry_en"),
    industry_ar: nullableText(formData, "industry_ar"),
    role_en: nullableText(formData, "role_en"),
    role_ar: nullableText(formData, "role_ar"),
    duration_en: nullableText(formData, "duration_en"),
    duration_ar: nullableText(formData, "duration_ar"),
    goal_en: nullableText(formData, "goal_en"),
    goal_ar: nullableText(formData, "goal_ar"),
    problem_en: nullableText(formData, "problem_en"),
    problem_ar: nullableText(formData, "problem_ar"),
    solution_en: nullableText(formData, "solution_en"),
    solution_ar: nullableText(formData, "solution_ar"),
    result_summary_en: nullableText(formData, "result_summary_en"),
    result_summary_ar: nullableText(formData, "result_summary_ar"),
    client_name: nullableText(formData, "client_name"),
    project_kind: nullableText(formData, "project_kind"),
    year: nullableInteger(formData, "year", fieldErrors),
    slug: slugField(formData, fieldErrors),
    state,
    sort_order: integerWithDefault(formData, "sort_order", fieldErrors),
    published_at: publishedAt,
    featured: checkboxField(formData, "featured"),
    live_url: nullableText(formData, "live_url"),
    github_url: nullableText(formData, "github_url"),
    app_store_url: nullableText(formData, "app_store_url"),
    play_store_url: nullableText(formData, "play_store_url"),
    tech_stack: tagsField(formData, "tech_stack"),
    og_image_url: nullableText(formData, "og_image_url"),
    result_metrics: jsonField(formData, "result_metrics", fieldErrors, {}),
    tags_en: tagsField(formData, "tags_en"),
    tags_ar: tagsField(formData, "tags_ar"),
    seo_title_en: nullableText(formData, "seo_title_en"),
    seo_title_ar: nullableText(formData, "seo_title_ar"),
    seo_description_en: nullableText(formData, "seo_description_en"),
    seo_description_ar: nullableText(formData, "seo_description_ar"),
    theme_primary: nullableText(formData, "theme_primary"),
    theme_secondary: nullableText(formData, "theme_secondary"),
    theme_background: nullableText(formData, "theme_background"),
    theme_text: nullableText(formData, "theme_text"),
    theme_button: nullableText(formData, "theme_button"),
    theme_button_text: nullableText(formData, "theme_button_text"),
    theme_nav_mode: nullableText(formData, "theme_nav_mode"),
  };
}

function collectionPayload(
  formData: FormData,
  fieldErrors: FieldErrors,
  currentPublishedAt?: string | null,
): CollectionsInsert {
  const state = publishStateField(formData, fieldErrors);
  const coverFields = collectionCoverFields(formData, fieldErrors);
  return {
    title_en: requiredText(formData, "title_en", fieldErrors),
    title_ar: nullableText(formData, "title_ar"),
    eyebrow_en: nullableText(formData, "eyebrow_en"),
    eyebrow_ar: nullableText(formData, "eyebrow_ar"),
    summary_en: requiredText(formData, "summary_en", fieldErrors),
    summary_ar: nullableText(formData, "summary_ar"),
    challenge_en: nullableText(formData, "challenge_en"),
    challenge_ar: nullableText(formData, "challenge_ar"),
    approach_en: nullableText(formData, "approach_en"),
    approach_ar: nullableText(formData, "approach_ar"),
    outcome_en: nullableText(formData, "outcome_en"),
    outcome_ar: nullableText(formData, "outcome_ar"),
    client_name: nullableText(formData, "client_name"),
    ...coverFields,
    year: nullableInteger(formData, "year", fieldErrors),
    slug: slugField(formData, fieldErrors),
    state,
    sort_order: integerWithDefault(formData, "sort_order", fieldErrors),
    featured: checkboxField(formData, "featured"),
    published_at: publishedAtValue(formData, state, fieldErrors, currentPublishedAt),
    seo_title_en: nullableText(formData, "seo_title_en"),
    seo_title_ar: nullableText(formData, "seo_title_ar"),
    seo_description_en: nullableText(formData, "seo_description_en"),
    seo_description_ar: nullableText(formData, "seo_description_ar"),
  };
}

function collectionCoverFields(
  formData: FormData,
  fieldErrors: FieldErrors,
): Pick<
  CollectionsInsert,
  "cover_url" | "cover_alt_en" | "cover_alt_ar"
> {
  if (!formData.has("cover_url")) return {};
  const coverUrl = nullableText(formData, "cover_url");
  if (coverUrl && !coverUrl.startsWith("https://")) {
    fieldErrors.cover_url = "coverUrl";
  }
  return {
    cover_url: coverUrl,
    cover_alt_en: nullableText(formData, "cover_alt_en"),
    cover_alt_ar: nullableText(formData, "cover_alt_ar"),
  };
}

function servicePayload(
  formData: FormData,
  fieldErrors: FieldErrors,
): ServicesInsert {
  return {
    title_en: requiredText(formData, "title_en", fieldErrors),
    title_ar: nullableText(formData, "title_ar"),
    summary_en: requiredText(formData, "summary_en", fieldErrors),
    summary_ar: nullableText(formData, "summary_ar"),
    body_en: nullableText(formData, "body_en"),
    body_ar: nullableText(formData, "body_ar"),
    steps_en: nullableJsonField(formData, "steps_en", fieldErrors),
    steps_ar: nullableJsonField(formData, "steps_ar", fieldErrors),
    slug: slugField(formData, fieldErrors),
    state: publishStateField(formData, fieldErrors),
    category: serviceCategoryField(formData, fieldErrors),
    sort_order: integerWithDefault(formData, "sort_order", fieldErrors),
    is_featured: checkboxField(formData, "is_featured"),
    icon_key: nullableText(formData, "icon_key"),
    parent_id: nullableText(formData, "parent_id"),
    seo_title_en: nullableText(formData, "seo_title_en"),
    seo_title_ar: nullableText(formData, "seo_title_ar"),
    seo_description_en: nullableText(formData, "seo_description_en"),
    seo_description_ar: nullableText(formData, "seo_description_ar"),
  };
}

function packagePayload(
  formData: FormData,
  fieldErrors: FieldErrors,
): PackagesInsert {
  return {
    name_en: requiredText(formData, "name_en", fieldErrors),
    name_ar: nullableText(formData, "name_ar"),
    description_en: requiredText(formData, "description_en", fieldErrors),
    description_ar: nullableText(formData, "description_ar"),
    price_label_en: requiredText(formData, "price_label_en", fieldErrors),
    price_label_ar: nullableText(formData, "price_label_ar"),
    period_en: nullableText(formData, "period_en"),
    period_ar: nullableText(formData, "period_ar"),
    features_en: requiredLines(formData, "features_en", fieldErrors),
    features_ar: linesField(formData, "features_ar"),
    badge_en: nullableText(formData, "badge_en"),
    badge_ar: nullableText(formData, "badge_ar"),
    slug: slugField(formData, fieldErrors),
    cta_url: ctaUrlField(formData, fieldErrors),
    featured: checkboxField(formData, "featured"),
    sort_order: integerWithDefault(formData, "sort_order", fieldErrors),
    delivery_days: deliveryDaysField(formData, fieldErrors),
    revisions: revisionsField(formData, fieldErrors),
    state: publishStateField(formData, fieldErrors),
  };
}

function blogPayload(
  formData: FormData,
  fieldErrors: FieldErrors,
  authorId: string | null,
  currentPublishedAt?: string | null,
): BlogInsert {
  const state = publishStateField(formData, fieldErrors);
  const publishedAt = publishedAtValue(formData, state, fieldErrors, currentPublishedAt);

  return {
    title_en: requiredText(formData, "title_en", fieldErrors),
    title_ar: nullableText(formData, "title_ar"),
    excerpt_en: requiredText(formData, "excerpt_en", fieldErrors),
    excerpt_ar: nullableText(formData, "excerpt_ar"),
    body_en: requiredText(formData, "body_en", fieldErrors),
    body_ar: nullableText(formData, "body_ar"),
    category_en: nullableText(formData, "category_en"),
    category_ar: nullableText(formData, "category_ar"),
    cover_alt_en: nullableText(formData, "cover_alt_en"),
    cover_alt_ar: nullableText(formData, "cover_alt_ar"),
    slug: slugField(formData, fieldErrors),
    state,
    published_at: publishedAt,
    featured: checkboxField(formData, "featured"),
    read_time_minutes: nullableInteger(formData, "read_time_minutes", fieldErrors),
    cover_url: nullableText(formData, "cover_url"),
    seo_title_en: nullableText(formData, "seo_title_en"),
    seo_title_ar: nullableText(formData, "seo_title_ar"),
    seo_description_en: nullableText(formData, "seo_description_en"),
    seo_description_ar: nullableText(formData, "seo_description_ar"),
    author_id: authorId,
  };
}

function testimonialPayload(
  formData: FormData,
  fieldErrors: FieldErrors,
): TestimonialsInsert {
  return {
    client_name: requiredText(formData, "client_name", fieldErrors),
    client_title_en: nullableText(formData, "client_title_en"),
    client_title_ar: nullableText(formData, "client_title_ar"),
    company_name: nullableText(formData, "company_name"),
    quote_en: requiredText(formData, "quote_en", fieldErrors),
    quote_ar: nullableText(formData, "quote_ar"),
    state: publishStateField(formData, fieldErrors),
    sort_order: integerWithDefault(formData, "sort_order", fieldErrors),
    featured: checkboxField(formData, "featured"),
    rating: ratingField(formData, fieldErrors),
    avatar_url: nullableText(formData, "avatar_url"),
    logo_url: nullableText(formData, "logo_url"),
    project_id: nullableText(formData, "project_id"),
  };
}

async function contentAuthorization() {
  const { profile, capabilities } = await getCurrentProfileWithCapabilities();
  return {
    profileId: profile?.id ?? null,
    canManageContent: capabilities.canManageContent,
    isAdmin: capabilities.isAdmin,
  };
}

function isProjectInlineColumn(column: string): column is ProjectInlineColumn {
  return PROJECT_INLINE_COLUMN_SET.has(column);
}

function projectInlinePayload(
  partial: Record<string, string>,
): ProjectInlinePayloadResult {
  const payload = {} as ProjectsUpdate;

  for (const [column, rawValue] of Object.entries(partial)) {
    if (!isProjectInlineColumn(column)) {
      return { ok: false };
    }

    const coercedValue = coerceProjectInlineValue(column, rawValue);
    if (coercedValue === undefined) continue;

    (payload as Record<ProjectInlineColumn, ProjectInlineValue>)[column] =
      coercedValue;
  }

  return { ok: true, payload };
}

const SERVICE_INLINE_TEXT_COLUMNS = new Set([
  "title_en",
  "title_ar",
  "summary_en",
  "summary_ar",
  "body_en",
  "body_ar",
]);
const SERVICE_INLINE_JSON_COLUMNS = new Set(["steps_en", "steps_ar"]);

function serviceInlinePayload(partial: Record<string, string>): ServicesUpdate | null {
  const payload: ServicesUpdate = {};
  for (const [column, rawValue] of Object.entries(partial)) {
    if (!SERVICE_INLINE_TEXT_COLUMNS.has(column) && !SERVICE_INLINE_JSON_COLUMNS.has(column)) {
      return null;
    }
    if (rawValue.length > 12_000) return null;
    const value = rawValue.trim();
    if ((column === "title_en" || column === "summary_en") && !value) return null;

    if (SERVICE_INLINE_JSON_COLUMNS.has(column)) {
      try {
        (payload as Record<string, Json | null>)[column] = value
          ? (JSON.parse(value) as Json)
          : null;
      } catch {
        return null;
      }
    } else {
      (payload as Record<string, string | null>)[column] = value || null;
    }
  }
  return Object.keys(payload).length ? payload : null;
}

const TESTIMONIAL_INLINE_TEXT_COLUMNS = new Set([
  "quote_en",
  "quote_ar",
  "client_title_en",
  "client_title_ar",
  "client_name",
  "company_name",
  "avatar_url",
]);

function testimonialInlinePayload(
  partial: Record<string, string>,
): TestimonialsUpdate | null {
  const payload: TestimonialsUpdate = {};
  for (const [column, rawValue] of Object.entries(partial)) {
    if (column === "rating") {
      const value = rawValue.trim();
      if (!value) {
        payload.rating = null;
        continue;
      }
      const rating = Number(value);
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) return null;
      payload.rating = rating;
      continue;
    }
    if (!TESTIMONIAL_INLINE_TEXT_COLUMNS.has(column) || rawValue.length > 4000) {
      return null;
    }
    const value = rawValue.trim();
    if ((column === "quote_en" || column === "client_name") && !value) return null;
    if (column === "avatar_url" && value && !value.startsWith("https://")) return null;
    (payload as Record<string, string | null>)[column] = value || null;
  }
  return Object.keys(payload).length ? payload : null;
}

function coerceProjectInlineValue(
  column: ProjectInlineColumn,
  rawValue: string,
): ProjectInlineValue | undefined {
  if (PROJECT_INLINE_ARRAY_COLUMNS.has(column)) {
    return splitInlineList(rawValue);
  }

  const trimmedValue = rawValue.trim();
  if (column === "year") {
    if (!trimmedValue) return null;
    const parsedYear = Number.parseInt(trimmedValue, 10);
    return Number.isFinite(parsedYear) ? parsedYear : undefined;
  }

  return trimmedValue || null;
}

function splitInlineList(rawValue: string) {
  return rawValue
    .split(/[\n,]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function revalidateProjectInlinePaths(slug: string) {
  revalidateTag(PUBLIC_CONTENT_CACHE_TAGS.projects, { expire: 0 });
  for (const locale of routing.locales) {
    revalidatePath(`/${locale}/work/${slug}`);
    revalidatePath(`/${locale}/portfolio`);
  }
}

async function projectPublishedAt(id: string) {
  const supabase = await createClient();
  const { data: row, error } = await supabase
    .from("projects")
    .select("published_at")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return row?.published_at ?? null;
}

async function blogPublishedAt(id: string) {
  const supabase = await createClient();
  const { data: row, error } = await supabase
    .from("blog_posts")
    .select("published_at")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return row?.published_at ?? null;
}

async function collectionPublishedAt(id: string) {
  const supabase = await createClient();
  const { data: row, error } = await supabase
    .from("project_collections")
    .select("published_at")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return row?.published_at ?? null;
}

async function collectionHasPublishedProject(
  formData: FormData,
  supabase: SupabaseServerClient,
) {
  const projectIds = selectedIds(formData, "collectionProjectIds");
  if (projectIds.length === 0) return false;
  const { count, error } = await supabase
    .from("projects")
    .select("id", { count: "exact", head: true })
    .in("id", projectIds)
    .eq("state", "published");
  if (error) throw error;
  return (count ?? 0) > 0;
}

function areValidOrderedProjectIds(
  orderedProjectIds: unknown,
): orderedProjectIds is string[] {
  if (!Array.isArray(orderedProjectIds)) return false;
  if (
    !orderedProjectIds.every(
      (projectId) =>
        typeof projectId === "string" &&
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
          projectId,
        ),
    )
  ) {
    return false;
  }
  return new Set(orderedProjectIds).size === orderedProjectIds.length;
}

async function projectIdsExist(
  projectIds: string[],
  supabase: SupabaseServerClient,
) {
  if (projectIds.length === 0) return true;
  const { data: projects, error } = await supabase
    .from("projects")
    .select("id")
    .in("id", projectIds);
  if (error) {
    logCollectionWizardProjectError(error);
    return false;
  }
  return projects.length === projectIds.length;
}

async function replaceCollectionWizardProjects(
  collectionId: string,
  orderedProjectIds: string[],
  supabase: SupabaseServerClient,
) {
  const { data: existingRows, error: readError } = await supabase
    .from("project_collection_items")
    .select("project_id")
    .eq("collection_id", collectionId);
  if (readError) return readError;

  if (orderedProjectIds.length > 0) {
    const rows = orderedProjectIds.map((projectId, sortOrder) => ({
      collection_id: collectionId,
      project_id: projectId,
      sort_order: sortOrder,
    }));
    const { error: upsertError } = await supabase
      .from("project_collection_items")
      .upsert(rows, { onConflict: "collection_id,project_id" });
    if (upsertError) return upsertError;
  }

  const chosenIds = new Set(orderedProjectIds);
  const removedIds = (existingRows ?? [])
    .map((row) => row.project_id)
    .filter((projectId) => !chosenIds.has(projectId));
  if (removedIds.length === 0) return null;

  const { error: deleteError } = await supabase
    .from("project_collection_items")
    .delete()
    .eq("collection_id", collectionId)
    .in("project_id", removedIds);
  return deleteError;
}

function logCollectionWizardProjectError(
  error: { code?: string; message?: string } | null,
) {
  if (!error) return;
  console.error(
    "[updateCollectionWizardProjects] DB error:",
    error.code,
    error.message,
  );
}

async function projectHasPublishableCover(
  projectId: string,
  supabase: SupabaseServerClient,
) {
  const { data: cover, error } = await supabase
    .from("project_media")
    .select("id")
    .eq("project_id", projectId)
    .eq("type", "image")
    .eq("is_cover", true)
    .eq("width", PROJECT_MEDIA_PRESETS.cover.width)
    .eq("height", PROJECT_MEDIA_PRESETS.cover.height)
    .not("alt_en", "is", null)
    .maybeSingle();
  if (error) throw error;
  return Boolean(cover);
}

async function deleteProjectAndMedia(
  projectId: string,
  supabase: SupabaseServerClient,
) {
  const { data: mediaRows, error: mediaReadError } = await supabase
    .from("project_media")
    .select("storage_path")
    .eq("project_id", projectId);
  if (mediaReadError) return mediaReadError;

  const { error: projectDeleteError } = await supabase
    .from("projects")
    .delete()
    .eq("id", projectId);
  if (projectDeleteError) return projectDeleteError;

  const storagePaths = (mediaRows ?? []).map((mediaRow) => mediaRow.storage_path);
  await removeProjectMediaFromStorage(storagePaths, supabase);
  return null;
}

async function removeProjectMediaFromStorage(
  storagePaths: string[],
  supabase: SupabaseServerClient,
) {
  if (storagePaths.length === 0) return;
  const { error } = await supabase.storage
    .from(PROJECT_MEDIA_BUCKET)
    .remove(storagePaths);
  if (error) {
    console.error("[deleteProjectAndMedia] Storage cleanup failed:", error.message);
  }
}

async function syncProjectServices(projectId: string, formData: FormData) {
  const supabase = await createClient();
  const selectedServiceIds = formData
    .getAll("serviceIds")
    .filter((serviceId): serviceId is string => typeof serviceId === "string");
  const selectedServices = selectedServiceIds.map((serviceId) => ({
    project_id: projectId,
    service_id: serviceId,
    sort_order: integerInput(formData, `serviceSort_${serviceId}`) ?? 0,
  }));

  const { data: existingRows, error: readError } = await supabase
    .from("project_services")
    .select("service_id")
    .eq("project_id", projectId);
  if (readError) return readError;

  const existingIds = new Set((existingRows ?? []).map((row) => row.service_id));
  const selectedIds = new Set(selectedServiceIds);
  const idsToDelete = [...existingIds].filter((serviceId) => !selectedIds.has(serviceId));
  const rowsToInsert = selectedServices.filter(
    (service) => !existingIds.has(service.service_id),
  );

  if (idsToDelete.length > 0) {
    const { error } = await supabase
      .from("project_services")
      .delete()
      .eq("project_id", projectId)
      .in("service_id", idsToDelete);
    if (error) return error;
  }

  if (rowsToInsert.length > 0) {
    const { error } = await supabase.from("project_services").insert(rowsToInsert);
    if (error) return error;
  }

  const updateResponses = await Promise.all(
    selectedServices
      .filter((service) => existingIds.has(service.service_id))
      .map((service) =>
        supabase
          .from("project_services")
          .update({ sort_order: service.sort_order })
          .eq("project_id", projectId)
          .eq("service_id", service.service_id),
      ),
  );
  const updateError = updateResponses.find((response) => response.error)?.error;
  if (updateError) return updateError;

  return null;
}

async function insertProjectIntakeServices(
  projectId: string,
  serviceIds: string[],
  supabase: SupabaseServerClient,
) {
  if (serviceIds.length === 0) return null;
  const rows = serviceIds.map((serviceId, sortOrder) => ({
    project_id: projectId,
    service_id: serviceId,
    sort_order: sortOrder,
  }));
  const { error } = await supabase.from("project_services").insert(rows);
  return error;
}

async function syncPackageRelations(packageId: string, formData: FormData) {
  const supabase = await createClient();
  const projectIds = formData
    .getAll("packageProjectIds")
    .filter((id): id is string => typeof id === "string");
  const serviceIds = formData
    .getAll("packageServiceIds")
    .filter((id): id is string => typeof id === "string");

  const [existingProjects, existingServices] = await Promise.all([
    supabase.from("package_projects").select("project_id").eq("package_id", packageId),
    supabase.from("package_services").select("service_id").eq("package_id", packageId),
  ]);
  if (existingProjects.error) return existingProjects.error;
  if (existingServices.error) return existingServices.error;

  const projectError = await syncPackageProjects(
    packageId,
    projectIds,
    (existingProjects.data ?? []).map((row) => row.project_id),
  );
  if (projectError) return projectError;
  return syncPackageServices(
    packageId,
    serviceIds,
    (existingServices.data ?? []).map((row) => row.service_id),
  );
}

async function syncCollectionProjects(collectionId: string, formData: FormData) {
  const supabase = await createClient();
  const projectIds = selectedIds(formData, "collectionProjectIds");
  const { data: existingRows, error: readError } = await supabase
    .from("project_collection_items")
    .select("project_id")
    .eq("collection_id", collectionId);
  if (readError) return readError;

  const existingIds = (existingRows ?? []).map((row) => row.project_id);
  const selected = new Set(projectIds);
  const existing = new Set(existingIds);
  const removed = existingIds.filter((id) => !selected.has(id));
  const rows = projectIds.map((projectId, index) => ({
    collection_id: collectionId,
    project_id: projectId,
    sort_order: integerInput(formData, `collectionSort_${projectId}`) ?? index,
  }));

  if (removed.length) {
    const { error } = await supabase
      .from("project_collection_items")
      .delete()
      .eq("collection_id", collectionId)
      .in("project_id", removed);
    if (error) return error;
  }

  const added = rows.filter((row) => !existing.has(row.project_id));
  if (added.length) {
    const { error } = await supabase.from("project_collection_items").insert(added);
    if (error) return error;
  }

  const updateResults = await Promise.all(
    rows
      .filter((row) => existing.has(row.project_id))
      .map((row) =>
        supabase
          .from("project_collection_items")
          .update({ sort_order: row.sort_order })
          .eq("collection_id", collectionId)
          .eq("project_id", row.project_id),
      ),
  );
  return updateResults.find((result) => result.error)?.error ?? null;
}

async function syncPackageProjects(
  packageId: string,
  selectedIds: string[],
  existingIds: string[],
) {
  const supabase = await createClient();
  const selected = new Set(selectedIds);
  const existing = new Set(existingIds);
  const removed = existingIds.filter((id) => !selected.has(id));
  const added = selectedIds.filter((id) => !existing.has(id));
  if (removed.length) {
    const { error } = await supabase.from("package_projects").delete().eq("package_id", packageId).in("project_id", removed);
    if (error) return error;
  }
  if (added.length) {
    const { error } = await supabase.from("package_projects").insert(added.map((projectId, index) => ({ package_id: packageId, project_id: projectId, sort_order: index })));
    if (error) return error;
  }
  return null;
}

async function syncPackageServices(
  packageId: string,
  selectedIds: string[],
  existingIds: string[],
) {
  const supabase = await createClient();
  const selected = new Set(selectedIds);
  const existing = new Set(existingIds);
  const removed = existingIds.filter((id) => !selected.has(id));
  const added = selectedIds.filter((id) => !existing.has(id));
  if (removed.length) {
    const { error } = await supabase.from("package_services").delete().eq("package_id", packageId).in("service_id", removed);
    if (error) return error;
  }
  if (added.length) {
    const { error } = await supabase.from("package_services").insert(added.map((serviceId, index) => ({ package_id: packageId, service_id: serviceId, sort_order: index })));
    if (error) return error;
  }
  return null;
}

async function setEntityState(entity: ContentEntity, id: string, state: PublishState) {
  const updatedAt = new Date().toISOString();
  const supabase = await createClient();

  if (entity === "projects") {
    const publishedAt = state === "published" ? await projectPublishedAt(id) : null;
    const payload =
      state === "published" && !publishedAt
        ? { state, updated_at: updatedAt, published_at: updatedAt }
        : { state, updated_at: updatedAt };
    const { error } = await supabase.from("projects").update(payload).eq("id", id);
    return error;
  } else if (entity === "collections") {
    const publishedAt = state === "published" ? await collectionPublishedAt(id) : null;
    const payload =
      state === "published" && !publishedAt
        ? { state, updated_at: updatedAt, published_at: updatedAt }
        : { state, updated_at: updatedAt };
    const { error } = await supabase.from("project_collections").update(payload).eq("id", id);
    return error;
  } else if (entity === "services") {
    const { error } = await supabase
      .from("services")
      .update({ state, updated_at: updatedAt })
      .eq("id", id);
    return error;
  } else if (entity === "packages") {
    const { error } = await supabase
      .from("service_packages")
      .update({ state, updated_at: updatedAt })
      .eq("id", id);
    return error;
  } else if (entity === "blog") {
    const publishedAt = state === "published" ? await blogPublishedAt(id) : null;
    const payload =
      state === "published" && !publishedAt
        ? { state, updated_at: updatedAt, published_at: updatedAt }
        : { state, updated_at: updatedAt };
    const { error } = await supabase.from("blog_posts").update(payload).eq("id", id);
    return error;
  }

  const { error } = await supabase
    .from("testimonials")
    .update({ state, updated_at: updatedAt })
    .eq("id", id);
  return error;
}

function textField(formData: FormData, name: string) {
  const formValue = formData.get(name);
  return typeof formValue === "string" ? formValue.trim() : "";
}

function requiredText(formData: FormData, name: string, fieldErrors: FieldErrors) {
  const fieldValue = textField(formData, name);
  if (!fieldValue) fieldErrors[name] = "required";
  return fieldValue;
}

function nullableText(formData: FormData, name: string) {
  return textField(formData, name) || null;
}

function checkboxField(formData: FormData, name: string) {
  return formData.get(name) === "on";
}

function integerWithDefault(formData: FormData, name: string, fieldErrors: FieldErrors) {
  return integerInputWithError(formData, name, fieldErrors) ?? 0;
}

function nullableInteger(formData: FormData, name: string, fieldErrors: FieldErrors) {
  return integerInputWithError(formData, name, fieldErrors);
}

// Blank stays null for both, because null is a meaning rather than an absence:
// `revisions` null renders "Unlimited revisions" where 0 renders "No revisions
// included", and `delivery_days` null hides the delivery row, which is what an
// ongoing retainer wants. The bounds mirror the table's check constraints so a
// value outside them is named on its own field instead of coming back as a
// database error with nothing to point at.
function deliveryDaysField(formData: FormData, fieldErrors: FieldErrors) {
  const deliveryDays = nullableInteger(formData, "delivery_days", fieldErrors);
  if (deliveryDays !== null && deliveryDays < 1) {
    fieldErrors.delivery_days = "deliveryDaysRange";
  }
  return deliveryDays;
}

function revisionsField(formData: FormData, fieldErrors: FieldErrors) {
  const revisions = nullableInteger(formData, "revisions", fieldErrors);
  if (revisions !== null && revisions < 0) {
    fieldErrors.revisions = "revisionsRange";
  }
  return revisions;
}

function ratingField(formData: FormData, fieldErrors: FieldErrors) {
  const rating = nullableInteger(formData, "rating", fieldErrors);
  if (rating !== null && (rating < 1 || rating > 5)) {
    fieldErrors.rating = "ratingRange";
  }
  return rating;
}

function integerInputWithError(
  formData: FormData,
  name: string,
  fieldErrors: FieldErrors,
) {
  const fieldValue = textField(formData, name);
  if (!fieldValue) return null;
  const parsedInteger = Number.parseInt(fieldValue, 10);
  if (!Number.isFinite(parsedInteger)) {
    fieldErrors[name] = "number";
    return null;
  }
  return parsedInteger;
}

function integerInput(formData: FormData, name: string) {
  const fieldValue = textField(formData, name);
  if (!fieldValue) return null;
  const parsedInteger = Number.parseInt(fieldValue, 10);
  return Number.isFinite(parsedInteger) ? parsedInteger : null;
}

function tagsField(formData: FormData, name: string) {
  return textField(formData, name)
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

// Package features are whole sentences, several of which contain commas
// ("Primary logo, variants, app icon and favicon"). Splitting those on "," the
// way tagsField does would silently shatter one feature into three every time
// an admin opened the package and pressed Save, so features are one per line.
function linesField(formData: FormData, name: string) {
  return textField(formData, name)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function requiredLines(
  formData: FormData,
  name: string,
  fieldErrors: FieldErrors,
) {
  const lines = linesField(formData, name);
  if (lines.length === 0) fieldErrors[name] = "required";
  return lines;
}

function selectedIds(formData: FormData, name: string) {
  return formData
    .getAll(name)
    .filter((id): id is string => typeof id === "string" && id.length > 0);
}


function ctaUrlField(formData: FormData, fieldErrors: FieldErrors) {
  const ctaUrl = requiredText(formData, "cta_url", fieldErrors);
  if (ctaUrl && !/^(\/(?!\/)|https:\/\/)/.test(ctaUrl)) {
    fieldErrors.cta_url = "ctaUrl";
  }
  return ctaUrl;
}

function jsonField(
  formData: FormData,
  name: string,
  fieldErrors: FieldErrors,
  fallback: Json,
) {
  const fieldValue = textField(formData, name);
  if (!fieldValue) return fallback;

  try {
    return JSON.parse(fieldValue) as Json;
  } catch {
    fieldErrors[name] = "json";
    return fallback;
  }
}

function nullableJsonField(formData: FormData, name: string, fieldErrors: FieldErrors) {
  const fieldValue = textField(formData, name);
  if (!fieldValue) return null;
  return jsonField(formData, name, fieldErrors, null);
}

function slugField(formData: FormData, fieldErrors: FieldErrors) {
  const slug = requiredText(formData, "slug", fieldErrors);
  if (slug && !SLUG_PATTERN.test(slug)) {
    fieldErrors.slug = "slug";
  }
  return slug;
}

function publishStateField(formData: FormData, fieldErrors: FieldErrors) {
  const state = textField(formData, "state");
  if (isPublishState(state)) return state;
  fieldErrors.state = "state";
  return "draft";
}

function serviceCategoryField(formData: FormData, fieldErrors: FieldErrors) {
  const category = textField(formData, "category");
  if (isServiceCategory(category)) return category;
  fieldErrors.category = "serviceCategory";
  return "other";
}

function publishedAtValue(
  formData: FormData,
  state: PublishState,
  fieldErrors: FieldErrors,
  currentPublishedAt?: string | null,
) {
  const fieldValue = textField(formData, "published_at");
  if (fieldValue) {
    const parsedDate = new Date(fieldValue);
    if (Number.isNaN(parsedDate.getTime())) {
      fieldErrors.published_at = "datetime";
      return currentPublishedAt ?? null;
    }
    return parsedDate.toISOString();
  }
  if (state === "published" && !currentPublishedAt) return new Date().toISOString();
  return currentPublishedAt ?? null;
}

function isPublishState(state: string): state is PublishState {
  return PUBLISH_STATES.some((publishState) => publishState === state);
}

function isServiceCategory(category: string): category is ServiceCategory {
  return SERVICE_CATEGORIES.some((serviceCategory) => serviceCategory === category);
}

function hasErrors(fieldErrors: FieldErrors) {
  return Object.keys(fieldErrors).length > 0;
}

function validationError(fieldErrors: FieldErrors): ContentActionState {
  return {
    status: "error",
    messageKey: "content.errors.validation",
    fieldErrors,
  };
}

function actionError(messageKey: string): ContentActionState {
  return {
    status: "error",
    messageKey,
    fieldErrors: {},
  };
}

function projectDraftError(messageKey: string): ProjectDraftActionState {
  return { status: "error", messageKey, fieldErrors: {}, projectId: null };
}

function projectDraftValidationError(
  fieldErrors: FieldErrors,
): ProjectDraftActionState {
  return {
    status: "error",
    messageKey: "content.errors.validation",
    fieldErrors,
    projectId: null,
  };
}

function projectDraftDatabaseError(
  error: { code?: string },
): ProjectDraftActionState {
  if (error.code === "23505") {
    return {
      status: "error",
      messageKey: null,
      fieldErrors: { slug: "slugTaken" },
      projectId: null,
    };
  }
  return projectDraftError("content.errors.database");
}

function collectionDraftError(messageKey: string): CollectionDraftActionState {
  return { status: "error", messageKey, fieldErrors: {}, collectionId: null };
}

function collectionDraftValidationError(
  fieldErrors: FieldErrors,
): CollectionDraftActionState {
  return {
    status: "error",
    messageKey: "content.errors.validation",
    fieldErrors,
    collectionId: null,
  };
}

function collectionDraftDatabaseError(
  error: { code?: string },
): CollectionDraftActionState {
  if (error.code === "23505") {
    return {
      status: "error",
      messageKey: null,
      fieldErrors: { slug: "slugTaken" },
      collectionId: null,
    };
  }
  return collectionDraftError("content.errors.database");
}

function databaseError(error: { code?: string }): ContentActionState {
  if (error.code === "23505") {
    return actionError("content.errors.slugTaken");
  }
  return actionError("content.errors.database");
}

function listHref(entity: ContentEntity) {
  return `/admin/content/${entity}` as const;
}

function revalidateContentEntityPaths(entity: ContentEntity) {
  const entityPaths: Record<ContentEntity, readonly string[]> = {
    projects: ["/", "/portfolio"],
    collections: ["/", "/stories"],
    services: ["/", "/services"],
    packages: ["/", "/pricing"],
    blog: ["/blog"],
    testimonials: ["/", "/testimonials"],
  };

  revalidateTag(PUBLIC_CONTENT_CACHE_TAGS[entity], { expire: 0 });
  for (const locale of routing.locales) {
    for (const path of entityPaths[entity]) {
      revalidatePath(`/${locale}${path === "/" ? "" : path}`);
    }
    if (entity === "projects") {
      revalidatePath(`/${locale}/work/[slug]`, "page");
    }
    if (entity === "collections") {
      revalidatePath(`/${locale}/stories/[slug]`, "page");
    }
    if (entity === "packages") {
      revalidatePath(`/${locale}/packages/[slug]`, "page");
    }
    if (entity === "blog") {
      revalidatePath(`/${locale}/blog/[slug]`, "page");
    }
  }
}
