import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { buildAlternates, SITE_URL } from "@/i18n/metadata";
import { Link } from "@/i18n/navigation";
import { pickLocalized } from "@/lib/public/i18n-content";
import { getPublishedPostBySlug, getPublishedPosts } from "@/lib/public/queries";
import { redirectOldSlugOrNotFound } from "@/lib/public/slug-redirect-navigation";
import { JsonLd } from "@/components/JsonLd";
import { blogPostingJsonLd } from "@/lib/seo/jsonLd";
import "../why-brands-say-less/post.css";

export const revalidate = 600;
export const dynamicParams = true;

type Props = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateStaticParams() {
  const posts = await getPublishedPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = await getPublishedPostBySlug(slug);

  if (!post) return {};

  const title = pickLocalized(
    locale,
    post.seo_title_en ?? post.title_en,
    post.seo_title_ar ?? post.title_ar,
  );
  const description = pickLocalized(
    locale,
    post.seo_description_en ?? post.excerpt_en,
    post.seo_description_ar ?? post.excerpt_ar,
  );

  return {
    title,
    description,
    alternates: buildAlternates(locale, `/blog/${post.slug}`),
    openGraph: {
      title,
      description,
      type: "article",
      ...(post.published_at ? { publishedTime: post.published_at } : {}),
      ...(post.cover_url ? { images: [post.cover_url] } : {}),
    },
  };
}

export default async function BlogPostDetailPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("BlogPost");
  const post = await getPublishedPostBySlug(slug);

  if (!post) {
    return redirectOldSlugOrNotFound("blog", locale, slug);
  }

  const title = pickLocalized(locale, post.title_en, post.title_ar);
  const category = pickLocalized(locale, post.category_en, post.category_ar);
  const body = pickLocalized(locale, post.body_en, post.body_ar);
  const coverLabel = pickLocalized(locale, post.cover_alt_en ?? post.title_en, post.cover_alt_ar ?? post.title_ar);
  const postUrl = `${SITE_URL}/${locale}/blog/${post.slug}`;

  return (
    <>
      <JsonLd data={blogPostingJsonLd(locale, post)} />
      <header className="post-hero bg-white">
        <div className="wrap-sm">
          <div className="post-head">
            <div className="crumbs" style={{ justifyContent: "center", color: "var(--slate-2)" }}>
              <Link href="/">{t("crumbs.home")}</Link>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 6l6 6-6 6" />
              </svg>
              <Link href="/blog">{t("crumbs.blog")}</Link>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 6l6 6-6 6" />
              </svg>
              <span>{category}</span>
            </div>
            {category ? <span className="cat-pill">{category}</span> : null}
            <h1>{title}</h1>
            <div className="post-author">
              <div className="av ph">
                <div className="ph-label" style={{ fontSize: ".5rem" }}>
                  avatar
                </div>
              </div>
              <div className="ai">
                <b>Qatra Studio</b>
                <span>
                  {formatPostDate(locale, post.published_at ?? post.created_at)}
                  {post.read_time_minutes ? ` · ${formatReadTime(locale, post.read_time_minutes)}` : ""}
                </span>
              </div>
            </div>
          </div>
          <div className="post-cover">
            {post.cover_url ? (
              // eslint-disable-next-line @next/next/no-img-element -- Blog covers may use any CMS-configured host.
              <img alt={coverLabel} src={post.cover_url} />
            ) : <div className="ph">
              <div className="ph-label">
                <b>{coverLabel}</b>
              </div>
            </div>}
          </div>
        </div>
      </header>

      <article className="pad bg-white">
        <div className="wrap-sm prose">
          {renderPostBody(body)}

          <div className="post-share">
            <span>{t("content.share")}</span>
            <a href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(postUrl)}&text=${encodeURIComponent(title)}`} aria-label="Share on X" rel="noreferrer noopener" target="_blank">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M18.2 2H21l-6.5 7.4L22 22h-6.2l-4.8-6.3L5.5 22H2.7l7-8L2 2h6.3l4.4 5.8L18.2 2zm-1 18h1.5L7.5 3.6H5.9L17.2 20z" />
              </svg>
            </a>
            <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(postUrl)}`} aria-label="Share on LinkedIn" rel="noreferrer noopener" target="_blank">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2zM8.3 18.3H5.7V9.7h2.6v8.6zM7 8.5a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm11.3 9.8h-2.6v-4.2c0-1-.4-1.7-1.3-1.7-.7 0-1.1.5-1.3 1-.1.2-.1.5-.1.7v4.2H10.4V9.7H13v1.1c.3-.5 1-1.3 2.4-1.3 1.8 0 3 1.1 3 3.5v5.3z" />
              </svg>
            </a>
          </div>
        </div>
      </article>

      <section className="contact pad-sm">
        <div className="wrap" style={{ textAlign: "center", position: "relative", zIndex: 2 }}>
          <div className="reveal">
            <h2 style={{ color: "#fff", fontSize: "clamp(1.7rem,3.4vw,2.5rem)", maxWidth: "24ch", margin: "0 auto 18px" }}>{t("contact.title")}</h2>
            <Link href="/contact" className="btn btn-primary btn-arrow" style={{ margin: "8px auto 0" }}>
              {t("contact.button")}{" "}
              <span className="circ">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M7 17L17 7M17 7H8M17 7v9" />
                </svg>
              </span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

function renderPostBody(body: string) {
  return body.split(/\n{2,}/).map((block, index) => {
    const trimmed = block.trim();

    if (trimmed.startsWith("## ")) {
      return <h2 key={index}>{trimmed.slice(3)}</h2>;
    }

    if (trimmed.startsWith("> ")) {
      return <blockquote key={index}>{trimmed.slice(2)}</blockquote>;
    }

    if (trimmed.split("\n").every((line) => line.trim().startsWith("- "))) {
      return (
        <ul key={index}>
          {trimmed.split("\n").map((line) => (
            <li key={line}>{line.trim().slice(2)}</li>
          ))}
        </ul>
      );
    }

    return <p key={index}>{trimmed}</p>;
  });
}

function formatPostDate(locale: string, date: string) {
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date));
}

function formatReadTime(locale: string, minutes: number) {
  const value = new Intl.NumberFormat(locale).format(minutes);
  return locale === "ar" ? `${value} دقائق` : `${value} min`;
}
