import "server-only";

import type { CollectionWizardProject } from "@/lib/content/collection-project-order";
import type { ContentEntity, PublishState } from "@/lib/content/config";
import type { Database } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";

export type ContentListRow = Readonly<{
  id: string;
  title: string;
  state: PublishState;
  slug: string | null;
  sortOrder: number | null;
  createdAt: string;
  updatedAt: string;
}>;

export type RelationOption = Readonly<{
  id: string;
  label: string;
}>;

export type ProjectServiceLink = Readonly<{
  serviceId: string;
  sortOrder: number;
}>;

export type PackageRelationLinks = Readonly<{
  projectIds: string[];
  serviceIds: string[];
}>;

export type CollectionRelationLinks = Readonly<{
  projects: ReadonlyArray<{ projectId: string; sortOrder: number }>;
}>;

export type ContentCounts = Record<ContentEntity, number>;

type ProjectRow = Database["public"]["Tables"]["projects"]["Row"];
type CollectionRow =
  Database["public"]["Tables"]["project_collections"]["Row"];

export type EditRecord =
  | ProjectRow
  | CollectionRow
  | Database["public"]["Tables"]["services"]["Row"]
  | Database["public"]["Tables"]["service_packages"]["Row"]
  | Database["public"]["Tables"]["blog_posts"]["Row"]
  | Database["public"]["Tables"]["testimonials"]["Row"];

export type ProjectMediaItem = Pick<
  Database["public"]["Tables"]["project_media"]["Row"],
  | "id"
  | "type"
  | "storage_path"
  | "alt_en"
  | "alt_ar"
  | "caption_en"
  | "caption_ar"
  | "is_cover"
  | "sort_order"
  | "mime_type"
  | "size_bytes"
  | "width"
  | "height"
> & { publicUrl: string };

export async function getContentCounts(): Promise<ContentCounts> {
  const [projects, collections, services, packages, blog, testimonials] = await Promise.all([
    countRows("projects"),
    countRows("project_collections"),
    countRows("services"),
    countRows("service_packages"),
    countRows("blog_posts"),
    countRows("testimonials"),
  ]);

  return { projects, collections, services, packages, blog, testimonials };
}

