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

export default async function PublishedCollectionPage({ params }: Props) {
  const { id, locale: rawLocale } = await params;
  const locale = rawLocale as Locale;

  setRequestLocale(locale);
  const [{ capabilities }, collection, t] = await Promise.all([
    getCurrentProfileWithCapabilities(),
    getEditRecord("collections", id),
    getTranslations({
      locale,
      namespace: "Admin.content.wizard.collectionConfirmation",
    }),
  ]);
  if (!capabilities.canManageContent) {
    redirect({ href: "/admin", locale });
    return null;
  }
  if (!collection) {
    redirect({ href: "/admin/content/collections", locale });
    return null;
  }
  if (collection.state === "draft") {
    redirect({
      href: `/admin/content/collections/${id}/wizard/review`,
      locale,
    });
    return null;
  }
  if (collection.state !== "published") {
    redirect({ href: "/admin/content/collections", locale });
    return null;
  }
  const title = locale === "ar" && collection.title_ar?.trim()
    ? collection.title_ar
    : collection.title_en;

  return (
    <section
      aria-labelledby="published-collection-title"
      className="admin-card project-publish-confirmation"
      dir={locale === "ar" ? "rtl" : "ltr"}
    >
      <span aria-hidden="true" className="project-publish-confirmation-mark">
        ✓
      </span>
      <span className="project-publish-confirmation-eyebrow">
        {t("eyebrow")}
      </span>
      <h1 id="published-collection-title">
        {t("heading", { title })}
      </h1>
      <p>{t("body")}</p>
      <div className="project-publish-confirmation-actions">
        <Link
          className="btn project-publish-confirmation-live"
          href={`/stories/${collection.slug}`}
        >
          {t("viewLive")}
        </Link>
        <Link
          className="btn btn-ghost"
          href={`/admin/content/collections/${id}`}
        >
          {t("edit")}
        </Link>
        <Link className="btn btn-ghost" href="/admin/content/collections/new">
          {t("startAnother")}
        </Link>
      </div>
    </section>
  );
}
