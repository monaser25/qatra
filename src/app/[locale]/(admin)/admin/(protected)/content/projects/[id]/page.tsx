import { getTranslations, setRequestLocale } from "next-intl/server";

import { redirect } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { getCurrentProfileWithCapabilities } from "@/lib/auth/capabilities";
import { getProjectMedia } from "@/lib/content/queries";

import { EditContentFormPage } from "../../_components/ContentFormPage";
import {
  ProjectMediaManager,
  type MediaItem,
} from "../../_components/ProjectMediaManager";

type Locale = (typeof routing.locales)[number];

type Props = Readonly<{
  params: Promise<{ id: string; locale: string }>;
}>;

export const dynamic = "force-dynamic";

export default async function EditProjectPage({ params }: Props) {
  const { id, locale: rawLocale } = await params;
  const locale = rawLocale as Locale;

  setRequestLocale(locale);
  const t = await getTranslations({
    locale,
    namespace: "Admin.content.media",
  });

  const { capabilities } = await getCurrentProfileWithCapabilities();
  if (!capabilities.canManageContent) {
    redirect({ href: "/admin", locale });
    return null;
  }

  const mediaItems = await getProjectMedia(id);

  return (
    <div style={{ display: "grid", gap: "32px" }}>
      {/* Existing project details form */}
      <EditContentFormPage entity="projects" id={id} locale={locale} />

      {/* Media manager — below the project form */}
      <section style={{ display: "grid", gap: "10px" }}>
        <div>
          <span className="admin-badge">{t("header.badge")}</span>
          <h2 style={{ fontSize: "1.5rem", margin: "6px 0 4px" }}>
            {t("header.title")}
          </h2>
          <p className="admin-muted" style={{ margin: 0 }}>
            {t("header.description")}
          </p>
        </div>
        <ProjectMediaManager
          key={mediaManagerKey(mediaItems)}
          projectId={id}
          initialMedia={mediaItems}
          locale={locale}
        />
      </section>
    </div>
  );
}

function mediaManagerKey(mediaItems: MediaItem[]) {
  return mediaItems
    .map((mediaItem) => `${mediaItem.id}:${mediaItem.sort_order}:${mediaItem.is_cover}`)
    .join("|");
}
