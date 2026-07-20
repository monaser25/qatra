import { routing } from "@/i18n/routing";

import { EditContentFormPage } from "../../_components/ContentFormPage";

type Locale = (typeof routing.locales)[number];

type Props = Readonly<{
  params: Promise<{ id: string; locale: string }>;
}>;

export const dynamic = "force-dynamic";

export default async function EditPackagePage({ params }: Props) {
  const { id, locale: rawLocale } = await params;
  return (
    <EditContentFormPage
      entity="packages"
      id={id}
      locale={rawLocale as Locale}
    />
  );
}
