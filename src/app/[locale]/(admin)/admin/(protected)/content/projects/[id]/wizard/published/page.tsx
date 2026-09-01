import { getTranslations, setRequestLocale } from "next-intl/server";

import { Link, redirect } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { getCurrentProfileWithCapabilities } from "@/lib/auth/capabilities";
import { getEditRecord } from "@/lib/content/queries";

type Locale = (typeof routing.locales)[number];

type Props = Readonly<{
  params: Promise<{ id: string; locale: string }>;
}>;

export const dynamic = "force-dynamic";

export default async function PublishedProjectPage({ params }: Props) {
  const { id, locale: rawLocale } = await params;
  const locale = rawLocale as Locale;

  setRequestLocale(locale);
  const [{ capabilities }, project, t] = await Promise.all([
    getCurrentProfileWithCapabilities(),
    getEditRecord("projects", id),
    getTranslations({
      locale,
      namespace: "Admin.content.wizard.confirmation",
    }),
  ]);
  if (!capabilities.canManageContent) {
    redirect({ href: "/admin", locale });
    return null;
  }
  if (!project) {
    redirect({ href: "/admin/content/projects", locale });
    return null;
  }
  if (project.state === "draft") {
    redirect({
      href: `/admin/content/projects/${id}/wizard/review`,
      locale,
    });
    return null;
  }
  if (project.state !== "published") {
    redirect({ href: "/admin/content/projects", locale });
    return null;
  }
  const title = locale === "ar" && project.title_ar?.trim()
    ? project.title_ar
    : project.title_en;

  return (
    <section
      aria-labelledby="published-project-title"
      className="admin-card project-publish-confirmation"
      dir={locale === "ar" ? "rtl" : "ltr"}
    >
      <span aria-hidden="true" className="project-publish-confirmation-mark">
        ✓
      </span>
      <span className="project-publish-confirmation-eyebrow">
        {t("eyebrow")}
      </span>
      <h1 id="published-project-title">
        {t("heading", { title })}
      </h1>
      <p>{t("body")}</p>
      <div className="project-publish-confirmation-actions">
        <Link
          className="btn project-publish-confirmation-live"
          href={`/work/${project.slug}`}
        >
          {t("viewLive")}
        </Link>
        <Link
          className="btn btn-ghost"
          href={`/admin/content/projects/${id}`}
        >
          {t("edit")}
        </Link>
        <Link className="btn btn-ghost" href="/admin/content/projects/new">
          {t("startAnother")}
        </Link>
      </div>
    </section>
  );
}
