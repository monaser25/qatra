import "server-only";

import { unstable_cache } from "next/cache";

import { PUBLIC_CONTENT_CACHE_TAGS } from "@/lib/content/config";
import {
  slugRedirectTargetTable,
  type SlugRedirectEntity,
} from "@/lib/public/slug-redirects";
import { createClient } from "@/lib/supabase/public";
import type { Enums, Tables } from "@/lib/supabase/database.types";

type ServiceRow = Tables<"services">;
type ProjectRow = Tables<"projects">;
type CollectionRow = Tables<"project_collections">;
type ProjectServiceRow = Tables<"project_services">;
type BlogPostRow = Tables<"blog_posts">;
type TestimonialRow = Tables<"testimonials">;
type MediaRow = Tables<"project_media">;
type PackageRow = Tables<"service_packages">;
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
  width: number | null;
  height: number | null;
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
  | "body_en"
  | "body_ar"
  | "steps_en"
  | "steps_ar"
  | "icon_key"
  | "is_featured"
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
  | "theme_nav_mode"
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
  serviceTitles: Pick<
    ServiceRow,
    "id" | "slug" | "title_en" | "title_ar" | "category" | "steps_en" | "steps_ar"
  >[];
  /** Cover image (is_cover=true row) or null if no media. */
  cover: PublishedCover;
  /** All media sorted by sort_order, including the cover for inline media editing. */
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
  | "cover_url"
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
  | "avatar_url"
  | "featured"
  | "sort_order"
  | "created_at"
>;

export type PublishedPackage = Pick<
  PackageRow,
  | "id"
  | "slug"
  | "name_en"
  | "name_ar"
  | "description_en"
  | "description_ar"
  | "price_label_en"
  | "price_label_ar"
  | "period_en"
  | "period_ar"
  | "features_en"
  | "features_ar"
  | "badge_en"
  | "badge_ar"
  | "cta_url"
  | "featured"
  | "sort_order"
  | "delivery_days"
  | "revisions"
> & {
  linkedProjects: Pick<ProjectRow, "id" | "slug" | "title_en" | "title_ar">[];
  linkedServices: Pick<ServiceRow, "id" | "slug" | "title_en" | "title_ar">[];
};

export type PublishedCollection = Pick<
  CollectionRow,
  | "id"
  | "slug"
  | "title_en"
  | "title_ar"
  | "eyebrow_en"
  | "eyebrow_ar"
  | "summary_en"
  | "summary_ar"
  | "challenge_en"
  | "challenge_ar"
  | "approach_en"
  | "approach_ar"
  | "outcome_en"
  | "outcome_ar"
  | "client_name"
  | "cover_url"
  | "cover_alt_en"
  | "cover_alt_ar"
  | "year"
  | "featured"
  | "sort_order"
  | "published_at"
  | "seo_title_en"
  | "seo_title_ar"
  | "seo_description_en"
  | "seo_description_ar"
> & {
  linkedProjects: PublishedProject[];
};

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

const TESTIMONIAL_SELECT =
  "id,quote_en,quote_ar,client_name,client_title_en,client_title_ar,company_name,rating,avatar_url,featured,sort_order,created_at";

export const resolvePublishedSlugRedirect = unstable_cache(
  async (entity: SlugRedirectEntity, oldSlug: string): Promise<string | null> => {
    const supabase = createClient();
    const { data: redirect, error: redirectError } = await supabase
      .from("slug_redirects")
      .select("target_id")
      .eq("entity", entity)
      .eq("old_slug", oldSlug)
      .maybeSingle();

    if (redirectError) throw redirectError;
    if (!redirect) return null;

    const { data: target, error: targetError } = await supabase
      .from(slugRedirectTargetTable(entity))
      .select("slug")
      .eq("id", redirect.target_id)
      .eq("state", "published")
      .maybeSingle();

    if (targetError) throw targetError;
    return target?.slug ?? null;
  },
  ["public-slug-redirect"],
  {
    tags: [
      PUBLIC_CONTENT_CACHE_TAGS.projects,
      PUBLIC_CONTENT_CACHE_TAGS.collections,
      PUBLIC_CONTENT_CACHE_TAGS.blog,
      PUBLIC_CONTENT_CACHE_TAGS.packages,
    ],
    revalidate: 600,
  },
);