export async function getContentListRows(
  entity: ContentEntity,
): Promise<ContentListRow[]> {
  const supabase = await createClient();

  if (entity === "projects") {
    const { data: rows, error } = await supabase
      .from("projects")
      .select("id,title_en,state,slug,sort_order,created_at,updated_at")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (rows ?? []).map((row) => ({
      id: row.id,
      title: row.title_en,
      state: row.state,
      slug: row.slug,
      sortOrder: row.sort_order,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
  }

  if (entity === "collections") {
    const { data: rows, error } = await supabase
      .from("project_collections")
      .select("id,title_en,state,slug,sort_order,created_at,updated_at")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (error) {
      if (isMissingCollectionsTable(error)) return [];
      throw error;
    }
    return (rows ?? []).map((row) => ({
      id: row.id,
      title: row.title_en,
      state: row.state,
      slug: row.slug,
      sortOrder: row.sort_order,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
  }

  if (entity === "services") {
    const { data: rows, error } = await supabase
      .from("services")
      .select("id,title_en,state,slug,sort_order,created_at,updated_at")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (rows ?? []).map((row) => ({
      id: row.id,
      title: row.title_en,
      state: row.state,
      slug: row.slug,
      sortOrder: row.sort_order,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
  }

  if (entity === "packages") {
    const { data: rows, error } = await supabase
      .from("service_packages")
      .select("id,name_en,state,sort_order,created_at,updated_at")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (error) {
      if (isMissingPackagesTable(error)) return [];
      throw error;
    }
    return (rows ?? []).map((row) => ({
      id: row.id,
      title: row.name_en,
      state: row.state,
      slug: null,
      sortOrder: row.sort_order,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
  }

  if (entity === "blog") {
    const { data: rows, error } = await supabase
      .from("blog_posts")
      .select("id,title_en,state,slug,created_at,updated_at")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (rows ?? []).map((row) => ({
      id: row.id,
      title: row.title_en,
      state: row.state,
      slug: row.slug,
      sortOrder: null,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
  }

  const { data: rows, error } = await supabase
    .from("testimonials")
    .select("id,client_name,state,sort_order,created_at,updated_at")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (rows ?? []).map((row) => ({
    id: row.id,
    title: row.client_name,
    state: row.state,
    slug: null,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));
}

export function getEditRecord(
  entity: "projects",
  id: string,
): Promise<ProjectRow | null>;
export function getEditRecord(
  entity: "collections",
  id: string,
): Promise<CollectionRow | null>;
export function getEditRecord(
  entity: ContentEntity,
  id: string,
): Promise<EditRecord | null>;
export async function getEditRecord(entity: ContentEntity, id: string) {
  const supabase = await createClient();

  if (entity === "projects") {
    const { data: row, error } = await supabase
      .from("projects")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;
    return row;
  }

  if (entity === "collections") {
    const { data: row, error } = await supabase
      .from("project_collections")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) {
      if (isMissingCollectionsTable(error)) return null;
      throw error;
    }
    return row;
  }

  if (entity === "services") {
    const { data: row, error } = await supabase
      .from("services")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;
    return row;
  }

  if (entity === "packages") {
    const { data: row, error } = await supabase
      .from("service_packages")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) {
      if (isMissingPackagesTable(error)) return null;
      throw error;
    }
    return row;
  }

  if (entity === "blog") {
    const { data: row, error } = await supabase
      .from("blog_posts")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;
    return row;
  }

  const { data: row, error } = await supabase
    .from("testimonials")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return row;
}

export async function getProjectMedia(
  projectId: string,
): Promise<ProjectMediaItem[]> {
  const supabase = await createClient();
  const { data: mediaRows, error } = await supabase
    .from("project_media")
    .select(
      "id,type,storage_path,alt_en,alt_ar,caption_en,caption_ar,is_cover,sort_order,mime_type,size_bytes,width,height",
    )
    .eq("project_id", projectId)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) throw error;

  return (mediaRows ?? []).map((mediaRow) => {
    const { data: publicUrlResult } = supabase.storage
      .from("project-media")
      .getPublicUrl(mediaRow.storage_path);
    return { ...mediaRow, publicUrl: publicUrlResult.publicUrl };
  });
}

export async function getProjectServiceLinks(
  projectId: string,
): Promise<ProjectServiceLink[]> {
  const supabase = await createClient();
  const { data: rows, error } = await supabase
    .from("project_services")
    .select("service_id,sort_order")
    .eq("project_id", projectId);

  if (error) throw error;

  return (rows ?? []).map((row) => ({
    serviceId: row.service_id,
    sortOrder: row.sort_order,
  }));
}

export async function getPackageRelationLinks(
  packageId: string,
): Promise<PackageRelationLinks> {
  const supabase = await createClient();
  const [projectsResult, servicesResult] = await Promise.all([
    supabase.from("package_projects").select("project_id").eq("package_id", packageId),
    supabase.from("package_services").select("service_id").eq("package_id", packageId),
  ]);
  if (projectsResult.error) throw projectsResult.error;
  if (servicesResult.error) throw servicesResult.error;
  return {
    projectIds: (projectsResult.data ?? []).map((row) => row.project_id),
    serviceIds: (servicesResult.data ?? []).map((row) => row.service_id),
  };
}

export async function getCollectionRelationLinks(
  collectionId: string,
): Promise<CollectionRelationLinks> {
  const supabase = await createClient();
  const { data: rows, error } = await supabase
    .from("project_collection_items")
    .select("project_id,sort_order")
    .eq("collection_id", collectionId)
    .order("sort_order", { ascending: true });
  if (error) {
    if (isMissingCollectionsTable(error)) return { projects: [] };
    throw error;
  }
  return {
    projects: (rows ?? []).map((row) => ({
      projectId: row.project_id,
      sortOrder: row.sort_order,
    })),
  };
}

export async function getServiceOptions(): Promise<RelationOption[]> {
  const supabase = await createClient();
  const { data: rows, error } = await supabase
    .from("services")
    .select("id,title_en")
    .order("sort_order", { ascending: true })
    .order("title_en", { ascending: true });

  if (error) throw error;

  return (rows ?? []).map((row) => ({ id: row.id, label: row.title_en }));
}

export async function getProjectOptions(): Promise<RelationOption[]> {
  const supabase = await createClient();
  const { data: rows, error } = await supabase
    .from("projects")
    .select("id,title_en")
    .order("sort_order", { ascending: true })
    .order("title_en", { ascending: true });

  if (error) throw error;

  return (rows ?? []).map((row) => ({ id: row.id, label: row.title_en }));
}

export async function getCollectionWizardProjects(): Promise<
  CollectionWizardProject[]
> {
  const supabase = await createClient();
  const { data: rows, error } = await supabase
    .from("projects")
    .select("id,title_en,title_ar,client_name,year,state")
    .order("sort_order", { ascending: true })
    .order("title_en", { ascending: true });

  if (error) throw error;
  return rows ?? [];
}

async function countRows(
  table:
    | "blog_posts"
    | "project_collections"
    | "projects"
    | "service_packages"
    | "services"
    | "testimonials",
) {
  const supabase = await createClient();
  const { count, error } = await supabase
    .from(table)
    .select("id", { count: "exact", head: true });

  if (error) {
    if (table === "service_packages" && isMissingPackagesTable(error)) return 0;
    if (table === "project_collections" && isMissingCollectionsTable(error)) return 0;
    throw error;
  }
  return count ?? 0;
}

function isMissingPackagesTable(error: { code?: string; message?: string }) {
  return error.code === "42P01" || error.code === "PGRST205";
}

function isMissingCollectionsTable(error: { code?: string; message?: string }) {
  return error.code === "42P01" || error.code === "PGRST205";
}
