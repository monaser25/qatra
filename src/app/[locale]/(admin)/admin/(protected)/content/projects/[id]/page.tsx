import { getTranslations, setRequestLocale } from "next-intl/server";

import { redirect } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { getCurrentProfileWithCapabilities } from "@/lib/auth/capabilities";
import { createClient } from "@/lib/supabase/server";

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

  // Fetch existing media using the staff-scoped server client (RLS lets staff
  // read all project_media regardless of publish state).
  const supabase = await createClient();
  const { data: mediaRows, error: mediaError } = await supabase
    .from("project_media")
    .select(
      "id,type,storage_path,alt_en,alt_ar,caption_en,caption_ar,is_cover,sort_order,mime_type,size_bytes,width,height",
    )
    .eq("project_id", id)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (mediaError) throw mediaError;

  // Build public URLs (synchronous — no network, SSG-safe).
  const mediaItems: MediaItem[] = (mediaRows ?? []).map((row) => {
    const { data } = supabase.storage
      .from("project-media")
      .getPublicUrl(row.storage_path);
    return { ...row, publicUrl: data.publicUrl };
  });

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
