import { setRequestLocale } from "next-intl/server";

import { CookieBanner } from "@/components/CookieBanner";
import { EditModeProvider } from "@/components/admin-edit/EditModeProvider";
import { ScrollReveal } from "@/components/ScrollReveal";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteNav } from "@/components/SiteNav";
import {
  getPublishedCollections,
  getPublishedPackages,
  getPublishedPosts,
} from "@/lib/public/queries";
import { getPublicContact } from "@/lib/public/settings";
import { JsonLd } from "@/components/JsonLd";
import { organizationJsonLd, websiteJsonLd } from "@/lib/seo/jsonLd";

// Marketing-site chrome lives here (not in the locale layout) so the `(admin)`
// group renders without the public nav/footer. Route groups don't change URLs,
// so every page under `(site)` keeps its original path.
//
// SiteFooter is a Server Component that calls next-intl's `useTranslations`, so
// this layout MUST call `setRequestLocale(locale)` — otherwise next-intl reads
// the locale from `headers()` and forces the whole `(site)` subtree to render
// dynamically, breaking SSG on every public page.
type Props = Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>;

export default async function SiteLayout({ children, params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  // Blog, Pricing and Stories are all real routes the studio intends to fill,
  // but linking to them while their tables are empty sends visitors to a dead
  // page. Each link appears only once its section has published content. All
  // four reads are `unstable_cache`-wrapped, so this costs one cached lookup.
  const [contact, publishedPosts, publishedPackages, publishedCollections] = await Promise.all([
    getPublicContact(),
    getPublishedPosts(),
    getPublishedPackages(),
    getPublishedCollections(),
  ]);
  const sections = {
    blog: publishedPosts.length > 0,
    pricing: publishedPackages.length > 0,
    stories: publishedCollections.length > 0,
  };

  return (
    <>
      <JsonLd data={[organizationJsonLd(locale, contact), websiteJsonLd(locale)]} />
      <EditModeProvider>
        <SiteNav sections={sections} />
        {children}
        <SiteFooter contact={contact} sections={sections} />
        <CookieBanner />
        <ScrollReveal />
      </EditModeProvider>
    </>
  );
}
