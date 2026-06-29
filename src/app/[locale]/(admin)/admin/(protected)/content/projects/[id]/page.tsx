import { setRequestLocale } from "next-intl/server";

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

  const { capabilities } = await getCurrentProfileWithCapabilities();
  if (!capabilities.canManageContent) {
    redirect({ href: "/admin", locale });
    return null;
  }

  // Fetch existing media using the staff-scoped server client (RLS lets staff
  // read all project_media regardless of publish state).
  const supabase = await createClient();
  const { data: mediaRows } = await supabase
    .from("project_media")
    .select(
      "id,type,storage_path,alt_en,alt_ar,caption_en,caption_ar,is_cover,sort_order,mime_type,size_bytes",
    )
    .eq("project_id", id)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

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
          <span className="admin-badge">Media</span>
          <h2 style={{ fontSize: "1.5rem", margin: "6px 0 4px" }}>
            Project Media
          </h2>
          <p className="admin-muted" style={{ margin: 0 }}>
            Upload images and videos for this project. Set a cover image to
            display on the portfolio card and case study hero.
          </p>
        </div>
        <ProjectMediaManager
          projectId={id}
          initialMedia={mediaItems}
          locale={locale}
        />
      </section>
    </div>
  );
}
