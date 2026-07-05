import "server-only";

import { unstable_cache } from "next/cache";

import { createClient } from "@/lib/supabase/public";
import type { Enums, Tables } from "@/lib/supabase/database.types";

type ServiceRow = Tables<"services">;
type ProjectRow = Tables<"projects">;
type ProjectServiceRow = Tables<"project_services">;
type BlogPostRow = Tables<"blog_posts">;
type TestimonialRow = Tables<"testimonials">;
type MediaRow = Tables<"project_media">;
type ServiceCategory = Enums<"service_category">;

// ---------------------------------------------------------------------------
// Shared media shape
// ---------------------------------------------------------------------------

export type PublishedMediaItem = {
  id: string;
  url: string;
  alt_en: string | null;
  alt_ar: string | null;
  caption_en: string | null;
  caption_ar: string | null;
  type: Enums<"media_type">;
  mime_type: string;
  is_cover: boolean;
};

export type PublishedCover = {
  id: string;
  url: string;
  alt_en: string | null;
  alt_ar: string | null;
} | null;

export type PublishedService = Pick<
  ServiceRow,
  | "id"
  | "slug"
  | "category"
  | "title_en"
  | "title_ar"
  | "summary_en"
  | "summary_ar"
  | "sort_order"
  | "created_at"
>;

export type PublishedProject = Pick<
  ProjectRow,
  | "id"
  | "slug"
  | "title_en"
  | "title_ar"
  | "subtitle_en"
  | "subtitle_ar"
  | "client_name"
  | "project_kind"
  | "industry_en"
  | "industry_ar"
  | "type_en"
  | "type_ar"
  | "duration_en"
  | "duration_ar"
  | "year"
  | "problem_en"
  | "problem_ar"
  | "goal_en"
  | "goal_ar"
  | "solution_en"
  | "solution_ar"
  | "role_en"
  | "role_ar"
  | "result_summary_en"
  | "result_summary_ar"
  | "result_metrics"
  | "tags_en"
  | "tags_ar"
  | "live_url"
  | "github_url"
  | "app_store_url"
  | "play_store_url"
  | "tech_stack"
  | "theme_primary"
  | "theme_secondary"
  | "theme_background"
  | "theme_text"
  | "theme_button"
  | "theme_button_text"
  | "seo_title_en"
  | "seo_title_ar"
  | "seo_description_en"
  | "seo_description_ar"
  | "published_at"
  | "sort_order"
  | "created_at"
> & {
  serviceCategories: ServiceCategory[];
  serviceTitles: Pick<ServiceRow, "title_en" | "title_ar" | "category">[];
  /** Cover image (is_cover=true row) or null if no media. */
  cover: PublishedCover;
  /** All media items sorted by sort_order (for the gallery). */
  gallery: PublishedMediaItem[];
};

export type PublishedPost = Pick<
  BlogPostRow,
  | "id"
  | "slug"
  | "title_en"
  | "title_ar"
  | "excerpt_en"
  | "excerpt_ar"
  | "body_en"
  | "body_ar"
  | "category_en"
  | "category_ar"
  | "cover_alt_en"
  | "cover_alt_ar"
  | "published_at"
  | "read_time_minutes"
  | "seo_title_en"
  | "seo_title_ar"
  | "seo_description_en"
  | "seo_description_ar"
  | "created_at"
>;

export type PublishedTestimonial = Pick<
  TestimonialRow,
  | "id"
  | "quote_en"
  | "quote_ar"
  | "client_name"
  | "client_title_en"
  | "client_title_ar"
  | "company_name"
  | "rating"
  | "sort_order"
  | "created_at"
>;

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

export const getPublishedServices = unstable_cache(
  async (): Promise<PublishedService[]> => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("services")
      .select("id,slug,category,title_en,title_ar,summary_en,summary_ar,sort_order,created_at")
      .eq("state", "published")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data ?? [];
  },
  ["public-services"],
  { revalidate: 600 },
);

export const getPublishedProjects = unstable_cache(
  async (): Promise<PublishedProject[]> => {
    const supabase = createClient();
    const { data: projects, error } = await supabase
      .from("projects")
      .select(PROJECT_SELECT)
      .eq("state", "published")
      .order("sort_order", { ascending: true })
      .order("published_at", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) throw error;
    return withPublishedServiceLinks(projects ?? []);
  },
  ["public-projects"],
  { revalidate: 600 },
);

export const getPublishedProjectBySlug = unstable_cache(
  async (slug: string): Promise<PublishedProject | null> => {
    const supabase = createClient();
    const { data: project, error } = await supabase
      .from("projects")
      .select(PROJECT_SELECT)
      .eq("state", "published")
      .eq("slug", slug)
      .maybeSingle();

    if (error) throw error;
    if (!project) return null;

    const [projectWithLinks] = await withPublishedServiceLinks([project]);
    return projectWithLinks ?? null;
  },
  ["public-project-by-slug"],
  { revalidate: 600 },
);

export const getPublishedPosts = unstable_cache(
  async (): Promise<PublishedPost[]> => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("blog_posts")
      .select(
        "id,slug,title_en,title_ar,excerpt_en,excerpt_ar,body_en,body_ar,category_en,category_ar,cover_alt_en,cover_alt_ar,published_at,read_time_minutes,seo_title_en,seo_title_ar,seo_description_en,seo_description_ar,created_at",
      )
      .eq("state", "published")
      .order("published_at", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data ?? [];
  },
  ["public-posts"],
  { revalidate: 600 },
);

