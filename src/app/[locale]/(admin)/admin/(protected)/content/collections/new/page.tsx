import { routing } from "@/i18n/routing";

import { NewContentFormPage } from "../../_components/ContentFormPage";

type Locale = (typeof routing.locales)[number];
type Props = Readonly<{ params: Promise<{ locale: string }> }>;

export const dynamic = "force-dynamic";

export default async function NewCollectionPage({ params }: Props) {
  const { locale: rawLocale } = await params;
  return <NewContentFormPage entity="collections" locale={rawLocale as Locale} />;
}