export const getPublishedServices = unstable_cache(
  async (): Promise<PublishedService[]> => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("services")
      .select("id,slug,category,title_en,title_ar,summary_en,summary_ar,body_en,body_ar,steps_en,steps_ar,icon_key,is_featured,sort_order,created_at")
      .eq("state", "published")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data ?? [];
  },
  ["public-services"],
  { tags: [PUBLIC_CONTENT_CACHE_TAGS.services], revalidate: 600 },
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
  { tags: [PUBLIC_CONTENT_CACHE_TAGS.projects], revalidate: 600 },
);

export const getPublishedCollections = unstable_cache(
  async (): Promise<PublishedCollection[]> => {
    const supabase = createClient();
    const { data: collections, error } = await supabase
      .from("project_collections")
      .select("id,slug,title_en,title_ar,eyebrow_en,eyebrow_ar,summary_en,summary_ar,challenge_en,challenge_ar,approach_en,approach_ar,outcome_en,outcome_ar,client_name,cover_url,cover_alt_en,cover_alt_ar,year,featured,sort_order,published_at,seo_title_en,seo_title_ar,seo_description_en,seo_description_ar")
      .eq("state", "published")
      .order("featured", { ascending: false })
      .order("sort_order", { ascending: true })
      .order("published_at", { ascending: false });

    if (error) {
      if (isMissingCollectionsTable(error.code)) return [];
      throw error;
    }
    if (!collections?.length) return [];

    const { data: links, error: linkError } = await supabase
      .from("project_collection_items")
      .select("collection_id,project_id,sort_order")
      .in("collection_id", collections.map((collection) => collection.id))
      .order("sort_order", { ascending: true });
    if (linkError) {
      if (isMissingCollectionsTable(linkError.code)) return [];
      throw linkError;
    }

    const publishedProjects = await getPublishedProjects();
    const projectMap = new Map(publishedProjects.map((project) => [project.id, project]));
    return collections.map((collection) => ({
      ...collection,
      linkedProjects: (links ?? [])
        .filter((link) => link.collection_id === collection.id)
        .map((link) => projectMap.get(link.project_id))
        .filter((project): project is PublishedProject => Boolean(project)),
    }));
  },
  ["public-project-collections"],
  { tags: [PUBLIC_CONTENT_CACHE_TAGS.collections], revalidate: 600 },
);

export const getPublishedCollectionBySlug = unstable_cache(
  async (slug: string): Promise<PublishedCollection | null> => {
    const collections = await getPublishedCollections();
    return collections.find((collection) => collection.slug === slug) ?? null;
  },
  ["public-project-collection-by-slug"],
  { tags: [PUBLIC_CONTENT_CACHE_TAGS.collections], revalidate: 600 },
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
  { tags: [PUBLIC_CONTENT_CACHE_TAGS.projects], revalidate: 600 },
);

export const getPublishedPosts = unstable_cache(
  async (): Promise<PublishedPost[]> => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("blog_posts")
      .select(
        "id,slug,title_en,title_ar,excerpt_en,excerpt_ar,body_en,body_ar,category_en,category_ar,cover_url,cover_alt_en,cover_alt_ar,published_at,read_time_minutes,seo_title_en,seo_title_ar,seo_description_en,seo_description_ar,created_at",
      )
      .eq("state", "published")
      .order("published_at", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data ?? [];
  },
  ["public-posts"],
  { tags: [PUBLIC_CONTENT_CACHE_TAGS.blog], revalidate: 600 },
);

export const getPublishedPostBySlug = unstable_cache(
  async (slug: string): Promise<PublishedPost | null> => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("blog_posts")
      .select(
        "id,slug,title_en,title_ar,excerpt_en,excerpt_ar,body_en,body_ar,category_en,category_ar,cover_url,cover_alt_en,cover_alt_ar,published_at,read_time_minutes,seo_title_en,seo_title_ar,seo_description_en,seo_description_ar,created_at",
      )
      .eq("state", "published")
      .eq("slug", slug)
      .maybeSingle();

    if (error) throw error;
    return data;
  },
  ["public-post-by-slug"],
  { tags: [PUBLIC_CONTENT_CACHE_TAGS.blog], revalidate: 600 },
);

export const getPublishedTestimonials = unstable_cache(
  async (): Promise<PublishedTestimonial[]> => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("testimonials")
      .select(TESTIMONIAL_SELECT)
      .eq("state", "published")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data ?? [];
  },
  ["public-testimonials"],
  { tags: [PUBLIC_CONTENT_CACHE_TAGS.testimonials], revalidate: 600 },
);

