import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

import { SiteNav } from "@/components/SiteNav";
import { SiteFooter } from "@/components/SiteFooter";
import { CookieBanner } from "@/components/CookieBanner";
import { ScrollReveal } from "@/components/ScrollReveal";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Sanad Production — Creative Agency for Brands People Remember",
  description: "Sanad Production is a premium creative studio crafting apps, websites, social media and brand strategy. Book a call to start your project.",
  openGraph: {
    title: "Sanad Production — Creative Agency",
    description: "We build brands people remember.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={plusJakartaSans.className}>
        <SiteNav />
        {children}
        <SiteFooter />
        <CookieBanner />
        <ScrollReveal />
      </body>
    </html>
  );
}
