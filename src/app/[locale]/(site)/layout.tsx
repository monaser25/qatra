import { setRequestLocale } from "next-intl/server";

import { CookieBanner } from "@/components/CookieBanner";
import { EditModeProvider } from "@/components/admin-edit/EditModeProvider";
import { ScrollReveal } from "@/components/ScrollReveal";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteNav } from "@/components/SiteNav";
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

  const contact = await getPublicContact();

  return (
    <>
      <JsonLd data={[organizationJsonLd(locale, contact), websiteJsonLd(locale)]} />
      <EditModeProvider>
        <SiteNav />
        {children}
        <SiteFooter contact={contact} />
        <CookieBanner />
        <ScrollReveal />
      </EditModeProvider>
    </>
  );
}
