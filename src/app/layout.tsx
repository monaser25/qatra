import type { Metadata } from "next";
import { SITE_URL } from "@/i18n/metadata";

// Root layout sits ABOVE the [locale] segment, so it has no `locale` param.
// It only carries metadataBase; localized title/description/og live in the
// locale layout's generateMetadata.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    shortcut: "/icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
