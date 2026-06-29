import "server-only";

import { unstable_cache } from "next/cache";

import { createClient } from "@/lib/supabase/public";
import type { Enums, Tables } from "@/lib/supabase/database.types";

type ServiceRow = Tables<"services">;
type ProjectRow = Tables<"projects">;
type ProjectServiceRow = Tables<"project_services">;
type BlogPostRow = Tables<"blog_posts">;
type TestimonialRow = Tables<"testimonials">;
type ServiceCategory = Enums<"service_category">;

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
  projects: Omit<PublishedProject, "serviceCategories" | "serviceTitles">[],
): Promise<PublishedProject[]> {
  if (!projects.length) return [];

  const supabase = createClient();
  const projectIds = projects.map((project) => project.id);

  const [{ data: links, error: linksError }, { data: services, error: servicesError }] =
    await Promise.all([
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
    ]);

  if (linksError) throw linksError;
  if (servicesError) throw servicesError;

  const servicesById = new Map((services ?? []).map((service) => [service.id, service]));
  const linksByProjectId = new Map<string, ProjectServiceRow[]>();

  for (const link of links ?? []) {
    const projectLinks = linksByProjectId.get(link.project_id) ?? [];
    projectLinks.push(link);
    linksByProjectId.set(link.project_id, projectLinks);
  }

  return projects.map((project) => {
    const linkedServices = (linksByProjectId.get(project.id) ?? [])
      .map((link) => servicesById.get(link.service_id))
      .filter((service): service is NonNullable<typeof service> => Boolean(service));

    return {
      ...project,
      serviceCategories: linkedServices.map((service) => service.category),
      serviceTitles: linkedServices.map((service) => ({
        title_en: service.title_en,
        title_ar: service.title_ar,
        category: service.category,
      })),
    };
  });
}