export const getPublishedPostBySlug = unstable_cache(
  async (slug: string): Promise<PublishedPost | null> => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("blog_posts")
      .select(
        "id,slug,title_en,title_ar,excerpt_en,excerpt_ar,body_en,body_ar,category_en,category_ar,cover_alt_en,cover_alt_ar,published_at,read_time_minutes,seo_title_en,seo_title_ar,seo_description_en,seo_description_ar,created_at",
      )
      .eq("state", "published")
      .eq("slug", slug)
      .maybeSingle();

    if (error) throw error;
    return data;
  },
  ["public-post-by-slug"],
  { revalidate: 600 },
);

export const getPublishedTestimonials = unstable_cache(
  async (): Promise<PublishedTestimonial[]> => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("testimonials")
      .select(
        "id,quote_en,quote_ar,client_name,client_title_en,client_title_ar,company_name,rating,sort_order,created_at",
      )
      .eq("state", "published")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data ?? [];
  },
  ["public-testimonials"],
  { revalidate: 600 },
);

async function withPublishedServiceLinks(
  projects: Omit<PublishedProject, "serviceCategories" | "serviceTitles" | "cover" | "gallery">[],
): Promise<PublishedProject[]> {
  if (!projects.length) return [];

  const supabase = createClient();
  const projectIds = projects.map((project) => project.id);

  const [
    { data: links, error: linksError },
    { data: services, error: servicesError },
    { data: allMedia, error: mediaError },
  ] = await Promise.all([
    supabase
      .from("project_services")
      .select("project_id,service_id,sort_order")
      .in("project_id", projectIds)
      .order("sort_order", { ascending: true }),
    supabase
      .from("services")
      .select("id,title_en,title_ar,category,sort_order")
      .eq("state", "published")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false }),
    // Fetch media for published projects only (anon RLS enforces this via is_project_published).
    supabase
      .from("project_media")
      .select(
        "id,project_id,type,storage_path,alt_en,alt_ar,caption_en,caption_ar,is_cover,sort_order,mime_type",
      )
      .in("project_id", projectIds)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true }),
  ]);

  if (linksError) throw linksError;
  if (servicesError) throw servicesError;
  if (mediaError) throw mediaError;

  const servicesById = new Map((services ?? []).map((service) => [service.id, service]));
  const linksByProjectId = new Map<string, ProjectServiceRow[]>();

  for (const link of links ?? []) {
    const projectLinks = linksByProjectId.get(link.project_id) ?? [];
    projectLinks.push(link);
    linksByProjectId.set(link.project_id, projectLinks);
  }

  // Group media by project_id
  const mediaByProjectId = new Map<string, typeof allMedia>();
  for (const item of allMedia ?? []) {
    const existing = mediaByProjectId.get(item.project_id) ?? [];
    existing.push(item);
    mediaByProjectId.set(item.project_id, existing);
  }

  return projects.map((project) => {
    const linkedServices = (linksByProjectId.get(project.id) ?? [])
      .map((link) => servicesById.get(link.service_id))
      .filter((service): service is NonNullable<typeof service> => Boolean(service));

    const projectMedia = mediaByProjectId.get(project.id) ?? [];
    const coverRow = projectMedia.find((m) => m.is_cover) ?? null;
    const cover = coverRow ? buildCover(coverRow, supabase) : null;
    const gallery = projectMedia.map((m) => buildGalleryItem(m, supabase));

    return {
      ...project,
      serviceCategories: linkedServices.map((service) => service.category),
      serviceTitles: linkedServices.map((service) => ({
        title_en: service.title_en,
        title_ar: service.title_ar,
        category: service.category,
      })),
      cover,
      gallery,
    };
  });
}

// ---------------------------------------------------------------------------
// URL builders (synchronous, no network)
// ---------------------------------------------------------------------------

function buildCover(
  row: Pick<MediaRow, "id" | "storage_path" | "alt_en" | "alt_ar">,
  supabase: ReturnType<typeof createClient>,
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
    | "is_cover"
  >,
  supabase: ReturnType<typeof createClient>,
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
    is_cover: row.is_cover,
  };
}

export const getPublishedProjectSlugs = unstable_cache(
  async (): Promise<{ slug: string; lastModified: string }[]> => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("projects")
      .select("slug,published_at,created_at")
      .eq("state", "published");

    if (error) throw error;
    return (data ?? []).map((row) => ({
      slug: row.slug,
      lastModified: row.published_at ?? row.created_at,
    }));
  },
  ["public-project-slugs"],
  { revalidate: 600 },
);

export const getPublishedPostSlugs = unstable_cache(
  async (): Promise<{ slug: string; lastModified: string }[]> => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("blog_posts")
      .select("slug,published_at,created_at")
      .eq("state", "published");

    if (error) throw error;
    return (data ?? []).map((row) => ({
      slug: row.slug,
      lastModified: row.published_at ?? row.created_at,
    }));
  },
  ["public-blog-post-slugs"],
  { revalidate: 600 },
);
