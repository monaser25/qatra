import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import "../globals.css";

import { CookieBanner } from "@/components/CookieBanner";
import { ScrollReveal } from "@/components/ScrollReveal";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteNav } from "@/components/SiteNav";
import { routing } from "@/i18n/routing";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Sanad Production — Creative Agency for Brands People Remember",
  description:
    "Sanad Production is a premium creative studio crafting apps, websites, social media and brand strategy. Book a call to start your project.",
  openGraph: {
    title: "Sanad Production — Creative Agency",
    description: "We build brands people remember.",
  },
};

type Props = Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"}>
      <body className={plusJakartaSans.className}>
        <NextIntlClientProvider messages={messages}>
          <SiteNav />
          {children}
          <SiteFooter />
          <CookieBanner />
          <ScrollReveal />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
