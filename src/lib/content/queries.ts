import "server-only";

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

export type ContentCounts = Record<ContentEntity, number>;

export type EditRecord =
  | Database["public"]["Tables"]["projects"]["Row"]
  | Database["public"]["Tables"]["services"]["Row"]
  | Database["public"]["Tables"]["blog_posts"]["Row"]
  | Database["public"]["Tables"]["testimonials"]["Row"];

export async function getContentCounts(): Promise<ContentCounts> {
  const [projects, services, blog, testimonials] = await Promise.all([
    countRows("projects"),
    countRows("services"),
    countRows("blog_posts"),
    countRows("testimonials"),
  ]);

  return { projects, services, blog, testimonials };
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

  if (entity === "services") {
    const { data: row, error } = await supabase
      .from("services")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;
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

async function countRows(table: "blog_posts" | "projects" | "services" | "testimonials") {
  const supabase = await createClient();
  const { count, error } = await supabase
    .from(table)
    .select("id", { count: "exact", head: true });

  if (error) throw error;
  return count ?? 0;
}
