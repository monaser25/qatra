import { SITE_URL } from "@/i18n/metadata";
import type { PublicContact } from "@/lib/public/settings";
import type { PublishedCollection, PublishedPost, PublishedProject } from "@/lib/public/queries";

export function getBrandName(locale: string): string {
  return locale === "ar" ? "Qatra" : "Qatra";
}

export function organizationJsonLd(locale: string, contact: PublicContact) {
  const brand = getBrandName(locale);
  const sameAs: string[] = [];
  if (contact.instagram) sameAs.push(contact.instagram);
  if (contact.facebook) sameAs.push(contact.facebook);
  if (contact.linkedin) sameAs.push(contact.linkedin);
  if (contact.behance) sameAs.push(contact.behance);
  if (contact.tiktok) sameAs.push(contact.tiktok);
  if (contact.youtube) sameAs.push(contact.youtube);

  const addressText = locale === "ar" ? contact.address_ar : contact.address_en;
  const address = addressText
    ? {
        "@type": "PostalAddress",
        "streetAddress": addressText,
      }
    : undefined;

  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "name": brand,
    "url": SITE_URL,
    "inLanguage": locale,
    ...(contact.email ? { "email": contact.email } : {}),
    ...(contact.phone ? { "telephone": contact.phone } : {}),
    ...(sameAs.length > 0 ? { "sameAs": sameAs } : {}),
    ...(address ? { "address": address } : {}),
  };
}

export function websiteJsonLd(locale: string) {
  const brand = getBrandName(locale);
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": brand,
    "url": SITE_URL,
    "inLanguage": locale,
  };
}

export function blogPostingJsonLd(locale: string, post: PublishedPost) {
  const brand = getBrandName(locale);
  const headline = locale === "ar" ? post.title_ar : post.title_en;
  const description = locale === "ar" ? post.excerpt_ar : post.excerpt_en;

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "headline": headline,
    ...(description ? { "description": description } : {}),
    "datePublished": post.published_at ?? post.created_at,
    "inLanguage": locale,
    "author": {
      "@type": "Organization",
      "name": brand,
    },
    "publisher": {
      "@type": "Organization",
      "name": brand,
    },
    "mainEntityOfPage": `${SITE_URL}/${locale}/blog/${post.slug}`,
  };
}

export function creativeWorkJsonLd(locale: string, project: PublishedProject) {
  const brand = getBrandName(locale);
  const name = locale === "ar" ? project.title_ar : project.title_en;
  const description = locale === "ar"
    ? (project.seo_description_ar ?? project.subtitle_ar)
    : (project.seo_description_en ?? project.subtitle_en);

  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "name": name,
    ...(description ? { "description": description } : {}),
    "inLanguage": locale,
    "url": `${SITE_URL}/${locale}/work/${project.slug}`,
    ...(project.cover ? { "image": project.cover.url } : {}),
    "creator": {
      "@type": "Organization",
      "name": brand,
    },
    "author": {
      "@type": "Organization",
      "name": brand,
    },
    ...(project.published_at ? { "datePublished": project.published_at } : {}),
  };
}

export function clientStoryJsonLd(locale: string, story: PublishedCollection) {
  const name = locale === "ar" ? (story.title_ar ?? story.title_en) : story.title_en;
  const description = locale === "ar" ? (story.summary_ar ?? story.summary_en) : story.summary_en;
  const firstCover = story.linkedProjects.find((project) => project.cover)?.cover?.url;
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name,
    description,
    inLanguage: locale,
    url: `${SITE_URL}/${locale}/stories/${story.slug}`,
    ...(story.cover_url || firstCover ? { image: story.cover_url || firstCover } : {}),
    creator: { "@type": "Organization", name: getBrandName(locale) },
    hasPart: story.linkedProjects.map((project) => ({
      "@type": "CreativeWork",
      name: locale === "ar" ? (project.title_ar ?? project.title_en) : project.title_en,
      url: `${SITE_URL}/${locale}/work/${project.slug}`,
    })),
    ...(story.published_at ? { datePublished: story.published_at } : {}),
  };
}