export const getPublishedTestimonialByProjectId = unstable_cache(
  async (projectId: string): Promise<PublishedTestimonial | null> => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("testimonials")
      .select(TESTIMONIAL_SELECT)
      .eq("state", "published")
      .eq("project_id", projectId)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false })
      .limit(1);

    if (error) throw error;
    return data?.[0] ?? null;
  },
  ["public-testimonial-by-project-id"],
  { tags: [PUBLIC_CONTENT_CACHE_TAGS.testimonials], revalidate: 600 },
);

export const getPublishedPackages = unstable_cache(
  async (): Promise<PublishedPackage[]> => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("service_packages")
      .select(
        "id,slug,name_en,name_ar,description_en,description_ar,price_label_en,price_label_ar,period_en,period_ar,features_en,features_ar,badge_en,badge_ar,cta_url,featured,sort_order,delivery_days,revisions",
      )
      .eq("state", "published")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error && !isMissingPackagesTable(error.code)) throw error;
    if (!data) return [];
    return withPublishedPackageLinks(data);
  },
  ["public-service-packages"],
  { tags: [PUBLIC_CONTENT_CACHE_TAGS.packages], revalidate: 600 },
);

async function withPublishedPackageLinks(
  packages: Omit<PublishedPackage, "linkedProjects" | "linkedServices">[],
): Promise<PublishedPackage[]> {
  if (!packages.length) return [];
  const supabase = createClient();
  const packageIds = packages.map((item) => item.id);
  const [projectLinksResult, serviceLinksResult] = await Promise.all([
    supabase
      .from("package_projects")
      .select("package_id,sort_order,projects(id,slug,title_en,title_ar)")
      .in("package_id", packageIds)
      .order("sort_order", { ascending: true }),
    supabase
      .from("package_services")
      .select("package_id,sort_order,services(id,slug,title_en,title_ar)")
      .in("package_id", packageIds)
      .order("sort_order", { ascending: true }),
  ]);

  if (projectLinksResult.error && !isMissingPackagesTable(projectLinksResult.error.code)) {
    throw projectLinksResult.error;
  }
  if (serviceLinksResult.error && !isMissingPackagesTable(serviceLinksResult.error.code)) {
    throw serviceLinksResult.error;
  }

  return packages.map((pricingPackage) => ({
    ...pricingPackage,
    linkedProjects: (projectLinksResult.data ?? [])
      .filter((link) => link.package_id === pricingPackage.id && link.projects)
      .map((link) => link.projects),
    linkedServices: (serviceLinksResult.data ?? [])
      .filter((link) => link.package_id === pricingPackage.id && link.services)
      .map((link) => link.services),
  }));
}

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
      .order("sort_order", { ascending: true })
      .order("service_id", { ascending: true }),
    supabase
      .from("services")
      .select("id,slug,title_en,title_ar,category,steps_en,steps_ar,sort_order")
      .eq("state", "published")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false }),
    // Fetch media for published projects only (anon RLS enforces this via is_project_published).
    supabase
      .from("project_media")
      .select(
        "id,project_id,type,storage_path,alt_en,alt_ar,caption_en,caption_ar,is_cover,sort_order,mime_type,width,height",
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
        id: service.id,
        slug: service.slug,
        title_en: service.title_en,
        title_ar: service.title_ar,
        category: service.category,
        steps_en: service.steps_en,
        steps_ar: service.steps_ar,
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
    | "width"
    | "height"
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
    width: row.width,
    height: row.height,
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
  { tags: [PUBLIC_CONTENT_CACHE_TAGS.projects], revalidate: 600 },
);

export const getPublishedCollectionSlugs = unstable_cache(
  async (): Promise<{ slug: string; lastModified: string }[]> => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("project_collections")
      .select("slug,published_at,created_at")
      .eq("state", "published");
    if (error) {
      if (isMissingCollectionsTable(error.code)) return [];
      throw error;
    }
    return (data ?? []).map((row) => ({
      slug: row.slug,
      lastModified: row.published_at ?? row.created_at,
    }));
  },
  ["public-project-collection-slugs"],
  { tags: [PUBLIC_CONTENT_CACHE_TAGS.collections], revalidate: 600 },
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
  { tags: [PUBLIC_CONTENT_CACHE_TAGS.blog], revalidate: 600 },
);

function isMissingPackagesTable(errorCode: string | undefined) {
  return errorCode === "42P01" || errorCode === "PGRST205";
}

function isMissingCollectionsTable(errorCode: string | undefined) {
  return errorCode === "42P01" || errorCode === "PGRST205";
}
