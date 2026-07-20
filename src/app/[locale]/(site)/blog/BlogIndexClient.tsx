"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import { InlineContentTools } from "@/components/admin-edit/InlineContentTools";
import { pickLocalized } from "@/lib/public/i18n-content";
import type { PublishedPost } from "@/lib/public/queries";

type Props = Readonly<{ locale: string; posts: PublishedPost[] }>;

export function BlogCollection({ locale, posts }: Props) {
  const t = useTranslations("Blog");
  const [activeCategory, setActiveCategory] = useState("");
  const [search, setSearch] = useState("");
  const categories = useMemo(
    () => Array.from(new Set(posts.map((post) => pickLocalized(locale, post.category_en, post.category_ar)).filter(Boolean))),
    [locale, posts],
  );
  const visiblePosts = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase(locale);
    return posts.filter((post) => {
      const category = pickLocalized(locale, post.category_en, post.category_ar);
      if (activeCategory && category !== activeCategory) return false;
      if (!normalizedSearch) return true;
      return [post.title_en, post.title_ar, post.excerpt_en, post.excerpt_ar, post.category_en, post.category_ar]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase(locale)
        .includes(normalizedSearch);
    });
  }, [activeCategory, locale, posts, search]);

  return (
    <>
      <InlineContentTools entity="blog" />
      <div className="blog-toolbar reveal">
        <div className="filters">
          <button className={`filter-btn${activeCategory ? "" : " active"}`} onClick={() => setActiveCategory("")} type="button">
            {t("toolbar.filters.all")}
          </button>
          {categories.map((category) => (
            <button className={`filter-btn${activeCategory === category ? " active" : ""}`} key={category} onClick={() => setActiveCategory(category)} type="button">
              {category}
            </button>
          ))}
        </div>
        <label className="search-box">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M21 21l-4-4" /></svg>
          <input aria-label={t("toolbar.searchPlaceholder")} onChange={(event) => setSearch(event.currentTarget.value)} placeholder={t("toolbar.searchPlaceholder")} type="search" value={search} />
        </label>
      </div>

      {visiblePosts.length > 0 ? (
        <>
          <FeaturedPost locale={locale} post={visiblePosts[0]} />
          <div className="blog-grid">
            {visiblePosts.slice(1).map((post, index) => <BlogCard delay={(index % 3) + 1} key={post.id} locale={locale} post={post} />)}
          </div>
        </>
      ) : (
        <div className="content-empty"><p>{posts.length ? t("noResults") : t("empty")}</p></div>
      )}
    </>
  );
}

function FeaturedPost({ locale, post }: Readonly<{ locale: string; post: PublishedPost }>) {
  const t = useTranslations("Blog");
  return (
    <div className="inline-content-item">
      <article className="blog-feat reveal">
        <PostMedia featured locale={locale} post={post} />
        <div className="bf-body">
          <span className="cat-pill">{pickLocalized(locale, post.category_en, post.category_ar)}</span>
          <h3>{pickLocalized(locale, post.title_en, post.title_ar)}</h3>
          <p>{pickLocalized(locale, post.excerpt_en, post.excerpt_ar)}</p>
          <div className="blog-meta">
            <span>{t("featured.by")}Qatra Studio</span><span className="dotc" /><span>{formatPostDate(locale, post.published_at ?? post.created_at)}</span>
            {post.read_time_minutes ? <><span className="dotc" /><span>{formatReadTime(locale, post.read_time_minutes)}</span></> : null}
          </div>
          <Link className="btn btn-primary btn-sm" href={`/blog/${post.slug}`} style={{ marginTop: "22px" }}>{t("featured.readArticle")}</Link>
        </div>
      </article>
      <InlineContentTools entity="blog" itemId={post.id} mode="item" />
    </div>
  );
}

function BlogCard({ delay, locale, post }: Readonly<{ delay: number; locale: string; post: PublishedPost }>) {
  return (
    <div className="inline-content-item">
      <Link className={`blog-card reveal d${delay}`} href={`/blog/${post.slug}`}>
        <PostMedia locale={locale} post={post} />
        <div className="bc-body">
          <span className="cat-pill">{pickLocalized(locale, post.category_en, post.category_ar)}</span>
          <h4>{pickLocalized(locale, post.title_en, post.title_ar)}</h4>
          <p>{pickLocalized(locale, post.excerpt_en, post.excerpt_ar)}</p>
          <div className="blog-meta"><span>{formatPostDate(locale, post.published_at ?? post.created_at)}</span>{post.read_time_minutes ? <><span className="dotc" /><span>{formatReadTime(locale, post.read_time_minutes)}</span></> : null}</div>
        </div>
      </Link>
      <InlineContentTools entity="blog" itemId={post.id} mode="item" />
    </div>
  );
}

function PostMedia({ featured = false, locale, post }: Readonly<{ featured?: boolean; locale: string; post: PublishedPost }>) {
  const alt = pickLocalized(locale, post.cover_alt_en ?? post.title_en, post.cover_alt_ar ?? post.title_ar);
  const content = post.cover_url ? (
    // eslint-disable-next-line @next/next/no-img-element -- CMS images can be served by any configured host.
    <img alt={alt} src={post.cover_url} />
  ) : <div className="ph"><div className="ph-label"><b>{alt}</b></div></div>;
  return featured ? <div className="bf-media">{content}</div> : content;
}

function formatPostDate(locale: string, date: string) {
  return new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", year: "numeric" }).format(new Date(date));
}

function formatReadTime(locale: string, minutes: number) {
  const value = new Intl.NumberFormat(locale).format(minutes);
  return locale === "ar" ? `${value} دقائق` : `${value} min`;
}
