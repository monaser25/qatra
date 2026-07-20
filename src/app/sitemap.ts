import type { MetadataRoute } from "next";
import { SITE_URL } from "@/i18n/metadata";
import {
  getPublishedCollectionSlugs,
  getPublishedProjectSlugs,
  getPublishedPostSlugs,
} from "@/lib/public/queries";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const locales = ["en", "ar"] as const;
  const now = new Date();

  // 1. Static routes
  const staticRoutes = [
    { path: "", changeFrequency: "daily" as const, priority: 1.0 },
    { path: "/about", changeFrequency: "weekly" as const, priority: 0.8 },
    { path: "/services", changeFrequency: "weekly" as const, priority: 0.8 },
    { path: "/portfolio", changeFrequency: "weekly" as const, priority: 0.8 },
    { path: "/process", changeFrequency: "weekly" as const, priority: 0.8 },
    { path: "/pricing", changeFrequency: "weekly" as const, priority: 0.8 },
    { path: "/blog", changeFrequency: "weekly" as const, priority: 0.8 },
    { path: "/testimonials", changeFrequency: "weekly" as const, priority: 0.8 },
    { path: "/faq", changeFrequency: "weekly" as const, priority: 0.8 },
    { path: "/contact", changeFrequency: "weekly" as const, priority: 0.8 },
    { path: "/privacy", changeFrequency: "monthly" as const, priority: 0.3 },
    { path: "/terms", changeFrequency: "monthly" as const, priority: 0.3 },
    { path: "/cookies", changeFrequency: "monthly" as const, priority: 0.3 },
  ];

  const entries: MetadataRoute.Sitemap = [];

  for (const route of staticRoutes) {
    for (const locale of locales) {
      const url = `${SITE_URL}/${locale}${route.path}`;
      entries.push({
        url,
        lastModified: now,
        changeFrequency: route.changeFrequency,
        priority: route.priority,
        alternates: {
          languages: {
            en: `${SITE_URL}/en${route.path}`,
            ar: `${SITE_URL}/ar${route.path}`,
          },
        },
      });
    }
  }

  // 2. Fetch dynamic projects
  const projects = await getPublishedProjectSlugs();
  const excludedProjectSlugs = new Set(["haven", "miso", "signal"]);
  for (const project of projects) {
    if (excludedProjectSlugs.has(project.slug)) {
      continue;
    }
    const path = `/work/${project.slug}`;
    for (const locale of locales) {
      const url = `${SITE_URL}/${locale}${path}`;
      entries.push({
        url,
        lastModified: project.lastModified ? new Date(project.lastModified) : now,
        changeFrequency: "weekly",
        priority: 0.7,
        alternates: {
          languages: {
            en: `${SITE_URL}/en${path}`,
            ar: `${SITE_URL}/ar${path}`,
          },
        },
      });
    }
  }

  const collections = await getPublishedCollectionSlugs();
  for (const collection of collections) {
    const path = `/stories/${collection.slug}`;
    for (const locale of locales) {
      entries.push({
        url: `${SITE_URL}/${locale}${path}`,
        lastModified: new Date(collection.lastModified),
        changeFrequency: "weekly",
        priority: 0.8,
        alternates: {
          languages: {
            en: `${SITE_URL}/en${path}`,
            ar: `${SITE_URL}/ar${path}`,
          },
        },
      });
    }
  }

  // 3. Fetch dynamic blog posts
  const posts = await getPublishedPostSlugs();
  const excludedPostSlugs = new Set(["why-brands-say-less"]);
  for (const post of posts) {
    if (excludedPostSlugs.has(post.slug)) {
      continue;
    }
    const path = `/blog/${post.slug}`;
    for (const locale of locales) {
      const url = `${SITE_URL}/${locale}${path}`;
      entries.push({
        url,
        lastModified: post.lastModified ? new Date(post.lastModified) : now,
        changeFrequency: "weekly",
        priority: 0.6,
        alternates: {
          languages: {
            en: `${SITE_URL}/en${path}`,
            ar: `${SITE_URL}/ar${path}`,
          },
        },
      });
    }
  }

  return entries;
}
