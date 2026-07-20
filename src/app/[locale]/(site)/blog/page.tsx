import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { buildAlternates } from "@/i18n/metadata";
import { Link } from "@/i18n/navigation";
import { getPublishedPosts } from "@/lib/public/queries";

import { BlogCollection } from "./BlogIndexClient";
import "./blog.css";

export const revalidate = 600;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Meta.blog" });
  return { title: t("title"), description: t("description"), alternates: buildAlternates(locale, "/blog") };
}

export default async function BlogPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, publishedPosts] = await Promise.all([getTranslations("Blog"), getPublishedPosts()]);
  return (
    <>
      <header className="page-hero" data-screen-label="Blog Hero">
        <div className="wrap">
          <div className="crumbs"><Link href="/">{t("crumbs.home")}</Link><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 6l6 6-6 6" /></svg><span>{t("crumbs.blog")}</span></div>
          <span className="eyebrow">{t("eyebrow")}</span>
          <h1>{t.rich("title", { it: (chunks) => <span className="it or">{chunks}</span> })}</h1>
          <p>{t("description")}</p>
        </div>
      </header>
      <section className="pad bg-white"><div className="wrap"><BlogCollection locale={locale} posts={publishedPosts} /></div></section>
    </>
  );
}
