import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/lib/supabase/database.types";

import {
  getPublishedProjects,
  type PublishedCollection,
  type PublishedCover,
  type PublishedMediaItem,
  type PublishedProject,
} from "./queries";

type ProjectBase = Omit<
  PublishedProject,
  "serviceCategories" | "serviceTitles" | "cover" | "gallery"
>;
type ProjectServiceRow = Tables<"project_services">;
type MediaRow = Tables<"project_media">;
type AuthenticatedClient = Awaited<ReturnType<typeof createClient>>;

// Kept separate from the cached public getters on purpose. Draft requests must
// use the signed-in user's session so RLS, rather than the preview cookie, is
// what authorizes access to unpublished rows.
const PROJECT_SELECT = `
  id,
  slug,
  title_en,
  title_ar,
  subtitle_en,
  subtitle_ar,
  client_name,
  project_kind,
  industry_en,
  industry_ar,
  type_en,
  type_ar,
  duration_en,
  duration_ar,
  year,
  problem_en,
  problem_ar,
  goal_en,
  goal_ar,
  solution_en,
  solution_ar,
  role_en,
  role_ar,
  result_summary_en,
  result_summary_ar,
  result_metrics,
  tags_en,
  tags_ar,
  live_url,
  github_url,
  app_store_url,
  play_store_url,
  tech_stack,
  theme_primary,
  theme_secondary,
  theme_background,
  theme_text,
  theme_nav_mode,
  theme_button,
  theme_button_text,
  seo_title_en,
  seo_title_ar,
  seo_description_en,
  seo_description_ar,
  published_at,
  sort_order,
  created_at
`;

const COLLECTION_SELECT =
  "id,slug,title_en,title_ar,eyebrow_en,eyebrow_ar,summary_en,summary_ar,challenge_en,challenge_ar,approach_en,approach_ar,outcome_en,outcome_ar,client_name,cover_url,cover_alt_en,cover_alt_ar,year,featured,sort_order,published_at,seo_title_en,seo_title_ar,seo_description_en,seo_description_ar";

const PREVIEWABLE_STATES = ["draft", "published"] as const;

export async function getDraftProjectBySlug(
  slug: string,
): Promise<PublishedProject | null> {
  const supabase = await createClient();
  const { data: project, error } = await supabase
    .from("projects")
    .select(PROJECT_SELECT)
    .in("state", [...PREVIEWABLE_STATES])
    .eq("slug", slug)
    .maybeSingle();

  if (error) throw error;
  if (!project) return null;

  return withDraftProjectRelations(project, supabase);
}

export async function getDraftCollectionBySlug(
  slug: string,
): Promise<PublishedCollection | null> {
  const supabase = await createClient();
  const { data: collection, error } = await supabase
    .from("project_collections")
    .select(COLLECTION_SELECT)
    .in("state", [...PREVIEWABLE_STATES])
    .eq("slug", slug)
    .maybeSingle();

  if (error) throw error;
  if (!collection) return null;

  const { data: links, error: linkError } = await supabase
    .from("project_collection_items")
    .select("project_id,sort_order")
    .eq("collection_id", collection.id)
    .order("sort_order", { ascending: true });

  if (linkError) throw linkError;

  // A story preview shows the same project set a visitor would get if the
  // story were published now: linked projects still have to be published.
  const publishedProjects = await getPublishedProjects();
  const projectMap = new Map(
    publishedProjects.map((project) => [project.id, project]),
  );

  return {
    ...collection,
    linkedProjects: (links ?? [])
      .map((link) => projectMap.get(link.project_id))
      .filter((project): project is PublishedProject => Boolean(project)),
  };
}

async function withDraftProjectRelations(
  project: ProjectBase,
  supabase: AuthenticatedClient,
): Promise<PublishedProject> {
  const { links, media, services } = await getDraftProjectRelations(
    project.id,
    supabase,
  );
  const servicesById = new Map(
    services.map((service) => [service.id, service]),
  );
  const linkedServices = links
    .map((link: ProjectServiceRow) => servicesById.get(link.service_id))
    .filter((service): service is NonNullable<typeof service> => Boolean(service));
  const coverRow = media.find((mediaItem) => mediaItem.is_cover) ?? null;

  return {
    ...project,
    serviceCategories: linkedServices.map((service) => service.category),
    serviceTitles: linkedServices.map((service) => ({
      id: service.id,
      slug: service.slug,
      title_en: service.title_en,
      title_ar: service.title_ar,
      category: service.category,
      steps_en: service.steps_en,
      steps_ar: service.steps_ar,
    })),
    cover: coverRow ? buildCover(coverRow, supabase) : null,
    gallery: media.map((mediaItem) => buildGalleryItem(mediaItem, supabase)),
  };
}

async function getDraftProjectRelations(
  projectId: string,
  supabase: AuthenticatedClient,
) {
  const [
    { data: links, error: linksError },
    { data: services, error: servicesError },
    { data: media, error: mediaError },
  ] = await Promise.all([
    supabase
      .from("project_services")
      .select("project_id,service_id,sort_order")
      .eq("project_id", projectId)
      .order("sort_order", { ascending: true })
      .order("service_id", { ascending: true }),
    supabase
      .from("services")
      .select("id,slug,title_en,title_ar,category,steps_en,steps_ar,sort_order")
      .eq("state", "published")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false }),
    supabase
      .from("project_media")
      .select(
        "id,project_id,type,storage_path,alt_en,alt_ar,caption_en,caption_ar,is_cover,sort_order,mime_type,width,height",
      )
      .eq("project_id", projectId)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true }),
  ]);

  if (linksError) throw linksError;
  if (servicesError) throw servicesError;
  if (mediaError) throw mediaError;

  return {
    links: links ?? [],
    media: media ?? [],
    services: services ?? [],
  };
}

function buildCover(
  row: Pick<MediaRow, "id" | "storage_path" | "alt_en" | "alt_ar">,
  supabase: AuthenticatedClient,
): PublishedCover {
  const { data } = supabase.storage
    .from("project-media")
    .getPublicUrl(row.storage_path);

  return {
    id: row.id,
    url: data.publicUrl,
    alt_en: row.alt_en,
    alt_ar: row.alt_ar,
  };
}

function buildGalleryItem(
  row: Pick<
    MediaRow,
    | "id"
    | "storage_path"
    | "alt_en"
    | "alt_ar"
    | "caption_en"
    | "caption_ar"
    | "type"
    | "mime_type"
    | "width"
    | "height"
    | "is_cover"
  >,
  supabase: AuthenticatedClient,
): PublishedMediaItem {
  const { data } = supabase.storage
    .from("project-media")
    .getPublicUrl(row.storage_path);

  return {
    id: row.id,
    url: data.publicUrl,
    alt_en: row.alt_en,
    alt_ar: row.alt_ar,
    caption_en: row.caption_en,
    caption_ar: row.caption_ar,
    type: row.type,
    mime_type: row.mime_type,
    width: row.width,
    height: row.height,
    is_cover: row.is_cover,
  };
}
